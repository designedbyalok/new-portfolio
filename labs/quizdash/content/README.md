# Quizdash library

## Monday review

The weekly Codex task prepares a dated batch at 10 AM India time on this device. It stops for Alok’s review. Check other pending folders before choosing a quiz. Rotate categories, avoid repeating facts across quizzes, and keep each batch self-contained in `content/drafts/YYYY-MM-DD/`. Never put drafts or answer keys inside `public/`.

From `labs/quizdash`, use `bun run check:draft content/drafts/YYYY-MM-DD` to check the combined library without changing the playable version. Run `bun run review content/drafts/YYYY-MM-DD` to write `review.html` in that folder. Share the local review path, three examples and the sources. Run `bun run review` with no folder to review the current build.

## Reviewing evidence and artwork

Keep sourced art in the dated batch under `art/`. Use relative paths such as `art/friends.webp` in the new topic files. Record the creator, page, license, modifications and file hashes in `sources/covers.json`. A complete cover manifest enables a light and dark preview under `covers.html`. Follow the example in the 2026-12-22 draft. Keep the license text with the art.

Imported items have stable IDs in `sources/attribution.json`. The importer skips source lines already reserved by another dated batch, even after a rewrite. An optional `sources/verification.json` tracks the evidence for each ID. Use `hold` for unresolved issues, `matched` for a reference lead, `screened` for a text match awaiting confirmation and `checked` for a direct answer check. Screened records require a reference URL, search terms and a SHA-256 source digest. On a second pass, keep prior status and reason in `previous` and mark the action as `verified` (kept), `repair` or `replacement`. Use `edited` on changed imports and `superseded` on retired ones. The action tracks editing history independently of the evidence status. Only submit checked material for approval. Keep the original item in `original` when correcting a question. After rechecking the new wording, update the source index, reason, status and `fingerprint` using `digest(JSON.stringify(entry))` from `scripts/evidence.ts`. Draft validation rejects stale records.

## Importing community questions

From `labs/quizdash`, run `bun run import:questions YYYY-MM-DD 32` with an unused date to prepare a private batch. This is a manual editorial tool. The weekly review schedule and the playable library are independent of it. The optional number (20 to 100) sets a target for multiple-choice questions in a new quiz. Extensions target three quarters of that size. Each pack can also get up to four true-or-false questions. If too few candidates qualify, the importer skips the pack.

The first import downloads a pinned [Open Trivia DB snapshot](https://github.com/lipschultz/open-trivia-dataset) and selected [OpenTriviaQA files](https://github.com/uberspot/OpenTriviaQA). Subsequent imports reuse checksummed files under `.data/question-sources/`. Neither client calls a trivia service. Both collections use [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See the [Open Trivia DB terms](https://opentdb.com/api_config.php).

1. Adjust topic rules in `scripts/import-topics.ts`. Narrower rules come first. Live and pending prompts, including warm-ups, are checked for overlap. Pending new topics are skipped until approved.
2. Run the draft check and review commands above. Search by category, phrase, answer or review ID. Source links point to the original community entries. Check facts against independent references and record those in the batch. Check distractors, age suitability and spoilers as well. Some source material is dated or incorrect.
3. Keep `sources/attribution.json` with the batch. If rewriting a question, update its prompt there and mark it edited. Record exclusions and recurring corrections in `scripts/question-edits.ts`. Review IDs depend on source order and line numbers. When changing revisions, verify the license, checksums, IDs and corrections together.
4. Before release, carry the applicable source credits, changes and license through to the web, native app and any published examples. Keep adapted material under the same license. Keep the raw answer keys and private review page out of the public build.

## What belongs in a batch

- Add one new `topic-id.json` containing at least 20 classic questions, plus optional special rounds. Use `live/ted-lasso.json` or `live/flags.json` as a model. Keep the ID stable because links and progression use it. Include a short title, category, color, intro, at least two warm-ups and HTTPS sources. Set `spoilers` for material that should only appear when requested.
- Add a file named after an existing quiz containing `{"extends":"science","sources":["https://science.nasa.gov/"],"questions":[]}` with at least ten additional entries. Include real sources for those answers. Document which facts each source supports and any time limits in a neighboring Markdown file.
- Provide a `coverConcept` for each new draft. Use a simple focal point and a quiet lower band for the title. A landscape cover uses a 2:1 composition and `landscape: true`. Existing images must have a local `cover` path and `credit`. Use original artwork or document the license, attribution, URL, permitted uses and acquisition date for licensed work. For factual imagery use verified sources. Flag illustrations come from [flag-icons](https://github.com/lipis/flag-icons) with the license in `public`.
- Write original prompts that players can read at a glance: under 90 characters is best. Verify the answer and eliminate ambiguous alternatives. Avoid unqualified current office holders or standings. Check spoilers and duplication by meaning as well as wording. Nine legacy packs still need source backfill. The automated checks validate structure and detect duplicates, without certifying the underlying facts.

## Entries

Every entry needs a `level`: `easy` (most people who chose the topic get it), `medium` (a regular fan knows) or `hard` (keen fans only). An entry may set `seconds` (10 to 35) when it needs more time than its length suggests, such as a sum to work out.

| Format | Authoring rule |
| --- | --- |
| Multiple choice | Use `kind` set to `choice`, `prompt`, `options` with the correct answer first and three plausible alternatives, and `level`. |
| Picture | Use `prompt`, `options` in the same order, `image` and descriptive `alt`. Avoid filenames or descriptions that give away the answer. |
| True or false | Use `kind` set to `truefalse`, `prompt` and a boolean `answer`. |
| Estimate | Use `kind` set to `estimate`, `prompt`, numeric `answer`, `min`, `max` and optional `unit`, `step` and `tolerance`. Check slider reachability. |
| Sequence | Use `kind` set to `order`, `prompt` and three to five `items` in their correct order. Optional `labels` name both ends. |

## After approval

Only after review, merge the additions and source lists into their target file. Place the new file in `live/`, replace the cover proposal with a packaged image path and credit, then run `bun run build:site`, `bun run review` and `TEST_SOCKETS=1 bun test`. This updates the web bundle, metadata, share images and native catalog. Test an invite and both clients. Publishing the Worker and distributing an iOS build are separate release steps.

For a partial release, retain the private review files. See the 2026-12-22 batch for a `sources/release.json` example. Its `newTopics` lists newly published quiz IDs. Its `entries` maps each released review ID to the target quiz, field and digest of the published entry. Draft validation checks the recorded items and reconstructs the original review without counting published additions twice.
