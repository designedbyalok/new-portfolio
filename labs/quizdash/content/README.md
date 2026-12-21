# Quizdash library

## Monday review

The weekly Codex task prepares a dated batch at 10 AM India time on this device. It stops for Alok’s review. Check other pending folders before choosing a quiz. Rotate categories, avoid repeating facts across quizzes, and keep each batch self-contained in `content/drafts/YYYY-MM-DD/`. Never put drafts or answer keys inside `public/`.

From `labs/quizdash`, use `bun run check:draft content/drafts/YYYY-MM-DD` to check the combined library without changing the playable version. Run `bun run review content/drafts/YYYY-MM-DD` to write `review.html` in that folder. Share the local review path, three examples and the sources. Run `bun run review` with no folder to review the current build.

## What belongs in a batch

- Add one new `topic-id.json` containing at least 20 classic questions, plus optional special rounds. Use `live/ted-lasso.json` or `live/flags.json` as a model. Keep the ID stable because links and progression use it. Include a short title, category, color, intro, two warm-ups and HTTPS sources. Set `spoilers` for material that should only appear when requested.
- Add a file named after an existing quiz containing `{"extends":"science","sources":["https://science.nasa.gov/"],"questions":[]}` with at least ten additional entries. Include real sources for those answers. Document which facts each source supports and any time limits in a neighboring Markdown file.
- Provide a `coverConcept` for each new draft. Use a simple focal point and a quiet lower band for the title. A landscape cover uses a 2:1 composition and `landscape: true`. Existing images must have a local `cover` path and `credit`. Use original artwork or document the license, attribution, URL, permitted uses and acquisition date for licensed work. For factual imagery use verified sources. Flag illustrations come from [flag-icons](https://github.com/lipis/flag-icons) with the license in `public`.
- Write original prompts that players can read in ten seconds. Verify the answer and eliminate ambiguous alternatives. Avoid unqualified current office holders or standings. Check spoilers and duplication by meaning as well as wording. Nine legacy packs still need source backfill. The automated checks validate structure and detect duplicates, without certifying the underlying facts.

## Entries

| Format | Authoring rule |
| --- | --- |
| Multiple choice | Use an array containing the prompt, correct answer, then three plausible alternatives. |
| Picture | Use `prompt`, `options` in the same order, `image` and descriptive `alt`. Avoid filenames or descriptions that give away the answer. |
| True or false | Use `kind` set to `truefalse`, `prompt` and a boolean `answer`. |
| Estimate | Use `kind` set to `estimate`, `prompt`, numeric `answer`, `min`, `max` and optional `unit`, `step` and `tolerance`. Check slider reachability. |
| Sequence | Use `kind` set to `order`, `prompt` and three to five `items` in their correct order. Optional `labels` name both ends. |

## After approval

Only after review, merge the additions and source lists into their target file. Place the new file in `live/`, replace the cover proposal with a packaged image path and credit, then run `bun run build:site`, `bun run review` and `TEST_SOCKETS=1 bun test`. This updates the web bundle, metadata, share images and native catalog. Test an invite and both clients. Publishing the Worker and distributing an iOS build are separate release steps.
