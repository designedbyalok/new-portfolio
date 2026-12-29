-- Rankings and the Daily Quiz. Points are counted by the server, from zero.
-- `player` is the signed session's device: a random id for guests, u_<user id> for accounts. It is never sent to clients.
CREATE TABLE IF NOT EXISTS players (
  player TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  avatar INTEGER NOT NULL DEFAULT 0,
  country TEXT,                          -- two letters, from the connection until the player sets a place
  region TEXT,                           -- region and city are only stored once the player confirms them
  city TEXT,
  confirmed INTEGER NOT NULL DEFAULT 0,
  hidden INTEGER NOT NULL DEFAULT 0
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS players_place ON players (country, region, city);

-- period: 'all', 'w:<Monday>' or 'd:<day>', all on India time. topic: a quiz id, 'all', or 'daily' for the Daily Quiz.
CREATE TABLE IF NOT EXISTS scores (
  period TEXT NOT NULL,
  topic TEXT NOT NULL,
  player TEXT NOT NULL,
  points INTEGER NOT NULL,
  PRIMARY KEY (period, topic, player)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS scores_top ON scores (period, topic, points);
CREATE INDEX IF NOT EXISTS scores_player ON scores (player);

CREATE TABLE IF NOT EXISTS daily_quizzes (
  day TEXT PRIMARY KEY,
  deck TEXT NOT NULL                     -- JSON questions with shuffled options and the correct key
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS daily_plays (
  day TEXT NOT NULL,
  player TEXT NOT NULL,
  name TEXT NOT NULL,
  avatar INTEGER NOT NULL,
  turn INTEGER NOT NULL DEFAULT 0,
  sent_at INTEGER,                       -- when the current question was sent, null between questions
  picks TEXT NOT NULL DEFAULT '[]',
  points INTEGER,                        -- set when finished
  finished_at INTEGER,
  PRIMARY KEY (day, player)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS daily_plays_player ON daily_plays (player);

-- Whether a challenge's points have been added to the rankings. Keep last: see src/sqlite.ts.
ALTER TABLE challenges ADD COLUMN scored INTEGER NOT NULL DEFAULT 0;
