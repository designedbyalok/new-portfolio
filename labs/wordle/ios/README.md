# Guesswork for iOS

A native SwiftUI client for the Guesswork server in the folder above. Every mode (solo, the Daily Thread, pass and play, online rooms, random match, The Insider) is played through that server, so the app holds no word list and no rules.

## Run it

1. Start the local server from `labs/wordle` on the port the debug build expects:

   ```bash
   PORT=3210 bun --hot server.ts
   ```

2. Open `Guesswork.xcodeproj`, pick an iPhone simulator and run the `Guesswork` scheme. Debug builds connect to `http://localhost:3210`. Release builds connect to `https://guesswork.designedbyalok.com`.

To run on a phone, set your team under Signing & Capabilities and point `GW_SERVER_URL` (Debug) at your Mac's LAN address.

## Links

`https://guesswork.designedbyalok.com/?room=CODE` joins a room and `/?play=daily` opens today's thread. For testing, the same links work after `guesswork://`:

```bash
xcrun simctl openurl booted "guesswork://play?room=ABC123"
```

Real `https` links only open the app once the domain serves an `apple-app-site-association` file and the app has the Associated Domains entitlement. Neither is set up yet.

## Two looks

The app has the web game's two looks, and you can change between them at any time. The game, the rooms and your progress are the same in both.

- **Paper** ("Quiet and simple"): warm paper, flat tiles that flip, a deck of clue cards.
- **Playground** ("A world with Hunch"): a meadow behind every screen, day in light mode and night in dark. Guesses are floors of letter blocks in a tower, the keyboard is a set of keycaps, and Hunch, a purple block with a face, stands on top and reacts to how you are doing. Rounds earn XP; levels bring him hats. Tap the sun or the moon to turn the sky.

New installs start in Playground. The switch is two cards at the top of the Profile tab and at the top of the in-game settings (the Menu in Playground). Choosing the other one folds the whole app across: a wall of tiles covers the screen, turns over into the new look and lifts. With Reduce Motion it is a quarter-second cross-fade.

Stored on this device only, and not synced to an account yet: the look, the background sound setting and its volume, and Hunch's XP, level and hat (`gw_hunch`).

## Accounts

Signing in is optional; guests can play everything. An account keeps the name, solo stats and Daily Thread results in step across devices (`/api/account/progress`). The server side is described in `../README.md`.

- **Email code** works locally with no setup: Debug builds show the code the local server returns.
- **Sign in with Apple** needs the capability on the `com.designedbyalok.guesswork` App ID (automatic signing adds it) and an Apple Account on the simulator or phone.
- **Google** needs `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` on the server and the redirect URI registered.

Sign Out and Delete Account are in Profile.

## How it is put together

- `Net/Protocol.swift`: the wire types, mirrored from `src/engine.ts`. `Net/GameAPI.swift`: the routes. `Net/RoomSocket.swift`: one WebSocket per online room.
- `Game/GameModel.swift`: one room on screen. It renders server state, sends actions over HTTP, sequences the tile reveal and reconnects a dropped socket.
- `Game/Router.swift`: tabs, the game on screen, invite links.
- `Game/Stores.swift`: name and preferences, solo stats, daily results and streak, saved room seats.
- `Net/SessionStore.swift`, `Net/AccountStore.swift`: the account session (Keychain) and progress sync.
- `Game/FX.swift`, `SoundBoard.swift`, `Haptics.swift`: the web game's tones, synthesized, with matching Core Haptics patterns. Three bigger moments (a solved word, a finished thread, an opponent found) play short clips made with ElevenLabs, bundled in `Resources/Sounds`; the app needs no ElevenLabs account or key.
- `Game/KeyClicks.swift`, `Game/Ambience.swift`: Playground's sound. Each key plays its own slice of `Resources/Sounds/keys.wav`, and the meadow's background (wind, birds and a music box by day, crickets and an owl by night) is generated in the app.
- `Game/HunchStore.swift`, `Game/HunchBrain.swift`: Hunch's XP, levels and hats, and what he says and does in answer to the game.
- `Views/Theme.swift`: the two looks' colours, type and motion behind one set of names, chosen by `Profile.look`. IBM Plex Sans, Averia Serif Libre and JetBrains Mono (Paper) and Fredoka (Playground) are bundled from `Resources/Fonts` (OFL). `Views/PlayStyle.swift`: Playground's thick-edged buttons, cards and letter blocks.
- `Views/`: Home, setup sheets, the game screen, board, keyboard, clue cards, round-end sheets, stats, profile, help, welcome and the share card. Each draws itself for the look that is on; the share card is always Paper's.
- `Views/Play/`: what only Playground has. `WorldScene` (the meadow), `SkyButton` (the sun and moon), `HunchView`, `HunchBubble` and `HatsSheet` (Hunch, his speech bubble, his hats and the level pill), `TowerView` and `KeyCap` (the block tower and the keycaps), `Sparks`, `PlayCard` (the bottom card that stands in for a sheet and leaves the scene in view), `PlayGameChrome` (the small pieces the game screen floats over the scene), `LookPicker` (the two look cards) and `LookFold` (the fold between looks).

`node scripts/make-icon.mjs` redraws the app icon, `node scripts/make-launch.mjs` the launch screen mark, and `node scripts/make-fonts.mjs` rebuilds the fonts from the repo's `@fontsource` packages.

Layout and interaction follow references gathered from Mobbin (Apple News puzzles, Duolingo, Quizlet, PlayStation, Abode, LinkedIn games); colour and type stay with the web game.

## Credits

Playground's keyboard sounds are trimmed recordings from [Mechvibes](https://mechvibes.com) by Hai Nguyen, used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The app shows this credit in Profile and, in Playground, in How to play; see also `Resources/Sounds/CREDITS.txt`.

## Not built yet

Universal links, push notifications for your turn, offline play, and recovering a Daily Thread whose room expired after six idle hours (it restarts from the first word).
