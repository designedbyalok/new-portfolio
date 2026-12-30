import { expect, test } from 'bun:test'
import { readdirSync } from 'fs'
import { clockFor, deal, LONGEST_MS, normalize, points, QUESTION_MS, readingWords, timeBand, visible, type Question } from '../src/questions'

const ask = (words: number, more: Partial<Question> = {}) => ({ topic: 't', kind: 'choice', prompt: Array(words).fill('word').join(' '), options: ['a', 'b', 'c', 'd'], difficulty: 'medium', ...more }) as Question

test('time comes from how much there is to read and how hard the question is', () => {
  // 9 words to read is short, 18 is medium, 34 is long, 94 is very long.
  expect(clockFor(ask(5))).toBe(11000)
  expect(clockFor(ask(5, { difficulty: 'easy' }))).toBe(10000)
  expect(clockFor(ask(14))).toBe(14000)
  expect(clockFor(ask(14, { difficulty: 'easy' }))).toBe(13000)
  expect(clockFor(ask(14, { difficulty: 'hard' }))).toBe(16000)
  expect(clockFor(ask(30))).toBe(19000)
  expect(clockFor(ask(50))).toBe(26000)
  expect(clockFor(ask(90))).toBe(31000)
  // Putting items in order, dragging a slider and studying a picture take longer.
  expect(clockFor(ask(14, { kind: 'order' }))).toBe(19000)
  expect(clockFor(ask(14, { kind: 'estimate', options: [] }))).toBe(14000)
  expect(clockFor(ask(14, { image: 'art/x.webp' }))).toBe(16000)
  // True and False are not reading.
  expect(clockFor(ask(15, { kind: 'truefalse', options: ['True', 'False'] }))).toBe(11000)
  // A pack entry can set its own time.
  expect(clockFor(normalize('t', { kind: 'choice', prompt: 'Work out 17 x 23', options: ['391', '381', '401', '371'], level: 'hard', seconds: 30 }))).toBe(30000)
  expect(timeBand(15).name).toBe('short')
  expect(timeBand(16).name).toBe('medium')
})

test('every live question has a level, and time to think after reading at three words a second', async () => {
  let n = 0
  for (const file of readdirSync('content/live')) for (const row of (await Bun.file('content/live/' + file).json()).questions ?? []) {
    if (Array.isArray(row) || !row.level) throw new Error('No level: ' + (row.prompt ?? row[0]))
    const q = normalize('t', row), clock = clockFor(q)
    if (clock < QUESTION_MS || clock > LONGEST_MS || clock % 1000 || clock / 1000 - readingWords(q) / 3 < 4) throw new Error(`${clock} ${q.prompt}`)
    n++
  }
  expect(n).toBeGreaterThan(100000)
})

test('points fall over the question\'s own clock, and players are told how long it is', () => {
  const q = deal(ask(14, { kind: 'order', difficulty: 'hard', options: ['a', 'b', 'c', 'd'] }))
  expect(q.clock).toBe(21000)
  expect(visible(q).clock).toBe(21000)
  const at = (time: number) => points(q, { order: q.key as number[], time }, false)
  expect([0, 2099, 2100, 10500, 20999, 21000].map(at)).toEqual([20, 20, 19, 15, 11, 11])
})

test('a deck dealt before questions had clocks keeps ten seconds and its old points', () => {
  const { clock, ...old } = deal(ask(40))
  expect(visible(old as any).clock).toBe(QUESTION_MS)
  expect(points(old as any, { choice: old.key as number, time: 3500 }, false)).toBe(17)
})
