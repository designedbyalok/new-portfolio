# Question database

Status: the code reads questions from D1. The live Worker still uses its bundled copy until the next deploy. The design was written before the code; measured results are in [Measurements](#measurements).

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

[Read replication](https://developers.cloudflare.com/d1/best-practices/read-replication/) is not enabled. It needs the Sessions API, and a match makes only one query, before its countdown starts.

## Categories: one table, not one per category

`category > topic > question` is modelled with foreign keys. A new category or topic is a row, created by the importer from the pack's `category` field.

Rejected: a table per category (a schema change for every new category, and cross-category counts need unions, which D1 [caps at five terms](https://developers.cloudflare.com/d1/platform/limits/)); a database per category (a new binding and deploy for each, and only ten databases on the free plan). Splitting would not help lookups either: the primary key already stores each topic's questions together.

## Schema

See `migrations/0005_questions.sql`.

- `categories(id, title, position)`
- `topics(id, category_id, title, spoilers, community, choice_count, special_count, levels)`
- `questions(topic_id, pool, slot, body, id, level, words)`, primary key `(topic_id, pool, slot)`, `WITHOUT ROWID`

`pool` is 0 for four-option questions (including pictures) and 1 for true or false, estimate and order. Web and older apps only take pool 0. `slot` runs from 0 to the pool's count minus 1. `body` is the pack entry as JSON, so every format uses the same code as before.

There is no secondary index. An index adds a written row for every insert ([D1 indexes](https://developers.cloudflare.com/d1/best-practices/use-indexes/)), and writes are shared with accounts and challenges.

### Facts kept with each question (migrations 0013 to 0015)

The importer fills three columns beside `body`, from the same code the game uses:

- `id`: a short stable hash of the wording or picture (`questionHash`). It stays the same when a question moves to another slot, and it is unique inside a topic.
- `level`: easy, medium or hard. Every pack entry has a `level`; the wording rule in `src/difficulty.ts` is only a fallback for an entry without one.
- `words`: how many words a player reads, prompt and options together (`readingWords`).

These are facts about the question, not decisions. The clock is a decision made from them, in one table in code (`TIME_BANDS` in `src/questions.ts`), so tuning times costs no row writes:

| Words to read | Easy | Medium | Hard |
| --- | --- | --- | --- |
| Short, up to 15 | 10 s | 11 s | 13 s |
| Medium, 16 to 25 | 13 s | 14 s | 16 s |
| Long, 26 to 40 | 18 s | 19 s | 21 s |
| Very long, 41 to 60 | 25 s | 26 s | 28 s |
| Longest, over 60 | 30 s | 31 s | 33 s |

Each row covers reading its longest question at three words a second, then 5, 6 or 8 seconds to think. Ordering adds 5 seconds, a slider 3 and a picture 2. A pack entry can set its own `seconds` (10 to 35), for example for a sum that needs working out.

`topics.levels` (migration 0007) stays as the index a match picks from: one letter per question (e, m or h), pool 0 in slot order and then pool 1, written from the same levels. A match still reads only the rows it deals.

The first import after these migrations rewrites every row once (about 115,000 writes, two days at the default budget). Rows not yet rewritten keep working, since the game reads `body`.

### How people answer (migration 0016)

`question_stats(topic_id, id, shown, correct, missed, ms)` holds totals per question: times asked, right answers, times the clock ran out, and the total time of the answers given. No player is stored. Bots and players who left are not counted. A finished game adds its answers in one statement, one written row per question (5 to 10 a game), from live matches, parties, practice, challenges and the Daily Quiz. A failed write never affects a game.

`bun run db:stats --local | --remote` prints the mix of levels and lengths, and lists questions whose level or clock disagrees with real answers once they have 30 or more: rated easy but under 70% right, rated hard but over 45%, more than one in five running out of time, or answered in under a third of the clock. Change the `level` or `seconds` in the pack and import; nothing changes levels automatically.

At the free plan's 100,000 written rows a day, these totals are the first thing to sample down if matches ever reach tens of thousands a day.

Fields deliberately left out:

- **Question tags and language:** no data and no reader. Everything is English.
- **Status:** drafts stay in `content/drafts` and are never imported. Removing a question from a pack deletes its row; git holds the history, and challenges keep their own copy of the deck.
- **Source and licence per question:** packs record sources per topic, and the site prints attribution from the JSON. `topics.community` marks the CC BY-SA 4.0 adapted packs.

## Query path

1. Read topic counts (`topics` joined to `categories`), cached 60 seconds.
2. Mixed matches take one topic from each category without spoilers, as before.
3. Draw a few random positions per question at the level that question needs, more than needed, so recently seen questions and repeated sentence patterns can be skipped.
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
5. `--max-writes` (default 60,000) is a budget for the whole UTC day on the live database, across runs, kept in `.wrangler/question-writes.json` on this computer. It used to count each run, and two runs on 30 December 2026 went past Cloudflare's 100,000 limit. Every live run, dry runs included, also reads each stored question (about 115,000 of 5 million free reads a day). Removing more than 5% of rows needs `--allow-mass-removal`, which protects against running from the wrong branch.

Changed questions reach running matches without a deploy. Topic lists, covers and counts shown in the web and iOS apps still come from the built catalog, so a new topic is visible only after the usual build and deploy.

Remote imports use `wrangler d1 execute --command`, not `--file`: a file import takes the database offline while it runs, which would interrupt accounts and challenges.

## Rollout and rollback

1. Apply migration 0005 (new tables only).
2. Import and check counts.
3. Deploy the Worker.

Rollback: redeploy the previous Worker version, which carries its own bundled questions and ignores the new tables. The tables can stay or be dropped; no existing table changes.

## Scaling limits

Figures assume the Workers Free plan. Daily limits reset at 00:00 UTC and are shared by the whole account.

| Questions | Rows read, mixed 7-question match | First import, row writes | Days at the default 60,000 budget | Database size |
| --- | --- | --- | --- | --- |
| 23,969 | about 46 (at most 49) | 24,090 | 1 | 4.4 MB (production) |
| 50,000 | about 48 | about 50,200 | 1 | about 9 MB (estimate) |
| 100,000 | about 49 | about 100,200 | 2 (over the 100,000 daily limit in one day) | about 18 MB (estimate) |
| 200,000 | about 49 | about 200,200 | 4 | about 37 MB (estimate) |

Later batches cost only their changes: one write per added or edited question, two per removal that moves a row, plus one per topic whose count changes. The 384-question, 16-topic batch cost 417.

**What runs out first is not the question count.** In order:

1. **500 matches at once.** The arena's own room cap. Match 501 gets `busy`. A match lasts roughly 45 to 90 seconds, so this is about 5 to 10 match starts a second.
2. **Worker and Durable Object requests (100,000 a day each).** An app duel uses about 4 Worker requests (session and socket, twice), so about 25,000 duels a day; web duels use about 2. A duel uses about 2.8 Durable Object requests (2 sockets, plus about 16 incoming messages billed 20:1), so about 35,000 duels a day.
3. **D1 rows read (5,000,000 a day).** About 46 to 70 a match gives 70,000 to 100,000 matches a day. Topic counts add 56 rows a minute for each running copy of the code, at most about 81,000 a day for the arena. A player who has seen nearly everything in their topics can cost up to about 310 rows a match.
4. **Challenges and accounts** share the 100,000 daily writes with imports.

A match is one D1 query, and D1 runs one query at a time, so at these rates the database itself is far from busy.

The single arena object stays inside the free duration allowance by design (one object awake all day is about 10,800 GB-s of 13,000). Beyond the limits above, the next step is the Workers Paid plan, then splitting the arena into several objects.

One thing to watch after release: the free plan allows [50 D1 queries per invocation](https://developers.cloudflare.com/d1/platform/limits/). It is not clear from the documentation whether all queries made while one WebSocket stays open count as one invocation. If they do, a socket reused for dozens of rematches would start getting `busy`. Local tools do not enforce this limit, so it is untested.

## Measurements

Except for the production load at the end, all local, on one 8-core Linux machine with `wrangler 4.173.1`. The local numbers are not production numbers: there is no network distance between the code and the database.

Loading through `bun run db:questions --local`:

| Step | Result |
| --- | --- |
| 23,585 questions, 40 topics, into empty tables | 23,673 row changes, 88 seconds |
| Then the 56-topic set (+384 questions) | 417 row changes |
| Same command again | 0 |

Row changes were counted with temporary triggers. Every topic's count matched its pack, 23,969 in total.

Deck selection, 500 decks each, against local D1. Larger sets are the real packs padded with synthetic copies. Time includes the local binding overhead.

| Questions | Mixed 7: rows, p50, p99 | 10 from the largest topic: rows, p50, p99 | Rows written |
| --- | --- | --- | --- |
| 23,969 | 46.0, 4.4 ms, 8.2 ms | 69.7, 4.1 ms, 7.6 ms | 0 |
| 49,999 | 48.1, 4.3 ms, 8.4 ms | 69.8, 4.3 ms, 7.8 ms | 0 |
| 99,994 | 48.6, 4.3 ms, 7.8 ms | 69.9, 4.3 ms, 8.2 ms | 0 |
| 200,013 | 48.8, 4.2 ms, 7.9 ms | 70.0, 4.2 ms, 7.4 ms | 0 |

Each of these is one query. `EXPLAIN QUERY PLAN` shows `SEARCH q USING PRIMARY KEY (topic_id=? AND pool=? AND slot=?)` for the table; the only scan is over the list of wanted positions.

Concurrent duels over WebSockets against `wrangler dev` with 200,013 questions. Time is from the second player joining to the match state arriving.

| Simultaneous duels | Completed | p50 | p95 | p99 |
| --- | --- | --- | --- | --- |
| 1 | 1 | 9 ms | 9 ms | 9 ms |
| 100 | 100 | 36 ms | 72 ms | 73 ms |
| 300 | 300 | 73 ms | 141 ms | 146 ms |
| 500 | 500 | 58 ms | 119 ms | 149 ms |
| 600 | 500, then 100 refused `busy` | 67 ms | 100 ms | 128 ms |

No answer reached a client before its reveal, and every revealed key matched the pack.

Worker upload: 6,262 KiB (1,659 KiB gzip) before, 1,920 KiB (356 KiB gzip) after.

### Production load, 24 December 2026

Migration 0005 (new tables only) and the import ran against the `quizdash` D1 database. The database counted 24,090 rows written. It holds 23,969 questions in 56 topics and 9 categories, every topic's count and position range matching its pack, in 4.4 MB. A 49-position lookup on the largest topic read 49 rows in 0.5 ms of database time (APAC primary), and the topic counts read 56 rows. A second dry run reported nothing to write. The account and challenge tables were not touched.

### Production load, 25 December 2026

The bank grew to 113,476 questions in 260 topics and 15 categories. Migration 0007 added difficulty levels. The importer checked that every topic matches its pack.
