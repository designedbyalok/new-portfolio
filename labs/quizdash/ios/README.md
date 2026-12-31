# Quizdash for iOS

A native SwiftUI client for the Quizdash server in the folder above. It speaks the protocol in [../PROTOCOL.md](../PROTOCOL.md) and stays within the server's Cloudflare free-plan budget.

## Run it

1. Start the local server from `labs/quizdash` on the port the debug build expects:

   ```bash
   PORT=3220 bun start
   ```

2. Open `Quizdash.xcodeproj` in Xcode, pick an iPhone simulator and run the `Quizdash` scheme. Debug builds connect to `http://localhost:3220`. Release builds connect to `https://quizdash.designedbyalok.com`. Local and live player databases are separate.

To run on a physical device, set your team under Signing & Capabilities. Phone builds use the live site in Debug and Release, so installing a new build keeps you signed in. To test against your Mac instead, pass `QD_SERVER_URL=http://<your Mac>:3220` to `xcodebuild`. That is a separate server with its own accounts, so you will be signed out in that build and signed in again in the next normal one.

## Invite links and the App Clip

The links the game already shares open the app when it is installed, and the App Clip when it is not:

- `https://quizdash.designedbyalok.com/quiz/flags/?room=ABCDE&n=7` joins a private room.
- `https://quizdash.designedbyalok.com/?room=ABCDE` joins a mixed-topic room.
- `https://quizdash.designedbyalok.com/quiz/flags/?play=1&n=7` (a shared score) opens that topic.

Other pages on the site stay in the browser. `Game/Invite.swift` reads the links. The server's `/.well-known/apple-app-site-association` (`src/applinks.ts`) tells iOS which links belong to the app and the clip.

The `QuizdashClip` target compiles the same sources with the `APPCLIP` flag. It shows the invite, asks for a name, plays the match and then offers the full app. It is about 4 MB.

**Testing:** the app also accepts `quizdash://quiz/flags?room=ABCDE`, for example with `xcrun simctl openurl booted "quizdash://quiz/flags?room=ABCDE"`. Run the `QuizdashClip` scheme to start the clip with the invite set in the scheme's `_XCAppClipURL` variable. Real `https` links only open the app on a device, after the association file is live on the domain.

**Before release:**
- Deploy the Worker so the association file is live.
- In the Apple Developer account, check that App IDs `com.designedbyalok.quizdash` and `com.designedbyalok.quizdash.Clip` have Associated Domains. Xcode's automatic signing usually adds it.
- In App Store Connect, set up the default App Clip experience with the header image, subtitle and Open action. Add an advanced experience for the `https://quizdash.designedbyalok.com/quiz/` prefix so invites from Messages show the clip card.
- After the app has an App Store ID, add a Smart App Banner to the web pages.

The team ID `XLXN7ZG58J` is set in the project and in `src/applinks.ts`. Change both if the app ships under another team.

## Async challenges

Topic sheets have **Challenge a friend**: you play now, then share a link. Your friend gets the same questions, ten seconds each, whenever they open it. While you wait in the live queue, **Play an async match** plays against the next person who picks that topic. The lobby lists your challenges with "Your turn", "Waiting" or the result. `Net/ChallengeAPI.swift` is the client, `Game/ChallengeModel.swift` runs a play-through and `Views/ChallengeView.swift` draws it. A passed Learn check and a finished course have the same button, with seven questions from that unit or course. A challenge you leave partway can be continued from the lobby. Questions you missed while away count as unanswered.

## Parties and 2 against 2

`Views/PartyViews.swift` draws every phase of a party. `MatchView` hands over to it when `state.isParty`. Places, teams and the two-sided copy kept in history are in `Net/Protocol.swift`.

## Rankings and the Daily Quiz

`Net/RankingAPI.swift` is the client and `Views/RankingsView.swift` draws the boards and the place sheet. The Daily Quiz is a `ChallengeLaunch.daily`: it plays through `ChallengeModel` and `ChallengeView`, with its own first and last screens in `Views/DailyQuizViews.swift`.

## Friends

`Net/FriendsAPI.swift` holds the client and `FriendStore`, which every screen shares. `Views/FriendsView.swift` draws the Friends screen, the player sheet (add, challenge, remove, report, block) and the row under a finished match. Friend links open as `/?friend=<code>`, or `quizdash://home?friend=<code>` for testing. The App Clip leaves friends out.

## Learn

The Learn tab has the same subjects, courses, steps, unit checks and reviews as the web. The App Clip leaves it out.

- **Rules:** the app runs the web's own code (`public/learn.js` and `web/lesson.js`) in JavaScriptCore, so the two never differ. `web/ios-learn.js` is the way in, and `Game/LearnStore.swift` calls it.
- **After a change** to those files or the library, run `bun run build:learn`, then `bun scripts/ios-learn.ts`, which writes `learn-rules.js`, `learn-index.json` and the pictures into `Resources`. `tests/ios-learn.test.ts` checks the script the app runs.
- **Tricks:** a psychology lesson opens with a trick (`web/tricks`). `Views/New/TrickView.swift` plays the web's own screens in `learn-trick.html`, one file that `scripts/ios-learn.ts` packs with the site's styles and the phone's font. The app draws the rest: the bar, the hills, the questions, the reasons and the end. The page says what it is doing through `web/ios-trick.js`. After a change to `web/tricks` or the site's styles, run `bun scripts/ios-learn.ts` again. A half-played trick is kept in the page's own storage. To play every trick automatically, start `prototypes/learn-mind/server.ts`, open `localhost:3246/phone` at 402 by 750 and call `run(['mind1','mind2','mind3','mind4','mind5','mind6'])`.
- **Offline:** opening any lesson keeps its whole unit on the phone, questions and pictures, including the ones in its tricks (`Net/LearnFiles.swift`, listed by `scripts/trick-art.ts`). The course list ships with the app. A unit never opened needs the internet once, and says so. The films of poses and moving drawings follow in the background.
- **Progress** is stored with the profile and shared with the account through `/api/learn`, as on the web.
- **Looks:** colours and pictures for each course are in `LearnLook` in `Views/New/LearnHome.swift`. Keep them in step with `looks` in `web/learn.jsx`.

## Design

Playful on top, native underneath.

- **Personality:**
  - The welcome screen and Quick match share the animated Sunshine mascot. Recent and saved topics appear ahead of the five main groups.
  - Topics are colorful cover cards, and each match takes on its topic's color.
  - The two mascots slide in for the versus with a lightning bolt between them. Answers have colored A–D badges.
  - Text-only questions show the topic's art.
  - The right answer pops and a wrong one shakes. Scores bump when they change, and streaks show a flame.
  - Winners get a crown and confetti.
- Sunshine is the default theme. In Profile, open Customize and select Color to choose System, Light or Dark and any of six accent palettes. The mesh gradients in `Views/Style.swift` and `Views/Sunrise.swift` respect Reduce Motion. Cards, pills and secondary buttons use Liquid Glass on iOS 26 and material on iOS 18.
- **Question formats** (`Views/Inputs.swift`, protocol 3):
  - Multiple choice, four glass rows.
  - True or false: swipe the statement card right or left, or tap the buttons. It tilts and gets a TRUE or FALSE stamp.
  - Slider: drag to guess a number, with − and + for fine tuning. The reveal puts your guess, theirs and the answer on one scale. A guess close enough to the answer is correct.
  - Tap in order: tap 3 to 5 items in order, tap again to take one back. The reveal shows the right order and where you placed each.
  - Each new question gets a fresh input, so nothing carries over between questions.
  - To try them locally, start the `quizdash-specials` preview (`QD_SPECIALS=10`), which makes every question a new format.
  - The web game's sound cues are synthesized in `Game/SoundBoard.swift`. They follow the Ring/Silent switch and can be turned off in Customize.
- **Native foundations:**
  - System text styles, with rounded SF for display type, so Dynamic Type works.
  - System colors for Light Mode, Dark Mode and Increase Contrast. Text on the accent stays above 4.5:1.
  - An 8-point spacing scale (`Theme`) and 44-point touch targets.
  - One home screen with floating Liquid Glass controls on iOS 26 (materials before that). Swipe from the left edge, or tap your mascot, for the profile drawer.
  - The launch color flows into a short splash (`Views/SplashView.swift`). Home is built behind it, so the splash is never held up.
  - Every animation becomes a fade or stays still with Reduce Motion.
- **Covers:** films and shows use vertical covers; every other topic is a square tile. `TMDB_API_KEY=... bun run posters` downloads real ones from TMDB and Open Library into `Resources/Posters`, which stays out of git. Without them the app shows our own art. Run it before archiving, and keep the TMDB credit in the drawer.
- **Shared pieces:** live matches and challenges share `Views/Components.swift`.

References from Mobbin: Apple Games (browse, category cards, game pages), Liven and Commons (question layout), Fixtured (results).

## Dynamic Island, accounts and customization

- **Dynamic Island:** on iPhones with a Dynamic Island, game screens hide the status bar and use the band around the island.
  - The question timer is a glowing ring that wraps the island and empties over ten seconds, turning red for the last three.
  - Both players' avatars and scores sit on either side of the island. Rings ripple out of the island while you wait for an opponent.
  - Apple gives no way to ask where the island is, so `Views/Island.swift` lists its place for each model, measured on a simulator of every screen size. It starts 11, 14 or 20 points down, and is narrower on the iPhone 18 Pro and Pro Max.
  - Models not in the list, and phones without an island, keep the regular timer. The iPhone Duo is one of them until its island can be measured. `tests/island.test.ts` fails when Xcode knows a new iPhone that the list doesn't.
- **Sign in with Apple:** in Profile. Topic XP and saved topics sync to the account, and challenges move with it. Sign Out and Delete Account are included, as the App Store requires. The App ID needs the Sign in with Apple capability, which automatic signing adds. Signing in doesn't work in a simulator without an Apple Account.
- **Customize:** in Profile.
  - 12 mascots: two characters in six hues, with headwear, glasses, a background and a title earned by playing. Opponents see all of it. `Game/Looks.swift` reads `Resources/looks.json`, a copy of `public/looks.js` written by `scripts/looks.mjs`.
  - Six app colors.
  - Three sound packs (Classic, Arcade, Soft) with previews.
  - A Randomize button.
- The default Dash icon uses `../public/art/sunny.webp`. The alternate icons use `../brand/dash.png`. Run `node brand/icon.mjs` from the game root to export light, dark, tinted and alternate versions.
- Sign in from the welcome screen or Profile. Google uses the system browser and returns to `quizdash://signin`. Email verification and password recovery use a six-digit code. Both platforms share the Google and verified email profile. Sign in with Apple remains a separate identity on iOS. The shared awards come from `brand/awards.json`. Classic audio includes locally bundled ElevenLabs clips for the match (start, right, wrong, win, award, the rival landing and both birds swinging) and for the way into each part of the app: launch, the four tabs, a category, a topic (five keys, one per topic), starting a game, the Daily Quiz, Learn, profile, awards, rankings, your streak, your bird and its wardrobe. The two face-off clips layer a recorded hit over a synthesized swoosh. Taps are recorded too; the small cues inside a match are still synthesized.

- **Sound and haptics:** `FX.play(cue)` plays a recorded clip or a synthesized stereo sound (`Game/SoundBoard.swift`) and a matching Core Haptics pattern (`Game/Haptics.swift`) together, with the same rhythm.
  - Cues: opponent found, the versus bolt, a whoosh between questions, go, lock-in, opponent locked in, ticks that get stronger at 3-2-1, right, a score point, close, wrong, timeout, streaks, win, lose, draw and level up.
  - Sounds and haptics each have a switch in Customize. Sounds follow the Ring/Silent switch.

## How it is put together

- `Net/Protocol.swift`: the wire format, mirrored from `src/protocol.ts`. Bump `Wire.version` with the server's `PROTOCOL`.
- `Net/SessionStore.swift`: the device token from `POST /api/session`, kept in the Keychain and renewed three days before it expires.
- `Net/CatalogStore.swift`: the topic library. It shows the cached copy, or the snapshot in `Resources/catalog.json`, immediately, then downloads `/content/v1/catalog.json` only when the server's `version` differs.
- `Net/ImagePipeline.swift`: decoded pictures in memory, deduplicated. The match countdown prefetches every picture in the match, so questions appear instantly. `URLCache` keeps them on disk.
- `Net/MatchSocket.swift` and `Game/GameModel.swift`: one WebSocket per match. The model renders server state, shows a tapped answer at once, sends a heartbeat every 25 seconds, and reclaims a dropped seat for up to 12 seconds.
- `Game/ProfileStore.swift`: name, avatar, saved topics, topic XP and the last 50 matches, with the same XP rules as the web game. Synced topic progress is separate from the local match history.
- `Views/`: lobby, topic sheet, join and settings sheets, and the match flow, with haptics on every phase change and answer.

Topic covers and the two mascot portraits are bundled in `Resources/Art`. `bun run build:site` refreshes `Resources/catalog.json`. The build also copies new covers into Resources/Art.

## Not built yet

Push notifications (a friend request, a challenge, your turn), Live Activities for matches in the background, a full match history screen, and offline practice.
