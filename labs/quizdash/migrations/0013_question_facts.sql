-- Facts kept with each question, so they can be queried and joined to how players answered.
-- The importer fills them: see docs/question-database.md. One column per file: see src/sqlite.ts.
-- A short stable id from the wording or picture. It stays the same when a question moves to another slot.
ALTER TABLE questions ADD COLUMN id TEXT;
