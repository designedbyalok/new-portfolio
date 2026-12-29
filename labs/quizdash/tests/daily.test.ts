import { expect, test } from 'bun:test'
import { playedToday, running, tenths, mergeDaily, dayKey, status, shieldNews } from '../public/daily.js'
import { record } from '../public/progress.js'

test('days in a row count once a day and restart after a missed one', () => {
  const one = playedToday(undefined, '2026-02-27')
  expect(one).toEqual({ day: '2026-02-27', count: 1 })
  expect(playedToday(one, '2026-02-27')).toEqual(one)
  const two = playedToday(one, '2026-02-28')
  const three = playedToday(two, '2026-03-01')
  expect(three.count).toBe(3)
  expect([running(three, '2026-03-02'), running(three, '2026-03-04')]).toEqual([3, 0])
  expect(playedToday(three, '2026-03-04').count).toBe(1)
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

const next = (day: string, n = 1) => new Date(Date.parse(day + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10)

test('a shield covers a missed day by itself, and shows which', () => {
  const run = { day: '2026-03-04', count: 5 }
  expect(status(run, '2026-03-05')).toEqual({ days: 5, shields: 1, saved: [] })
  expect(status(run, '2026-03-06')).toEqual({ days: 6, shields: 0, saved: ['2026-03-05'] })
  const after: any = playedToday(run, '2026-03-06')
  // The seventh day also earns one back.
  expect(after).toEqual({ day: '2026-03-06', count: 7, shields: 1, saved: ['2026-03-05'] })
  expect(shieldNews(run, after, '2026-03-06')).toBe('saved')
  // Looking never spends anything, and one shield can't cover two days.
  expect(run).toEqual({ day: '2026-03-04', count: 5 })
  expect(status(run, '2026-03-07')).toEqual({ days: 0, shields: 1, saved: [] })
  // A lost run keeps its shields.
  expect(playedToday({ ...run, shields: 2 }, '2026-03-20')).toEqual({ day: '2026-03-20', count: 1, shields: 2 })
  expect(playedToday({ ...run, count: 2, shields: 0 }, '2026-03-06').count).toBe(1)
})

test('every seventh day earns a shield, up to two', () => {
  let run: any, day = '2026-03-01', news: any[] = []
  for (let n = 1; n <= 21; n++, day = next(day)) {
    const before = run
    run = playedToday(run, day)
    expect(playedToday(run, day)).toEqual(run)
    news.push(shieldNews(before, run, day))
  }
  expect(run).toMatchObject({ count: 21, shields: 2 })
  expect(news.flatMap((x, i) => x ? [[i + 1, x]] : [])).toEqual([[7, 'earned']])
  expect(status(run, next(run.day, 3))).toMatchObject({ days: 23, shields: 0 })
  expect(status(run, next(run.day, 4)).days).toBe(0)
})

test('shields survive syncing, older apps and nonsense', () => {
  const server = { day: '2026-03-04', count: 5, shields: 1 }
  const web: any = playedToday(server, '2026-03-06')
  expect(mergeDaily(server, web)).toEqual(web)
  expect(mergeDaily(web, web)).toEqual(web)
  // An older app starts again after the missed day. The shield closes the gap, once.
  const joined: any = mergeDaily(server, { day: '2026-03-06', count: 1 })
  expect(joined).toEqual({ day: '2026-03-06', count: 7, shields: 0, saved: ['2026-03-05'] })
  expect(mergeDaily(joined, { day: '2026-03-06', count: 1 })).toEqual(joined)
  expect(mergeDaily(joined, { day: '2026-03-07', count: 2 })).toMatchObject({ count: 8, shields: 0 })
  // A run that really ended isn't brought back by an old copy.
  expect(mergeDaily({ day: '2026-03-04', count: 5, shields: 1 }, { day: '2026-03-06', count: 1, shields: 0 })).toMatchObject({ count: 1, shields: 0 })
  expect(mergeDaily({ day: '2026-03-04', count: 5, shields: 99, saved: ['x', 5, '2020-01-01'] } as any, undefined)).toEqual({ day: '2026-03-04', count: 5 })
})
