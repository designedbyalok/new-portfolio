// The Daily Quiz: the same seven questions for everyone, one try each, new at midnight in India.
// It plays like one side of a challenge, so clients share the code: see src/challenges.ts.
import { tidy } from '../public/looks.js'
import { ChallengeError, GRACE_MS, readBody, type Db } from './challenges'
import type { Bank } from './question-bank'
import { ALL_KINDS, clockOf, isCorrect, LONGEST_MS, maxPoints, points, questionHash, readPick, visible, type Dealt, type Pick } from './questions'
import { Friends } from './friends'
import { answersOf, recordAnswers } from './question-stats'
import { dayEnds, dayOf, type Rankings } from './rankings'

export const DAILY_SIZE = 7
type Play = { day: string, player: string, name: string, avatar: number, turn: number, sent_at: number | null, picks: string, points: number | null, finished_at: number | null }

export class DailyQuiz {
  /** `decks` keeps the days already read. A day's questions never change, so they are read once, not on every answer. */
  constructor(private db: Db, private bank: Bank, private rankings: Rankings, private now = Date.now, private decks = new Map<string, Dealt[]>()) {}

  private play(day: string, player: string) {
    return this.db.first<Play>('SELECT * FROM daily_plays WHERE day = ? AND player = ?', day, player)
  }

  /** Today's questions. Whoever asks first deals them for everyone. */
  private async deck(day: string): Promise<Dealt[]> {
    const known = this.decks.get(day)
    if (known) return known
    const saved = () => this.db.first<{ deck: string }>('SELECT deck FROM daily_quizzes WHERE day = ?', day)
    let row = await saved()
    if (!row) {
      const recent = await this.db.all<{ deck: string }>('SELECT deck FROM daily_quizzes ORDER BY day DESC LIMIT 28')
      const seen = recent.flatMap(r => (JSON.parse(r.deck) as Dealt[]).map(questionHash))
      let deck
      try { deck = await this.bank.deck('mixed', DAILY_SIZE, seen, ALL_KINDS, 'climb') } catch (error) {
        console.error('Could not deal the Daily Quiz:', error)
        throw new ChallengeError(503, 'unavailable', 'Questions are not loading right now. Please try again.')
      }
      await this.db.run('INSERT OR IGNORE INTO daily_quizzes (day, deck) VALUES (?, ?)', day, JSON.stringify(deck))
      row = await saved()
    }
    if (this.decks.size > 2) this.decks.clear()
    const deck: Dealt[] = JSON.parse(row!.deck)
    this.decks.set(day, deck)
    return deck
  }

  /** A play that started before midnight can finish after it. */
  private async current(player: string) {
    const now = this.now(), day = dayOf(now)
    const play = await this.play(day, player)
    if (play) return { day, play }
    const before = dayOf(now - LONGEST_MS * DAILY_SIZE * 2)
    if (before === day) return { day, play: null }
    const late = await this.play(before, player)
    return late && late.finished_at == null ? { day: before, play: late } : { day, play: null }
  }

  async summary(player: string) {
    const now = this.now()
    const { day, play } = await this.current(player)
    const base = { day, size: DAILY_SIZE, topic: 'mixed', max: maxPoints(DAILY_SIZE), ends: dayEnds(now), status: !play ? 'new' : play.finished_at == null ? 'play' : 'done' }
    // Questions and answers only after playing.
    if (base.status !== 'done') return base
    const deck = await this.deck(day), picks: Pick[] = JSON.parse(play!.picks)
    const rounds = deck.map((q, i) => ({ ...q, picks: [picks[i] ?? null], points: [points(q, picks[i] ?? null, i === DAILY_SIZE - 1)], winner: -1 }))
    return { ...base, ...await this.rankings.today(player, play!.points ?? 0, day), score: play!.points, correct: deck.filter((q, i) => isCorrect(q, picks[i] ?? null)).length, rounds }
  }

  /** Starts today's quiz, or continues it. The clock of an open question never restarts. */
  async next(player: string, body: any, country?: string | null) {
    const now = this.now()
    let { day, play } = await this.current(player)
    const deck = await this.deck(day)
    const turnOf = (turn: number, left = clockOf(deck[turn])) => ({ done: false, turn, size: DAILY_SIZE, left, question: visible(deck[turn]) })
    if (!play) {
      const name = String(body?.name ?? '').trim().slice(0, 18) || 'Player'
      const avatar = tidy(body?.avatar)
      const { changes } = await this.db.run('INSERT OR IGNORE INTO daily_plays (day, player, name, avatar, turn, sent_at) VALUES (?, ?, ?, ?, 0, ?)', day, player, name, avatar, now)
      if (changes) return turnOf(0)
      play = (await this.play(day, player))!
    }
    if (play.finished_at != null) throw new ChallengeError(409, 'finished', 'You have already played today’s quiz.')
    const picks: Pick[] = JSON.parse(play.picks)
    let turn = play.turn
    if (play.sent_at != null) {
      const elapsed = now - play.sent_at
      const clock = clockOf(deck[turn])
      if (elapsed < clock) return turnOf(turn, clock - elapsed)
      picks[turn++] = null
    }
    if (turn >= DAILY_SIZE) {
      await this.save(play, deck, picks, turn, country)
      return { done: true, turn, size: DAILY_SIZE }
    }
    const { changes } = await this.db.run('UPDATE daily_plays SET turn = ?, picks = ?, sent_at = ? WHERE day = ? AND player = ? AND turn = ? AND sent_at IS ?',
      turn, JSON.stringify(picks), now, day, player, play.turn, play.sent_at)
    // Another tab asked at the same moment; its clock is the one that counts.
    return changes ? turnOf(turn) : this.next(player, body, country)
  }

  async answer(player: string, body: any, country?: string | null) {
    const { day, play } = await this.current(player)
    const turn = body?.turn
    const closed = new ChallengeError(409, 'out-of-turn', 'That question is no longer open.')
    if (!play || play.finished_at != null || play.sent_at == null || turn !== play.turn) throw closed
    const deck = await this.deck(day), q = deck[turn], picks: Pick[] = JSON.parse(play.picks)
    const elapsed = this.now() - play.sent_at
    const clock = clockOf(q)
    const read = readPick(q, body, Math.min(elapsed, clock))
    if (!read) throw new ChallengeError(400, 'invalid', 'That answer does not fit the question.')
    const pick: Pick = elapsed <= clock + GRACE_MS ? read : null
    picks[turn] = pick
    const done = turn + 1 >= DAILY_SIZE
    if (!await this.save(play, deck, picks, turn + 1, country)) throw closed
    return { turn, key: q.key, correct: isCorrect(q, pick), points: points(q, pick, done), time: pick?.time ?? null, done }
  }

  /** Saves an answer once, and adds the score to the rankings after the last one. */
  private async save(play: Play, deck: Dealt[], picks: Pick[], turn: number, country?: string | null) {
    const done = turn >= DAILY_SIZE
    const total = done ? deck.reduce((n, q, i) => n + points(q, picks[i] ?? null, i === DAILY_SIZE - 1), 0) : null
    const { changes } = await this.db.run(
      'UPDATE daily_plays SET turn = ?, picks = ?, sent_at = NULL, points = ?, finished_at = ? WHERE day = ? AND player = ? AND turn = ? AND sent_at IS ?',
      turn, JSON.stringify(picks), total, done ? this.now() : null, play.day, play.player, play.turn, play.sent_at)
    if (changes && done) {
      // The quiz is finished either way, so a ranking failure must not lose the player's result.
      await Promise.all([
        this.rankings.record('daily', [{ player: play.player, name: play.name, avatar: play.avatar, points: total!, country }], play.day)
          .catch(error => console.error('Daily Quiz ranking:', error)),
        recordAnswers(this.db, answersOf(deck, picks)).catch(error => console.error('Question stats:', error)),
        Friends.played(this.db, [play.player], this.now()).catch(error => console.error('Friend streaks:', error))
      ])
    }
    return changes > 0
  }
}

/** Routes /api/daily for an authenticated player. */
export async function routeDaily(req: Request, player: string, country: string | null, daily: DailyQuiz): Promise<Response> {
  const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
  try {
    const action = new URL(req.url).pathname.slice('/api/daily'.length)
    if (action === '' && req.method === 'GET') return json(await daily.summary(player))
    if (action === '/next' && req.method === 'POST') return json(await daily.next(player, await readBody(req), country))
    if (action === '/answer' && req.method === 'POST') return json(await daily.answer(player, await readBody(req), country))
    return json({ error: 'missing', message: 'Not found.' }, 404)
  } catch (e) {
    if (e instanceof ChallengeError) return json({ error: e.kind, message: e.message }, e.status)
    throw e
  }
}
