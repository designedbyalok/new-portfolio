-- How people answered each question, as totals. No player is recorded.
-- Bots, and players who left a match, are not counted.
CREATE TABLE IF NOT EXISTS question_stats (
  topic_id TEXT NOT NULL,
  id TEXT NOT NULL,                       -- questions.id
  shown INTEGER NOT NULL DEFAULT 0,       -- times a person was asked
  correct INTEGER NOT NULL DEFAULT 0,
  missed INTEGER NOT NULL DEFAULT 0,      -- the clock ran out
  ms INTEGER NOT NULL DEFAULT 0,          -- total time of the answers given, right or wrong
  PRIMARY KEY (topic_id, id)
) WITHOUT ROWID;
