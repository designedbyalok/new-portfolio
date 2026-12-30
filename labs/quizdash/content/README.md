# Quizdash library

## Monday review

The weekly Codex task prepares a dated batch at 10 AM India time on this device. It stops for Alok’s review. Check other pending folders before choosing a quiz. Rotate categories, avoid repeating facts across quizzes, and keep each batch self-contained in `content/drafts/YYYY-MM-DD/`. Never put drafts or answer keys inside `public/`. Learn is the one exception: see [Learn](#learn).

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

## Learn

`learn/library.json` holds every Learn path. To update it, replace the file with a newer library and run `bun run build:learn`. The script checks all paths, then writes one file per unit to `public/content/learn/v1/`, with an `index.json` that lists them. The number of paths is not fixed anywhere in code.

- **Visible paths:** `learn/visible.json` lists the paths to publish, in the order to show them. The rest are checked but never written to `public/`. Add a path there once its facts are reviewed.
- **Subjects:** `learn/subjects.json` groups the paths, so Yoga holds Yoga Basics, Name That Pose, Hatha Yoga, Texts and Philosophy, Body, Mind and Food, and Health, Teaching and Research. Each course has a level and a line about it. A course that isn't visible yet shows as Coming soon and can't be opened. A visible path missing from the file gets a subject of its own. A course's `title` replaces the one in the library, as Personal Finance does for Money Basics. A subject's `note` is the small print at the foot of its courses, such as "It is not medical advice".
- **Answers are public:** Learn has no clock, opponents or rankings, so its answers may sit in `public/`. This applies to nothing else.
- **Pictures:** Name That Pose uses `public/art/yoga-poses/001.webp` to `066.webp`. Every other picture is drawn in code in `crayons/learn/`, one file for each course, under its question id. The words and numbers in a drawing must match the question's `picture` text exactly, since players hear that text as the image description, and the drawing must not give away the answer. After a change run `bun scripts/drawings.ts` (add ids to export only those), then `bun scripts/art.ts`, `bun run build:learn`, `bun scripts/ios-learn.ts` and `bun scripts/site.ts`. The question returns once `public/art/learn/<question id>.webp` exists; until then a reserve question takes its place. Every course is fully drawn. A drawing may be a function of time, from 0 (the still picture) to 1 (back to the still picture). Its film is saved in `public/art/learn/form/`, and both apps play it twice, only after the answer. Give new drawings the detail of the real thing and one movement with a reason. `props.js` holds things used in more than one picture, and `people.js` draws people with the same body as the pose drawings.
- **Yoga poses:** drawings must be detailed and accurate: study detailed images of each pose first, and check hands, feet, joints and balance against them. How they are made is below.
- **Ids:** tell questions apart by `id`. Never reuse or change one, because players' progress refers to it.

### Learn rules

`public/learn.js` holds the rules and `tests/learn-rules.test.ts` checks each one. An idea is what one step teaches.

- **Step:** six questions in order, then each missed one once more at the end. Only first tries count. Two or more wrong makes the idea missed. Leaving early saves nothing.
- **Unit check:** eight questions from the unit and two from other units the player has begun, or ten from the unit if there are none. Every step is asked once before missed ideas get a second question. Eight right passes, and a pass is never lost. True or false questions are never used, since a guess is right half the time.
- **Next unit:** a passed check leads to the next unit in order whose check isn't passed, then round to the start of the course.
- **Reviews:** a missed idea returns after 1, 3, 7 and 21 days, one that was right after 7 and 21. Each gap runs from the day of the last review. A miss starts the short gaps again.
- **Challenges:** `bun run build:learn` also writes `content/learn/units.json`, the names the server uses for a challenge on a unit or course. `src/learn-deck.ts` picks the seven questions.
- **On a topic's page:** `content/learn/topics.json` says which match topics lead to a course (`path:`) or a subject (`subject:`). A course that isn't visible shows nothing.
- **On Home:** one suggestion for someone who has begun a course: ideas to review first, then the next step. It goes away after 14 days without a lesson, and Home then has no more than five suggestions with it.
- **Learned:** right once, then right again on a later day, in a step, check or review. A learned idea stays learned, but still returns if it is missed.
- **Questions:** checks and reviews use the reserve first, then the step's own questions, then whichever was asked longest ago.
- **Ways in:** New to This shows the scene and Know the Basics skips it. Test Me opens with the unit check, then only the steps it showed were missed.

### Yoga poses

The 66 poses are drawn in code in `crayons/poses/`: one body with fixed proportions, posed by its joints. Each entry lists its stages, from a starting position to the finished pose, and the photo it was checked against (`seen`). The photos are for reference only and are never published. Three have no photo and follow the library's written notes: Puppy Pose (040), Happy Baby (053) and Legs Up the Wall (055).
After a change run `bun scripts/poses.ts` (add numbers to export only those), then `bun scripts/art.ts`, `bun run build:learn`, `bun scripts/ios-learn.ts` and `bun scripts/site.ts`. In `public/art/yoga-poses/`, `<n>.webp` is the finished pose, `form/<n>.webp` is the film of it forming (frames stacked top to bottom) and `cut/<n>.webp` is the figure alone. `web/pose.jsx` plays the film on hover and once after an answer, never with reduced motion.

The match topic Name That Pose (`live/yoga-poses.json`, in Lifestyle) uses the same 66 drawings, so changing one changes both. Its cover is the wooden figure in `crayons/lifestyle.html`.

### Learn screens (web)

`web/learn.jsx` draws them, `web/lesson.js` plays one run and `public/app.js` opens and saves it. The addresses are
`/?view=learn`, `/?subject=yoga`, `/?path=poses` and `/?unit=poses1`, which opens the path's map at that unit. A subject with one course opens its map directly. Each path keeps its own way in (New to This, Know the Basics, Test Me).
A new path needs no code: it appears once it is in `visible.json`. Give it colours, a drawing and a picture for each unit (a topic's drawing, or a pose listed in `cut` in `scripts/poses.ts`) in `looks` in `web/learn.jsx`, and in `LearnLook` in the iPhone app. Then run `bun scripts/ios-learn.ts`, which gives the iPhone app the new list.
A finished run counts for the days in a row and earns no XP.

Passing the last unit check of a course ends on Course finished and gives its medal, kept in `earned` as `course-<id>.1`. It earns no XP. The rule is `courseProgress` and `giveCourses` in
`public/awards.js`, and `CourseAward` on iPhone. The medals are drawn in `crayons/detailed/medals.js`: a new course needs an entry in `looks` there, then `bun scripts/medals.ts`, `bun scripts/art.ts`,
`bun run build:learn` (which also writes `learn/courses.json`), `bun scripts/ios-learn.ts` and `bun scripts/site.ts`.

Progress is saved in the browser first. For signed-in players `web/learn-sync.js` then shares it with the account through
`src/learn-sync.ts` and the `learn` table, one row per player and path. Merging is in `public/learn.js`: the last day an idea was asked decides,
a miss wins a tie, and nothing learned, done or passed is lost. Ids must nest (`maths`, `maths1`, `maths1.2`, `maths1.2.3`), because saved progress finds its path from the id.

## Backgrounds behind results, invitations and countdowns

`crayons/backdrops/art.js` draws them and `bun scripts/backdrops.ts [name ...]` renders them with Blender for the web and the iPhone app; then run `bun scripts/art.ts` and `bun scripts/site.ts`.
They are simple, hazy pastel crayon with no outlines, in greys that become lighter or darker shades of whatever colour the page is.

| Scene | Where |
|---|---|
| `fair` | a win, or a high score |
| `kites` | a draw, a middling score, or a challenge just sent |
| `dusk` | a loss, or a low score |
| `summit` | the end of a Learn step or unit check |
| `beams`, `curtain`, `valance` | Course finished |
| `letter` | someone challenged you, and waiting for a friend to join |
| `start`, `gate` | countdowns; `gate` has no word, for Solo, where the bird stands in front of it |
| `lights` | the party lobby and party result |

Web: `Scenery`, `Footing` and `Theatre` in `web/ui.jsx`. iPhone: `Setting` in `Scenery.swift`.
