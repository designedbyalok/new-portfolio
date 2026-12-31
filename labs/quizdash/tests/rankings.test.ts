import { expect, test } from 'bun:test'
import { Accounts } from '../src/accounts'
import { Arena, type Client } from '../src/arena'
import { Challenges } from '../src/challenges'
import { LONGEST_MS } from '../src/questions'
import { DailyQuiz, DAILY_SIZE } from '../src/daily-quiz'
import { boardName } from '../src/names'
import { Rankings, dayEnds, dayOf, weekEnds, weekOf, type Place } from '../src/rankings'
import { authorize, issue } from '../src/session'
import { sqlite } from '../src/sqlite'
import { states, tidyPlace } from '../public/places.js'
import { bank } from './bank'

const pune: Place = { country: 'IN', region: 'Maharashtra', city: 'Pune' }
const delhi: Place = { country: 'IN', region: 'Delhi', city: 'Delhi' }
const berlin: Place = { country: 'DE', region: 'Land Berlin', city: 'Berlin' }
const start = Date.parse('2026-12-29T10:00:00Z')

function setup() {
  let now = start
  const clock = () => now
  const db = sqlite(), rankings = new Rankings(db, clock)
  return { db, rankings, clock, step: (ms: number) => { now += ms }, daily: new DailyQuiz(db, bank, rankings, clock) }
}
const player = (id: string, points: number, country = 'IN') => ({ player: id, name: id, avatar: 1, points, country })
const names = (b: any) => b.rows.map((r: any) => `${r.rank} ${r.name} ${r.points}`)

test('days and weeks turn over at midnight in India', () => {
  expect(dayOf(Date.parse('2026-12-29T18:29:59Z'))).toBe('2026-12-29')
  expect(dayOf(Date.parse('2026-12-29T18:30:00Z'))).toBe('2026-12-30')
  expect(dayEnds(start)).toBe(Date.parse('2026-12-29T18:30:00Z'))
  expect(weekOf('2026-12-29')).toBe('2026-12-28')
  expect(weekOf('2027-01-03')).toBe('2026-12-28')
  expect(weekOf('2027-01-04')).toBe('2027-01-04')
  expect(weekEnds(start)).toBe(Date.parse('2027-01-03T18:30:00Z'))
})

test('boards by topic, week and place, with shared ranks and no player ids', async () => {
  const { rankings, step } = setup()
  await rankings.record('flags', [player('ada', 100), player('lin', 60)])
  await rankings.record('mixed', [player('ada', 20), player('kai', 120, 'DE')])
  const world = await rankings.board('lin', pune, { scope: 'world', topic: 'all' })
  expect(names(world)).toEqual(['1 ada 120', '1 kai 120', '3 lin 60'].sort((a, b) => names(world).indexOf(a) - names(world).indexOf(b)))
  expect(world.you).toEqual({ rank: 3, points: 60 })
  expect(world.rows.find((r: any) => r.you).name).toBe('lin')
  expect(Object.keys(world.rows[0])).not.toContain('player')
  expect(names(await rankings.board('lin', pune, { scope: 'country', topic: 'flags' }))).toEqual(['1 ada 100', '2 lin 60'])
  // The city is a suggestion until the player confirms it.
  const before = await rankings.board('ada', pune, { scope: 'city' })
  expect([before.rows, before.place.city, before.place.suggested.city]).toEqual([[], null, 'Pune'])
  await rankings.setPlace('ada', pune, { place: pune, name: 'ada' })
  await rankings.setPlace('lin', delhi, { place: { country: 'IN', region: 'Maharashtra', city: 'Nagpur' }, name: 'lin' })
  expect(names(await rankings.board('ada', pune, { scope: 'city' }))).toEqual(['1 ada 120'])
  expect(names(await rankings.board('ada', pune, { scope: 'state' }))).toEqual(['1 ada 120', '2 lin 60'])
  expect(names(await rankings.board('ada', pune, { scope: 'friends' }))).toEqual(['1 ada 120'])
  // A new week starts empty; all time stays.
  step(7 * 86400000)
  await rankings.cleanup()
  expect((await rankings.board('ada', pune, { scope: 'world' })).rows).toEqual([])
  expect((await rankings.board('ada', pune, { scope: 'world', period: 'all' })).you).toEqual({ rank: 1, points: 120 })
  await expect(rankings.board('ada', pune, { scope: 'moon' })).rejects.toThrow('Choose a leaderboard')
})

test('the best player on every topic, for every kind of board', async () => {
  const { db, rankings, step } = setup()
  await rankings.record('flags', [player('ada', 100), player('lin', 60)])
  await rankings.record('cricket', [player('lin', 80), player('kai', 90, 'DE')])
  await rankings.record('mixed', [player('kai', 500, 'DE')])
  const best = async (who: string, query: any) => (await rankings.leaders(who, pune, { period: 'all', ...query })).topics.map(t => `${t.topic} ${t.name} ${t.points} ${t.mine}`).sort()
  expect(await best('lin', { scope: 'world' })).toEqual(['cricket kai 90 80', 'flags ada 100 60'])
  expect(await best('lin', { scope: 'country' })).toEqual(['cricket lin 80 80', 'flags ada 100 60'])
  expect(await best('lin', { scope: 'friends' })).toEqual(['cricket lin 80 80', 'flags lin 60 60'])
  expect(await best('lin', { scope: 'city' })).toEqual([])
  await rankings.setPlace('lin', pune, { place: pune, name: 'lin' })
  expect(await best('lin', { scope: 'city' })).toEqual(['cricket lin 80 80', 'flags lin 60 60'])
  // Someone hidden or blocked is never named.
  await rankings.setPlace('ada', pune, { hidden: true })
  await db.run("INSERT INTO blocks (player, blocked, created_at) VALUES ('lin', 'kai', 1)")
  expect(await best('lin', { scope: 'world' })).toEqual(['cricket Blocked player 90 80', 'flags lin 60 60'])
  step(7 * 86400000)
  expect(await best('lin', { scope: 'world', period: 'week' })).toEqual([])
  await expect(rankings.leaders('lin', pune, { scope: 'moon' })).rejects.toThrow('Choose a leaderboard')
  expect((await rankings.board('kai', pune, { scope: 'world', period: 'all', limit: '1' })).rows).toHaveLength(1)
})

test('a rank beyond the first fifty is still counted', async () => {
  const { rankings } = setup()
  for (let i = 0; i < 60; i++) await rankings.record('mixed', [player('p' + i, 100 + i)])
  const board = await rankings.board('p0', pune, { scope: 'world' })
  expect(board.rows).toHaveLength(50)
  expect(board.you).toEqual({ rank: 60, points: 100 })
  expect((await rankings.board('p0', pune, { scope: 'country' })).you!.rank).toBe(60)
})

test('places: real ones only, travel does not move you, hiding works', async () => {
  const { rankings } = setup()
  await rankings.record('mixed', [player('ada', 50)])
  for (const place of [{ country: 'IN', region: 'Maharashtra', city: 'Gotham' }, { country: 'IN', region: 'Kerala', city: 'Pune' }, { country: 'DE', region: 'Bayern', city: 'Munich' }, { country: 'ZZ' }, { country: 'QX' }, null])
    await expect(rankings.setPlace('ada', pune, { place })).rejects.toThrow('from the list')
  expect(await rankings.setPlace('ada', berlin, { place: berlin })).toMatchObject({ ...berlin, confirmed: true })
  await rankings.setPlace('ada', berlin, { place: pune, name: 'Ada' })
  await rankings.record('mixed', [player('ada', 10, 'US')])
  expect((await rankings.board('ada', berlin, { scope: 'city' })).you).toEqual({ rank: 1, points: 60 })
  await rankings.setPlace('ada', pune, { hidden: true })
  const hidden = await rankings.board('lin', pune, { scope: 'world' })
  expect(hidden.rows).toEqual([])
  expect(await rankings.board('ada', pune, { scope: 'world' })).toMatchObject({ rows: [], you: null, place: { hidden: true, city: 'Pune' } })
})

test('place names agree across spellings, and every listed city is unique in its state', () => {
  expect(tidyPlace({ country: 'IN', region: 'Karnataka', city: 'Bangalore' })).toEqual({ country: 'IN', region: 'Karnataka', city: 'Bengaluru' })
  expect(tidyPlace({ country: 'IN', region: 'National Capital Territory of Delhi', city: 'Delhi' })).toEqual(delhi)
  expect(tidyPlace({ country: 'IN', region: 'Bihar', city: 'Aurangabad' }).city).toBe('Aurangabad')
  expect(tidyPlace({ country: 'T1' }).country).toBeNull()
  for (const s of states) expect(new Set(s.cities).size).toBe(s.cities.length)
  expect(states).toHaveLength(36)
})

test('abusive names show as Player, ordinary ones stay', () => {
  for (const name of ['Fuck you', 'sh1t head', 'BHOSADIKE', 'f.u.c.k']) expect(boardName(name)).toBe('Player')
  for (const name of ['Dickson', 'Shital', 'Cassandra', 'Anand', 'अलोक', 'Essex girl', 'Randhir', 'Gandhi', 'MC Stan']) expect(boardName(name)).toBe(name)
})

async function live(arena: Arena, clients: Client[], step: (ms: number) => void, v = 3) {
  arena.receive(clients[0], JSON.stringify({ action: 'create', v: 3, mode: 'private', topic: 'flags', size: 5, name: 'Ada' }))
  await arena.settled()
  const room = clients[0].player!.room
  arena.receive(clients[1], JSON.stringify({ action: 'join', v, code: room.code, name: 'Lin' }))
  await arena.settled()
  step(3300); arena.tick()
  for (let i = 0; i < 5; i++) {
    const q: any = room.rounds[i]
    const right = q.kind === 'order' ? { order: q.key } : q.kind === 'estimate' ? { value: q.key } : { choice: q.key }
    arena.receive(clients[0], JSON.stringify({ action: 'pick', v: 3, id: room.id, turn: i, ...right }))
    step(LONGEST_MS + 1); arena.tick()
    step(LONGEST_MS + 1); arena.tick()
  }
  expect(room.phase).toBe('end')
}

test('only finished matches between two people count', async () => {
  const { step, clock } = setup()
  const seen: any[] = []
  const arena = new Arena(bank, clock, undefined, (topic, results) => seen.push([topic, results.map(r => [r.player, r.country, r.points])]))
  const client = (device?: string, country?: string): Client => ({ send: () => {}, device, country })
  await live(arena, [client('ada', 'IN'), client('lin', 'US')], step)
  expect(seen).toEqual([['flags', [['ada', 'IN', 120], ['lin', 'US', 0]]]])
  // Not against yourself, nor with an app that keeps the old scoring.
  await live(arena, [client('ada'), client('ada')], step)
  await live(arena, [client('ada'), client('lin')], step, 2)
  expect(seen).toHaveLength(1)
})

test('a challenge counts once, when both have played', async () => {
  const { db, rankings, clock, step } = setup()
  const ch = new Challenges(db, bank, clock, rankings)
  const play = async (who: string, id: string) => {
    for (;;) {
      const q: any = await ch.next(who, id, 'IN')
      if (q.done) return
      const { deck } = (await db.first('SELECT deck FROM challenges WHERE id = ?', id))!
      const r = await ch.answer(who, id, { turn: q.turn, choice: JSON.parse(deck)[q.turn].key }, 'IN')
      if (r.done) return
    }
  }
  const { id } = await ch.create('ada', { mode: 'friend', topic: 'flags', size: 5, name: 'Ada' })
  await play('ada', id)
  expect((await rankings.board('ada', pune, { scope: 'world' })).rows).toEqual([])
  await ch.join('lin', id, { name: 'Lin' })
  // Lin lets every question time out, so the last call to next() finishes it.
  while (!(await ch.next('lin', id)).done) step(LONGEST_MS)
  expect(names(await rankings.board('ada', pune, { scope: 'world', topic: 'flags' }))).toEqual(['1 Ada 120'])
  await expect(ch.next('lin', id)).rejects.toThrow('already played')
})

async function playDaily(daily: DailyQuiz, db: any, who: string, right = true) {
  for (;;) {
    const q: any = await daily.next(who, { name: who, avatar: 2 }, 'IN')
    if (q.done) return
    const { deck } = await db.first('SELECT deck FROM daily_quizzes ORDER BY day DESC LIMIT 1')
    const { kind, key } = JSON.parse(deck)[q.turn]
    const r = await daily.answer(who, { turn: q.turn, ...(kind === 'order' ? { order: right ? key : [...key].reverse() } : kind === 'estimate' ? { value: key } : { choice: right ? key : 1 - Math.min(key, 1) }) }, 'IN')
    if (r.done) return
  }
}

test('Daily Quiz: same questions for everyone, one try, then a board', async () => {
  const { daily, db, rankings, step } = setup()
  expect(await daily.summary('ada')).toMatchObject({ day: '2026-12-29', status: 'new', size: 7, max: 160 })
  const first: any = await daily.next('ada', { name: 'ada' })
  const other: any = await daily.next('lin', { name: 'lin' })
  expect(first.question).toEqual(other.question)
  expect(JSON.stringify(first)).not.toContain('"key"')
  // Leaving and coming back keeps the clock running.
  step(4000)
  expect(await daily.next('ada', {})).toMatchObject({ turn: 0, left: first.question.clock - 4000 })
  expect(await daily.summary('ada')).not.toHaveProperty('rounds')
  step(LONGEST_MS)
  await playDaily(daily, db, 'ada')
  const done: any = await daily.summary('ada')
  expect(done).toMatchObject({ status: 'done', score: 140, correct: DAILY_SIZE - 1 })
  expect(done.rounds[0].picks).toEqual([null])
  await expect(daily.next('ada', {})).rejects.toThrow('already played')
  await expect(daily.answer('ada', { turn: 6, choice: 0 })).rejects.toThrow('no longer open')
  expect((await rankings.board('ada', pune, { scope: 'world', topic: 'daily' })).you).toEqual({ rank: 1, points: 140 })
  // It counts toward the week as well, once.
  expect((await rankings.board('ada', pune, { scope: 'world' })).you).toEqual({ rank: 1, points: 140 })
  step(86400000)
  expect(await daily.summary('ada')).toMatchObject({ day: '2026-12-30', status: 'new' })
  const tomorrow: any = await daily.next('ada', {})
  expect(tomorrow.question.prompt).not.toBe(first.question.prompt)
})

test('Daily Quiz: a play that starts before midnight can finish after it', async () => {
  const { daily, db, rankings, step } = setup()
  step(dayEnds(start) - start - 3000)
  const { question: { clock } }: any = await daily.next('ada', { name: 'ada' })
  step(5000)
  expect(await daily.next('ada', {})).toMatchObject({ turn: 0, left: clock - 5000 })
  await playDaily(daily, db, 'ada')
  // The points belong to the day it started, and today's quiz is still open to them.
  expect((await rankings.board('ada', pune, { scope: 'world', topic: 'daily' })).rows).toEqual([])
  expect((await rankings.board('ada', pune, { scope: 'world', period: 'all' })).you!.points).toBe(160 - Math.floor(50000 / clock))
  expect((await daily.summary('ada')).status).toBe('new')
})

test('Daily Quiz: two tabs answering at once score once', async () => {
  const { daily, db } = setup()
  await daily.next('ada', { name: 'ada' })
  const { deck } = (await db.first('SELECT deck FROM daily_quizzes'))!
  const q = JSON.parse(deck)[0], body = { turn: 0, choice: q.key, order: q.key, value: q.key }
  const both = await Promise.allSettled([daily.answer('ada', body), daily.answer('ada', body)])
  expect(both.map(r => r.status).sort()).toEqual(['fulfilled', 'rejected'])
})

test('signing in moves points once and never gives a second Daily Quiz; deleting erases them', async () => {
  const { db, rankings, daily, clock } = setup()
  const accounts = new Accounts(db, 'secret', undefined, clock)
  const { user } = await accounts.identify('sub', { name: 'Ada' })
  const account = 'u_' + user.id
  await rankings.record('flags', [player(account, 30), player('guest', 50)])
  await playDaily(daily, db, account)
  await playDaily(daily, db, 'guest')
  await rankings.setPlace('guest', pune, { place: pune, name: 'guest' })
  await accounts.identify('sub', {}, { device: 'guest', exp: start + 1e6 })
  const all = await rankings.board(account, pune, { scope: 'world', period: 'all' })
  expect(all.rows).toHaveLength(1)
  expect(all.you!.points).toBe(30 + 50 + 160)
  expect((await rankings.board(account, pune, { scope: 'world', topic: 'daily' })).you!.points).toBe(160)
  await accounts.remove(account)
  for (const table of ['players', 'scores', 'daily_plays']) expect(await db.all('SELECT * FROM ' + table)).toEqual([])
  // A phone still in a match cannot bring the account back.
  await rankings.record('flags', [player(account, 30)])
  expect(await db.all('SELECT * FROM players')).toEqual([])
})

test('players without a name are told apart, and a new name shows at once', async () => {
  const { db, rankings, clock } = setup()
  const accounts = new Accounts(db, 'secret', undefined, clock)
  const { user } = await accounts.identify('sub', {})
  const account = 'u_' + user.id
  await rankings.record('flags', [{ ...player('one', 62), name: 'Player' }, { ...player('two', 24), name: '' }, { ...player(account, 10), name: 'Player' }])
  const shown = async () => (await rankings.board('one', pune, { scope: 'world' })).rows.map(r => r.name)
  const before = await shown()
  for (const name of before) expect(name).toMatch(/^Player \d{4}$/)
  expect(new Set(before.slice(0, 2)).size).toBe(2)
  expect(await shown()).toEqual(before)
  await rankings.setPlace('one', pune, { name: 'Mina', avatar: 3 })
  await accounts.update(account, { name: 'Alok' })
  expect(await shown()).toEqual(['Mina', before[1], 'Alok'])
  expect((await rankings.leaders('two', pune, { scope: 'world' })).topics[0].name).toBe('Mina')
  // Signing in to a named account keeps the account's name, not the guest's.
  await rankings.record('flags', [{ ...player('guest', 5), name: 'Player' }])
  await accounts.identify('sub', {}, { device: 'guest', exp: start + 1e6 })
  expect((await shown())[2]).toBe('Alok')
})

test('a browser identifies its player through the socket subprotocol, and an old token still plays', async () => {
  const { token, device } = await issue('secret')
  const req = (protocol: string, origin = 'https://q.example') => new Request('https://q.example/ws', { headers: { Origin: origin, 'Sec-WebSocket-Protocol': protocol } })
  expect(await authorize(req('quizdash, ' + token), 'secret')).toEqual({ ok: true, device })
  expect(await authorize(req('quizdash, nope'), 'secret')).toEqual({ ok: true })
  expect(await authorize(req('quizdash, ' + token, 'https://evil.example'), 'secret')).toEqual({ ok: false, status: 403 })
})
