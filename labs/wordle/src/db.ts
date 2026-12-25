// Account storage. One small interface with two hosts: the Durable Object's
// SQLite in production (below) and bun:sqlite locally (db-bun.ts, kept in its
// own file so the Worker bundle never sees a bun: import; see bank-node.ts).

type Value = string | number | null;

export interface Db {
  first<T = any>(sql: string, ...args: Value[]): Promise<T | null>;
  all<T = any>(sql: string, ...args: Value[]): Promise<T[]>;
  run(sql: string, ...args: Value[]): Promise<void>;
}

/** Run once at start, on both hosts. Every statement is safe to repeat. */
export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, progress TEXT NOT NULL DEFAULT '{}',
    reset_at INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`,
  // provider is 'apple' | 'google' | 'email'; subject is the provider's id, or
  // the lowercased address for 'email'.
  `CREATE TABLE IF NOT EXISTS identities (
    provider TEXT NOT NULL, subject TEXT NOT NULL,
    user_id TEXT NOT NULL, email TEXT, created_at INTEGER NOT NULL,
    PRIMARY KEY (provider, subject))`,
  `CREATE INDEX IF NOT EXISTS identities_user ON identities(user_id)`,
  `CREATE INDEX IF NOT EXISTS identities_email ON identities(email)`,
  `CREATE TABLE IF NOT EXISTS email_codes (
    email TEXT PRIMARY KEY, code_hash TEXT NOT NULL, expires_at INTEGER NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0, sent_at INTEGER NOT NULL)`,
  // created = 1 when this Google sign-in made the account, so the app's name applies.
  `CREATE TABLE IF NOT EXISTS auth_handoffs (
    code TEXT PRIMARY KEY, challenge TEXT NOT NULL, user_id TEXT NOT NULL, expires_at INTEGER NOT NULL,
    created INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS auth_rate (key TEXT PRIMARY KEY, count INTEGER NOT NULL, reset_at INTEGER NOT NULL)`,
];

/** The part of a Durable Object's `ctx.storage.sql` used here. */
export interface SqlLike {
  exec(query: string, ...bindings: any[]): { toArray(): any[] };
}

/**
 * Durable Object SQLite. `exec` is synchronous, takes `?` bindings as extra
 * arguments and returns a cursor. Each cursor is read to the end straight
 * away: that is what guarantees the statement has fully run, and a cursor
 * must not be left open across the next `exec`.
 */
export function doSql(sql: SqlLike): Db {
  return {
    first: async (query, ...args) => sql.exec(query, ...args).toArray()[0] ?? null,
    all: async (query, ...args) => sql.exec(query, ...args).toArray(),
    run: async (query, ...args) => {
      sql.exec(query, ...args).toArray();
    },
  };
}

export async function migrate(db: Db): Promise<void> {
  for (const statement of SCHEMA) await db.run(statement);
}
