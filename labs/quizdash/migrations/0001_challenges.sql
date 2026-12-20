-- Async challenges. Both players answer the same questions at different times.
-- Answers and timings stay on the server; clients only ever see the current question.
CREATE TABLE IF NOT EXISTS challenges (
  id TEXT PRIMARY KEY,
  topic TEXT NOT NULL,
  size INTEGER NOT NULL,
  mode TEXT NOT NULL,            -- 'friend' (shared link) or 'open' (any player on the topic)
  deck TEXT NOT NULL,            -- JSON questions with shuffled options and the correct key
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS challenges_open ON challenges (mode, topic, size, created_at);
CREATE INDEX IF NOT EXISTS challenges_expiry ON challenges (expires_at);

CREATE TABLE IF NOT EXISTS attempts (
  challenge_id TEXT NOT NULL,
  seat INTEGER NOT NULL,         -- 0 created the challenge, 1 accepted it
  device TEXT NOT NULL,
  name TEXT NOT NULL,
  avatar INTEGER NOT NULL,
  turn INTEGER NOT NULL DEFAULT 0,
  sent_at INTEGER,               -- when the current question was sent, null between questions
  picks TEXT NOT NULL DEFAULT '[]',
  started_at INTEGER NOT NULL,
  finished_at INTEGER,
  PRIMARY KEY (challenge_id, seat)
);
CREATE INDEX IF NOT EXISTS attempts_device ON attempts (device, started_at);
