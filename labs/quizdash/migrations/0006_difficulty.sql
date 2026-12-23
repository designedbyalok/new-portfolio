-- The difficulty chosen when an async challenge was created.
-- Open pairing only matches people who picked the same setting.
ALTER TABLE challenges ADD COLUMN difficulty TEXT NOT NULL DEFAULT 'climb';
