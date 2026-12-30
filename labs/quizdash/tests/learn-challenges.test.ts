import { expect, test } from 'bun:test'
import courses from '../content/learn/courses.json'
import units from '../content/learn/units.json'
import { Challenges } from '../src/challenges'
import { Friends } from '../src/friends'
import { seal, unseal } from '../src/ids'
import { lessonDeck, findLesson } from '../src/learn-deck'
import { questionHash } from '../src/questions'
import { Rankings } from '../src/rankings'
import { sqlite } from '../src/sqlite'
import { attendOnce } from '../public/progress.js'
import { bank } from './bank'

const file = (name: string) => Bun.file(new URL(`../public/content/learn/v1/${name}.json`, import.meta.url)).json()
const ids = { seal: (p: string) => seal('test secret', p), unseal: (p: unknown) => unseal('test secret', p) }
const all = (unit: any) => unit.steps.flatMap((s: any) => [...s.play, ...s.reserve])

function setup() {
  let now = Date.parse('2026-12-29T10:00:00Z')
  const db = sqlite(), clock = () => now, rankings = new Rankings(db, clock, ids.seal)
  const ch = new Challenges(db, bank, clock, rankings, ids, file)
  async function play(player: string, id: string) {
    const topics = new Set<string>()
    for (;;) {
      const next: any = await ch.next(player, id)
      if (next.done) return topics
      topics.add(next.question.topic)
      expect(JSON.stringify(next)).not.toMatch(/"(key|answer|tolerance|why)"/)
      now += 1000
      // Always right, so both players have points a ranking would count.
      const q = JSON.parse((await db.first<{ deck: string }>('SELECT deck FROM challenges WHERE id = ?', id))!.deck)[next.turn]
      const said = await ch.answer(player, id, { turn: next.turn, ...(q.kind === 'estimate' ? { value: q.key } : q.kind === 'order' ? { order: q.key } : { choice: q.key }) })
      expect(said.correct).toBe(true)
      if (said.done) return topics
    }
  }
  return { db, ch, play }
}

test('the server names every unit and course the apps can open', async () => {
  const { paths } = await file('index')
  expect(units).toEqual(paths.flatMap((p: any) => p.units.map((u: any) => ({ id: u.id, path: p.id, title: u.title }))))
  for (const c of courses) expect(findLesson(c.id)).toEqual({ id: c.id, path: c.id, title: c.title })
  for (const id of ['', 'nope', 'ai99', '../ai1', 'constructor', undefined, 7]) expect(findLesson(id)).toBeUndefined()
})

test('every unit and course gives seven different questions, spread out, easiest first and never true or false', async () => {
  for (const { id } of [...units, ...courses]) {
    const lesson = findLesson(id)!, deck = await lessonDeck(lesson, file)
    expect([id, deck.length, new Set(deck.map(questionHash)).size]).toEqual([id, 7, 7])
    expect(deck.some(q => q.kind === 'truefalse')).toBe(false)
    const levels = deck.map(q => ['easy', 'medium', 'hard'].indexOf(q.difficulty))
    expect(levels).toEqual(levels.toSorted())
    for (const q of deck) if (q.kind === 'order') expect(q.key).not.toEqual(q.options.map((_, i) => i))
  }
  // A unit's questions come from all its steps, and a course's from all its units, up to seven.
  const from = async (groups: any[][], deck: any[]) => groups.filter(g => deck.some(q => g.some(x => questionHash(x) === questionHash(q)))).length
  const ai1 = await file('ai1'), steps = ai1.steps.map((s: any) => [...s.play, ...s.reserve])
  expect(await from(steps, await lessonDeck(findLesson('ai1')!, file))).toBe(6)
  const ai = await Promise.all(courses.find(c => c.id === 'ai')!.units.map(async u => all(await file(u))))
  expect(await from(ai, await lessonDeck(findLesson('ai')!, file))).toBe(7)
})

test('questions just answered come only when there are no others', async () => {
  const unit = await file('maths1'), open = all(unit).filter((q: any) => q.kind !== 'truefalse')
  const seen = open.slice(0, -7).map(questionHash), left = new Set(open.slice(-7).map(questionHash))
  expect(new Set((await lessonDeck(findLesson('maths1')!, file, seen)).map(questionHash))).toEqual(left)
  expect(await lessonDeck(findLesson('maths1')!, file, open.map(questionHash))).toHaveLength(7)
})

test('a unit is played like any challenge, but stays out of rankings and question statistics', async () => {
  const { db, ch, play } = setup(), friends = new Friends(db, ids.seal, ids.unseal, () => Date.parse('2026-12-29T10:00:00Z'))
  for (const [a, b] of [['ada', 'lin'], ['lin', 'ada']]) await friends.add(a, { pid: await ids.seal(b), name: a, avatar: 1 })
  const { id } = await ch.create('ada', { mode: 'friend', learn: 'ai1', size: 7, to: await ids.seal('lin'), v: 4 })
  expect(await play('ada', id)).toEqual(new Set(['mixed']))
  // An older app has no `learn` and shows mixed topics, which it knows.
  expect((await ch.list('lin'))[0]).toMatchObject({ topic: 'mixed', learn: { id: 'ai1', path: 'ai', title: units.find(u => u.id === 'ai1')!.title }, status: 'join' })
  await ch.join('lin', id, { name: 'Lin' })
  await play('lin', id)
  const done = await ch.summary('lin', id)
  expect([done.status, done.rounds.length]).toEqual(['done', 7])
  expect(done.players.every((p: any) => typeof p.score === 'number')).toBe(true)
  const count = async (table: string) => (await db.first<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`))!.n
  const scores = (await db.all<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%scores%'")).map(t => t.name)
  expect(scores.length).toBeGreaterThan(0)
  for (const table of ['question_stats', ...scores]) expect([table, await count(table)]).toEqual([table, 0])
  // The day still counts for the two of them.
  expect((await friends.list('ada')).friends[0].streak).toMatchObject({ you: true, them: true })

  // The same two players on a match topic do count, so the check above means something.
  const match = await ch.create('ada', { mode: 'friend', topic: 'flags', size: 5 })
  await play('ada', match.id); await ch.join('lin', match.id, {}); await play('lin', match.id)
  expect(await count('question_stats')).toBeGreaterThan(0)
  expect(await count(scores[0])).toBeGreaterThan(0)
})

test('only a friend challenge of seven on something visible is allowed', async () => {
  const { ch } = setup(), ok = { mode: 'friend', learn: 'ai', size: 7 }
  expect((await ch.create('ada', ok)).seat).toBe(0)
  for (const bad of [{ ...ok, mode: 'open' }, { ...ok, size: 5 }, { ...ok, learn: 'nope' }, { ...ok, learn: 'nope', topic: 'flags' }, { mode: 'friend', topic: 'learn:ai1', size: 7 }])
    await expect(ch.create('ada', bad)).rejects.toThrow('Choose a topic')
  const offline = new Challenges(sqlite(), bank, Date.now, undefined, undefined, async () => { throw new Error('offline') })
  await expect(offline.create('ada', ok)).rejects.toThrow('not loading right now')
})

test('a finished one counts as a day played once, with no XP', () => {
  const profile: any = { stats: {} }
  attendOnce(profile, 'abc'); const once = JSON.stringify(profile); attendOnce(profile, 'abc')
  expect(JSON.stringify(profile)).toBe(once)
  expect([profile.daily.count, profile.stats, profile.awarded]).toEqual([1, {}, ['abc']])
})
