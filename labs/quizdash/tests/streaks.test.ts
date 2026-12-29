import { expect, test } from 'bun:test'
import { Arena } from '../src/arena'
import { Challenges } from '../src/challenges'
import { DailyQuiz } from '../src/daily-quiz'
import { Friends } from '../src/friends'
import { seal, unseal } from '../src/ids'
import { Rankings } from '../src/rankings'
import { sqlite } from '../src/sqlite'
import { bank } from './bank'

const DAY = 86400000
const ids = { seal: (p: string) => seal('s', p), unseal: (p: unknown) => unseal('s', p) }
async function pair() {
  let now = Date.parse('2026-12-29T10:00:00Z')
  const clock = () => now, db = sqlite(), friends = new Friends(db, ids.seal, ids.unseal, clock)
  const add = async (from: string, to: string) => friends.add(from, { pid: await ids.seal(to), name: from, avatar: 0 })
  const s = {
    db, clock, friends, add, next: (days = 1) => { now += days * DAY },
    play: (...who: string[]) => Friends.played(db, who, now),
    streak: async (who: string, name: string) => (await friends.list(who)).friends.find(f => f.name === name)?.streak
  }
  await add('ada', 'lin'); await add('lin', 'ada')
  return s
}

test('a day counts once both have played, however many games', async () => {
  const s = await pair()
  expect(await s.streak('ada', 'lin')).toBeNull()
  await s.play('ada'); await s.play('ada')
  expect(await s.streak('ada', 'lin')).toBeNull()
  await s.play('lin'); await s.play('ada', 'lin')
  expect(await s.streak('ada', 'lin')).toEqual({ days: 1, you: true, them: true })
  s.next()
  expect(await s.streak('ada', 'lin')).toEqual({ days: 1, you: false, them: false })
  await s.play('lin')
  expect(await s.streak('ada', 'lin')).toEqual({ days: 1, you: false, them: true })
  expect(await s.streak('lin', 'ada')).toEqual({ days: 1, you: true, them: false })
  await s.play('ada')
  for (const [a, b] of [['ada', 'lin'], ['lin', 'ada']]) expect(await s.streak(a, b)).toEqual({ days: 2, you: true, them: true })
  expect(await s.friends.look('ada', { pid: await ids.seal('lin') })).toMatchObject({ relation: 'friend', streak: { days: 2 } })
})

test('one person missing a whole day ends it, and it starts again at one', async () => {
  const s = await pair()
  await s.play('ada', 'lin'); s.next(); await s.play('ada'); s.next()
  expect(await s.streak('ada', 'lin')).toBeNull()
  await s.play('ada', 'lin')
  expect(await s.streak('ada', 'lin')).toEqual({ days: 1, you: true, them: true })
})

test('only friends share a run, and unfriending or blocking ends it', async () => {
  const s = await pair()
  await s.add('ada', 'zoe')
  // Days are only kept for people who use friends. Making a link is enough.
  await s.friends.relink('zoe')
  await s.play('ada', 'lin', 'zoe')
  expect((await s.friends.list('ada')).asked[0]).not.toHaveProperty('streak')
  expect((await s.friends.look('ada', { pid: await ids.seal('zoe') })) as any).not.toHaveProperty('streak')
  // Zoe said yes after both had played today, so today counts.
  await s.add('zoe', 'ada')
  expect((await s.streak('zoe', 'ada'))!.days).toBe(1)
  s.next(); await s.play('ada', 'lin')
  expect((await s.streak('ada', 'lin'))!.days).toBe(2)
  await s.friends.remove('ada', { pid: await ids.seal('lin') })
  await s.add('ada', 'lin'); await s.add('lin', 'ada')
  expect((await s.streak('ada', 'lin'))!.days).toBe(1)
})

test('signing in keeps the run', async () => {
  const s = await pair()
  await s.play('ada', 'lin'); s.next(); await s.play('ada', 'lin')
  await Friends.merge(s.db, 'ada', 'u_1')
  const [lin] = (await s.friends.list('u_1')).friends
  expect(lin.streak).toEqual({ days: 2, you: true, them: true })
  s.next(); await s.play('u_1', 'lin')
  expect((await s.friends.list('u_1')).friends[0].streak!.days).toBe(3)
})

test('challenges, the Daily Quiz and practice all count', async () => {
  const s = await pair(), rankings = new Rankings(s.db, s.clock, ids.seal)
  const challenges = new Challenges(s.db, bank, s.clock, rankings, ids), daily = new DailyQuiz(s.db, bank, rankings, s.clock)
  const played = async (who: string) => (await s.db.first<{ played: string }>('SELECT played FROM profiles WHERE player = ?', who))!.played
  const reply = (q: any) => q.kind === 'order' ? { order: q.options.map((_: string, n: number) => n) } : q.kind === 'estimate' ? { value: q.min } : { choice: 0 }
  const { id } = await challenges.create('ada', { mode: 'open', topic: 'mixed', size: 5, name: 'ada', avatar: 0 }) as any
  for (let i = 0; i < 5; i++) {
    expect(await played('ada')).toBeNull()
    const { turn, question } = await challenges.next('ada', id) as any
    await challenges.answer('ada', id, { turn, ...reply(question) })
  }
  expect(await played('ada')).toBe('2026-12-29')
  for (let i = 0; i < 7; i++) {
    expect(await played('lin')).toBeNull()
    const { turn, question } = await daily.next('lin', { name: 'lin', avatar: 0 }) as any
    await daily.answer('lin', { turn, ...reply(question) })
  }
  expect((await s.streak('ada', 'lin'))!.days).toBe(1)
})

test('the arena names everyone who finished, practice included', async () => {
  let now = 1e6
  const seen: string[][] = [], arena = new Arena(bank, () => now, undefined, () => { throw new Error('practice is not ranked') }, p => seen.push(p))
  const me: any = { device: 'ada', send() {} }
  arena.receive(me, JSON.stringify({ action: 'create', mode: 'bot', topic: 'mixed', size: 5, name: 'ada' }))
  await arena.settled()
  for (let i = 0; i < 1000 && !seen.length; i++) { now += 250; arena.tick() }
  expect(seen).toEqual([['ada']])
})
