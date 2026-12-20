-- Accounts from Sign in with Apple. Guests keep using device sessions.
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  apple_sub TEXT NOT NULL UNIQUE,   -- Apple's stable user identifier for this team
  name TEXT NOT NULL,
  avatar INTEGER NOT NULL DEFAULT 0,
  profile TEXT NOT NULL DEFAULT '{}', -- topic XP and saved topics, synced from the apps
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
