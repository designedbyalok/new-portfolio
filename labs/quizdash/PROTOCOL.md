# Quizdash protocol, version 6

This is the contract between the Quizdash server and its clients: the web page in `public/`, and the iOS and Android apps. The constants live in `src/protocol.ts`. The server is the only judge of time, answers and scores. A client renders the latest state it receives.

## Free-plan budget

The backend must fit Cloudflare's Workers Free plan. Keep these properties when changing the protocol:

- All matches share one arena Durable Object. One object can be awake for at most 24 hours a day, which stays under the daily duration limit. Do not create an object per match.
- Static files cost no Worker code. The catalog, art and pages are served as assets, and apps cache them.
- Each incoming WebSocket message counts toward the daily Durable Object request limit. A match needs about 20 to 35 messages, 8 of them for [the clock](#one-clock). Do not add client heartbeats more often than every 25 seconds.
- Auth checks run in the Worker before the arena, so rejected sockets cost no Durable Object request.

## 1. Content

`GET /content/v1/catalog.json` returns the published library without answers. It is cached for five minutes.

```json
{
  "schema": 1,
  "version": "b883112e149871fd",
  "protocol": 3,
  "minProtocol": 1,
  "categories": ["TV shows", "World"],
  "quizzes": [{
    "id": "flags", "title": "World flags", "category": "World", "color": "#ff737e",
    "cover": "art/flags.webp", "landscape": false, "spoilers": false,
    "intro": "…", "examples": [["Question", "Answer"]], "count": 40, "visual": true
  }]
}
```

- `version` is a hash of the library. When it matches the cached copy, keep the cache.
- Image paths are relative to the site root, for example `https://quizdash.designedbyalok.com/art/flags.webp`. Art is cached for seven days.
- If `minProtocol` is greater than the app's protocol, ask the player to update before they start a match.
- Quizzes with `spoilers: true` never appear in mixed matches.

## 2. Sessions

Browsers connect from the same origin. Apps use a device session instead.

`POST /api/session` returns:

```json
{ "token": "…", "device": "uuid", "exp": 1799999999999 }
```

- Store the token in the Keychain. Renew it when it is within 15 days of `exp` by sending it as `Authorization` to the same endpoint, which answers with a new token for the same guest. Without a valid token the endpoint makes a new guest. Request a new one when the API refuses the token with 401.
- Browsers use the same endpoint and keep the token in local storage, so guests can be ranked. A browser cannot set headers on a socket, so it sends the token as the second subprotocol: `new WebSocket(url, ['quizdash', token])`. Without a valid token a browser can still play, but earns no ranking points.
- The token identifies an install, not a person. `device` is private: other players only ever see a `pid` (see [Friends](#8-friends)).
- One device may hold up to three arena sockets at once. A fourth is refused with 429.

## 3. Match socket

Open `wss://quizdash.designedbyalok.com/ws` with the header `Authorization: Bearer <token>`. Every message is one JSON object, at most 1024 bytes. Apps must include `"v": 6` in every message they send. A client that sends `"v": 1`, or no `v`, is a version 1 client: rooms with one only deal multiple-choice questions.

### Client messages

The first message on a socket must be `create`, `join` or `resume`.

| action | fields | meaning |
|---|---|---|
| `create` | `mode` (`random`, `private`, `bot`, or `party`, see [Parties](#parties)), `topic` (a quiz id or `mixed`), `size` (5, 7 or 10), `name` (18 characters), `avatar` (see [Avatars](#avatars)), optional `seen` | Queue for a live player, open a private room or play Dash |
| `join` | `code`, optional `topic`, `name`, `avatar`, optional `seen` | Join a private room. The match starts immediately |
| `resume` | `code`, `token` (the room token from the last state, not the session token) | Reclaim a seat within 15 seconds of a dropped socket |
| `practice` | `id` | While waiting in the random queue, play Dash instead |
| `sync` | `t`, optional `rtt` | Ask for the server's time. See [One clock](#one-clock) |
| `pick` | `id`, `turn`, optional `ms` (see [One clock](#one-clock)), and the field for the question's `kind` (see [Question kinds](#question-kinds)) | Answer the current question. Only the first pick counts |
| `react` | `id`, `reaction` | Flash a ready-made message on the other player's screen. See [Reactions](#reactions) |
| `friend` | `id` | In `end` only, after a successful `POST /api/friends` about the other player: tells their app to look again |
| `again` | `id` | Request or accept a rematch. Both human players must agree. |
| `cancelAgain` | `id` | Withdraw your pending request while viewing the result. |
| `leave` | | Leave the room. A live match ends for the opponent |
| `ping` | | Keep the socket open. At most every 25 seconds. Version 6 clients send `sync` instead |

### One clock

Everyone in a match sees each screen at the same moment, and an answer counts from when it was given, however slow the connection.

1. After connecting, send `sync` with `t`, the device's own time in milliseconds, five times, 90 ms apart. Send three more when `ready` arrives, and one every 25 seconds after that. The reply is `{ "type": "sync", "t": <the same t>, "now": <server time> }`.
2. From the quickest of the last eight replies, work out how far ahead the server's clock is: `now - (sent + received) / 2`. Send the usual round trip as `rtt` with each `sync`.
3. When a `state` arrives with `at` in the future, keep it and show it at that moment. A newer `state` replaces one still waiting. Count down to `until`.
4. Send `ms` with each `pick`: how long after `at` the answer was given, or after the question appeared if it came late.

The server starts each phase half the slowest player's round trip plus 30 ms ahead, and never more than 250 ms. It believes `ms` only as far as the connection explains, which is `rtt` plus 60 ms and never more than 400 ms, so a dishonest client gains a point at most. A question stays open that much longer for answers on their way. A client that never sends `sync` is shown everything at once and is timed by arrival, as before.

`public/clock.js` and `MatchClock` in `MatchSocket.swift` are the two copies.

### Avatars

One number holds a player's Dash, everything it wears and the player's title:

`avatar = mascot + 12 × (head + 32 × (eyes + 16 × (back + 32 × title)))`

- `mascot` is 0 to 11: character `mascot % 2`, hue rotation `[0, 115, 230, 55, 170, 290][mascot / 2]` degrees.
- The other parts are positions in the lists in `public/looks.js`, where 0 means nothing. The app has a copy in `looks.json`. Only add to the end of a list.
- An app that doesn't know about clothes can use `avatar % 12`. Its own arithmetic, `avatar % 2` and `(avatar / 2) % 6`, already gives the right mascot.
- The server drops items it doesn't know and turns anything invalid into 0. It doesn't check that an item was earned, because XP is counted on the player's device.

`seen` lists up to 120 hashes (`questionHash` in `src/questions.ts`) of questions the player has already had, newest first, so new ones are dealt. The server also remembers the last 200 questions each device was asked in live matches, for 30 days.

`id` is the match id from the latest state. Messages with an old `id` are ignored.

### Server messages

`state` is sent whenever something visible changes. It always replaces the previous state.

| field | meaning |
|---|---|
| `v` | Server protocol |
| `id` | Match id. It changes on a rematch |
| `phase` | `waiting`, `ready` (3.2 s countdown), `play` (10 s), `reveal` (2.2 s) or `end` |
| `mode`, `topic`, `size` | As created |
| `code` | Room code, for invites and `resume` |
| `token` | Room token for `resume` |
| `me` | This client's index in `players` |
| `players` | `name`, `avatar`, `score`, `bot`, `again` (wants a rematch), `away` (disconnected), `pid` (names them to the [friends](#8-friends) API; missing for Dash and for browsers without a session) |
| `turn` | Current question, from 0 |
| `left` | Milliseconds until the phase ends. Count down locally from the time the message arrives, unless the client keeps [one clock](#one-clock) |
| `at`, `until` | When every player's screen shows this phase, and when the phase ends, on the server's clock. Missing in `waiting` |
| `preload` | In `ready` only: image paths used in this match. Download them during the countdown |
| `question` | In `play` and `reveal`: `topic`, `kind`, `prompt`, `options`, `image` and `alt` for picture questions, and `min`, `max`, `step`, `unit` and `labels` where the kind uses them. `clock` is how long the question stays open in milliseconds, 10000 to 35000; without it, assume 10000. The answer is not included |
| `locked` | In `play` and `reveal`: which players have answered |
| `choice` | This client's pick for the current question, if it was a multiple-choice or true/false one |
| `answered` | Whether this client has answered the current question, of any kind. Sliders and order questions have no `choice`, so use this to show the locked-in state |
| `results` | Finished questions: the question fields plus `key`, `tolerance` for sliders, `picks` (`choice`, `value` or `order`, and `time` in ms, for each player, or null), `points` for each player and `winner` (player index, or -1) |
| `max` | The most a player can score in this match |
| `closed` | On `end`: the opponent left, so no rematch is possible |

`friend` (`{type, v, id}`) means the other player asked to be friends, or accepted. It is only a hint, so read `GET /api/friends/player` before showing anything.

`exit` ends the session's part in a room:

```json
{ "type": "exit", "kind": "unavailable", "reason": "Room unavailable. Check the code or ask for a new link.", "v": 1 }
```

Branch on `kind`. `reason` is English text for the web page.

| kind | meaning |
|---|---|
| `unavailable` | Room code unknown, full, started or closed |
| `mismatch` | Invite link topic no longer matches the room |
| `invalid` | Bad topic or match length |
| `busy` | The arena is full. Offer Dash or try again shortly |
| `opponent-left` | The other player left |
| `disconnected` | A player was away for more than 15 seconds |
| `expired` | A waiting room (10 minutes) or results screen (5 minutes) timed out |
| `update` | The app's protocol is too old, including for a party |
| `playing` | The party is in the middle of a game. Try again when it ends |
| `removed` | The host removed this player from the party |
| `rate` | Too many messages. The socket is closed |

### Question kinds

Clients on version 2 and later get a few questions in each match that are not multiple choice: at least two when the match has 7 or more questions, otherwise one. Unknown kinds should be treated as `choice`.

| kind | shown with | pick field | `key` in results | correct when |
|---|---|---|---|---|
| `choice` | `options` (4) | `choice` (0 to 3) | index of the right option | the pick matches |
| `truefalse` | `options` = `["True", "False"]`. The statement is the `prompt` | `choice` (0 or 1) | 0 or 1 | the pick matches |
| `estimate` | a slider from `min` to `max` in `step`s, with an optional `unit` | `value` (a number in range, on a step) | the number | within `tolerance` of it |
| `order` | `options` (3 to 5) to put in order. `labels` is `[first, last]`, for example `["Earliest", "Latest"]` | `order`: every option index once, first to last | the right order of option indices | the whole order matches |

### Scoring

Solo: `create` with `mode: "solo"` starts a game for one player at once. Optional `level` (`easy`, `medium` or `hard`) is where to start, and `timed: false` switches the clock off. State adds `solo: {level, next, timed}`: the difficulty of the open question, the difficulty the next one will have, and whether the clock is on. Two right answers in a row step up, a miss steps down, and two misses in a row go back to easy. With the clock off `left` is five minutes, and each right answer scores 10 (the last one 20). Solo is never ranked.

A correct answer scores 20 points in the first tenth of the question's `clock`, then one less for each tenth after, down to 11. A slider guess is correct within `tolerance`. A wrong or missing answer scores 0. The last question counts double, so a match of `size` questions is worth at most `20 × (size + 1)`, sent as `max`. Each finished question in `results` has `points` for both players, and `winner` is the correct player, the faster one if both are.

A match with an app older than version 3 keeps the earlier scoring for both players: one point per question, to the first correct answer or the closer slider guess within 25% of the range. `max` is then the number of questions and `results` have no `points`.

XP is separate from the score. Each correct answer is worth 10 XP for its topic, plus 5 for being faster. Every 100 XP is a level. A daily run multiplies XP: 1.2× on the second day in a row with a finished game, up to 2× from the sixth. The client counts days in the player's own calendar (`public/daily.js`, `Game/Daily.swift`). `daily` is `{day, count}`, with optional `shields` (0 to 2, one if missing) and `saved`, the recent days a shield covered. Clients that don't know shields can leave both out: the server keeps them, and uses one to close a gap. XP and the run must not affect rankings, because the client reports them.

### Reactions

`react` sends one of the ids in `public/reactions.js`: `played`, `close`, `nice`, `rematch`, `laugh`, `wow`, `cool`, `cry` or `think`. It works during `play`, `reveal` and `end`. The server passes it to the other player if their app is version 3 or later, and stores nothing. A second reaction within 1.2 seconds is dropped. Clients must let the player mute the other player's reactions, and ignore ids they don't know.

```json
{ "type": "react", "v": 3, "id": "match id", "from": 0, "reaction": "played" }
```

### Parties

A party (`mode: "party"`, protocol 5) holds 2 to 8 people under one room code, and can play 2 against 2. It uses the same phases, questions and points as a match, with these differences.

| action | fields | who and when |
|---|---|---|
| `create` | `mode: "party"`, optional `teams` | Opens the lobby (`waiting`) |
| `join` | `code` | Anyone, while the party is in its lobby. The game does not start by itself |
| `begin` | `id` | Host, in the lobby, with at least 2 connected players. Teams need exactly 2 on each side |
| `teams` | `id`, `teams` | Host, in the lobby, with at most 4 players |
| `side` | `id`, `team` (0 or 1) | Anyone, in the lobby of a team party |
| `remove` | `id`, `seat` | Host. That player can't come back to this party |
| `again` | `id` | Host, in `end`. Everyone returns to the lobby with the same code |

- State adds `host` (an index in `players`: the first connected player, so it moves when the host goes away) and `teams`. Each player adds `seat`, which stays the same while others come and go, `team` (0 or 1) in a team party, and `left` once they are out of the game.
- `locked`, `picks` and `points` have one entry per player. `winner` is the index of the fastest correct player, or -1.
- `react` reaches everyone else. `from` is the sender's index.
- A dropped player has 15 seconds to resume during a game, then counts as left and the game goes on. In the lobby and at `end` they have two minutes.
- The party ends when fewer than two players remain in a game, or a whole team has gone.
- Two players with the same name or mascot are shown with different ones inside the party.
- Clients keep a party in match history as a two-player match (you and the best of the others, or your team and theirs) plus `party: { place, of, teams }`, so older clients can read synced history. See `headToHead` in `public/progress.js`.

## 4. Challenges

Async matches. Both players answer the same questions, at different times, within a week. They use the Worker and D1 only, never the arena. Every request needs `Authorization: Bearer <session token>`, because a challenge belongs to a device.

| request | body | returns |
|---|---|---|
| `POST /api/challenges` | `mode` (`friend` or `open`), `topic`, `size`, `name`, `avatar`, optional `seen`, optional `to` (with `friend`: the `pid` of a friend, the only one who can then accept), `v` (2 to include the new question kinds) | `{id, seat}`. An `open` challenge first takes over one that another player has finished on the same topic and length (`seat` 1). Otherwise it creates a new one (`seat` 0) |
| `GET /api/challenges` | | Your challenges from the last week, newest first, without questions |
| `GET /api/challenges/:id` | | Summary. `rounds` is included only after you have played |
| `POST /api/challenges/:id/join` | `name`, `avatar` | `{id, seat}`. Takes the free seat |
| `POST /api/challenges/:id/decline` | | `{}`. For a challenge sent to you that you have not accepted |
| `POST /api/challenges/:id/next` | | `{done, turn, size, left, question}`. Asking again for an open question resends it with the time left. Once its `clock` runs out it is recorded as unanswered |
| `POST /api/challenges/:id/answer` | `turn`, and `choice`, `value` or `order` for the question's kind | `{turn, key, correct, points, time, done}`. The server measures `time` from when it sent the question. Picks up to 1.5 seconds late still count |

**Learn challenges:** send `learn` (a unit or course id, such as `ai1` or `ai`) in place of `topic`, with `mode` `friend` and `size` 7. The server picks seven questions from that course's published files, so a course that isn't visible is `invalid`. They skip rankings and question statistics, because Learn's answers are public, but still count for friend streaks. Their summary has `topic` `mixed` and `learn`: `{id, path, title}`. An app that doesn't know `learn` shows them as mixed topics and can still play them.

A summary has `id`, `topic`, `size`, `mode`, `createdAt`, `expiresAt`, `you` (your seat or null), `status` and `players` (`seat`, `name`, `avatar`, `finished`, `progress`, `score`, `correct`, and `pid` for the other player). A challenge sent to a friend also has `to`: `{name, avatar, you, declined}`. It appears in the friend's list, as `join`, once the sender has finished. `status` is one of:

| status | meaning |
|---|---|
| `join` | You can accept it |
| `closed` | Someone else accepted it, or it was sent to someone else, or you declined it |
| `play` | Your turn. Continue with `next` |
| `open` | You played and nobody has accepted yet |
| `waiting` | Your opponent has accepted but not finished |
| `done` | Both played. `score` is each player's points |
| `expired` | Older than a week |

Rounds are scored as in a live match, whatever version either app has. `rounds` carry the question, `key`, `tolerance` for sliders, both `picks` (`choice`, `value` or `order`, and `time`, or null), `points` and `winner`. A challenge keeps the kinds it was created with, so a version 1 app can still answer one made by a version 2 app only if it has no new kinds; the server answers `400 invalid` otherwise. The opponent's pick appears only after they finish.

Errors are JSON `{error, message}`. The `error` kinds are `invalid`, `missing`, `not-joined`, `finished`, `out-of-turn`, `taken`, `expired` and `limit` (50 new challenges a device a day).

Links: `https://quizdash.designedbyalok.com/quiz/<topic>/?challenge=<id>`, or `/?challenge=<id>` for mixed topics.

Free plan: each question is two Worker requests and two D1 row writes. A daily cron trigger deletes expired challenges.

## 5. Accounts

Sign in with Apple, optional. Guests keep using device sessions.

| request | body | returns |
|---|---|---|
| `POST /api/auth/apple` | `identityToken` (from Apple), optional `name` and `avatar` for a new account | `{token, exp, user}`. Send the guest's session as `Authorization`, and that guest's challenges move to the account |
| `POST /api/auth/refresh` | | A fresh account session, with the old one as `Authorization` |
| `GET /api/me` | | `{id, name, avatar, profile}` |
| `PUT /api/me` | any of `name`, `avatar`, `profile` (`{stats, saved, earned, daily}`, up to 32 KB) | The updated user |
| `DELETE /api/me` | | 204. Deletes the account, its challenges, ranking points and Daily Quiz results |

The Worker checks the identity token's RS256 signature against Apple's published keys, which it caches for an hour. It also checks that the issuer is `https://appleid.apple.com`, that the audience is the app's or the App Clip's bundle ID, and that the token hasn't expired. An account session's `device` is `u_<user id>`, so challenges and socket limits follow the account to every device. Apps keep the higher XP per topic when merging, and never upload match history.

## 6. Rankings

Every request needs `Authorization: Bearer <token>`, for a guest or an account.

| request | body | returns |
|---|---|---|
| `GET /api/rankings?scope=&period=&topic=&limit=` | | `{scope, period, topic, ends, place, rows, you}` |
| `GET /api/rankings/topics?scope=&period=` | | `{scope, period, ends, place, topics}`: the best player on each topic that has points |
| `PUT /api/rankings/me` | any of `place` (`{country, region, city}`), `hidden`, `name`, `avatar` | The player's `place` |
| `GET /api/places` | | `{states, countries}`: Indian states with their cities, and country codes |

- `scope` is `friends`, `city`, `state`, `country` or `world`. `friends` holds the player and their friends. `period` is `week` or `all`. `topic` is a quiz id, `all` or `daily`, which is always today's board.
- `rows` have `rank`, `name`, `avatar`, `points`, `country`, `region`, `city`, `you` and, for other players, `pid`. Someone the player blocked is shown as "Blocked player", without a place. Equal points share a rank. The top level `you` is `{rank, points}`, or null.
- `limit` is the most rows to return, up to 50, which is also the default.
- `topics` have `topic`, `name`, `avatar`, `points`, `you` and `mine`, the player's own points on it. Topics nobody has scored on are left out.
- `place` is `{country, region, city, confirmed, hidden, suggested}`. `suggested` comes from the connection. Only the country is stored without the player confirming it.
- Points come from live matches between two people on different devices that use current scoring, from challenges once both have played, and from the Daily Quiz. The server counts them, never the client. Matches against Dash earn none.
- Days and weeks turn over at midnight in India. Weeks start on Monday.

## 7. Daily Quiz

The same seven questions for everyone, once a day. The endpoints work like a challenge's.

| request | body | returns |
|---|---|---|
| `GET /api/daily` | | `{day, size, max, ends, status}`. `status` is `new`, `play` or `done`. When done, also `score`, `correct`, `rank`, `players` and `rounds`, where seat 0 is the player |
| `POST /api/daily/next` | `name`, `avatar` | The next question, as for a challenge |
| `POST /api/daily/answer` | `turn`, and `choice`, `value` or `order` | The result, as for a challenge |

The clock keeps running once a question is sent, so leaving does not restart it. A quiz finished after midnight counts for the day it started.

## 8. Friends

Every request needs `Authorization: Bearer <token>`. Guests can have friends too. Signing in moves a guest's friends, blocks and username to the account.

A `pid` is another player's id, encrypted by the server (`src/ids.ts`). It stays the same for that player, and changes only if `SESSION_SECRET` does, so don't store it.

| request | body or query | returns |
|---|---|---|
| `GET /api/friends` | | `{username, code, friends, asking, asked, blocked}`. Each entry has `pid`, `name`, `avatar` and `username`. Friends also have `points` for this week, or null while they are hidden from rankings, and `streak`: `{days, you, them}` or null. `days` counts days in a row, on India time, that both finished any game. `you` and `them` say who has played today |
| `GET /api/friends/player` | one of `pid`, `username`, `code` | A player: `{pid, name, avatar, username, relation}`, and `streak` for a friend. With `full=1` also `points` (all time), `week`, `yours` (your own week), `rank` in the world, `place`, `played` (how many topics) and `topics`: up to six `{topic, points}`, best first. For someone hidden from rankings, or who blocked you, `points` is null |
| `POST /api/friends` | one of `pid`, `username`, `code` | The player. Asks them, or accepts if they asked first. A `code` makes friends at once |
| `POST /api/friends/remove` | `pid` | The player. Unfriends, declines or cancels a request |
| `POST /api/friends/block`, `/unblock` | `pid` | The player |
| `POST /api/friends/report` | `pid`, `reason` (`name`, `cheating` or `harassment`), optional `block: false` | The player. Also blocks them unless told not to |
| `POST /api/friends/me` | `username` | `{username}`. 3 to 15 lowercase letters, digits or underscores, starting with a letter. Empty removes it |
| `POST /api/friends/link` | | `{code}`. Makes the friend link, or replaces it so the old one stops working |

- Send `name` and `avatar` with every `POST`, so the other player sees who asked.
- `relation` is `you`, `none`, `asked` (you asked), `asking` (they asked), `friend` or `blocked`.
- Friend links are `https://quizdash.designedbyalok.com/?friend=<code>`. Clients must ask before adding anyone.
- Blocked players are never matched, live or in open challenges, and cannot join each other's rooms. The blocked player is not told: they can't find the other by username or link, and a request looks unanswered.
- Limits: 200 friends, 50 waiting requests and 20 reports a day.
- `bun scripts/reports.ts` lists reports from the live database.

## 9. Learn

Progress for signed-in players. Guests get 401 and keep theirs on the device. The rules and the merge are in `public/learn.js`.

| Request | Result |
| --- | --- |
| GET `/api/learn` | `{paths: {<path>: part}}`, every path the player has started. |
| PUT `/api/learn/<path>` | Send this device's part. The server merges it with the account's, saves it and returns the merged part, which the app should merge back. |

A part is `{way?: {id, at}, ideas: {<step>: {...}}, checks: {<unit>: {best, tries, passed?}}}`. Entries that don't belong to the path, or name days that haven't come yet, are dropped. Sending the same part twice changes nothing.

## Changing the protocol

- Adding a field to a server message is compatible. Clients must ignore fields they do not know.
- Removing or changing a field, or changing a client message, needs a new `PROTOCOL`. Keep the server accepting the old version until most installs have updated, then raise `MIN_PROTOCOL`.
- Update this file, `src/protocol.ts` and the tests in the same change.

## Google and email accounts

All clients use the same Better Auth identity for Google and a matching verified email. Apple remains separate. The web uses a session cookie with `/api/sync`. The native app supplies its guest bearer token, adopts the resulting player token in Keychain and uses `/api/me`.

| Route | Behavior |
| --- | --- |
| GET `/api/auth/google` | Starts Google authorization with profile, email and OpenID scopes. Native requests include a SHA-256 challenge in lowercase hexadecimal for the app's random 64-character hex verifier. |
| GET `/api/auth/callback/google` | Better Auth validates the callback. Web players return to the lobby. For iOS, the server closes the transient browser session and redirects to `quizdash://signin` with a single-use code valid for 60 seconds. |
| POST `/api/auth/exchange` | Redeem the native code and original verifier with the app bearer token. |
| POST `/api/auth/sign-up/email` | Submit name, email and password. Registration requires an email code before the first session. |
| POST `/api/auth/sign-in/email` | Unverified players receive a new code and `EMAIL_NOT_VERIFIED`. |
| POST `/api/auth/email-otp/send-verification-otp` | Resend the code using email and type `email-verification`. |
| POST `/api/auth/email-otp/verify-email` | Confirm email and otp, then receive a session. |
| POST `/api/auth/email-otp/request-password-reset` | Submit email. The same success message covers unknown addresses. |
| POST `/api/auth/email-otp/reset-password` | Submit email, otp and new password. Previous browser and native sessions are invalidated. Sign in again to resume syncing. |

Passwords are 10 to 128 characters. Codes have six digits, a ten-minute lifetime and a five-attempt limit. The clients wait 45 seconds before enabling resend. The server also rate limits requests. Never log codes, passwords, session cookies or tokens.

