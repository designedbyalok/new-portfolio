import { expect, test } from 'bun:test'
import { Challenges, GRACE_MS, TTL_MS, DAILY_CREATES, winner, route } from '../src/challenges'
import { sqlite } from '../src/sqlite'
import { questionHash } from '../src/questions'
import { bank } from './bank'

function setup() {
  let now = 1_000_000
  const ch = new Challenges(sqlite(), bank, () => now)
  const step = (ms: number) => { now += ms }
  // Plays every question; `pick(turn, question)` returns a choice and a delay in ms, or null to time out.
  async function play(device: string, id: string, pick: (turn: number) => [number, number] | null) {
    for (;;) {
      const q = await ch.next(device, id)
      if (q.done) return
      const p = pick(q.turn)
      if (!p) { step(q.question!.clock + 1); continue }
      step(p[1])
      const r = await ch.answer(device, id, { turn: q.turn, choice: p[0] })
      if (r.done) return
    }
  }
  return { ch, step, play, get now() { return now } }
}

test('round winner: correct beats wrong, faster correct beats slower', () => {
  expect(winner(2, { choice: 2, time: 900 }, { choice: 2, time: 1500 })).toBe(0)
  expect(winner(2, { choice: 1, time: 100 }, { choice: 2, time: 9000 })).toBe(1)
  expect(winner(2, null, null)).toBe(-1)
  expect(winner(2, { choice: 2, time: 500 }, { choice: 2, time: 500 })).toBe(-1)
})

test('friend challenge: both play the same questions later, then see a scored comparison', async () => {
  const { ch, play, step } = setup()
  const { id, seat } = await ch.create('ada', { mode: 'friend', topic: 'flags', size: 5, name: 'Ada', avatar: 2 })
  expect(seat).toBe(0)
  const first = await ch.next('ada', id)
  expect(first.question).toBeDefined()
  expect(JSON.stringify(first)).not.toContain('"key"')

  // Before Lin plays, the link shows only who is waiting, never questions.
  const preview = await ch.summary('lin', id)
  expect(preview.status).toBe('join')
  expect(preview.rounds).toBeUndefined()

  // Ada answers everything correctly but slowly.
  const keys: number[] = []
  // Ada is always slower than Lin, so Lin wins every question she gets right.
  step(4000)
  const answered = await ch.answer('ada', id, { turn: 0, choice: 0 })
  keys[0] = answered.key
  await play('ada', id, t => [0, 4000])
  const waiting = await ch.summary('ada', id)
  expect(waiting.status).toBe('open')
  expect(waiting.rounds).toHaveLength(5)
  for (const r of waiting.rounds) keys.push(r.key)

  expect((await ch.join('lin', id, { name: 'Lin' })).seat).toBe(1)
  expect((await ch.summary('ada', id)).status).toBe('waiting')
  // Lin is fast and always right.
  await play('lin', id, t => [waiting.rounds[t].key, 1200])
  const done = await ch.summary('lin', id)
  expect(done.status).toBe('done')
  const lin = done.players.find((p: any) => p.seat === 1)
  // 1.2 s is within the second tenth of a ten-second clock and the first of a longer one. The last question counts double.
  const points = done.rounds.map((r: any, i: number) => (r.clock > 12000 ? 20 : 19) * (i === 4 ? 2 : 1))
  expect(done.rounds.map((r: any) => r.points[1])).toEqual(points)
  expect(lin.score).toBe(points.reduce((n: number, p: number) => n + p, 0))
  expect(lin.correct).toBe(5)
  expect(done.rounds.every((r: any) => r.winner === 1 && r.picks[0] && r.picks[1])).toBe(true)
})

test('timing: open questions resend with time left, late answers in grace count, after that they do not', async () => {
  const { ch, step } = setup()
  const { id } = await ch.create('ada', { mode: 'friend', topic: 'science', size: 5 })
  const q0 = await ch.next('ada', id)
  step(4000)
  const again = await ch.next('ada', id)
  expect(again.turn).toBe(0)
  const clock = q0.question!.clock
  expect(q0.left).toBe(clock)
  expect(again.left).toBe(clock - 4000)
  expect(again.question).toEqual(q0.question)
  step(clock - 4000 + GRACE_MS - 1)
  const late = await ch.answer('ada', id, { turn: 0, choice: 1 })
  expect(late.time).toBe(clock)
  step((await ch.next('ada', id)).left! + GRACE_MS + 1)
  const tooLate = await ch.answer('ada', id, { turn: 1, choice: 1 })
  expect(tooLate.time).toBeNull()
  expect(tooLate.correct).toBe(false)
  // Skipping ahead records a timeout and moves on.
  step((await ch.next('ada', id)).left!)
  expect((await ch.next('ada', id)).turn).toBe(3)
  await expect(ch.answer('ada', id, { turn: 2, choice: 0 })).rejects.toThrow('no longer open')
})

test('open challenges pair with someone who already played; never with yourself', async () => {
  const { ch, play } = setup()
  const a = await ch.create('ada', { mode: 'open', topic: 'space', size: 5, name: 'Ada' })
  expect(a.seat).toBe(0)
  // Unfinished challenges are not offered yet, and you can't take your own.
  expect((await ch.create('lin', { mode: 'open', topic: 'space', size: 5 })).seat).toBe(0)
  await play('ada', a.id, () => [0, 2000])
  expect((await ch.create('ada', { mode: 'open', topic: 'space', size: 5 })).seat).toBe(0)
  const b = await ch.create('kai', { mode: 'open', topic: 'space', size: 5, name: 'Kai' })
  expect(b).toEqual({ id: a.id, seat: 1 })
  // Different length: no match.
  expect((await ch.create('max', { mode: 'open', topic: 'space', size: 7 })).seat).toBe(0)
  // Different difficulty: no match.
  expect((await ch.create('noor', { mode: 'open', topic: 'space', size: 5, difficulty: 'hard' })).seat).toBe(0)
  await expect(ch.join('max', a.id, {})).rejects.toThrow('already accepted')
})

test('lists, expiry, cleanup and daily cap', async () => {
  const { ch, step } = setup()
  const { id } = await ch.create('ada', { mode: 'friend', topic: 'mixed', size: 5 })
  const list = await ch.list('ada')
  expect(list.map((c: any) => [c.id, c.status])).toEqual([[id, 'play']])
  expect(list[0].rounds).toBeUndefined()
  step(TTL_MS)
  await expect(ch.next('ada', id)).rejects.toThrow('expired')
  expect(await ch.list('ada')).toEqual([])
  expect(await ch.cleanup()).toBe(1)
  await expect(ch.summary('ada', id)).rejects.toThrow('not found')
  for (let i = 0; i < DAILY_CREATES; i++) await ch.create('spam', { mode: 'friend', topic: 'flags', size: 5 })
  await expect(ch.create('spam', { mode: 'friend', topic: 'flags', size: 5 })).rejects.toThrow('a lot of challenges')
})

test('HTTP routes return JSON errors with stable kinds', async () => {
  const { ch } = setup()
  const call = (method: string, path: string, body?: object) =>
    route(new Request('http://x' + path, { method, body: body && JSON.stringify(body) }), path, 'ada', ch)
  const created = await (await call('POST', '/api/challenges', { mode: 'friend', topic: 'flags', size: 5 })).json()
  expect((await call('POST', `/api/challenges/${created.id}/next`)).status).toBe(200)
  const bad = await call('POST', '/api/challenges', { mode: 'friend', topic: 'nope', size: 5 })
  expect([bad.status, (await bad.json()).error]).toEqual([400, 'invalid'])
  const missing = await call('GET', '/api/challenges/zzzzzzzzzz')
  expect([missing.status, (await missing.json()).error]).toEqual([404, 'missing'])
  expect((await call('GET', '/api/challenges')).status).toBe(200)
})

test('protocol 2 challenges include new formats and score each one', async () => {
  const { ch, step } = setup()
  const { id } = await ch.create('ada', { mode: 'friend', topic: 'mixed', size: 7, v: 2 })
  let specials = 0
  for (;;) {
    const q = await ch.next('ada', id)
    if (q.done) break
    expect(JSON.stringify(q.question)).not.toMatch(/"(key|answer|tolerance)"/)
    const body: any = { turn: q.turn }
    if (q.question.kind === 'estimate') { body.value = q.question.min; specials++ }
    else if (q.question.kind === 'order') { body.order = q.question.options.map((_: string, i: number) => i); specials++ }
    else body.choice = 0
    if (q.question.kind === 'truefalse') specials++
    step(1000)
    const r = await ch.answer('ada', id, body)
    expect(typeof r.correct).toBe('boolean')
    if (r.done) break
  }
  expect(specials).toBeGreaterThanOrEqual(2)
  await expect(ch.create('ada', { mode: 'friend', topic: 'mixed', size: 7 }).then(async c => {
    const q = await ch.next('ada', c.id)
    return ch.answer('ada', c.id, { turn: q.turn, value: 5 })
  })).rejects.toThrow('does not fit')
})

test('a player\'s next challenges do not repeat questions they have had', async () => {
  const db = sqlite(), ch = new Challenges(db, bank)
  const hashes = async (id: string) =>
    (JSON.parse((await db.first<{ deck: string }>('SELECT deck FROM challenges WHERE id = ?', id))!.deck) as any[]).map(questionHash)
  const make = (seen?: string[]) => ch.create('ada', { mode: 'friend', topic: 'modern-family', size: 7, difficulty: 'easy', v: 2, seen })
  const live = (await bank.deck('modern-family', 10, [], undefined, 'easy')).map(questionHash)
  const all = [...live]
  for (let i = 0; i < 3; i++) all.push(...await hashes((await make(live)).id))
  expect(new Set(all).size).toBe(31)
})

test('two answers sent at once: only the first counts', async () => {
  const { ch } = setup()
  const { id } = await ch.create('ada', { mode: 'friend', topic: 'flags', size: 5, name: 'Ada' })
  await ch.next('ada', id)
  const both = await Promise.allSettled([0, 1].map(choice => ch.answer('ada', id, { turn: 0, choice })))
  expect(both.map(r => r.status).sort()).toEqual(['fulfilled', 'rejected'])
  expect((await ch.next('ada', id)).turn).toBe(1)
})
