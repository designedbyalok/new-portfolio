import { expect, test } from 'bun:test'
import { Arena, soloStep, CALM_POINTS, SOLO_AWAY_MS, UNTIMED_MS, type Client } from '../src/arena'
import type { Answer } from '../src/question-stats'
import { bank } from './bank'

function setup(extra = {}) {
  let now = 0
  const ranked: unknown[] = [], played: string[][] = [], answers: Answer[] = []
  const arena = new Arena(bank, () => now, undefined, (...args) => ranked.push(args), devices => played.push(devices), a => answers.push(...a))
  let state: any
  const client: Client = { send: msg => { state = structuredClone(msg) }, device: 'ada' }
  const act = async (action: string, more = {}) => { arena.receive(client, JSON.stringify({ v: 5, action, name: 'Ada', id: state?.id, turn: state?.turn, ...more })); await arena.settled(); return state }
  const step = (ms: number) => { now += ms; arena.tick() }
  const room = () => client.player!.room
  /** Answers the open question right or wrong, whatever its format. */
  const answer = (right: boolean) => {
    const q = room().rounds[state.turn], key: any = q.key
    return act('pick', q.kind === 'order' ? { order: right ? key : [...key].reverse() } : q.kind === 'estimate' ? { value: right ? key : key === q.min ? q.max : q.min } : { choice: right ? key : (key + 1) % q.options.length })
  }
  const start = async (more = {}) => { await act('create', { mode: 'solo', topic: 'bollywood', size: 7, ...extra, ...more }); step(3200); return state }
  return { arena, act, step, answer, start, room, ranked, played, answers, get state() { return state }, get now() { return now } }
}

test('two right in a row step up, a miss steps down, two misses go back to easy', () => {
  const solo = { level: 'easy' as const, run: 0, misses: 0 }
  const after = (...rights: boolean[]) => { for (const r of rights) soloStep(solo, r); return solo.level }
  expect(after(true)).toBe('easy')
  expect(after(true)).toBe('medium')
  expect(after(true, true)).toBe('hard')
  expect(after(true, true)).toBe('hard')
  expect(after(false)).toBe('medium')
  // A right answer after a miss starts a new run of two.
  expect(after(true)).toBe('medium')
  expect(after(true)).toBe('hard')
  expect(after(false, false)).toBe('easy')
  expect(after(false)).toBe('easy')
})

test('a solo game needs nobody else, and every question follows how you are doing', async () => {
  const s = setup()
  const first = await s.start()
  expect(first).toMatchObject({ phase: 'play', mode: 'solo', size: 7, turn: 0, max: 160, solo: { level: 'easy', timed: true } })
  expect(first.players).toHaveLength(1)
  expect(first.question.key).toBeUndefined()
  const levels: string[] = [], asked = new Set<string>()
  // Right, right, right, right, wrong, wrong, right.
  for (const right of [true, true, true, true, false, false, true]) {
    levels.push(s.state.solo.level)
    asked.add(s.state.question.prompt + s.state.question.image)
    s.step(500)
    await s.answer(right)
    expect(s.state.phase).toBe('reveal')
    expect(s.state.results.at(-1).winner).toBe(-1)
    s.step(2200)
  }
  expect(levels).toEqual(['easy', 'easy', 'medium', 'medium', 'hard', 'medium', 'easy'])
  expect(s.room().rounds.map(q => q.difficulty)).toEqual(levels)
  expect(asked.size).toBe(7)
  expect(s.state.phase).toBe('end')
  // 20 points for each quick right answer, and the last one counts double.
  expect(s.state.players[0].score).toBe(20 * 4 + 40)
})

test('solo counts for the streak and the answer totals, never for rankings', async () => {
  const s = setup()
  await s.start()
  for (let i = 0; i < 7; i++) { s.step(500); await s.answer(i % 2 === 0); s.step(2200) }
  expect(s.state.phase).toBe('end')
  expect(s.ranked).toEqual([])
  expect(s.played).toEqual([['ada']])
  expect(s.answers).toHaveLength(7)
  expect(s.answers.filter(a => a.correct)).toHaveLength(4)
})

test('with the clock off there is no rush, and a question left open runs out in the end', async () => {
  const s = setup({ timed: false })
  const first = await s.start()
  expect(first.solo.timed).toBe(false)
  expect(first.left).toBe(UNTIMED_MS)
  s.step(90000)
  expect(s.state.phase).toBe('play')
  await s.answer(true)
  // No clock, so no speed points: every right answer scores the same.
  expect(s.state.results[0]).toMatchObject({ points: [CALM_POINTS] })
  expect(s.state.max).toBe(CALM_POINTS * 8)
  expect(s.state.results[0].picks[0].time).toBe(90000)
  s.step(2200)
  s.step(UNTIMED_MS)
  expect(s.state.phase).toBe('reveal')
  expect(s.state.results[1].picks[0]).toBeNull()
})

test('stepping away for a minute keeps a solo game, and two minutes closes it', async () => {
  const s = setup({ timed: false })
  await s.start()
  const client = s.room().players[0].client!
  s.arena.disconnect(client)
  s.step(60000)
  expect(s.arena.rooms.size).toBe(1)
  s.step(SOLO_AWAY_MS)
  expect(s.arena.rooms.size).toBe(0)
})

test('a timed solo question closes on its own clock', async () => {
  const s = setup()
  const first = await s.start()
  expect(first.left).toBe(first.question.clock)
  s.step(first.question.clock)
  expect(s.state.phase).toBe('reveal')
  expect(s.state.results[0].picks[0]).toBeNull()
})

test('playing again keeps the level you reached and asks new questions', async () => {
  const s = setup({ level: 'medium' })
  const first = await s.start()
  expect(first.solo.level).toBe('medium')
  const before = new Set<string>()
  for (let i = 0; i < 7; i++) { before.add(s.state.question.prompt); s.step(500); await s.answer(true); s.step(2200) }
  expect(s.state.solo.next).toBe('hard')
  await s.act('again')
  s.step(3200)
  expect(s.state).toMatchObject({ phase: 'play', turn: 0, solo: { level: 'hard' } })
  expect(s.state.players[0].score).toBe(0)
  for (let i = 0; i < 7; i++) { expect(before.has(s.state.question.prompt)).toBe(false); s.step(500); await s.answer(true); s.step(2200) }
})

test('solo works on mixed topics, and an unknown level starts easy', async () => {
  const s = setup({ topic: 'mixed', level: 'expert', size: 5 })
  const first = await s.start()
  expect(first.solo.level).toBe('easy')
  for (let i = 0; i < 5; i++) { s.step(500); await s.answer(true); s.step(2200) }
  expect(s.state.phase).toBe('end')
})
