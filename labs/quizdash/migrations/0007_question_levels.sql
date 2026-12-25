-- One letter per question (e easy, m medium, h hard): pool 0 in slot order, then pool 1.
-- Lets a match pick questions by difficulty from the topic row it already reads.
ALTER TABLE topics ADD COLUMN levels TEXT NOT NULL DEFAULT '';
