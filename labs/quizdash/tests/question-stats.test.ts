import { expect, test } from 'bun:test'
import { Arena, type Client } from '../src/arena'
import { Challenges } from '../src/challenges'
import { answersOf, recordAnswers, type Answer } from '../src/question-stats'
import { deal, questionHash, type Question } from '../src/questions'
import { sqlite, sqliteTarget } from '../src/sqlite'
import { facts, sync, current } from '../scripts/question-sync'
import { bank, packs, questionDb } from './bank'

const ask = (prompt: string): Question => ({ topic: 't', kind: 'choice', prompt, options: ['a', 'b', 'c', 'd'], difficulty: 'medium' })

test('answers add up per question, with no player recorded', async () => {
  const db = sqlite(), qs = [deal(ask('One?')), deal(ask('Two?'))]
  const right = (q: any, time: number) => ({ choice: q.key, time }), wrong = (q: any, time: number) => ({ choice: (q.key + 1) % 4, time })
  await recordAnswers(db, [...answersOf(qs, [right(qs[0], 2000), null]), ...answersOf(qs, [wrong(qs[0], 3000), right(qs[1], 4000)])])
  await recordAnswers(db, answersOf(qs, [right(qs[0], 1000), undefined]))
  await recordAnswers(db, [])
  const rows = await db.all('SELECT * FROM question_stats ORDER BY shown DESC')
  expect(rows).toEqual([
    { topic_id: 't', id: questionHash(qs[0]), shown: 3, correct: 2, missed: 0, ms: 6000 },
    { topic_id: 't', id: questionHash(qs[1]), shown: 3, correct: 1, missed: 2, ms: 4000 }
  ])
  expect(Object.keys(rows[0])).not.toContain('player')
})

test('a finished match reports what people answered, not the bot', async () => {
  let now = 0
  const seen: Answer[] = []
  const arena = new Arena(bank, () => now, undefined, undefined, undefined, answers => seen.push(...answers))
  let state: any
  const client: Client = { send: msg => { state = structuredClone(msg) }, device: 'ada' }
  const act = async (action: string, extra = {}) => { arena.receive(client, JSON.stringify({ action, name: 'Ada', id: state?.id, turn: state?.turn, ...extra })); await arena.settled() }
  const step = (ms: number) => { now += ms; arena.tick() }
  await act('create', { mode: 'random', topic: 'science', size: 5 })
  await act('practice')
  step(3200)
  for (let i = 0; i < 5; i++) {
    step(1000)
    // The third question is left to run out.
    if (i !== 2) await act('pick', { choice: 0 })
    step(40000); step(2200)
  }
  expect(state.phase).toBe('end')
  expect(seen).toHaveLength(5)
  expect(seen.map(a => a.time)).toEqual([1000, 1000, null, 1000, 1000])
  expect(seen.every(a => a.topic === 'science' && /^[0-9a-z]+$/.test(a.id))).toBe(true)
})

test('a finished challenge adds its answers once', async () => {
  let now = 1e6
  const db = sqlite(), ch = new Challenges(db, bank, () => now)
  const { id } = await ch.create('ada', { mode: 'friend', topic: 'flags', size: 5, name: 'Ada' })
  for (;;) {
    const q: any = await ch.next('ada', id)
    if (q.done) break
    now += 1500
    if ((await ch.answer('ada', id, { turn: q.turn, choice: 0 })).done) break
  }
  expect(await db.first('SELECT COUNT(*) AS n, SUM(shown) AS shown, SUM(ms) AS ms FROM question_stats')).toEqual({ n: 5, shown: 5, ms: 7500 })
})

test('every stored question carries its id, level and reading length, and they join to the answers', async () => {
  const { rows } = await current(sqliteTarget(questionDb.raw))
  expect(rows.length).toBe(packs.reduce((n, p) => n + p.questions.length, 0))
  for (const r of rows) {
    const f = facts(r.topic_id, r.body)
    if (r.id !== f.id || r.level !== f.level || r.words !== f.words) throw new Error('Wrong facts: ' + r.body)
  }
  // Ids never clash inside a topic, so answers always land on one question.
  expect(questionDb.raw.query('SELECT COUNT(*) AS n FROM (SELECT 1 FROM questions GROUP BY topic_id, id HAVING COUNT(*) > 1)').get()).toEqual({ n: 0 })
  expect((questionDb.raw.query("SELECT level, COUNT(*) AS n FROM questions GROUP BY level").all() as any[]).map(r => r.level).sort()).toEqual(['easy', 'hard', 'medium'])
})

test('rows stored before the facts existed are filled in by the next import', async () => {
  const db = sqlite(), target = sqliteTarget(db.raw), few = packs.slice(0, 2)
  await sync(target, few)
  db.raw.exec('UPDATE questions SET id = NULL, level = NULL, words = NULL')
  const again = await sync(target, few)
  expect(again.writes).toBe(few.reduce((n, p) => n + p.questions.length, 0))
  expect(db.raw.query('SELECT COUNT(*) AS n FROM questions WHERE id IS NULL OR level IS NULL OR words IS NULL').get()).toEqual({ n: 0 })
  expect((await sync(target, few)).writes).toBe(0)
})
