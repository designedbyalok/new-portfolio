// Learn progress for signed-in players: /api/learn. What is saved and what is sent are always merged with
// mergePath in public/learn.js, so devices can sync in any order and nothing finished is lost.
import { mergePath, pathOf, WAYS } from '../public/learn.js'
import type { Db } from './challenges'
import { AccountError } from './accounts'

export type Part = { way?: { id: string, at: number }, ideas: Record<string, any>, checks: Record<string, any> }
/** Far more than anyone needs. They only stop one account from filling the table. */
const MAX_PATHS = 100, MAX_BYTES = 100_000
const DAY = 86400000

const dayOf = (ms: number) => new Date(ms).toISOString().slice(0, 10)
const count = (n: unknown, max: number): n is number => Number.isSafeInteger(n) && (n as number) >= 0 && (n as number) <= max

/** Keeps what a real app could have sent and drops the rest, such as days that haven't come yet. */
export function clean(path: string, part: any, now = Date.now()): Part {
  // It can already be tomorrow where the player is. Reviews are at most 21 days on.
  const day = (d: unknown, ahead = 1): d is string => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) &&
    d >= '2026-01-01' && d <= dayOf(now + ahead * DAY) && !Number.isNaN(Date.parse(d)) && dayOf(Date.parse(d)) === d
  const out: Part = { ideas: {}, checks: {} }
  const way = part?.way
  if (WAYS.includes(way?.id) && count(way.at, now + DAY)) out.way = { id: way.id, at: way.at }
  for (const [id, i] of Object.entries<any>(part?.ideas ?? {})) {
    if (!/\d\.\d+$/.test(id) || id.split('.').length !== 2 || pathOf(id) !== path) continue
    if (!day(i?.at) || typeof i.missed !== 'boolean' || !count(i.n, 9)) continue
    const used = Array.isArray(i.used) ? i.used.filter((q: unknown) => typeof q === 'string' && q.startsWith(id + '.') && /^\d{1,3}$/.test(q.slice(id.length + 1))) : []
    out.ideas[id] = {
      at: i.at, missed: i.missed, n: i.n,
      ...(day(i.due, 23) && { due: i.due }), ...(day(i.ok) && { ok: i.ok }), ...(day(i.learned) && { learned: i.learned }), ...(day(i.done) && { done: i.done }),
      ...(used.length && { used: [...new Set(used)].slice(-40) })
    }
  }
  for (const [id, c] of Object.entries<any>(part?.checks ?? {})) {
    if (id.includes('.') || pathOf(id) !== path || !count(c?.best, 10) || !count(c.tries, 1e6)) continue
    out.checks[id] = { best: c.best, tries: c.tries, ...(day(c.passed) && { passed: c.passed }) }
  }
  return out
}

export class LearnSync {
  constructor(private db: Db, private now = Date.now) {}

  /** Every path the player has started. */
  async all(player: string): Promise<Record<string, Part>> {
    const rows = await this.db.all<{ path: string, data: string }>('SELECT path, data FROM learn WHERE player = ?', player)
    return Object.fromEntries(rows.map(r => [r.path, JSON.parse(r.data)]))
  }

  /** Merges one path into the account and returns the result. Writes nothing when there is nothing new. */
  async save(player: string, path: string, sent: unknown): Promise<Part> {
    if (!/^[a-z]([a-z0-9-]{0,38}[a-z])?$/.test(path)) throw new AccountError(400, 'invalid', 'Unknown path.')
    const part = clean(path, sent, this.now())
    // Another device can save between the read and the write. Then read again and merge with that.
    for (let tries = 0; tries < 4; tries++) {
      const row = await this.db.first<{ data: string }>('SELECT data FROM learn WHERE player = ? AND path = ?', player, path)
      const merged: Part = row ? mergePath(JSON.parse(row.data), part) : part
      const data = JSON.stringify(merged)
      if (data === row?.data) return merged
      if (!row && !part.way && !Object.keys(part.ideas).length && !Object.keys(part.checks).length) return part
      if (data.length > MAX_BYTES) throw new AccountError(413, 'invalid', 'Too much progress for one path.')
      if (!row) {
        const { n } = (await this.db.first<{ n: number }>('SELECT COUNT(*) AS n FROM learn WHERE player = ?', player))!
        if (n >= MAX_PATHS) throw new AccountError(413, 'invalid', 'Too many paths.')
      }
      const { changes } = row
        ? await this.db.run('UPDATE learn SET data = ?, updated_at = ? WHERE player = ? AND path = ? AND data = ?', data, this.now(), player, path, row.data)
        // Never for an account deleted a moment ago.
        : await this.db.run('INSERT OR IGNORE INTO learn (player, path, data, updated_at) SELECT id, ?, ?, ? FROM users WHERE id = ?', path, data, this.now(), player)
      if (changes) return merged
    }
    throw new AccountError(409, 'busy', 'Could not save your progress. Try again.')
  }

  /** Part of deleting an account. */
  static erase = (player: string) => ['DELETE FROM learn WHERE player = ?', player] as [string, ...unknown[]]
}

/** GET /api/learn, and PUT /api/learn/<path>. `device` is the caller's checked session, which must be an account. */
export async function routeLearn(req: Request, path: string, device: string | undefined, learn: LearnSync): Promise<Response> {
  const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
  try {
    if (!device?.startsWith('u_')) throw new AccountError(401, 'signed-out', 'Sign in first.')
    const player = device.slice(2), name = path.slice('/api/learn/'.length)
    if (path === '/api/learn' && req.method === 'GET') return json({ paths: await learn.all(player) })
    if (name && req.method === 'PUT') {
      const text = await req.text()
      if (text.length > MAX_BYTES) throw new AccountError(413, 'invalid', 'Request too large.')
      return json(await learn.save(player, name, JSON.parse(text)))
    }
    return json({ error: 'missing', message: 'Not found.' }, 404)
  } catch (e) {
    if (e instanceof AccountError) return json({ error: e.kind, message: e.message }, e.status)
    if (e instanceof SyntaxError) return json({ error: 'invalid', message: 'Invalid JSON.' }, 400)
    throw e
  }
}
