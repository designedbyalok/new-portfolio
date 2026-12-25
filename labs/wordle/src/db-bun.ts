// Local stand-in for the Durable Object's SQLite, for the Bun server and
// tests. Only server.ts and tests import this; the Worker never does.
import { Database } from "bun:sqlite";
import { SCHEMA, type Db } from "./db";

export function bunSqlite(file = ":memory:"): Db & { raw: Database } {
  const db = new Database(file);
  for (const statement of SCHEMA) db.exec(statement);
  return {
    raw: db,
    first: async (sql, ...args) => (db.query(sql).get(...args) as any) ?? null,
    all: async (sql, ...args) => db.query(sql).all(...args) as any[],
    run: async (sql, ...args) => {
      db.query(sql).run(...args);
    },
  };
}
