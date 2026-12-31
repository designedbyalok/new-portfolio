// Leaderboards. The server adds up the points it awarded itself, so a client cannot claim a score.
// Points come from finished matches and challenges against people, and from the Daily Quiz.
// A match writes one row per player for each of: this week and all time, overall and on the topic.
import { tidy } from '../public/looks.js'
import { countries, states, tidyPlace } from '../public/places.js'
import type { Db, Statement } from './challenges'
import type { Seal } from './ids'
import { boardName, shownName } from './names'

export interface Place { country: string | null, region: string | null, city: string | null }
export interface Scored { player?: string, name: string, avatar: number, points: number, country?: string | null }

export const SCOPES = ['friends', 'city', 'state', 'country', 'world'] as const
export type Scope = typeof SCOPES[number]
export const BOARD_SIZE = 50
const DAY = 86400000

// Days and weeks turn over at midnight in India, for everyone, so a board has one deadline.
const IST = 5.5 * 3600000
export const dayOf = (now: number) => new Date(now + IST).toISOString().slice(0, 10)
export const dayEnds = (now: number) => (Math.floor((now + IST) / DAY) + 1) * DAY - IST
/** The Monday that starts the week of a YYYY-MM-DD day. */
export function weekOf(day: string) {
  const at = Date.parse(day + 'T00:00:00Z')
  return new Date(at - (new Date(at).getUTCDay() + 6) % 7 * DAY).toISOString().slice(0, 10)
}
export const weekEnds = (now: number) => Date.parse(weekOf(dayOf(now)) + 'T00:00:00Z') + 7 * DAY - IST

export class RankingError extends Error {
  constructor(public status: number, public kind: string, message: string) { super(message) }
}
type PlayerRow = Place & { player: string, name: string, avatar: number, confirmed: number, hidden: number }

export class Rankings {
  /** `seal` names the other players on a board, so they can be added, blocked or reported. */
  constructor(private db: Db, private now = Date.now, private seal?: Seal) {}

  /**
   * Adds the points of one finished game. `topic` is a quiz id, 'mixed' or 'daily'.
   * `day` is the Daily Quiz's day, which may have ended a moment ago.
   */
  async record(topic: string, results: Scored[], day = dayOf(this.now())) {
    const players = await this.known(results.filter(r => r.player) as (Scored & { player: string })[])
    if (!players.length) return
    const boards = topic === 'daily' ? ['daily', 'all'] : topic === 'mixed' ? ['all'] : ['all', topic]
    const rows: unknown[][] = []
    for (const p of players) for (const board of boards) {
      if (board === 'daily') rows.push(['d:' + day, board, p.player, p.points])
      // Nobody is listed with nothing, except on the Daily Quiz they finished.
      else if (p.points > 0) rows.push(['w:' + weekOf(day), board, p.player, p.points], ['all', board, p.player, p.points])
    }
    await this.db.batch([
      // Everyone, even with nothing scored, so a friend request can show who it is from.
      // The row is only written when something changed.
      [`INSERT INTO players (player, name, avatar, country) VALUES ${players.map(() => '(?, ?, ?, ?)').join(', ')}
        ON CONFLICT (player) DO UPDATE SET name = excluded.name, avatar = excluded.avatar,
          country = CASE WHEN confirmed THEN country ELSE COALESCE(excluded.country, country) END
        WHERE name != excluded.name OR avatar != excluded.avatar OR (NOT confirmed AND excluded.country IS NOT NULL AND country IS NOT excluded.country)`,
        ...players.flatMap(p => [p.player, boardName(p.name), p.avatar, tidyPlace({ country: p.country }).country])],
      // Eight players need more values than D1 allows in one statement.
      ...Array.from({ length: Math.ceil(rows.length / 20) }, (_, i) => rows.slice(i * 20, i * 20 + 20)).map(rows => [`INSERT INTO scores (period, topic, player, points) VALUES ${rows.map(() => '(?, ?, ?, ?)').join(', ')}
        ON CONFLICT (period, topic, player) DO UPDATE SET points = points + excluded.points`, ...rows.flat()] as Statement)
    ])
  }

  /** Leaves out accounts deleted while their phone was still playing. */
  private async known<T extends { player: string }>(players: T[]) {
    const ids = players.filter(p => p.player.startsWith('u_')).map(p => p.player.slice(2))
    if (!ids.length) return players
    const rows = await this.db.all<{ id: string }>(`SELECT id FROM users WHERE id IN (${ids.map(() => '?').join(', ')})`, ...ids)
    return players.filter(p => !p.player.startsWith('u_') || rows.some(r => r.id === p.player.slice(2)))
  }

  private me(player: string) { return this.db.first<PlayerRow>('SELECT * FROM players WHERE player = ?', player) }

  /** Where the player is ranked: what they chose, or just the country of their connection. */
  async place(player: string, near: Place) {
    const row = await this.me(player)
    if (row && !row.confirmed && !row.country && near.country)
      await this.db.run('UPDATE players SET country = ? WHERE player = ?', near.country, player)
    return this.describe(row, near)
  }
  private describe(row: PlayerRow | null, near: Place) {
    const confirmed = !!row?.confirmed
    return {
      country: confirmed ? row!.country : row?.country ?? near.country,
      region: row?.region ?? null, city: row?.city ?? null,
      confirmed, hidden: !!row?.hidden, suggested: near
    }
  }

  /** Sets or clears the player's place, or hides them from every board. */
  async setPlace(player: string, near: Place, body: any) {
    const row = await this.me(player)
    let next = { country: row?.country ?? near.country, region: row?.region ?? null, city: row?.city ?? null, confirmed: row?.confirmed ?? 0 }
    if (body?.place !== undefined) next = { ...this.check(body.place, near), confirmed: 1 }
    const hidden = typeof body?.hidden === 'boolean' ? Number(body.hidden) : row?.hidden ?? 0
    const name = boardName(body?.name ?? row?.name)
    const avatar = tidy(body?.avatar, row?.avatar ?? 0)
    await this.db.run(`INSERT INTO players (player, name, avatar, country, region, city, confirmed, hidden) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (player) DO UPDATE SET name = excluded.name, avatar = excluded.avatar, country = excluded.country, region = excluded.region,
        city = excluded.city, confirmed = excluded.confirmed, hidden = excluded.hidden`,
      player, name, avatar, next.country, next.region, next.city, next.confirmed, hidden)
    return this.describe({ ...next, player, name, avatar, hidden }, near)
  }

  /** Only listed Indian cities, or exactly what the connection suggests, so nobody can invent a place. */
  private check(value: any, near: Place): Place {
    const place = tidyPlace(value ?? {}) as Place
    const bad = new RankingError(400, 'invalid', 'Choose a place from the list.')
    if (!place.country) throw bad
    if (!place.region && !place.city) return place
    if (place.country === near.country && place.region === near.region && (!place.city || place.city === near.city)) return place
    const state = place.country === 'IN' && states.find(s => s.name === place.region)
    if (state && (!place.city || state.cities.includes(place.city))) return place
    throw bad
  }

  async board(player: string, near: Place, query: { scope?: string | null, period?: string | null, topic?: string | null, limit?: string | null }) {
    const scope = query.scope as Scope, topic = query.topic || 'all'
    if (!SCOPES.includes(scope) || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(topic)) throw new RankingError(400, 'invalid', 'Choose a leaderboard.')
    const size = Math.min(BOARD_SIZE, Math.max(1, Math.floor(Number(query.limit)) || BOARD_SIZE))
    const now = this.now(), today = dayOf(now)
    const kind = topic === 'daily' ? 'day' : query.period === 'all' ? 'all' : 'week'
    const period = kind === 'day' ? 'd:' + today : kind === 'all' ? 'all' : 'w:' + weekOf(today)
    const place = await this.place(player, near)
    const base = { scope, period: kind, topic, ends: kind === 'day' ? dayEnds(now) : kind === 'week' ? weekEnds(now) : null, place }

    const missing = scope === 'city' ? !place.city : scope === 'state' ? !place.region : scope === 'country' && !place.country
    if (missing) return { ...base, rows: [], you: null }

    const [filter, args] = this.filter(scope, place, player)
    // Few people share a city, so those boards start from the people. The others read the top scores in order.
    const from = scope === 'city' || scope === 'state' || scope === 'friends' ? 'players p CROSS JOIN scores s ON s.player = p.player' : 'scores s CROSS JOIN players p ON p.player = s.player'
    const where = `s.period = ? AND s.topic = ? AND NOT p.hidden${filter}`
    const [own, top, blocked] = await Promise.all([
      this.db.first<{ points: number }>('SELECT points FROM scores WHERE period = ? AND topic = ? AND player = ?', period, topic, player),
      this.db.all<PlayerRow & { points: number }>(
        `SELECT p.player, p.name, p.avatar, p.country, p.region, p.city, s.points FROM ${from} WHERE ${where} ORDER BY s.points DESC LIMIT ${size}`,
        period, topic, ...args),
      this.blockedBy(player)])
    const mine = own?.points
    // Equal points share a rank. Someone you blocked keeps theirs, without a name.
    const rows = await Promise.all(top.map(async r => ({
      rank: top.findIndex(x => x.points === r.points) + 1,
      ...(blocked.has(r.player) ? { name: 'Blocked player', avatar: 0, country: null, region: null, city: null }
        : { name: shownName(r.name, r.player), avatar: r.avatar, country: r.country, region: r.region, city: r.city }),
      points: r.points, you: r.player === player, pid: r.player === player ? undefined : await this.seal?.(r.player)
    })))
    let you = null
    if (mine !== undefined && !place.hidden) {
      const listed = rows.find(r => r.you)
      const above = listed ? listed.rank - 1
        : (await this.db.first<{ n: number }>(`SELECT COUNT(*) AS n FROM ${from} WHERE ${where} AND s.points > ?`, period, topic, ...args, mine))!.n
      you = { rank: above + 1, points: mine }
    }
    return { ...base, rows, you }
  }

  private async blockedBy(player: string) {
    return new Set((await this.db.all<{ blocked: string }>('SELECT blocked FROM blocks WHERE player = ?', player)).map(b => b.blocked))
  }

  /** The best player on every topic that has points, and the player's own points on each. */
  async leaders(player: string, near: Place, query: { scope?: string | null, period?: string | null }) {
    const scope = query.scope as Scope
    if (!SCOPES.includes(scope)) throw new RankingError(400, 'invalid', 'Choose a leaderboard.')
    const now = this.now(), kind = query.period === 'all' ? 'all' : 'week', period = kind === 'all' ? 'all' : 'w:' + weekOf(dayOf(now))
    const place = await this.place(player, near)
    const base = { scope, period: kind, ends: kind === 'week' ? weekEnds(now) : null, place }
    if (scope === 'city' ? !place.city : scope === 'state' ? !place.region : scope === 'country' && !place.country) return { ...base, topics: [] }

    const [filter, args] = this.filter(scope, place, player)
    type Best = { topic: string, player: string, name: string, avatar: number, points: number }
    const leading = async () => {
      // Steps from topic to topic in the index and reads only the top of each, however many people have played.
      if (scope === 'world' || scope === 'country') return this.db.all<Best>(`WITH RECURSIVE t(topic) AS (
          SELECT MIN(topic) FROM scores WHERE period = ?1
          UNION ALL SELECT (SELECT MIN(topic) FROM scores WHERE period = ?1 AND topic > t.topic) FROM t WHERE t.topic IS NOT NULL)
        SELECT t.topic, p.player, p.name, p.avatar, s.points FROM t
        JOIN players p ON p.player = (SELECT s.player FROM scores s CROSS JOIN players p ON p.player = s.player
          WHERE s.period = ?1 AND s.topic = t.topic AND NOT p.hidden${filter.replace('?', '?2')} ORDER BY s.points DESC LIMIT 1)
        JOIN scores s ON s.period = ?1 AND s.topic = t.topic AND s.player = p.player
        WHERE t.topic IS NOT NULL AND t.topic != 'all'`, period, ...args)
      // Few people: start from them.
      const seen = new Set<string>()
      return (await this.db.all<Best>(`SELECT s.topic, p.player, p.name, p.avatar, s.points FROM players p CROSS JOIN scores s ON s.player = p.player
        WHERE s.period = ? AND s.topic != 'all' AND NOT p.hidden${filter} ORDER BY s.points DESC`, period, ...args))
        .filter(r => !seen.has(r.topic) && seen.add(r.topic))
    }
    const [best, own, blocked] = await Promise.all([leading(),
      this.db.all<{ topic: string, points: number }>('SELECT topic, points FROM scores WHERE player = ? AND period = ?', player, period),
      this.blockedBy(player)])
    const mine = new Map(own.map(r => [r.topic, r.points]))
    return { ...base, topics: best.map(r => ({
      topic: r.topic, ...(blocked.has(r.player) ? { name: 'Blocked player', avatar: 0 } : { name: shownName(r.name, r.player), avatar: r.avatar }),
      points: r.points, you: r.player === player, mine: mine.get(r.topic) ?? 0
    })) }
  }

  private filter(scope: Scope, place: Place, player: string): [string, unknown[]] {
    switch (scope) {
      case 'world': return ['', []]
      case 'country': return [' AND p.country = ?', [place.country]]
      case 'state': return [' AND p.country = ? AND p.region = ?', [place.country, place.region]]
      // Some countries have cities without a region.
      case 'city': return [' AND p.country = ? AND p.region IS ? AND p.city = ?', [place.country, place.region, place.city]]
      case 'friends': return [` AND (p.player = ? OR p.player IN (SELECT a.friend FROM friends a
        JOIN friends b ON b.player = a.friend AND b.friend = a.player WHERE a.player = ?))`, [player, player]]
    }
  }

  /** A player's place among everyone who has finished a day's quiz. */
  async today(player: string, points: number, day: string) {
    const row = await this.db.first<{ n: number, above: number | null }>(
      `SELECT COUNT(*) AS n, SUM(s.points > ?) AS above FROM scores s CROSS JOIN players p ON p.player = s.player
       WHERE s.period = ? AND s.topic = 'daily' AND (NOT p.hidden OR p.player = ?)`, points, 'd:' + day, player)
    return { rank: (row?.above ?? 0) + 1, players: Math.max(1, row?.n ?? 1) }
  }

  /** Statements that erase a player. */
  static remove(player: string): Statement[] {
    return ['players', 'scores', 'daily_plays'].map(table => [`DELETE FROM ${table} WHERE player = ?`, player])
  }

  /** Moves a guest's points and Daily Quiz to the account they signed in to. */
  async merge(guest: string, account: string) {
    // Nobody gets two tries at one Daily Quiz: when both played it, the account's stands and the guest's points go.
    const twice = await this.db.all<{ day: string, points: number | null }>(
      'SELECT day, points FROM daily_plays WHERE player = ?1 AND day IN (SELECT day FROM daily_plays WHERE player = ?2)', guest, account)
    await this.db.batch([
      ...twice.filter(t => t.points).map((t): Statement =>
        ["UPDATE scores SET points = points - ? WHERE player = ? AND topic = 'all' AND period IN ('all', ?)", t.points, guest, 'w:' + weekOf(t.day)]),
      ['UPDATE OR IGNORE daily_plays SET player = ? WHERE player = ?', account, guest],
      ['UPDATE OR IGNORE players SET player = ? WHERE player = ?', account, guest],
      [`INSERT INTO scores (period, topic, player, points) SELECT period, topic, ?, points FROM scores WHERE player = ? AND points > 0
        ON CONFLICT (period, topic, player) DO UPDATE SET points = points + CASE WHEN topic = 'daily' THEN 0 ELSE excluded.points END`, account, guest],
      ...Rankings.remove(guest)
    ])
  }

  /** Daily cron: boards that nobody can open any more. */
  async cleanup() {
    const today = dayOf(this.now()), ago = (days: number) => dayOf(this.now() - days * DAY)
    await this.db.batch([
      ["DELETE FROM scores WHERE period >= 'd:' AND period < ?", 'd:' + ago(2)],
      ["DELETE FROM scores WHERE period >= 'w:' AND period < ?", 'w:' + weekOf(today)],
      ['DELETE FROM daily_plays WHERE day < ?', ago(2)],
      ['DELETE FROM daily_quizzes WHERE day < ?', ago(30)]
    ])
  }
}

/** Routes /api/rankings and /api/rankings/me for an authenticated player. */
export async function routeRankings(req: Request, player: string, near: Place, rankings: Rankings): Promise<Response> {
  const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
  const url = new URL(req.url)
  try {
    if (url.pathname === '/api/rankings' && req.method === 'GET')
      return json(await rankings.board(player, near, { scope: url.searchParams.get('scope'), period: url.searchParams.get('period'), topic: url.searchParams.get('topic'), limit: url.searchParams.get('limit') }))
    if (url.pathname === '/api/rankings/topics' && req.method === 'GET')
      return json(await rankings.leaders(player, near, { scope: url.searchParams.get('scope'), period: url.searchParams.get('period') }))
    if (url.pathname === '/api/rankings/me' && req.method === 'PUT') {
      const text = await req.text()
      if (text.length > 1024) throw new RankingError(413, 'invalid', 'Request too large.')
      let body
      try { body = JSON.parse(text) } catch { throw new RankingError(400, 'invalid', 'Invalid JSON.') }
      return json(await rankings.setPlace(player, near, body))
    }
    return json({ error: 'missing', message: 'Not found.' }, 404)
  } catch (e) {
    if (e instanceof RankingError) return json({ error: e.kind, message: e.message }, e.status)
    throw e
  }
}
export const placesResponse = () => Response.json({ states, countries }, { headers: { 'Cache-Control': 'public, max-age=86400' } })
