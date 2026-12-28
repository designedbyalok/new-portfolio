import { expect, test } from 'bun:test'
import { playedToday, running, tenths, mergeDaily, dayKey } from '../public/daily.js'
import { record } from '../public/progress.js'

test('days in a row count once a day and restart after a missed one', () => {
  const one = playedToday(undefined, '2026-02-27')
  expect(one).toEqual({ day: '2026-02-27', count: 1 })
  expect(playedToday(one, '2026-02-27')).toEqual(one)
  const two = playedToday(one, '2026-02-28')
  const three = playedToday(two, '2026-03-01')
  expect(three.count).toBe(3)
  expect([running(three, '2026-03-02'), running(three, '2026-03-03')]).toEqual([3, 0])
  expect(playedToday(three, '2026-03-03').count).toBe(1)
  // Flying west keeps the run. A clock that was far ahead does not freeze it.
  expect(playedToday(three, '2026-02-28')).toEqual(three)
  expect(playedToday({ day: '2030-01-01', count: 9 }, '2026-03-01').count).toBe(1)
})

test('XP grows from 1x to 2x and stays whole', () => {
  expect([0, 1, 2, 3, 6, 40].map(tenths)).toEqual([10, 10, 12, 14, 20, 20])
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1)
  const profile: any = { stats: {}, history: [], daily: { day: dayKey(yesterday), count: 2 } }
  const q = { topic: 'flags', kind: 'choice', prompt: 'a', options: [], key: 0, picks: [{ choice: 0, time: 1 }, null], winner: 0 }
  const match = record(profile, { id: 'm', topic: 'flags', mode: 'bot', me: 0, players: [], results: [q, { ...q, prompt: 'b', winner: 1 }] })
  expect([match.days, match.xp, profile.stats.flags.xp]).toEqual([3, 35, 35])
})

test('two devices join their runs when the days touch', () => {
  const phone = { day: '2026-03-04', count: 4 }
  expect(mergeDaily(phone, { day: '2026-03-05', count: 1 })).toEqual({ day: '2026-03-05', count: 5 })
  expect(mergeDaily({ day: '2026-03-07', count: 1 }, phone)).toEqual({ day: '2026-03-07', count: 1 })
  expect(mergeDaily(phone, undefined)).toEqual(phone)
  expect(mergeDaily({ day: 'x', count: -1 }, { day: '2026-03-05', count: 1.5 })).toBeUndefined()
})
