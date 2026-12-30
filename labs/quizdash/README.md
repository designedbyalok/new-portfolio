# Quizdash

[Quizdash](https://quizdash.designedbyalok.com/) is a standalone real-time trivia game in the Portfolio labs directory. It runs separately from Astro and Guesswork.

## Play locally

Run `bun start` from this directory and visit [localhost:3220](http://localhost:3220). Use `PORT=3221 bun start` to change the port. The runtime uses Bun and local assets only. For server hot reload, run `bun run dev`.

- **Quick match** queues two live players for seven mixed questions. Only players using the same server, topic and match length can meet. A waiting player can switch to the clearly identified bot.
- **Friend** creates a private room. Share the link, or enter the five-character code from the ticket button. The countdown starts on join. A local server only works on a reachable local network. If multiple network interfaces exist, open the correct LAN URL from the server output before sharing.
- **Open a topic** for a match of 5, 7 or 10 questions against a live opponent, a friend or Dash.
- **Challenge** plays the questions now and sends them to a friend for later. See [the protocol](PROTOCOL.md). A finished challenge earns 10 XP for each correct answer, times the daily run.
- Play solo on any topic: questions get harder after two right answers in a row and easier after a miss. It earns XP and counts for the streak and daily goals, not for rankings. Its clock can be switched off.
- Tap to answer or use keys 1–4 or A–D. Arrow keys answer true or false. The server accepts one answer per player before the question's clock runs out. Each question gets 10 to 33 seconds, from how much there is to read, its level and its kind (`TIME_BANDS` in `src/questions.ts`). Both players score for a correct answer: 20 points in the first tenth of the clock, one less each tenth after, down to 11. The last question counts double. Scores tied after the last question stay tied.
- Every correct answer earns 10 XP for its topic, plus 5 XP for being faster. Finishing a game on days in a row multiplies XP, from 1.2× on day two up to 2× from day six. Each 100 XP adds a level. Finish the game to record progress. Guests keep progress on the device. Sign in with Google or verified email to sync XP, saved quizzes and awards between the browser and iOS. The last 50 match reviews stay on the device.

## Reactions

Once you have answered, the smiley button sends the other player a ready-made message or face. The same row sits under the final score. **Mute theirs** hides what they send. Reactions are never stored.

## Appearance

The web game follows the iOS app: one home screen, a profile drawer behind the mascot, and full-screen topics and matches that stay dark in both modes. Phones, tablets (700px) and desktops (1000px) each have their own layout. Open the drawer and choose Your Dash for the mascot, headwear, glasses, background, title, name, sound and System, Light or Dark. Appearance stays on the device. Sunshine is the default palette. The background uses a low-resolution WebGL shader with a static gradient fallback when WebGL is unavailable or Reduce Motion is enabled.

A short splash plays once per visit. The page is already usable underneath, and any press clears it. With Reduce Motion it is shorter and only fades.

### Covers

TV and movies use vertical 2:3 covers. Everything else is a square tile. `node scripts/covers.mjs` crops the vertical covers in `public/art/covers` and the quick match art from our own wide art in `public/art`. Set the crop center in `public/lobby.js` and keep it in step with `ios/Quizdash/Views/Art.swift`.

A topic about one film or show has its real cover from TMDB, and one about a person their portrait. Topics about many titles are listed in `collections` in `public/lobby.js` and use our own drawings from `web/topic-art.js`. `web/shelves.js` sets how the long categories are grouped, and whether each group is cards, squares or a list. `bun --env-file=<your .env> scripts/fetch-posters.ts` needs `TMDB_API_KEY` and saves originals for the iOS app and lighter copies to `public/art/posters` for the web. Both folders stay out of git, because the repo is public and the studios own the art. Where a poster is missing, the web shows our own art. `wrangler deploy` uploads the folder if it is there, so a deploy from a fresh checkout has no posters until the script has run. TMDB's free API is for non-commercial use, and its credit in Settings must stay.

The iOS app uses the same mascot and a native mesh gradient. See [iOS design notes](ios/README.md#design) for the appearance controls.

## Parties and 2 against 2

A party is a room for 2 to 8 people with one code. The host starts each game and can switch a party of four to 2 against 2. The rules live with the other matches in `src/arena.ts`, and `web/party.jsx` draws the lobby, scores and results. Parties need no database change. See "Parties" in `PROTOCOL.md`.

## Rankings and the Daily Quiz

`src/rankings.ts` keeps points per player for each topic, week and all time. `src/daily-quiz.ts` deals the same seven questions to everyone each day. Both use D1 and need `migrations/0008_rankings.sql`, which must be applied before the Worker is deployed. Sections 6 and 7 of `PROTOCOL.md` describe the endpoints. Locally, `QD_PLACE=IN/Maharashtra/Pune` sets where the connection appears to be.

## Friends, blocks and reports

`src/friends.ts` keeps usernames, friends, blocks and reports in D1. It needs `migrations/0009_friends.sql` and, for friend streaks, `0010` to `0012`, which must be applied before the Worker is deployed. Section 8 of `PROTOCOL.md` describes the endpoints. Other players are named by an encrypted id from `src/ids.ts`, never by the id their data is stored under.

Read the reports players send with `bun scripts/reports.ts`, or `bun scripts/reports.ts --days 7`. It needs a signed-in wrangler, and the output contains private player ids. Reports are deleted after a year.

## Learn

The rules, content and screens are described in [the library](content/README.md). `src/learn-sync.ts` keeps signed-in players' progress in D1. It needs `migrations/0017_learn.sql`, which must be applied before the Worker is deployed, or deleting an account fails. Section 9 of `PROTOCOL.md` describes the endpoints. Guests' progress stays on their device until they sign in.

## Implementation and tests

`src/arena.ts` runs the match clock, matchmaking, private room codes, answer visibility, scoring and rematches. `src/questions.ts` builds decks from validated files in [the library](content/README.md). The server shuffles choices before sending them. Direct rematches avoid the previous set.

`server.ts` serves local files and WebSockets. `worker.ts` uses a Cloudflare Durable Object for a shared live queue. Rooms are in memory. Deploying or restarting interrupts live games. The client can reclaim an active seat for 15 seconds after a dropped socket while the page remains open. Waiting rooms expire after ten minutes and finished rooms after five. The casual rules use server arrival time, so connection latency can affect close finishes. The shared queue is transient. Account profiles and asynchronous challenges use SQLite locally and D1 on the Worker.

- `bun test` runs deterministic game tests.
- `TEST_SOCKETS=1 bun test` also runs an end-to-end duel between two WebSocket clients on a temporary port.
- See [the native app](ios/README.md) and [protocol](PROTOCOL.md). React components live in `web/`. `public/app.js` holds the state, navigation and match socket, and `web/duel.js` plays challenges. The home page is prerendered. Shared styles are in `public/styles.css`, the game’s in `public/game.css` and iPhone Safari’s in `public/parked.css`. The question bank stays on the server. Rebuild after source changes.
- Run `CHALLENGES_DB=.data/preview.sqlite bun start` for persistent preview accounts. Use a stable server-only `SESSION_SECRET` for sessions across restarts. Better Auth handles email and password on localhost or HTTPS. Native Apple and email identities stay separate. Guests can play without registration.
- The Google Auth Platform project is `quizdash-518404`. Both clients use the web OAuth client. Its registered callbacks are `http://localhost:3220/api/auth/callback/google` and `https://quizdash.designedbyalok.com/api/auth/callback/google`. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET` and `RESEND_API_KEY` as server secrets only. Keep preview and production session secrets separate. Never upload the entire local environment.
- The sending-only Resend key is restricted to `designedbyalok.com`. Verification and password reset codes expire after 10 minutes. The [privacy page](https://quizdash.designedbyalok.com/privacy/) is linked from the game and Google consent screen. Monitor the sender’s DNS status and delivery reports in Resend.
- Account tables use D1 migrations through `0004_auth.sql`. Use `bun test tests/identity.test.ts` for isolated email, Google callback, account linking and session revocation checks. No real emails are sent by those tests.
- `bun install --frozen-lockfile` installs Wrangler. Run `bun run cf:dev` to use the Cloudflare emulator, or `bun run cf:deploy --dry-run` to check the bundle without publishing. The configuration uses a separate quizdash Worker. The Worker serves `quizdash.designedbyalok.com`. Running `bun run cf:deploy` regenerates HTML and publishes the Worker and public files to that domain.

Art and awards are packaged locally. Geist and Lucide licenses are in `public/`. ElevenLabs clips for match start, victory and award unlocks play alongside synthetic cues. `bun run build:brand` makes the app icons, web icons and start-up Dash from his crayon drawing. The game does not require an ElevenLabs account or API key. Reduced motion follows the device setting.

Players earn things for Dash to wear with XP in a topic, a category or overall, and with days in a row. `public/looks.js` lists every item, where it sits and what earns it. Hats, glasses and backdrops are our own drawings in `web/bird-art.js`. After changing either, run `bun scripts/site.ts`, `bun scripts/shop.ts` and `bun scripts/ios-art.ts` to update the web and the app's copies.

## Publishing and regression checks

- Run `bun run build:site` to refresh the browser client, the iOS catalog, quiz guides, share previews, robots.txt and the sitemap. Follow the [weekly review workflow](content/README.md).
- `bun scripts/cards.ts` makes the share pictures (also part of `build:site`), and `bun scripts/cards.ts game` the one for the game. A topic about one show, film or person shows its category's drawing, because posters stay out of git.
- The older 3D pictures in `public/art`, which the crayon drawings replaced, are from Google's Noto Emoji (SIL Open Font License 1.1), listed in `content/noto-art.json`. `node scripts/noto-art.mjs` downloads them; run `bun run build:site` afterwards.

Lego and Indian states use two Wikimedia Commons pictures instead: `node scripts/commons-art.mjs`.
- Pictures in `public/art` are served with a fingerprint of their contents (`scripts/art.ts`, part of `build:site`), so browsers fetch a changed one straight after a deploy. Give new image tags `asset('art/…')` from `public/lobby.js`.
- Run `TEST_LIVE=1 bun test` after a release to verify all canonical pages, guide links, metadata, share image and a five-question private duel on the published server. No public queue or real player is used.
- The Edge to Edge assets are adapted from Alok Kumar’s portfolio skill. Update the source and the game copies together. Verify Safari with toolbars expanded, the installed web app, Android, iPad split view, both orientations, pinch zoom, reduced motion and the on-screen keyboard. On iPhone Safari every game screen uses the immersive layout: the page is parked and every screen scrolls inside `#root`. Elsewhere the window scrolls.

## Research and design

[Glu’s shutdown notice](https://glumobile.helpshift.com/hc/en/94-quizup/faq/9680-quizup-has-been-discontinued/) dates QuizUp’s closure to March 22, 2021. [KMUW’s 2014 review](https://www.kmuw.org/your-move/2014-03-13/show-off-your-knowledge-in-quizup) describes seven-question challenges, friend and random matches, and separate topic XP. [Children and Media Australia](https://childrenandmedia.org.au/app-reviews/apps/quizup) documents a ten-second response window. [TechSpot](https://www.techspot.com/news/55926-popular-trivia-game-quizup-now-available-on-android.html) describes weighted scoring with a double-value finale. Quizdash uses one point for each question, so the score directly counts questions won.

- [Linear Mobile on iOS](https://mobbin.com/screens/c867a56f-68c4-4f57-a217-444f47eead5c) and [Cosmos on iOS](https://mobbin.com/screens/f6ddbf9e-ae52-4fbd-bbdb-7e09e2db7137) informed the floating navigation and image-led topic browser.
- [Mercury on the web](https://mobbin.com/screens/fa7bec0e-b6aa-48cf-8f1a-2dd89a1c7601) and [ChatGPT on the web](https://mobbin.com/screens/fc303bbc-5d5f-4ffc-b3ce-065abc9693bc) informed compact secondary actions and spacing around the main task.
- [Flighty’s Live Activities](https://flighty.com/help/live-activities-widgets) informed the glanceable timer and score display. [Pool’s product description](https://apps.apple.com/us/app/pool-the-screenshot-app/id6752956163) suggested putting search directly beside the collection.
