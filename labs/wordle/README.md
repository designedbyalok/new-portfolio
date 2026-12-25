# Guesswork

A turn-based word game for one to eight players: solo, shareable online rooms,
or pass-and-play on one screen. Unlimited attempts, a 4 → 8 letter ladder and
three tiers of hints. Styled in the designedbyalok.com design language.

It runs as its own app on a subdomain so it never affects the portfolio build;
the portfolio's `/ideas` page only links to it (`PUBLIC_GUESSWORK_URL`).

## Develop

```bash
bun install      # dialkit is a dev dependency for the tuning panel
bun run dev      # http://localhost:3000 (the portfolio's launch config uses 3210)
bun test
```

On localhost a DialKit panel (bottom-left) tunes flip/sheet timing, tile size
and the brand gradient live via CSS variables. Add `?tune` to force it on.

## Deploy to guesswork.designedbyalok.com

Production runs on Cloudflare's free Workers plan (`worker.ts`, `wrangler.toml`).
Static files are served as Workers assets; `/api/*` and `/ws` go to one Durable
Object that runs the same `GameApi` (`src/api.ts`) as the local Bun server and
saves every changed room to its SQLite storage, so restarts never lose a game.

```bash
npx wrangler login   # once
npm run cf:dev       # local, on Cloudflare's runtime (port 8787)
npm run cf:deploy    # copies glimm into public/vendor, then deploys
```

Free plan limits to keep in mind: 100,000 requests a day (resets at 00:00 UTC;
over the limit, requests fail rather than bill) and 5 GB of Durable Object
storage. Idle rooms are cleared after six hours by an alarm.

`server.ts` (Bun) is for local development; the old Fly.io and Docker files are
kept in case the game ever needs a regular server again.

## Accounts

Optional sign-in for the iOS app, so a name, streak and stats follow a person
between devices. Rooms don't use it. The code is `src/auth.ts` (routes),
`src/accounts.ts`, `src/session.ts`, `src/auth-email.ts` and `src/db.ts`; it
stores a few rows in the same Durable Object's SQLite tables (`bun:sqlite`
locally), with no D1, no extra bindings and no auth library.

Routes (JSON; errors are `{ error, code }`; signed-in calls send
`Authorization: Bearer <token>`):

- `POST /api/session`: an optional guest session
- `POST /api/auth/apple`: Sign in with Apple, from the app's identity token
- `POST /api/auth/email/code`, `POST /api/auth/email/verify`: a 6-digit code by email, no password
- `GET /api/auth/google`, `GET /api/auth/callback/google`, `POST /api/auth/exchange`: Google, handed back to the app at `guesswork://signin`
- `POST /api/auth/refresh`: a fresh 30-day session
- `GET`, `PUT`, `DELETE /api/me`: the account, its name, and deleting it
- `GET`, `PUT /api/account/progress`: synced stats and daily results (merged on the server)

Works locally with no setup (`bun run dev`): sessions, `/api/me`, progress and
deleting an account. The session secret is made for you (kept in
`DATA_DIR/auth-secret` when `DATA_DIR` is set, otherwise new each start, like
the in-memory accounts). Email codes are printed to the server console and
returned as `devCode` instead of being sent. Apple tokens are checked against
Apple's public keys, which needs only internet access. Google answers
`guesswork://signin?error=unavailable` until its two values are set. For
`npm run cf:dev`, put `AUTH_DEV_CODES=1` in `.dev.vars` to get the same
`devCode` behaviour.

Production needs:

- Worker secrets (`npx wrangler secret put <NAME>`): `RESEND_API_KEY`,
  `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and optionally `SESSION_SECRET`
  (without it the object makes one and keeps it in its storage). Never set
  `AUTH_DEV_CODES` in production: it puts sign-in codes in the reply.
- Resend: `designedbyalok.com` as a verified sending domain and a sending-only
  key; mail comes from `accounts@designedbyalok.com`. Without the key, the
  email route answers `EMAIL_UNAVAILABLE`.
- Google Cloud console: an OAuth "Web application" client with the redirect
  URIs `https://guesswork.designedbyalok.com/api/auth/callback/google` and
  `http://localhost:3000/api/auth/callback/google`, and a consent screen with
  an app name and privacy link.
- Apple developer account: the Sign in with Apple capability on the App ID
  `com.designedbyalok.guesswork` (the server accepts only that audience). No
  Services ID, key or server secret.

## The world, the keyboard and the glove

Every guess is a floor of a tower, and the whole interface sits over one 3D scene.

- `client/` is the 3D part (Three.js): `world.js` (sky, scenery, blocks, camera, the hopping reveal),
  `hunch.js` (the character and hats) and `hand.js` (the glove). `bun run build:play` bundles it to
  `public/vendor/play.js`, which loads after the first screen. Without WebGL the flat board is used.
  The scenery is lively on menus and wins, and quiet during a round.
- `public/buddy.js` is Hunch's behaviour: what he says, the scene above each sheet, levels and hats.
- `public/keys.js` is the mechanical keyboard. Key presses in `public/sounds/keys.wav` are keyboard
  sounds from [Mechvibes](https://mechvibes.com) by Hai Nguyen,
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), cut by `scripts/make-key-sounds.py`. The
  cap-pull and cap-snap are synthesised.
- `public/play.css` (colours, type, keyboard) and `public/world.css` (layout over the scene) load after
  `styles.css`.

### Paper and Playground

One game, two looks. Playground (`public/`) is the 3D world at `/`; Paper
(`public/paper/`) is the flat version at `/paper/`. They use the same server, rooms,
words and saved progress, so a player can change mid-round, and friends in one room can
each use their own. `public/look.js` is loaded by both: it holds the folding
transition, the cards in the menu and Hunch's one-time peek. A short script at the top
of `public/index.html` picks the look: your last choice, Paper for anyone who played
before Playground existed, and Playground for everyone else if the device has WebGL.
Always share `/` links, never `/paper/`. Rule changes belong in `src/`; a fix to
`app.js` may be needed in both folders.

### iPhone: behind Safari's bars

From iOS 26, Safari draws its status bar and toolbar over the page, but covers
`position: fixed` content there with a flat colour. So on iPhones nothing that
touches an edge is fixed: `Look.park()` adds `<html class="under">`, makes the page
slightly taller than the screen, parks it at 100px and locks it, and the world
(`gwBleed`), panels, sheets and keyboard run past both ends. The styles are at the end of
`world.css` and `paper/styles.css`; a new `position: fixed` element that touches an edge
must be added to the list in each. View transitions can't reach behind the bars, so
they're skipped there. Test in the iOS Simulator; browser emulators don't show any of it.

Other iPhone browsers (Dia, Arc and so on) share Safari's engine but change the size of
their bars, or shrink the page for the keyboard, sometimes without a `resize` event. So
`park()` measures a pinned box and checks it again all the time; use `--uh` (or
`window.gwHeight`) for heights there, never `innerHeight` or `dvh`. While the on-screen
keyboard is open, `<html class="typing">` trims the setup to the field and its button.

### Words

`npm run build:words` writes `data/puzzles.json` (the answers) and
`data/dictionary.json` (what counts as a guess). Guesses come from the system word
list, [SCOWL](http://wordlist.aspell.net/) through `wordlist-english`, and
`word-list`; the last two are dev dependencies and don't ship. Modern words, food and
places that those lists lack go in `scripts/wordbank_guesses.py`. They're never answers.

### Background sound

`public/ambience.js` plays a breeze, birds and soft keys by day, and crickets and
slower keys at night. It's written live from simple tones, so it never loops and
downloads nothing. It starts after the first tap (browsers require one), halves
during a round, stops when the tab is hidden, and has its own
switch and volume (in the menu, and beside Settings on wide screens), apart from the
game's effects.

### Icons and link preview

Big icons are 3D toys in `public/icons/3d`, modelled in `client/icons3d.js` (the turning toys on the cards use the same models; to photograph them, bundle it, open
it in a browser and save what `shoot(name)` returns). Small ones are
[Phosphor](https://phosphoricons.com) (MIT), placed into the page by `scripts/make-icons.mjs`.

`scripts/make-brand-assets.mjs` draws the app icons (Hunch's face). The link preview, `public/og.png`, is a
photo taken inside the world. To retake it, open the game locally in light mode and run this in the
console, then save the picture that opens:

```js
const { live } = await import("/buddy.js");
const row = (word, kinds) => [...word].map((ch, i) => [kinds[i], ch]);
const shot = live().postcard(1200, 630, [
  row("WORK", ["purple", "correct", "present", "correct"]),
  row("GUESS", ["correct", "purple", "present", "correct", "purple"]),
], { fill: 0.94, top: 0.05, floor: 0.93, friends: [
  { color: 1, x: -3.95, y: 1.75, balloon: "#3b8bff", s: 0.54 },
  { color: 2, x: 3.95, y: 2.1, balloon: "#ff5c8a", s: 0.54 },
] });
shot.toBlob((b) => open(URL.createObjectURL(b)));
```

Raise the `?v=` on the image address in `index.html` when it changes, so chat apps fetch the new one.
