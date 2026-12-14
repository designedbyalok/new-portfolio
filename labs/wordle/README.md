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
