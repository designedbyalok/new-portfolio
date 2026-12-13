# Guesswork

A turn-based word game for one to eight players — solo, shareable online rooms,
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

The server keeps rooms in memory and holds WebSockets, so it needs a
long-running host (not Vercel functions). Fly.io config is included:

```bash
fly launch --no-deploy --copy-config
fly deploy
fly certs add guesswork.designedbyalok.com
```

Then add the CNAME that `fly certs show guesswork.designedbyalok.com` prints at
your DNS provider. Any Docker host works too (Railway, Render): build the
`Dockerfile` and expose port 8080 with WebSockets enabled. Run a single
instance — rooms are not shared across machines.
