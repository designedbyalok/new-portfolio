-- The question bank. Filled and updated by `bun run db:questions`; see docs/question-database.md.
-- Only new tables. WITHOUT ROWID and no other index, so each question costs one written row.
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  position INTEGER NOT NULL
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES categories(id),
  title TEXT NOT NULL,
  spoilers INTEGER NOT NULL DEFAULT 0,
  community INTEGER NOT NULL DEFAULT 0,        -- adapted community questions, CC BY-SA 4.0
  choice_count INTEGER NOT NULL DEFAULT 0,     -- questions in pool 0
  special_count INTEGER NOT NULL DEFAULT 0     -- questions in pool 1
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS questions (
  topic_id TEXT NOT NULL REFERENCES topics(id),
  pool INTEGER NOT NULL CHECK (pool IN (0, 1)), -- 0 four options, 1 true or false, estimate, order
  slot INTEGER NOT NULL CHECK (slot >= 0),      -- 0 to count - 1 with no gaps, for random picks
  body TEXT NOT NULL,                           -- the pack entry as JSON, correct answer included
  PRIMARY KEY (topic_id, pool, slot)
) WITHOUT ROWID;
