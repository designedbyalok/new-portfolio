// Local stand-in for D1, for the Bun server and tests. Runs the same migrations.
import { Database } from 'bun:sqlite'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Db } from './challenges'

export function sqlite(path = ':memory:'): Db & { raw: Database } {
  const db = new Database(path)
  const folder = join(import.meta.dir, '../migrations')
  for (const file of readdirSync(folder).filter(f => f.endsWith('.sql')).sort()) {
    try {
      db.exec(readFileSync(join(folder, file), 'utf8'))
    } catch (error) {
      // The local server reapplies every file on startup. A column added once should stay.
      if (!String(error).includes('duplicate column name')) throw error
    }
  }
  return {
    raw: db,
    first: async (sql, ...args) => (db.query(sql).get(...(args as any[])) as any) ?? null,
    all: async (sql, ...args) => db.query(sql).all(...(args as any[])) as any[],
    run: async (sql, ...args) => ({ changes: db.query(sql).run(...(args as any[])).changes }),
    batch: async statements => { db.transaction(() => { for (const [sql, ...args] of statements) db.query(sql).run(...(args as any[])) })() }
  }
}

/** The same database seen by the question importer. */
export function sqliteTarget(db: Database) {
  return {
    query: async <T>(sql: string) => db.query(sql).all() as T[],
    exec: async (statements: string[]) => { db.transaction(() => { for (const sql of statements) db.run(sql) })(); return undefined }
  }
}
