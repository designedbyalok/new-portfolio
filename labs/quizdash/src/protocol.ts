// Shared by the web client, the native apps and both servers. See PROTOCOL.md.

// Bump PROTOCOL for any change to messages. Raise MIN_PROTOCOL only when
// older apps can no longer play, so the server can ask them to update.
// 2: slider, order and true/false questions (kind), pick.value and pick.order.
// 3: points for speed with a double last question (points, max), and reactions.
// 4: friend messages after a match, and pid for each player.
// 5: parties of 2 to 8 players, and 2v2 teams.
// 6: one clock for everyone in a match (sync, at, until), and answers timed where they are given (pick.ms).
export const PROTOCOL = 6
export const MIN_PROTOCOL = 1

// Stable reasons for an exit message. Clients branch on these, not on the text.
export type ExitKind =
  | 'unavailable'   // room code unknown, full, started or closed
  | 'mismatch'      // invite link topic no longer matches the room
  | 'invalid'       // bad topic or match length
  | 'busy'          // the arena is at its room limit
  | 'opponent-left' // the other player left before the match ended
  | 'disconnected'  // a player stayed away too long and the match was cancelled
  | 'expired'       // a waiting or finished room timed out
  | 'playing'       // the party is in the middle of a game
  | 'removed'       // the host took the player out of the party
  | 'update'        // the client protocol is too old
  | 'rate'          // the client sent too many messages

// Per socket: a short burst, then a steady rate. A match needs about one
// message every few seconds, so these only stop runaway or hostile clients.
export const RATE = { burst: 12, perSecond: 4, strikes: 40 }

// Per player: the shortest gap between two reactions. Faster ones are dropped.
export const REACT_MS = 1200

// One clock. A screen starts this much after the slowest player's message should have arrived, and never later than the most.
export const LAG_SPARE = 30, LAG_MAX = 250
// How far back an answer may be dated for its trip here. It also keeps a question open that long for answers on their way.
// Less than a tenth of the shortest clock, so a dishonest app gains a point at most.
export const TRIP_SPARE = 60, TRIP_MAX = 400

// A party holds up to this many players. With teams it is two against two.
export const PARTY = 8, TEAM = 2
// In a party's lobby and after its games, a phone may be away this long, such as while sharing the code.
export const PARTY_AWAY_MS = 120000

// Per device: sockets one device may hold open on the arena at once.
export const DEVICE_SOCKETS = 3

// Mascots: two of them in six hues each. An avatar number also carries what the mascot wears: see public/looks.js.
export const AVATARS = 12
export const AVATAR_HUES = [0, 115, 230, 55, 170, 290]
