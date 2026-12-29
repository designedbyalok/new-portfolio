import { expect, test } from 'bun:test'
import { goalsOn, goalsToday, openGift, track } from '../public/goals.js'
import { gifts, looks, parts, unlocked } from '../public/looks.js'
import { packs } from '../src/packs'

const category = (id: string) => packs.find(p => p.id === id)?.category
const day = (n: number) => new Date(Date.UTC(2026, 11, 30) + n * 86400000).toISOString().slice(0, 10)
const player = (): any => ({ stats: {}, earned: {} })

test('every day has three different goals, and its category has topics', () => {
  for (let n = 0; n < 400; n++) {
    const goals = goalsOn(day(n)) as any[]
    expect(new Set(goals.map(g => g.id)).size).toBe(3)
    for (const g of goals) if (g.category) expect(packs.some(p => p.category === g.category)).toBe(true)
  }
})

test('two good games in the right topic finish any day, for one gift', () => {
  for (let n = 0; n < 66; n++) {
    const p = player(), wanted = (goalsOn(day(n)) as any[]).find(g => g.category)?.category ?? 'Science'
    const topic = packs.find(x => x.category === wanted)!.id
    const game = { marks: [true, true, true, true, true], topic, won: true, last: topic }
    track(p, { ...game, fresh: true }, category, day(n))
    track(p, { ...game, fresh: false }, category, day(n))
    expect(goalsToday(p, day(n)).every(g => g.done)).toBe(true)
    track(p, game, category, day(n))
    expect(p.ready).toBe(1)
    // A gift waits, and the next day starts again.
    expect(goalsToday(p, day(n + 1)).some(g => g.have)).toBe(false)
  }
})

test('losing and guessing wrong still counts as playing, not as winning', () => {
  const p = player()
  track(p, { marks: [true, false, true, true, false], topic: null, won: false, fresh: false, last: 'space' }, category, day(0))
  expect(p.goals).toMatchObject({ games: 1, right: 3, wins: 0, row: 2, categories: [] })
  expect(p.ready).toBeUndefined()
})

test('gifts give XP every time and each item once, then only XP', () => {
  const p = player(), found: string[] = []
  expect(openGift(p)).toBeNull()
  p.lastTopic = 'space'
  for (let n = 1; n <= 45; n++) {
    const had = unlocked(p, category)
    p.ready = 1
    expect(openGift(p)).toEqual({ topic: 'space', xp: 50 })
    expect(p.stats.space.xp).toBe(n * 50)
    found.push(...unlocked(p, category).filter(k => !had.includes(k) && (looks as any)[k.split('.')[0]][k.split('.')[1]].need.gifts))
    expect(p.ready).toBe(0)
  }
  expect(gifts(p)).toBe(40)
  expect(found.length).toBe(parts.flatMap(part => looks[part] as any[]).filter(i => i?.need?.gifts).length)
  expect(found[0]).toBe('head.' + looks.head.findIndex(i => i?.id === 'party-hat'))
})
