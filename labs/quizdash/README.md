# Quizdash

[Quizdash](https://quizdash.designedbyalok.com/) is a standalone real-time trivia game in the Portfolio labs directory. It runs separately from Astro and Guesswork.

## Play locally

Run `bun start` from this directory and visit [localhost:3220](http://localhost:3220). Use `PORT=3221 bun start` to change the port. The runtime uses Bun and local assets only. For server hot reload, run `bun run dev`.

- **Play now** queues two live players for seven mixed questions. Only players using the same server, topic and match length can meet. A waiting player can switch to the clearly identified bot.
- **Invite friend** creates a mixed room. Share the link or enter the five-character code using **Join game**. The countdown starts on join. A local server only works on a reachable local network. If multiple network interfaces exist, open the correct LAN URL from the server output before sharing.
- **Pick a topic** for a focused match of 5, 7 or 10 questions against a live opponent, a friend or Dash.
- Tap to answer or use keys 1–4. The server accepts one answer per player in ten seconds. First correct arrival earns one point. The other player can still answer for XP. Scores tied after the last question stay tied.
- Every correct answer earns 10 XP for its topic, plus 5 XP for winning the point. Each 100 XP adds a level. Finish the game to record progress. The profile, topic statistics and last 50 matches are local to this browser and origin. Clearing site data clears them.

## Implementation and tests

`src/arena.ts` runs the match clock, matchmaking, private room codes, answer visibility, scoring and rematches. `src/questions.ts` contains 180 English questions, each with the correct option first at authoring time. The server shuffles choices before sending them. Direct rematches avoid the previous set.

`server.ts` serves local files and WebSockets. `worker.ts` uses a Cloudflare Durable Object for a shared live queue. Rooms are in memory. Deploying or restarting interrupts live games. The client can reclaim an active seat for 15 seconds after a dropped socket while the page remains open. Waiting rooms expire after ten minutes and finished rooms after five. The casual rules use server arrival time, so connection latency can affect close finishes. There are no accounts, cloud saves, public leaderboards or persistent matchmaking records.

- `bun test` runs deterministic game tests.
- `TEST_SOCKETS=1 bun test` also runs an end-to-end duel between two WebSocket clients on a temporary port.
- Native apps connect with a device session from `POST /api/session` instead of the same-origin check. [PROTOCOL.md](PROTOCOL.md) describes sessions, the content catalog at `/content/v1/catalog.json`, every socket message and the free-plan limits the design must respect. Accounts (Sign in with Apple, PROTOCOL.md section 5) are in the same D1 database: `wrangler d1 migrations apply quizdash --remote` creates both tables. Async challenges (see PROTOCOL.md section 4) store their state in Cloudflare D1. Before the first deploy, run `wrangler d1 create quizdash`, put the returned id in `wrangler.toml`, then run `wrangler d1 migrations apply quizdash --remote`. Locally, the Bun server uses SQLite through `src/sqlite.ts` with the same migrations. Set `CHALLENGES_DB=.data/challenges.sqlite` to keep challenges between restarts, and a fixed `SESSION_SECRET` so app sessions keep the same device. The Worker also serves `/.well-known/apple-app-site-association`, which lets invite links open the iOS app or its App Clip. The iOS app is in [ios/](ios/README.md). Set the signing key once with `wrangler secret put SESSION_SECRET`, or put `SESSION_SECRET=…` in an untracked `.dev.vars` file for `bun run cf:dev`. Without it the website still works and the session endpoint returns 503. The local Bun server uses a random key unless `SESSION_SECRET` is set.
- `bun install --frozen-lockfile` installs Wrangler. Run `bun run cf:dev` to use the Cloudflare emulator, or `bun run cf:deploy --dry-run` to check the bundle without publishing. The configuration uses a separate quizdash Worker. The Worker serves `quizdash.designedbyalok.com`. Running `bun run cf:deploy` regenerates HTML and publishes the Worker and public files to that domain.

The nine illustrations and two mascot portraits are locally packaged WebP assets. Geist and Lucide licenses are in `public/`. Web Audio synthesizes interaction cues in the browser. The game does not require an ElevenLabs account or API key. Reduced motion follows the device setting.

## Publishing and regression checks

- Edit the game lobby in `public/lobby.js` and topic examples and metadata in `scripts/site.ts`. Run `bun run build:site` before testing. This writes the initial lobby HTML, the nine topic guides, robots.txt and the sitemap. Keep private game links out of the sitemap.
- Run `bun run build:brand` to regenerate the 1200 × 630 share card and install icons from local art using the portfolio graphics dependencies.
- Run `TEST_LIVE=1 bun test` after a release to verify all canonical pages, guide links, metadata, share image and a five-question private duel on the published server. No public queue or real player is used.
- The Edge to Edge assets are adapted from Alok Kumar’s portfolio skill. Update the source and the game copies together. Verify Safari with toolbars expanded, the installed web app, Android, iPad split view, both orientations, pinch zoom, reduced motion and the on-screen keyboard. The normal lobby scrolls. The match uses the immersive layout and an inner scroll area for small screens.

## Research and design

[Glu’s shutdown notice](https://glumobile.helpshift.com/hc/en/94-quizup/faq/9680-quizup-has-been-discontinued/) dates QuizUp’s closure to March 22, 2021. [KMUW’s 2014 review](https://www.kmuw.org/your-move/2014-03-13/show-off-your-knowledge-in-quizup) describes seven-question challenges, friend and random matches, and separate topic XP. [Children and Media Australia](https://childrenandmedia.org.au/app-reviews/apps/quizup) documents a ten-second response window. [TechSpot](https://www.techspot.com/news/55926-popular-trivia-game-quizup-now-available-on-android.html) describes weighted scoring with a double-value finale. Quizdash uses one point for each question, so the score directly counts questions won.

- [Linear Mobile on iOS](https://mobbin.com/screens/c867a56f-68c4-4f57-a217-444f47eead5c) and [Cosmos on iOS](https://mobbin.com/screens/f6ddbf9e-ae52-4fbd-bbdb-7e09e2db7137) informed the floating navigation and image-led topic browser.
- [Mercury on the web](https://mobbin.com/screens/fa7bec0e-b6aa-48cf-8f1a-2dd89a1c7601) and [ChatGPT on the web](https://mobbin.com/screens/fc303bbc-5d5f-4ffc-b3ce-065abc9693bc) informed compact secondary actions and spacing around the main task.
- [Flighty’s Live Activities](https://flighty.com/help/live-activities-widgets) informed the glanceable timer and score display. [Pool’s product description](https://apps.apple.com/us/app/pool-the-screenshot-app/id6752956163) suggested putting search directly beside the collection.
