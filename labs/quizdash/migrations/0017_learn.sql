-- Learn progress for accounts: one row for each path a player has started, so a finished step writes one small row.
-- Guests' progress stays on their device. The rules are in public/learn.js.
CREATE TABLE IF NOT EXISTS learn (
  player TEXT NOT NULL,       -- users.id
  path TEXT NOT NULL,         -- a path in content/learn/library.json
  data TEXT NOT NULL,         -- {way, ideas, checks}
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (player, path)
) WITHOUT ROWID;
