// Which questions each player was last asked, so new matches deal different ones.
// Kept in memory, and in the arena object's own SQLite storage so it survives the object sleeping,
// which happens a minute or two after the last player leaves.

/** The part of a Durable Object's `ctx.storage.sql` used here. It is synchronous. */
export interface Sql { exec(sql: string, ...args: any[]): { toArray(): any[] } }

/** Hashes kept per device, and devices kept in memory. */
export const RECALL = 200, RECALL_DEVICES = 2000
const DAY = 86400000
export const RECALL_DAYS = 30

export class Recall {
  /** Least recently used device first. */
  private recent = new Map<string, string[]>()
  /** Deleted accounts. A phone still connected must not start the list again. */
  private deleted = new Set<string>()

  constructor(private sql?: Sql, private now = Date.now) {
    this.attempt(sql => {
      sql.exec('CREATE TABLE IF NOT EXISTS recall (device TEXT PRIMARY KEY, hashes TEXT NOT NULL, at INTEGER NOT NULL) WITHOUT ROWID')
      // The blank device marks the last tidy-up, so the table is scanned at most once a day.
      const [tidied] = sql.exec("SELECT at FROM recall WHERE device = ''").toArray()
      if (tidied && tidied.at > now() - DAY) return
      sql.exec('DELETE FROM recall WHERE at < ?', now() - RECALL_DAYS * DAY)
      sql.exec("INSERT OR REPLACE INTO recall (device, hashes, at) VALUES ('', '', ?)", now())
    })
  }

  /** Newest first. */
  get(device: string | undefined): string[] {
    if (!device) return []
    const known = this.recent.get(device)
    if (known) return known
    const rows = this.attempt(sql => sql.exec('SELECT hashes FROM recall WHERE device = ?', device).toArray())
    return rows?.[0]?.hashes.split(' ') ?? []
  }

  /** One row written per player per match. */
  add(device: string | undefined, asked: string[]) {
    if (!device || !asked.length || this.deleted.has(device)) return
    const hashes = [...new Set([...asked, ...this.get(device)])].slice(0, RECALL)
    this.recent.delete(device)
    this.recent.set(device, hashes)
    if (this.recent.size > RECALL_DEVICES) this.recent.delete(this.recent.keys().next().value!)
    this.attempt(sql => sql.exec('INSERT OR REPLACE INTO recall (device, hashes, at) VALUES (?, ?, ?)', device, hashes.join(' '), this.now()))
  }

  /** Erases a deleted account's questions. Unlike the rest, a storage failure here must reach the caller. */
  forget(device: string) {
    this.sql?.exec('DELETE FROM recall WHERE device = ?', device)
    this.recent.delete(device)
    this.deleted.add(device)
  }

  /** Storage only improves variety, so a failure such as a spent daily limit must never stop a match. */
  private attempt<T>(work: (sql: Sql) => T): T | undefined {
    if (!this.sql) return
    try { return work(this.sql) } catch (error) { console.error('Question recall:', error) }
  }
}
