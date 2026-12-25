import { Database } from 'bun:sqlite'
import { expect, test } from 'bun:test'
import { Arena, type Client } from '../src/arena'
import { questionHash } from '../src/questions'
import { Recall, RECALL, RECALL_DAYS, type Sql } from '../src/recall'
import { bank } from './bank'

/** Stands in for a Durable Object's SQLite storage. */
const storage = (db = new Database(':memory:')): Sql => ({
  exec(sql, ...args) {
    const rows = db.query(sql).all(...args)
    return { toArray: () => rows }
  }
})

async function match(arena: Arena) {
  const client = (device: string): Client => ({ send: () => {}, device })
  const [ada, lin] = [client('ada'), client('lin')]
  arena.receive(ada, JSON.stringify({ action: 'create', v: 2, mode: 'private', topic: 'modern-family', size: 10, difficulty: 'easy' }))
  await arena.settled()
  arena.receive(lin, JSON.stringify({ action: 'join', v: 2, code: ada.player!.room.code }))
  await arena.settled()
  const asked = ada.player!.room.rounds.map(questionHash)
  arena.disconnect(ada, true)
  arena.disconnect(lin, true)
  return asked
}

test('questions stay remembered after the arena sleeps and wakes', async () => {
  const sql = storage(), all: string[] = []
  // A new Arena and Recall each time is what waking up looks like.
  for (let i = 0; i < 3; i++) all.push(...await match(new Arena(bank, Date.now, new Recall(sql))))
  expect(all).toHaveLength(30)
  expect(new Set(all).size).toBe(30)
})

test('keeps the newest questions, up to a limit, and forgets idle players', () => {
  let now = 1_000 * 86400000
  const sql = storage(), wake = () => new Recall(sql, () => now)
  const first = wake()
  first.add('ada', ['a', 'b'])
  first.add('ada', ['c', 'a'])
  expect(wake().get('ada')).toEqual(['c', 'a', 'b'])
  first.add('lin', Array.from({ length: RECALL + 50 }, (_, i) => 'q' + i))
  expect(wake().get('lin')).toHaveLength(RECALL)
  expect(wake().get(undefined)).toEqual([])
  now += (RECALL_DAYS - 1) * 86400000
  expect(wake().get('ada')).toHaveLength(3)
  now += 2 * 86400000
  expect(wake().get('ada')).toEqual([])
})

test('deleting an account erases its questions for good', () => {
  const sql = storage(), recall = new Recall(sql)
  recall.add('u_ada', ['a'])
  recall.add('lin', ['b'])
  recall.forget('u_ada')
  // Still connected, and starting another match.
  recall.add('u_ada', ['c'])
  expect(recall.get('u_ada')).toEqual([])
  expect(new Recall(sql).get('u_ada')).toEqual([])
  expect(new Recall(sql).get('lin')).toEqual(['b'])
  expect(() => new Recall({ exec: sql => { if (sql.startsWith('DELETE FROM recall WHERE device')) throw Error('Daily limit reached'); return { toArray: () => [] } } }).forget('u_ada')).toThrow()
})

test('a storage failure never stops a match', async () => {
  const error = console.error
  console.error = () => {}
  try {
    const arena = new Arena(bank, Date.now, new Recall({ exec: () => { throw Error('Daily limit reached') } }))
    // Memory still works while the arena is awake.
    const all = [...await match(arena), ...await match(arena)]
    expect(new Set(all).size).toBe(20)
  } finally { console.error = error }
})
