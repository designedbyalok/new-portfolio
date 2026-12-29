// Shared by the web client, the native apps and both servers. See PROTOCOL.md.

// Bump PROTOCOL for any change to messages. Raise MIN_PROTOCOL only when
// older apps can no longer play, so the server can ask them to update.
// 2: slider, order and true/false questions (kind), pick.value and pick.order.
// 3: points for speed with a double last question (points, max), and reactions.
// 4: friend messages after a match, and pid for each player.
export const PROTOCOL = 4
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
  | 'update'        // the client protocol is too old
  | 'rate'          // the client sent too many messages

// Per socket: a short burst, then a steady rate. A match needs about one
// message every few seconds, so these only stop runaway or hostile clients.
export const RATE = { burst: 12, perSecond: 4, strikes: 40 }

// Per player: the shortest gap between two reactions. Faster ones are dropped.
export const REACT_MS = 1200

// Per device: sockets one device may hold open on the arena at once.
export const DEVICE_SOCKETS = 3

// Avatars: two mascots in six hues each. Older clients use the first six.
export const AVATARS = 12
export const AVATAR_HUES = [0, 115, 230, 55, 170, 290]
