// Friends, usernames, blocks and reports, on the Worker and D1.
// Guests can use all of it. Everything moves to the account when they sign in, and goes when it is deleted.
import { tidy } from '../public/looks.js'
import type { Db, Statement } from './challenges'
import type { Seal, Unseal } from './ids'
import { boardName, shownName, tidyUsername } from './names'
import { dayOf, weekOf, type Place } from './rankings'

export const MAX_FRIENDS = 200
/** Requests a player may have waiting for an answer. */
export const MAX_ASKED = 50
export const DAILY_REPORTS = 20
export const REASONS = ['name', 'cheating', 'harassment']
const DAY = 86400000
// A guest session lasts 30 days and renews while it is used, so after this nobody can come back to it.
const GUEST_DAYS = 45

/** What someone is to the player who is looking. `asked`: you asked them. `asking`: they asked you. */
export type Relation = 'you' | 'none' | 'asked' | 'asking' | 'friend' | 'blocked'
type Profile = { player: string, username: string | null, code: string, seen: number, played: string | null }
/** Days in a row both played, and who has played today. */
export type Streak = { days: number, you: boolean, them: boolean }
type Kept = { streak: number | null, streak_day: string | null, played: string | null }
type Card = { player: string, name: string | null, avatar: number | null, username: string | null }

export class FriendError extends Error {
  constructor(public status: number, public kind: string, message: string) { super(message) }
}
const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789'
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), v => alphabet[v % alphabet.length]).join('')
const gone = () => new FriendError(404, 'missing', 'That player isn’t available.')

/** True for every player the two have blocked, in either direction. */
export const blockedSQL = (them: string) =>
  `EXISTS (SELECT 1 FROM blocks b WHERE (b.player = ? AND b.blocked = ${them}) OR (b.player = ${them} AND b.blocked = ?))`

export class Friends {
  constructor(private db: Db, private seal: Seal, private unseal: Unseal, private now = Date.now) {}

  /** The player's own row, made the first time they use friends. */
  private async mine(player: string): Promise<Profile> {
    const read = () => this.db.first<Profile>('SELECT * FROM profiles WHERE player = ?', player)
    const row = await read()
    if (row) return row
    await this.db.run('INSERT OR IGNORE INTO profiles (player, code, seen) VALUES (?, ?, ?)', player, newCode(), this.now())
    return (await read())!
  }

  /** Keeps the name other people see up to date. Only written when it changed. */
  private async introduce(player: string, body: any) {
    if (body?.name === undefined) return
    const avatar = tidy(body.avatar)
    await this.db.run(`INSERT INTO players (player, name, avatar) VALUES (?, ?, ?)
      ON CONFLICT (player) DO UPDATE SET name = excluded.name, avatar = excluded.avatar
      WHERE name != excluded.name OR avatar != excluded.avatar`, player, boardName(body.name), avatar)
  }

  private async card(c: Card) {
    return { pid: await this.seal(c.player), name: shownName(c.name, c.player), avatar: c.avatar ?? 0, username: c.username }
  }

  /** A run stands until a whole day passes without both of them. */
  private kept(row: Kept | null, mine: string | null | undefined): Streak | null {
    const now = this.now(), today = dayOf(now)
    if (!row?.streak || !row.streak_day || row.streak_day < dayOf(now - DAY)) return null
    return { days: row.streak, you: mine === today, them: row.played === today }
  }

  /**
   * Notes that these players finished a game today, and adds a day with every friend who also has.
   * Any number of games in a day counts once.
   */
  static async played(db: Db, players: string[], now = Date.now()) {
    const day = dayOf(now)
    await db.batch([...new Set(players)].flatMap((player): Statement[] => [
      ['UPDATE profiles SET played = ?2 WHERE player = ?1 AND (played IS NULL OR played < ?2)', player, day],
      Friends.together(player, now)
    ]))
  }
  private static together(player: string, now: number): Statement {
    const friends = `SELECT a.friend FROM friends a JOIN friends b ON b.player = a.friend AND b.friend = a.player
      JOIN profiles p ON p.player = a.friend WHERE a.player = ?1 AND p.played = ?2`
    return [`UPDATE friends SET streak = CASE WHEN streak_day = ?3 THEN streak + 1 ELSE 1 END, streak_day = ?2
      WHERE (streak_day IS NULL OR streak_day < ?2) AND EXISTS (SELECT 1 FROM profiles WHERE player = ?1 AND played = ?2)
        AND ((player = ?1 AND friend IN (${friends})) OR (friend = ?1 AND player IN (${friends})))`, player, dayOf(now), dayOf(now - DAY)]
  }

  async list(player: string) {
    // Only read here, so looking for requests costs no write. POST /link makes the first link.
    const me = await this.db.first<Profile>('SELECT * FROM profiles WHERE player = ?', player)
    const card = 'f.other AS player, p.name, p.avatar, u.username'
    const join = 'LEFT JOIN players p ON p.player = f.other LEFT JOIN profiles u ON u.player = f.other'
    const [rows, blocked] = await Promise.all([
      this.db.all<Card & Kept & { mine: number, theirs: number, points: number | null }>(
        `SELECT ${card}, MAX(f.mine) AS mine, MAX(f.theirs) AS theirs, MAX(f.streak) AS streak, MAX(f.streak_day) AS streak_day, u.played,
           CASE WHEN p.hidden THEN NULL ELSE COALESCE(s.points, 0) END AS points
         FROM (SELECT friend AS other, 1 AS mine, 0 AS theirs, streak, streak_day FROM friends WHERE player = ?1
           UNION ALL SELECT player, 0, 1, streak, streak_day FROM friends WHERE friend = ?1) f
         ${join} LEFT JOIN scores s ON s.player = f.other AND s.topic = 'all' AND s.period = ?2
         GROUP BY f.other ORDER BY p.name COLLATE NOCASE`, player, 'w:' + weekOf(dayOf(this.now()))),
      this.db.all<Card>(`SELECT ${card} FROM (SELECT blocked AS other FROM blocks WHERE player = ?) f ${join} ORDER BY p.name COLLATE NOCASE`, player)
    ])
    const cards = (list: Card[]) => Promise.all(list.map(r => this.card(r)))
    const friends = rows.filter(r => r.mine && r.theirs)
    return {
      username: me?.username ?? null, code: me?.code ?? null,
      friends: (await cards(friends)).map((c, i) => ({ ...c, points: friends[i].points, streak: this.kept(friends[i], me?.played) })),
      asking: await cards(rows.filter(r => !r.mine)),
      asked: await cards(rows.filter(r => !r.theirs)),
      blocked: await cards(blocked)
    }
  }

  async rename(player: string, body: any) {
    await this.introduce(player, body)
    await this.mine(player)
    const username = body?.username ? tidyUsername(body.username) : null
    if (body?.username && !username)
      throw new FriendError(400, 'invalid', 'Use 3 to 15 letters, numbers or underscores, starting with a letter. Some names aren’t allowed.')
    // The unique index decides when two people pick the same name at once.
    const { changes } = await this.db.run('UPDATE OR IGNORE profiles SET username = ?, seen = ? WHERE player = ?', username, this.now(), player)
    if (!changes) throw new FriendError(409, 'taken', 'Someone already has that username.')
    return { username }
  }

  /** A first friend link, or a new one so the old one stops working. */
  async relink(player: string, body: any = {}) {
    await this.introduce(player, body)
    await this.mine(player)
    const code = newCode()
    await this.db.run('UPDATE profiles SET code = ? WHERE player = ?', code, player)
    return { code }
  }

  private async blockedEitherWay(a: string, b: string) {
    return !!await this.db.first('SELECT 1 AS yes FROM blocks WHERE (player = ?1 AND blocked = ?2) OR (player = ?2 AND blocked = ?1)', a, b)
  }

  async relation(player: string, other: string): Promise<Relation> {
    if (player === other) return 'you'
    const [blocked, rows] = await Promise.all([
      this.db.first('SELECT 1 AS yes FROM blocks WHERE player = ? AND blocked = ?', player, other),
      this.db.all<{ player: string }>('SELECT player FROM friends WHERE (player = ?1 AND friend = ?2) OR (player = ?2 AND friend = ?1)', player, other)])
    if (blocked) return 'blocked'
    const mine = rows.some(r => r.player === player), theirs = rows.some(r => r.player === other)
    return mine && theirs ? 'friend' : mine ? 'asked' : theirs ? 'asking' : 'none'
  }

  /** One player, as someone else sees them. */
  async view(player: string, other: string) {
    const [row, relation] = await Promise.all([this.db.first<Card>(
      `SELECT ?1 AS player, (SELECT name FROM players WHERE player = ?1) AS name, (SELECT avatar FROM players WHERE player = ?1) AS avatar,
        (SELECT username FROM profiles WHERE player = ?1) AS username`, other), this.relation(player, other)])
    const card = { ...await this.card(row!), relation }
    if (relation !== 'friend') return card
    const both = await this.db.first<Kept & { mine: string | null }>(`SELECT streak, streak_day, (SELECT played FROM profiles WHERE player = ?2) AS played,
      (SELECT played FROM profiles WHERE player = ?1) AS mine FROM friends WHERE player = ?1 AND friend = ?2`, player, other)
    return { ...card, streak: this.kept(both, both?.mine) }
  }

  /** Finds a player by sealed id, username or friend link. */
  private async find(by: any): Promise<string> {
    let found: string | null | undefined
    if (by?.pid !== undefined) found = await this.unseal(by.pid)
    else if (by?.code !== undefined)
      found = (await this.db.first<Profile>('SELECT player FROM profiles WHERE code = ?', String(by.code).toLowerCase()))?.player
    else {
      const username = tidyUsername(by?.username)
      found = username && (await this.db.first<Profile>('SELECT player FROM profiles WHERE username = ?', username))?.player
      if (!found) throw new FriendError(404, 'missing', 'No one has that username. Check the spelling.')
    }
    if (!found) throw by?.code !== undefined ? new FriendError(404, 'missing', 'This friend link no longer works. Ask for a new one.') : gone()
    return found
  }

  async look(player: string, by: any) {
    const other = await this.find(by)
    // Someone who blocked you cannot be found by name or link. From a match or a board you already see them.
    if (by.pid === undefined && player !== other && await this.blockedEitherWay(player, other) && await this.relation(player, other) !== 'blocked')
      throw new FriendError(404, 'missing', by.code !== undefined ? 'This friend link no longer works. Ask for a new one.' : 'No one has that username. Check the spelling.')
    const seen = await this.view(player, other)
    return by.full === undefined ? seen : { ...seen, ...await this.facts(player, other) }
  }

  /**
   * What a profile page shows: points, place and best topics, as on the rankings.
   * Someone hidden from rankings and someone who blocked you look the same: no points.
   */
  private async facts(player: string, other: string) {
    const none = { points: null, week: null, yours: null, rank: null, place: null, played: 0, topics: [] }
    const them = await this.db.first<Place & { hidden: number }>('SELECT country, region, city, hidden FROM players WHERE player = ?', other)
    if (player !== other && (them?.hidden || await this.blockedEitherWay(player, other))) return none
    const week = 'w:' + weekOf(dayOf(this.now()))
    const [theirs, mine] = await Promise.all([
      this.db.all<{ period: string, topic: string, points: number }>(`SELECT period, topic, points FROM scores
        WHERE player = ?1 AND (period = 'all' OR (period = ?2 AND topic = 'all')) ORDER BY points DESC`, other, week),
      this.db.first<{ points: number }>("SELECT points FROM scores WHERE period = ? AND topic = 'all' AND player = ?", week, player)])
    const ever = theirs.filter(r => r.period === 'all'), points = ever.find(r => r.topic === 'all')?.points ?? 0
    const topics = ever.filter(r => r.topic !== 'all' && r.topic !== 'daily')
    const above = points && !them?.hidden ? await this.db.first<{ n: number }>(`SELECT COUNT(*) AS n FROM scores s CROSS JOIN players p ON p.player = s.player
      WHERE s.period = 'all' AND s.topic = 'all' AND NOT p.hidden AND s.points > ?`, points) : null
    return {
      points, week: theirs.find(r => r.period === week)?.points ?? 0, yours: mine?.points ?? 0, rank: above && above.n + 1,
      place: them && { country: them.country, region: them.region, city: them.city },
      played: topics.length, topics: topics.slice(0, 6).map(({ topic, points }) => ({ topic, points }))
    }
  }

  /** Asks, or accepts when they asked first. Sharing a friend link is its owner's yes, so using one makes friends at once. */
  async add(player: string, body: any) {
    const other = await this.find(body)
    if (other === player) throw new FriendError(400, 'self', body?.code !== undefined ? 'This is your own friend link. Send it to a friend.' : 'That’s you.')
    await this.introduce(player, body)
    await this.mine(player)
    const before = await this.relation(player, other)
    if (before === 'blocked') throw new FriendError(409, 'blocked', 'You blocked this player. Unblock them first.')
    // Looks like any unanswered request, so a block is not announced to the person it is about.
    if (await this.blockedEitherWay(player, other)) return { ...await this.view(player, other), relation: 'asked' }
    if (before === 'friend') return this.view(player, other)
    const linked = body?.code !== undefined, now = this.now()
    const count = async (who: string) => (await this.db.first<{ friends: number, asked: number }>(
      `SELECT COUNT(b.player) AS friends, COUNT(*) - COUNT(b.player) AS asked
       FROM friends a LEFT JOIN friends b ON b.player = a.friend AND b.friend = a.player WHERE a.player = ?`, who))!
    const mine = await count(player)
    if (mine.friends >= MAX_FRIENDS) throw new FriendError(409, 'limit', `You have ${MAX_FRIENDS} friends, which is the most Quizdash can hold.`)
    if (linked || before === 'asking') {
      if ((await count(other)).friends >= MAX_FRIENDS) throw new FriendError(409, 'limit', 'Their friends list is full.')
      await this.db.batch([
        ['INSERT OR IGNORE INTO friends (player, friend, created_at) VALUES (?, ?, ?)', player, other, now],
        ['INSERT OR IGNORE INTO friends (player, friend, created_at) VALUES (?, ?, ?)', other, player, now],
        Friends.together(player, now)
      ])
    } else {
      if (before === 'none' && mine.asked >= MAX_ASKED) throw new FriendError(429, 'limit', 'You have a lot of requests waiting. Cancel some first.')
      await this.db.run('INSERT OR IGNORE INTO friends (player, friend, created_at) VALUES (?, ?, ?)', player, other, now)
    }
    return this.view(player, other)
  }

  private static part(a: string, b: string): Statement[] {
    return [
      ['DELETE FROM friends WHERE (player = ?1 AND friend = ?2) OR (player = ?2 AND friend = ?1)', a, b],
      // Challenges between them that nobody has accepted yet.
      [`DELETE FROM challenge_invites WHERE (player = ?1 AND challenge_id IN (SELECT challenge_id FROM attempts WHERE device = ?2 AND seat = 0))
        OR (player = ?2 AND challenge_id IN (SELECT challenge_id FROM attempts WHERE device = ?1 AND seat = 0))`, a, b]
    ]
  }

  /** Ends a friendship, declines a request or takes one back. */
  async remove(player: string, body: any) {
    const other = await this.find({ pid: body?.pid ?? '' })
    await this.db.batch(Friends.part(player, other))
    return this.view(player, other)
  }

  async block(player: string, body: any) {
    const other = await this.find({ pid: body?.pid ?? '' })
    if (other === player) throw new FriendError(400, 'self', 'That’s you.')
    await this.db.batch([...Friends.part(player, other), ['INSERT OR IGNORE INTO blocks (player, blocked, created_at) VALUES (?, ?, ?)', player, other, this.now()]])
    return this.view(player, other)
  }

  async unblock(player: string, body: any) {
    const other = await this.find({ pid: body?.pid ?? '' })
    await this.db.run('DELETE FROM blocks WHERE player = ? AND blocked = ?', player, other)
    return this.view(player, other)
  }

  /** Kept for a person to read. Reporting also blocks unless the player says not to. */
  async report(player: string, body: any) {
    const other = await this.find({ pid: body?.pid ?? '' })
    if (other === player) throw new FriendError(400, 'self', 'That’s you.')
    if (!REASONS.includes(body?.reason)) throw new FriendError(400, 'invalid', 'Choose what’s wrong.')
    const made = await this.db.first<{ n: number }>('SELECT COUNT(*) AS n FROM reports WHERE reporter = ? AND created_at > ?', player, this.now() - DAY)
    if (made!.n >= DAILY_REPORTS) throw new FriendError(429, 'limit', 'You have sent a lot of reports today. Try again tomorrow.')
    const them = await this.view(player, other)
    await this.db.run(`INSERT INTO reports (reporter, reported, reason, name, username, created_at) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT (reporter, reported, reason) DO UPDATE SET name = excluded.name, username = excluded.username, created_at = excluded.created_at`,
      player, other, body.reason, them.name, them.username, this.now())
    return body?.block === false ? them : this.block(player, body)
  }

  /** Everyone this player should not meet: people they blocked and people who blocked them. */
  static async barred(db: Db, player: string) {
    const rows = await db.all<{ other: string }>(
      `SELECT blocked AS other, created_at FROM blocks WHERE player = ?1 UNION SELECT player, created_at FROM blocks WHERE blocked = ?1
       ORDER BY created_at DESC LIMIT 100`, player)
    return [...new Set(rows.map(r => r.other))]
  }

  static async areFriends(db: Db, a: string, b: string) {
    return (await db.all('SELECT player FROM friends WHERE (player = ?1 AND friend = ?2) OR (player = ?2 AND friend = ?1)', a, b)).length === 2
  }

  /** A guest whose session was renewed is still around. */
  static seen(db: Db, player: string, now = Date.now()) {
    return db.run('UPDATE profiles SET seen = ? WHERE player = ?', now, player)
  }

  /** Statements that erase a player here. */
  static erase(player: string): Statement[] {
    return [
      ['DELETE FROM profiles WHERE player = ?', player],
      ['DELETE FROM friends WHERE player = ?1 OR friend = ?1', player],
      ['DELETE FROM blocks WHERE player = ?1 OR blocked = ?1', player],
      ['DELETE FROM reports WHERE reporter = ?1 OR reported = ?1', player],
      ['DELETE FROM challenge_invites WHERE player = ?', player]
    ]
  }

  /** Moves a guest's friends, blocks and username to the account they signed in to. */
  static async merge(db: Db, guest: string, account: string) {
    const [from, to] = await Promise.all([guest, account].map(p => db.first<Profile>('SELECT * FROM profiles WHERE player = ?', p)))
    const move = (table: string, column: string): Statement => [`UPDATE OR IGNORE ${table} SET ${column} = ? WHERE ${column} = ?`, account, guest]
    await db.batch([
      ["UPDATE profiles SET played = ?2 WHERE player = ?1 AND ?2 > COALESCE(played, '')", account, from?.played ?? ''],
      // An account that already has a profile keeps its own link, and its username if it has one.
      move('profiles', 'player'),
      ['DELETE FROM profiles WHERE player = ?', guest],
      ...(from?.username && to && !to.username ? [['UPDATE OR IGNORE profiles SET username = ? WHERE player = ?', from.username, account] as Statement] : []),
      move('friends', 'player'), move('friends', 'friend'), move('blocks', 'player'), move('blocks', 'blocked'),
      move('reports', 'reporter'), move('reports', 'reported'), move('challenge_invites', 'player'),
      ['DELETE FROM friends WHERE player = friend'], ['DELETE FROM blocks WHERE player = blocked'],
      ...Friends.erase(guest)
    ])
  }

  /** Daily cron: guests who cannot come back, and reports older than a year. */
  static async cleanup(db: Db, now = Date.now()) {
    const lost = await db.all<{ player: string }>(`SELECT player FROM profiles WHERE player NOT LIKE 'u\\_%' ESCAPE '\\' AND seen < ? LIMIT 50`, now - GUEST_DAYS * DAY)
    // Reports about them stay until someone has read them.
    for (const { player } of lost) await db.batch(Friends.erase(player).filter(([sql]) => !sql.includes('reports')))
    await db.run('DELETE FROM challenge_invites WHERE challenge_id NOT IN (SELECT id FROM challenges)')
    await db.run('DELETE FROM reports WHERE created_at < ?', now - 365 * DAY)
  }
}

/** Routes /api/friends for an authenticated player. */
export async function routeFriends(req: Request, player: string, friends: Friends): Promise<Response> {
  const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
  try {
    const url = new URL(req.url), action = url.pathname.slice('/api/friends'.length)
    if (req.method === 'GET') {
      if (action === '') return json(await friends.list(player))
      if (action === '/player') return json(await friends.look(player, Object.fromEntries(url.searchParams)))
    } else if (req.method === 'POST') {
      const text = await req.text()
      if (text.length > 2048) throw new FriendError(413, 'invalid', 'Request too large.')
      let body
      try { body = JSON.parse(text || '{}') } catch { throw new FriendError(400, 'invalid', 'Invalid JSON.') }
      switch (action) {
        case '': return json(await friends.add(player, body))
        case '/me': return json(await friends.rename(player, body))
        case '/link': return json(await friends.relink(player, body))
        case '/remove': return json(await friends.remove(player, body))
        case '/block': return json(await friends.block(player, body))
        case '/unblock': return json(await friends.unblock(player, body))
        case '/report': return json(await friends.report(player, body))
      }
    }
    return json({ error: 'missing', message: 'Not found.' }, 404)
  } catch (e) {
    if (e instanceof FriendError) return json({ error: e.kind, message: e.message }, e.status)
    throw e
  }
}
