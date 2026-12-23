# Question database

Status: design agreed before implementation. Measured results are in [Measurements](#measurements).

## Decision

Keep questions in the existing D1 database (`quizdash`), in three new tables: `categories`, `topics` and `questions`. Every question has a dense position inside its topic. A match picks random positions in code and fetches exactly those rows by primary key, in one query. Topic counts are cached in memory for 60 seconds. The JSON packs in `content/live` stay the authoring and review source; an importer writes only what changed.

Why this one:

- Rows read per match depend on the match length, not the library size. That matters because D1 bills and limits by rows read and written, not rows returned ([D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/)).
- The Worker already has the binding, migrations and local emulation. No new vendor, secret or plan.
- Importing is a plain SQL diff. One new question costs one written row.
- A failure is contained: a match that cannot load ends with a retry message.

## What others do

Public information about commercial quiz games is thin. Treat this as background, not proof.

| Product | What is published | Confidence |
| --- | --- | --- |
| Trivia Crack | One relational question database (MariaDB, moved to Amazon RDS) holding 26M+ questions, per [Etermax's 2019 engineering post](https://medium.com/etermax-technology/spof-deactivating-a-future-problem-now-f97c202cd3a3). Redis for live traffic, per a [Redis customer story](https://redis.io/customers/etermax/). | Good for storage choice, silent on schema and selection |
| QuizUp | Flask, Redis, sharded Postgres and Elasticsearch, per [a former QuizUp engineer's answer](https://www.quora.com/What-is-the-technology-stack-of-QuizUp). | One informal post |
| Open Trivia DB | Numbered categories, at most 50 questions a request, and [session tokens](https://opentdb.com/api_config.php) so a client does not see repeats. Tokens expire after 6 idle hours. | Primary, API behaviour only |
| The Trivia API | [Ten fixed categories, separate tags, difficulty](https://the-trivia-api.com/docs/guides/filter-questions/), counts per filter, and paid [server-side sessions](https://the-trivia-api.com/docs/guides/avoid-repeated-questions/) for no repeats. | Primary, API behaviour only |
| HQ Trivia | Only [third-party guesswork](https://trembit.com/blog/hq-trivia-software-architecture/) found. | Not used |
| Kahoot | No engineering source on question storage found. | Not used |

Takeaways used here: questions live in a queryable store, category is a small stable list kept apart from finer labels, counts are queryable, and repeat avoidance is a per-player concern handled beside the question store.

Random selection: `ORDER BY RANDOM()` reads every candidate row. The [MariaDB guide to random rows](https://mariadb.com/kb/en/data-sampling-techniques-for-efficiently-finding-a-random-row/) shows that with consecutive numbers and no gaps, random rows cost only as much as the rows returned. Gapped ids make the pick uneven. So the importer keeps positions gap-free.

## Options compared

| Option | Reads and writes | Batch import | Failure and limits | Verdict |
| --- | --- | --- | --- | --- |
| Bundled JSON (today) | None | Redeploy | Upload is 6.2 MB at 23.5k and grows linearly toward the [64 MiB, 1 s startup and 128 MB memory limits](https://developers.cloudflare.com/workers/platform/limits/) | Rejected: needs a deploy per batch |
| **D1 with primary-key lookups** | Tens of rows a match; one row written per new question | SQL diff with Wrangler | 5M rows read and 100k written a day free; [500 MB per free database](https://developers.cloudflare.com/d1/platform/limits/); one query at a time | **Chosen** |
| D1 plus cached question rows | Fewer D1 reads | Same, plus invalidation | [Cache API contents stay in one data center](https://developers.cloudflare.com/workers/runtime-apis/cache/); a full in-memory bank would approach 128 MB at 200k | Only topic counts are cached |
| SQLite in Durable Objects | Same free row limits as D1 ([pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/)); no network hop for the arena | Needs a new authenticated import endpoint | Challenges run outside the object and would call into it; adds load to the one arena object, which Cloudflare [warns against](https://developers.cloudflare.com/durable-objects/best-practices/rules-of-durable-objects/) | Rejected for now |
| KV packs | Free plan: [100k reads, 1,000 writes a day](https://developers.cloudflare.com/kv/platform/limits/) | One key per topic, rewritten whole | [Eventually consistent](https://developers.cloudflare.com/kv/concepts/how-kv-works/); parsing a large pack per match costs CPU and memory | Rejected: no queries |
| R2 packs | Cheap storage | Rewrite objects | Same whole-pack parsing as KV | Rejected: no queries |
| External Postgres (Neon) through Hyperdrive | Generous queries | SQL | [Free compute sleeps after 5 idle minutes](https://neon.com/docs/introduction/plans); a second database, secret and vendor | Rejected: no need Postgres would meet |

[Read replication](https://developers.cloudflare.com/d1/best-practices/read-replication/) is not enabled. It needs the Sessions API, and a match makes one query inside a 3.2 second countdown.

## Categories: one table, not one per category

`category > topic > question` is modelled with foreign keys. A new category or topic is a row, created by the importer from the pack's `category` field.

Rejected: a table per category (a schema change for every new category, and cross-category counts need unions, which D1 [caps at five terms](https://developers.cloudflare.com/d1/platform/limits/)); a database per category (a new binding and deploy for each, and only ten databases on the free plan). Splitting would not help lookups either: the primary key already stores each topic's questions together.

## Schema

See `migrations/0005_questions.sql`.

- `categories(id, title, position)`
- `topics(id, category_id, title, spoilers, community, choice_count, special_count)`
- `questions(topic_id, pool, slot, body)`, primary key `(topic_id, pool, slot)`, `WITHOUT ROWID`

`pool` is 0 for four-option questions (including pictures) and 1 for true or false, estimate and order. Web and older apps only take pool 0. `slot` runs from 0 to the pool's count minus 1. `body` is the pack entry as JSON, so every format uses the same code as before.

There is no secondary index. An index adds a written row for every insert ([D1 indexes](https://developers.cloudflare.com/d1/best-practices/use-indexes/)), and writes are shared with accounts and challenges.

Fields deliberately left out:

- **Difficulty:** the packs do not record it. Add it when real values exist, or derive it from answer data.
- **Question tags and language:** no data and no reader. Everything is English.
- **Status:** drafts stay in `content/drafts` and are never imported. Removing a question from a pack deletes its row; git holds the history, and challenges keep their own copy of the deck.
- **Source and licence per question:** packs record sources per topic, and the site prints attribution from the JSON. `topics.community` marks the CC BY-SA 4.0 adapted packs.

## Query path

1. Read topic counts (`topics` joined to `categories`), cached 60 seconds.
2. Mixed matches take one topic from each category without spoilers, as before.
3. Draw a few random positions per question, more than needed, so recently seen questions can be skipped.
4. Fetch them all in one statement. Topic ids are bound; positions are integers written into the SQL, which keeps far below the 100 bound-parameter limit.
5. If every drawn question was already seen, fetch once more (the whole topic when it has 96 or fewer).

Seen questions stay as they are: the client sends compact hashes. A server-side per-player history would cost written rows on every match. Sets, bitmaps or Bloom filters can come later for signed-in players.

## Races and failures

- The arena marks a room as loading while the deck is fetched. A loading room takes no joiners, cannot start twice, and drops the result if a player left.
- Each query has a 3 second timeout and one retry. Topic counts fall back to the last good copy.
- If a deck still cannot load, live players get an exit with kind `busy` and challenges get HTTP 503. Nothing is stored half made.
- There is no bundled fallback pack. It would bring answers back into the bundle and hide an outage.

## Import flow

`bun run db:questions --local` or `--remote`, with `--dry-run` to preview.

1. Load and validate the packs with the same `library()` used by the site build.
2. Read the current rows.
3. Plan per topic: unchanged rows stay put, edits update in place, new questions fill freed positions or append, and leftover gaps are filled from the end.
4. Apply in small ordered chunks. A topic's count is only raised after its rows exist and lowered before rows are deleted, so a stopped import never points at a missing row. Running it again finishes the job.
5. `--max-writes` (default 60,000) stops before the daily allowance is spent. Removing more than 5% of rows needs `--allow-mass-removal`, which protects against running from the wrong branch.

Remote imports use `wrangler d1 execute --command`, not `--file`: a file import takes the database offline while it runs, which would interrupt accounts and challenges.

## Rollout and rollback

1. Apply migration 0005 (new tables only).
2. Import and check counts.
3. Deploy the Worker.

Rollback: redeploy the previous Worker version, which carries its own bundled questions and ignores the new tables. The tables can stay or be dropped; no existing table changes.

## Scaling limits

Filled from measurements below.

## Measurements

Pending.
