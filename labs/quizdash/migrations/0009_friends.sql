-- Friends, usernames, blocks and reports. `player` is the signed session's device, as in 0008, and is never sent to clients.
CREATE TABLE IF NOT EXISTS profiles (
  player TEXT PRIMARY KEY,
  username TEXT UNIQUE,                  -- lowercase, chosen by the player
  code TEXT NOT NULL UNIQUE,             -- the player's friend link
  seen INTEGER NOT NULL                  -- guests who are gone lose their friends and username
) WITHOUT ROWID;

-- One row means `player` asked `friend`. Two rows, one each way, mean they are friends.
CREATE TABLE IF NOT EXISTS friends (
  player TEXT NOT NULL,
  friend TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (player, friend)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS friends_friend ON friends (friend);

CREATE TABLE IF NOT EXISTS blocks (
  player TEXT NOT NULL,
  blocked TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (player, blocked)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS blocks_blocked ON blocks (blocked);

-- `name` is what the reported player was called at the time. See scripts/reports.ts.
CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY,
  reporter TEXT NOT NULL,
  reported TEXT NOT NULL,
  reason TEXT NOT NULL,
  name TEXT NOT NULL,
  username TEXT,
  created_at INTEGER NOT NULL,
  UNIQUE (reporter, reported, reason)
);
CREATE INDEX IF NOT EXISTS reports_reported ON reports (reported);

-- A challenge sent to one friend. Only they can accept it.
CREATE TABLE IF NOT EXISTS challenge_invites (
  challenge_id TEXT PRIMARY KEY,
  player TEXT NOT NULL,
  declined INTEGER NOT NULL DEFAULT 0
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS challenge_invites_player ON challenge_invites (player);
