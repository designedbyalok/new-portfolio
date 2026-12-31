# Logo quiz

Logos is a category: the word quiz `logos`, and 13 topics that show brand logos (`*-logos`).

## Switching the pictures off

`LOGO_PICTURES` in `src/logo-pictures.ts` has one switch for web and one for iPhone. After changing it:

1. Run `bun run build:site` and `bun scripts/ios-art.ts`, then deploy.
2. Build the iPhone app again too, because it carries its own copy of the topic list.

A platform that is off does not list the topics, and the server refuses to start or join a game in them from there. Mixed games and the Daily Quiz are shared by both platforms, so they only use logo pictures while both switches are on. The word quiz stays either way. Installed iPhone apps read the topic list from the live site, so a deploy changes them at once.

To remove one logo, take its question out of `content/live/<topic>.json` and delete its picture.

## What is live and what is not

All 13 topics have at least 40 easy choice questions (`tests/difficulty.test.ts`) and are in `content/live/`. Food and Drink, Gaming, and TV, Music and News only just pass (42, 40 and 40), so count again before taking easy questions out of them.

`content/logos-waiting/` lists the 48 logos that Wikimedia Commons first refused to send. They were added on 31 December 2026, so nothing is waiting. Commons limits original files to a few every ten minutes; ready-made thumbnails (250, 330 or 500 pixels wide) are not limited that way. To add more logos later:

1. `node scripts/fetch-logos.mjs get content/logos-waiting`
2. Look at every picture and fill in `.data/logos/marks.json`.
3. `node scripts/fetch-logos.mjs merge content/logos-waiting`, then `bun run build:site` and `bun scripts/ios-art.ts`.

## Covers

Each topic has its own crayon cover in `crayons/logos.html`, with no real brand on it. After changing one, run the crayons skill's `port.py`, then `bun scripts/tiles.ts <topic>` and `bun scripts/cards.ts <topic>`.

## Pictures from Wikimedia Commons

`scripts/fetch-logos.mjs` fetches them and explains its steps at the top. Every picture is looked at before it is merged. Never draw, trace or recolour a logo to fill a gap: leave the question out.

`content/logo-credits.json` lists the licence and source of every picture whose source names one. `scripts/credits.ts` turns it into the page at `/credits/`, linked from the settings on web and iPhone. When a logo is taken out, take its credit out too. `content/logo-marks.json` holds the verdict on each fetched picture.

## Before it goes out

- A lawyer's look at the wording of the notice (`scripts/credits.ts`, and `CreditsPage` in `ProfilePage.swift`). Requests to remove a logo go to designedbyalok@gmail.com.
- A yes from Alok for the live question import, the deploy and the App Store submission, each on its own.
- No brand logo in the app icon, store screenshots, topic covers, share pictures or ads.
