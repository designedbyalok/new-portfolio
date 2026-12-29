-- Friend streaks: days in a row, on India time, that two friends both finished a game. Both rows of a friendship carry it.
-- `played` is the last day the player finished any game. Add new columns at the end, each in its own file: see src/sqlite.ts.
ALTER TABLE profiles ADD COLUMN played TEXT;
