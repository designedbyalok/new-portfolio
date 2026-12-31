// Async challenges on the Worker and D1, with no Durable Object involved.
// Each question costs two Worker requests (next, answer) and two row writes, so the free
// plan's 100,000 daily writes cover several thousand challenge plays a day.
import { answersOf, recordAnswers } from './question-stats'
import { tidy } from '../public/looks.js'
import { clockOf, questionHash, seenHashes, visible, readPick, isCorrect, points, faster, CLASSIC, ALL_KINDS, type Dealt, type Pick } from './questions'
import { difficultyChoice } from './difficulty'
import type { Bank } from './question-bank'
import { HIDDEN, isLogoPicture, platformOf, showsTopic, type Platform } from './logo-pictures'
import type { Rankings } from './rankings'
import { Friends, blockedSQL } from './friends'
import type { Seal, Unseal } from './ids'
import { findLesson, isLesson, lessonDeck, lessonOf, topicOf, LEARN_SIZE, type ReadUnit } from './learn-deck'

export type Statement = [sql: string, ...args: unknown[]]
export interface Db {
  first<T = any>(sql: string, ...args: unknown[]): Promise<T | null>
  all<T = any>(sql: string, ...args: unknown[]): Promise<T[]>
  run(sql: string, ...args: unknown[]): Promise<{ changes: number }>
  /** All of them or none. */
  batch(statements: Statement[]): Promise<void>
}

// A pick that arrives a little after the clock ran out still counts, to absorb network delay.
export const GRACE_MS = 1500
export const TTL_MS = 7 * 86400000
export const DAILY_CREATES = 50
const SIZES = [5, 7, 10]

type Entry = Dealt
type ChallengeRow = { id: string, topic: string, size: number, mode: 'friend' | 'open', deck: string, created_at: number, expires_at: number }
type InviteRow = { challenge_id: string, player: string, declined: number, name?: string | null, avatar?: number | null }
type AttemptRow = { challenge_id: string, seat: number, device: string, name: string, avatar: number,
  turn: number, sent_at: number | null, picks: string, started_at: number, finished_at: number | null }

export class ChallengeError extends Error {
  constructor(public status: number, public kind: string, message: string) { super(message) }
}

const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789'
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), v => alphabet[v % alphabet.length]).join('')
const clean = (p: any) => ({
  name: String(p?.name ?? '').trim().slice(0, 18) || 'Player',
  avatar: tidy(p?.avatar)
})

/** Round winner, kept for older callers: plain choice questions. */
export function winner(key: number, a: Pick, b: Pick) {
  return faster({ kind: 'choice', key } as Dealt, a, b)
}

export class Challenges {
  /** `bank` is only needed to create challenges; each one keeps its own copy of the deck. */
  constructor(private db: Db, private bank?: Bank, private now = Date.now, private rankings?: Rankings,
    /** Names other players to clients, for challenges between friends. */
    private ids?: { seal: Seal, unseal: Unseal },
    /** Reads a Learn unit's file, for challenges on a unit or a course. */
    private readUnit?: ReadUnit) {}

  private fromBank<T>(read: (bank: Bank) => Promise<T>) { return this.from(this.bank, read) }
  private fromLearn<T>(read: (unit: ReadUnit) => Promise<T>) { return this.from(this.readUnit, read) }
  private async from<S, T>(source: S | undefined, read: (source: S) => Promise<T>): Promise<T> {
    try {
      if (!source) throw new Error('No questions to read')
      return await read(source)
    } catch (error) {
      console.error('Could not load questions:', error)
      throw new ChallengeError(503, 'unavailable', 'Questions are not loading right now. Please try again.')
    }
  }

  private allow(platform: Platform, topic: string) {
    if (!showsTopic(platform, topic)) throw new ChallengeError(403, 'unavailable', HIDDEN)
  }

  async create(device: string, body: any, platform: Platform = 'web') {
    const { mode, size } = body ?? {}
    // A unit or course from Learn, instead of a match topic. Only for friends: nobody is waiting on one.
    const lesson = findLesson(body?.learn), topic = lesson ? topicOf(lesson.id) : body?.topic
    const difficulty = difficultyChoice(body?.difficulty)
    if (lesson ? mode !== 'friend' || size !== LEARN_SIZE :
      body?.learn !== undefined || !['friend', 'open'].includes(mode) || !SIZES.includes(size) || typeof topic !== 'string' ||
      !(topic === 'mixed' || await this.fromBank(bank => bank.has(topic))))
      throw new ChallengeError(400, 'invalid', 'Choose a topic and match length.')
    this.allow(platform, topic)
    const now = this.now()
    const made = await this.db.first<{ n: number }>(
      'SELECT COUNT(*) AS n FROM attempts WHERE device = ? AND seat = 0 AND started_at > ?', device, now - 86400000)
    if ((made?.n ?? 0) >= DAILY_CREATES) throw new ChallengeError(429, 'limit', 'You have started a lot of challenges today. Try again tomorrow.')
    const player = clean(body)
    const friend = body?.to === undefined ? null : await this.ids?.unseal(body.to) ?? ''
    if (friend !== null && (mode !== 'friend' || !await Friends.areFriends(this.db, device, friend)))
      throw new ChallengeError(403, 'not-friends', 'You can only challenge someone on your friends list.')
    // An open challenge first looks for someone who already played this topic and length.
    if (mode === 'open') {
      const candidates = await this.db.all<{ id: string }>(
        `SELECT c.id FROM challenges c JOIN attempts a ON a.challenge_id = c.id AND a.seat = 0
         WHERE c.mode = 'open' AND c.topic = ? AND c.size = ? AND c.difficulty = ? AND c.expires_at > ?
           AND a.device != ? AND a.finished_at IS NOT NULL
           AND NOT EXISTS (SELECT 1 FROM attempts b WHERE b.challenge_id = c.id AND b.seat = 1)
           AND NOT ${blockedSQL('a.device')}
         ORDER BY c.created_at LIMIT 3`, topic, size, difficulty, now, device, device, device)
      for (const { id } of candidates) {
        const { changes } = await this.db.run(
          'INSERT OR IGNORE INTO attempts (challenge_id, seat, device, name, avatar, started_at) VALUES (?, 1, ?, ?, ?, ?)',
          id, device, player.name, player.avatar, now)
        if (changes) return { id, seat: 1 }
      }
    }
    const id = newId()
    // Apps on protocol 2 and later get the new formats too.
    const kinds = Number.isInteger(body?.v) && body.v >= 2 ? ALL_KINDS : CLASSIC
    const seen = [...seenHashes(body?.seen), ...await this.asked(device)]
    const questions: Entry[] = lesson ? await this.fromLearn(read => lessonDeck(lesson, read, seen))
      : await this.fromBank(bank => bank.deck(topic, size, seen, kinds, difficulty))
    // Together, so a failure halfway never leaves a challenge without its player or its friend.
    await this.db.batch([
      ['INSERT INTO challenges (id, topic, size, mode, difficulty, deck, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        id, topic, size, mode, difficulty, JSON.stringify(questions), now, now + TTL_MS],
      ['INSERT INTO attempts (challenge_id, seat, device, name, avatar, started_at) VALUES (?, 0, ?, ?, ?, ?)',
        id, device, player.name, player.avatar, now],
      ...(friend ? [['INSERT INTO challenge_invites (challenge_id, player) VALUES (?, ?)', id, friend] as Statement] : [])
    ])
    return { id, seat: 0 }
  }

  /** Questions from this device's latest challenges, so the next one does not repeat them. */
  private async asked(device: string) {
    const rows = await this.db.all<{ deck: string }>(
      `SELECT c.deck FROM attempts a JOIN challenges c ON c.id = a.challenge_id
       WHERE a.device = ? ORDER BY a.started_at DESC LIMIT 20`, device)
    return rows.flatMap(r => (JSON.parse(r.deck) as Entry[]).map(questionHash))
  }

  async join(device: string, id: string, body: any, platform: Platform = 'web') {
    const { challenge, attempts, invite } = await this.load(id)
    this.allow(platform, challenge.topic)
    const mine = attempts.find(a => a.device === device)
    if (mine) return { id, seat: mine.seat }
    if (challenge.expires_at <= this.now()) throw new ChallengeError(410, 'expired', 'This challenge has expired.')
    if (invite && (invite.player !== device || invite.declined)) throw new ChallengeError(409, 'taken', 'This challenge was sent to someone else.')
    if (!attempts[0] || (await Friends.barred(this.db, device)).includes(attempts[0].device)) throw new ChallengeError(404, 'missing', 'Challenge not found.')
    const player = clean(body)
    const { changes } = await this.db.run(
      'INSERT OR IGNORE INTO attempts (challenge_id, seat, device, name, avatar, started_at) VALUES (?, 1, ?, ?, ?, ?)',
      id, device, player.name, player.avatar, this.now())
    if (!changes) throw new ChallengeError(409, 'taken', 'Someone else already accepted this challenge.')
    return { id, seat: 1 }
  }

  /** Says no to a friend's challenge. It leaves their list, and the sender sees it was declined. */
  async decline(device: string, id: string) {
    const { changes } = await this.db.run(`UPDATE challenge_invites SET declined = 1 WHERE challenge_id = ? AND player = ?
      AND NOT EXISTS (SELECT 1 FROM attempts WHERE challenge_id = ? AND device = ?)`, id, device, id, device)
    if (!changes) throw new ChallengeError(404, 'missing', 'Challenge not found.')
    return { id }
  }

  /** The current question, or the next one. A question whose time ran out is recorded as unanswered. */
  async next(device: string, id: string, country?: string | null, platform: Platform = 'web'): Promise<any> {
    const { challenge, attempt } = await this.mine(device, id)
    this.allow(platform, challenge.topic)
    const questions: Entry[] = JSON.parse(challenge.deck)
    const picks: Pick[] = JSON.parse(attempt.picks)
    let turn = attempt.turn
    const now = this.now()
    if (attempt.sent_at != null) {
      const elapsed = now - attempt.sent_at
      // Asking again for an open question resends it with the time left, never a fresh clock.
      const clock = clockOf(questions[turn])
      if (elapsed < clock)
        return { done: false, turn, size: challenge.size, left: clock - elapsed, question: visible(questions[turn]) }
      picks[turn] = null
      turn++
    }
    if (turn >= challenge.size) {
      if (await this.save(attempt, turn, picks, null, now)) await this.finish(challenge, questions, picks, device, country)
      return { done: true, turn, size: challenge.size }
    }
    // Another tab asked at the same moment; its clock is the one that counts.
    if (!await this.save(attempt, turn, picks, now, null)) return this.next(device, id, country, platform)
    return { done: false, turn, size: challenge.size, left: clockOf(questions[turn]), question: visible(questions[turn]) }
  }

  async answer(device: string, id: string, body: any, country?: string | null) {
    const { challenge, attempt } = await this.mine(device, id)
    const { turn } = body ?? {}
    if (attempt.sent_at == null || turn !== attempt.turn)
      throw new ChallengeError(409, 'out-of-turn', 'That question is no longer open.')
    const questions: Entry[] = JSON.parse(challenge.deck)
    const q = questions[turn]
    const picks: Pick[] = JSON.parse(attempt.picks)
    const now = this.now()
    const elapsed = now - attempt.sent_at
    const clock = clockOf(q)
    const read = readPick(q, body, Math.min(elapsed, clock))
    if (!read) throw new ChallengeError(400, 'invalid', 'That answer does not fit the question.')
    const pick: Pick = elapsed <= clock + GRACE_MS ? read : null
    picks[turn] = pick
    const done = turn + 1 >= challenge.size
    // Only the first of two answers sent at once counts, so nobody can see the result of one and change it with another.
    if (!await this.save(attempt, turn + 1, picks, null, done ? now : null))
      throw new ChallengeError(409, 'out-of-turn', 'That question is no longer open.')
    if (done) await this.finish(challenge, questions, picks, device, country)
    return { turn, key: q.key, correct: isCorrect(q, pick), points: points(q, pick, done), time: pick?.time ?? null, done }
  }

  /** Moves an attempt on, unless something else already has since it was read. */
  private async save(was: AttemptRow, turn: number, picks: Pick[], sentAt: number | null, finishedAt: number | null) {
    const { changes } = await this.db.run(
      'UPDATE attempts SET turn = ?, picks = ?, sent_at = ?, finished_at = ? WHERE challenge_id = ? AND seat = ? AND turn = ? AND sent_at IS ?',
      turn, JSON.stringify(picks), sentAt, finishedAt, was.challenge_id, was.seat, was.turn, was.sent_at)
    return changes > 0
  }

  private finish(challenge: ChallengeRow, questions: Entry[], picks: Pick[], device: string, country?: string | null) {
    return Promise.all([this.measure(challenge.topic, questions.slice(0, challenge.size), picks), this.streaks(device), this.score(challenge.id, device, country)])
  }

  /** Adds a finished attempt to the totals of how each question is answered, which are about match questions only. Never fails the attempt. */
  private async measure(topic: string, questions: Entry[], picks: Pick[]) {
    if (isLesson(topic)) return
    try { await recordAnswers(this.db, answersOf(questions, picks)) } catch (error) { console.error('Question stats:', error) }
  }

  /** Counts the day for this player's streaks. */
  private async streaks(device: string) {
    try { await Friends.played(this.db, [device], this.now()) } catch (error) { console.error('Friend streaks:', error) }
  }

  /** Adds both players' points to the rankings, once, when the second one finishes. */
  private async score(id: string, device: string, country?: string | null) {
    if (!this.rankings) return
    try {
      const { challenge, attempts } = await this.load(id)
      // Learn's answers are public, so it never counts for rankings.
      if (isLesson(challenge.topic) || attempts.length < 2 || attempts.some(a => a.finished_at == null)) return
      const { changes } = await this.db.run('UPDATE challenges SET scored = 1 WHERE id = ? AND scored = 0', id)
      if (!changes) return
      const deck: Entry[] = JSON.parse(challenge.deck)
      await this.rankings.record(challenge.topic, attempts.map(a => {
        const picks: Pick[] = JSON.parse(a.picks)
        return { player: a.device, name: a.name, avatar: a.avatar, country: a.device === device ? country : null,
          points: deck.reduce((n, q, i) => n + points(q, picks[i] ?? null, i === challenge.size - 1), 0) }
      }))
    } catch (error) { console.error('Challenge ranking:', error) }
  }

  async summary(device: string, id: string, platform: Platform = 'web') {
    const { challenge, attempts, invite } = await this.load(id)
    const summary = this.describe(device, challenge, attempts, true, invite)
    // Played on a platform that shows logos and looked back at on one that doesn't.
    for (const round of summary.rounds ?? []) if (isLogoPicture(round.image) && !showsTopic(platform, round.topic)) round.image = undefined
    if (this.ids) for (const p of summary.players)
      if (p.seat !== summary.you) p.pid = await this.ids.seal(attempts.find(a => a.seat === p.seat)!.device)
    return summary
  }

  /** The caller's challenges from the last week, newest first, without question details. */
  async list(device: string) {
    const rows = await this.db.all<ChallengeRow & { seat: number }>(
      `SELECT c.* FROM challenges c WHERE c.expires_at > ? AND c.id IN (
         SELECT challenge_id FROM attempts WHERE device = ?
         -- A friend's challenge arrives once they have played it.
         UNION SELECT i.challenge_id FROM challenge_invites i JOIN attempts a ON a.challenge_id = i.challenge_id AND a.seat = 0
           WHERE i.player = ? AND NOT i.declined AND a.finished_at IS NOT NULL)
       ORDER BY c.created_at DESC LIMIT 30`, this.now(), device, device)
    if (!rows.length) return []
    const [all, invites] = await Promise.all([
      this.db.all<AttemptRow>(`SELECT * FROM attempts WHERE challenge_id IN (${rows.map(() => '?').join(',')})`, ...rows.map(r => r.id)),
      this.invites(rows.map(r => r.id))])
    return rows.map(c => this.describe(device, c, all.filter(a => a.challenge_id === c.id), false, invites.find(i => i.challenge_id === c.id)))
  }

  private invites(ids: string[]) {
    return this.db.all<InviteRow>(`SELECT i.*, p.name, p.avatar FROM challenge_invites i LEFT JOIN players p ON p.player = i.player
      WHERE i.challenge_id IN (${ids.map(() => '?').join(',')})`, ...ids)
  }

  /** Deletes expired challenges. Runs from the Worker's daily cron trigger. */
  async cleanup() {
    const now = this.now()
    await this.db.run('DELETE FROM attempts WHERE challenge_id IN (SELECT id FROM challenges WHERE expires_at <= ?)', now)
    const { changes } = await this.db.run('DELETE FROM challenges WHERE expires_at <= ?', now)
    return changes
  }

  private async load(id: string) {
    if (!/^[a-z0-9]{10}$/.test(id)) throw new ChallengeError(404, 'missing', 'Challenge not found.')
    // Asked together: the database can be far from the player, so one trip after another adds up.
    const [challenge, attempts, [invite]] = await Promise.all([
      this.db.first<ChallengeRow>('SELECT * FROM challenges WHERE id = ?', id),
      this.db.all<AttemptRow>('SELECT * FROM attempts WHERE challenge_id = ? ORDER BY seat', id),
      this.invites([id])])
    if (!challenge) throw new ChallengeError(404, 'missing', 'Challenge not found.')
    return { challenge, attempts, invite }
  }

  private async mine(device: string, id: string) {
    const { challenge, attempts } = await this.load(id)
    const attempt = attempts.find(a => a.device === device)
    if (!attempt) throw new ChallengeError(403, 'not-joined', 'Accept the challenge first.')
    if (attempt.finished_at != null) throw new ChallengeError(409, 'finished', 'You have already played this challenge.')
    if (challenge.expires_at <= this.now()) throw new ChallengeError(410, 'expired', 'This challenge has expired.')
    return { challenge, attempt }
  }

  private describe(device: string, c: ChallengeRow, attempts: AttemptRow[], details: boolean, invite?: InviteRow) {
    const now = this.now()
    const me = attempts.find(a => a.device === device)
    const you = me?.seat ?? null
    const finished = (a?: AttemptRow) => a?.finished_at != null
    const other = attempts.find(a => a !== me)
    const both = attempts.length === 2 && attempts.every(finished)
    const questions: Entry[] = JSON.parse(c.deck)
    // Indexed by seat, whatever order the rows arrived in.
    const picks: Pick[][] = [0, 1].map(seat => JSON.parse(attempts.find(a => a.seat === seat)?.picks ?? '[]'))
    const winners = both ? questions.map((q, i) => faster(q, picks[0][i] ?? null, picks[1][i] ?? null)) : []
    const scores = [0, 1].map(seat => questions.map((q, i) => points(q, picks[seat][i] ?? null, i === c.size - 1)))
    const status = c.expires_at <= now ? 'expired'
      : !me ? (attempts.some(a => a.seat === 1) || invite && (invite.player !== device || invite.declined) ? 'closed' : 'join')
      : !finished(me) ? 'play'
      : !other ? 'open'
      : !finished(other) ? 'waiting' : 'done'
    const summary: any = {
      // An app from before Learn challenges shows one as mixed topics. Newer ones read `learn`.
      id: c.id, topic: isLesson(c.topic) ? 'mixed' : c.topic, learn: lessonOf(c.topic), size: c.size, mode: c.mode, createdAt: c.created_at, expiresAt: c.expires_at, you, status,
      // Sent to one friend. Only the two of them are told who.
      to: invite && (you === 0 || invite.player === device) ? { name: invite.name ?? 'Your friend', avatar: invite.avatar ?? 0, you: invite.player === device, declined: !!invite.declined } : undefined,
      players: [...attempts].sort((a, b) => a.seat - b.seat).map(a => ({
        seat: a.seat, name: a.name, avatar: a.avatar, finished: finished(a), progress: a.turn,
        score: both ? scores[a.seat].reduce((n, p) => n + p, 0) : null,
        correct: finished(me) && finished(a) ? questions.filter((q, i) => isCorrect(q, picks[a.seat]?.[i] ?? null)).length : null
      }))
    }
    // Questions and answers only after the caller has played, so links can't leak them.
    if (details && finished(me)) {
      summary.rounds = questions.map((q, i) => ({
        ...q,
        picks: [0, 1].map(seat => {
          const a = attempts.find(x => x.seat === seat)
          return a && (a === me || finished(a)) ? picks[seat]?.[i] ?? null : null
        }),
        points: [0, 1].map(seat => {
          const a = attempts.find(x => x.seat === seat)
          return a && (a === me || finished(a)) ? scores[seat][i] : 0
        }),
        winner: both ? winners[i] : -1
      }))
    }
    return summary
  }
}

/** Routes /api/challenges requests for an authenticated device. */
export async function route(req: Request, path: string, device: string, challenges: Challenges, country?: string | null): Promise<Response> {
  const json = (data: unknown, status = 200) =>
    Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
  try {
    const body = req.method === 'POST' ? await readBody(req) : undefined
    const [, , , id, action] = path.split('/'), platform = platformOf(req)
    if (!id) {
      if (req.method === 'GET') return json(await challenges.list(device))
      if (req.method === 'POST') return json(await challenges.create(device, body, platform))
    } else if (!action && req.method === 'GET') {
      return json(await challenges.summary(device, id, platform))
    } else if (req.method === 'POST' && action === 'join') {
      return json(await challenges.join(device, id, body, platform))
    } else if (req.method === 'POST' && action === 'decline') {
      return json(await challenges.decline(device, id))
    } else if (req.method === 'POST' && action === 'next') {
      return json(await challenges.next(device, id, country, platform))
    } else if (req.method === 'POST' && action === 'answer') {
      return json(await challenges.answer(device, id, body, country))
    }
    return json({ error: 'missing', message: 'Not found.' }, 404)
  } catch (e) {
    if (e instanceof ChallengeError) return json({ error: e.kind, message: e.message }, e.status)
    throw e
  }
}

export async function readBody(req: Request) {
  const text = await req.text()
  if (text.length > 2048) throw new ChallengeError(413, 'invalid', 'Request too large.')
  if (!text) return {}
  try { return JSON.parse(text) } catch { throw new ChallengeError(400, 'invalid', 'Invalid JSON.') }
}

/** Adapter for Cloudflare D1. */
export function d1(db: any): Db {
  return {
    first: (sql, ...args) => db.prepare(sql).bind(...args).first(),
    all: async (sql, ...args) => (await db.prepare(sql).bind(...args).all()).results,
    run: async (sql, ...args) => ({ changes: (await db.prepare(sql).bind(...args).run()).meta.changes }),
    batch: async statements => { await db.batch(statements.map(([sql, ...args]) => db.prepare(sql).bind(...args))) }
  }
}
