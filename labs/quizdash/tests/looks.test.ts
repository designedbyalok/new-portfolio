import { expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { MASCOTS, cloth, dyes, layers, looks, pack, parts, progressTo, recolor, room, tidy, titleOf, unlocked, unpack } from '../public/looks.js'
import app from '../ios/Quizdash/Resources/looks.json'
import { packs } from '../src/packs'

const at = (part: 'head' | 'eyes' | 'back' | 'title', id: string) => looks[part].findIndex(item => item?.id === id)
const category = (topic: string) => packs.find(p => p.id === topic)?.category

test('a look survives the trip through one number, and old apps still see the mascot', () => {
  for (let i = 0; i < 500; i++) {
    const look = { kind: i % 2, mascot: i % 12, ...Object.fromEntries(cloth.map((p, n) => [p, (i * (n + 1)) % dyes.length])), ...Object.fromEntries(parts.map((p, n) => [p, (i * (n + 3)) % looks[p].length])) }
    const avatar = pack(look)
    expect(unpack(avatar)).toEqual(look as any)
    expect(tidy(avatar)).toBe(avatar)
    // How apps before looks picked the picture and the color.
    expect([avatar % 2, Math.floor(avatar / 2) % 6]).toEqual([look.mascot % 2, Math.floor(look.mascot / 2)])
  }
  for (let i = 0; i < MASCOTS; i++) expect(layers(i)).toBeNull()
})

test('bad avatars fall back and unknown items are dropped', () => {
  for (const bad of [-1, 1.5, '3', null, undefined, NaN, 1e12, 2 ** 53]) expect(tidy(bad as any, 7)).toBe(7)
  expect(tidy(pack({ mascot: 3, head: room.head - 1, eyes: 1 }))).toBe(pack({ mascot: 3, eyes: 1 }))
  const crown = pack({ mascot: 2, head: at('head', 'crown') })
  expect(unpack(recolor(crown, 9))).toEqual({ ...unpack(crown), mascot: 9 })
})

test('every item has its picture, room to be numbered and a reachable goal', () => {
  const topics = new Set(packs.map(p => p.id)), categories = new Set(packs.map(p => p.category))
  for (const part of parts) {
    expect(looks[part].length).toBeLessThanOrEqual(room[part])
    expect(new Set(looks[part].map(i => i?.id)).size).toBe(looks[part].length)
    for (const item of looks[part].slice(1) as any[]) {
      if (item.code) for (const dir of ['public/art', 'ios/Quizdash/Resources/Art']) expect(existsSync(`${import.meta.dir}/../${dir}/look-${item.id}.webp`)).toBe(true)
      if (item.need?.topic) expect(topics).toContain(item.need.topic)
      if (item.need?.category) expect(categories).toContain(item.need.category)
    }
  }
  expect(Object.fromEntries(parts.map(p => [p, app[p]])) as any).toEqual(
    // Gift items come after everything the app knows, so its numbers keep their meaning.
    JSON.parse(JSON.stringify(Object.fromEntries(parts.map(p => [p, (looks[p] as any[]).filter(i => !i?.need?.gifts)])))))
  for (const part of parts) expect((looks[part] as any[]).findLastIndex(i => !i?.need?.gifts)).toBe(app[part].length - 1)
})

test('items are earned by topic, category, all XP and days in a row', () => {
  const stats = { cricket: { xp: 390 }, football: { xp: 60 }, elements: { xp: 200 } }
  const cap = looks.head[at('head', 'cricket-cap')], star = looks.title[at('title', 'quick-thinker')], goggles = looks.eyes[at('eyes', 'goggles')]
  expect(progressTo(cap, { stats }, category)).toEqual({ have: 390, need: 400, done: false })
  expect(progressTo(star, { stats }, category).done).toBe(true)
  expect(progressTo(goggles, { stats }, category).done).toBe(true)
  const shades = looks.eyes[at('eyes', 'sunglasses')]
  expect(progressTo(shades, { daily: { day: '2026-12-29', count: 2 } }, category).done).toBe(false)
  // Once reached, a run counts even after it breaks.
  expect(progressTo(shades, { earned: { 'days.3': 1 }, daily: { day: '2026-12-29', count: 1 } }, category).done).toBe(true)
  expect(unlocked({ stats }, category)).toContain('eyes.' + at('eyes', 'goggles'))
  expect(unlocked({}, category)).toEqual([])
  expect(titleOf(pack({ title: at('title', 'rookie') }))).toBe('Rookie')
})

test('finishing games remembers the longest run, so its items stay', async () => {
  const { record } = await import('../public/progress.js')
  const day = (back: number) => { const d = new Date(Date.now() - back * 86400000); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-') }
  const player = { name: 'A', avatar: 0, score: 0 }
  const profile: any = { history: [], stats: {}, earned: {}, daily: { day: day(1), count: 2 } }
  record(profile, { id: 'g1', topic: 'cricket', mode: 'random', me: 0, players: [player, player], results: [] })
  expect(Object.keys(profile.earned)).toEqual(['days.3'])
  profile.daily = { day: day(9), count: 3 }
  record(profile, { id: 'g2', topic: 'cricket', mode: 'random', me: 0, players: [player, player], results: [] })
  expect(profile.daily.count).toBe(1)
  expect(progressTo(looks.eyes[at('eyes', 'sunglasses')], profile, category).done).toBe(true)
})
