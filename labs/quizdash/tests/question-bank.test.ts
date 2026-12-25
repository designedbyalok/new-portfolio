import { describe, expect, test } from 'bun:test'
import { Arena, type Client } from '../src/arena'
import { Challenges } from '../src/challenges'
import { QuestionBank, lookup, draw, type QuestionDb } from '../src/question-bank'
import { ALL_KINDS, normalize, questionHash, questionId } from '../src/questions'
import { sqlite, sqliteTarget } from '../src/sqlite'
import type { Entry, Pack } from '../scripts/library'
import { chunks, current, desired, plan, sync, type Target } from '../scripts/question-sync'
import { packs as library, questionDb } from './bank'

const q = (name: string): Entry => [name + '?', 'Yes', 'No', 'Maybe', "Can't; -- say"]
const tf = (name: string): Entry => ({ kind: 'truefalse', prompt: name + " isn't false.", answer: true })
const pack = (id: string, category: string, questions: Entry[], extra: Partial<Pack> = {}): Pack =>
  ({ id, title: id, category, color: '#000000', cover: '', credit: '', intro: '', examples: [['a', 'b'], ['c', 'd']], questions, ...extra })
const many = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => q(prefix + i))
const small = () => [
  pack('alpha', 'Science', [...many('a', 30), tf('t1'), tf('t2')]),
  pack('beta', 'TV shows', many('b', 25), { spoilers: true }),
  pack('gamma', 'World', many('g', 25))
]

function fresh() {
  const db = sqlite()
  return { db, target: sqliteTarget(db.raw) }
}
/** Every count is matched by rows at positions 0 to count - 1. */
async function consistent(target: Target) {
  const { topics, rows } = await current(target)
  const at = new Set(rows.map(r => `${r.topic_id} ${r.pool} ${r.slot}`))
  const missing: string[] = []
  for (const t of topics) for (const [pool, n] of [[0, t.choice_count], [1, t.special_count]])
    for (let slot = 0; slot < n; slot++) if (!at.has(`${t.id} ${pool} ${slot}`)) missing.push(`${t.id} ${pool} ${slot}`)
  expect(missing).toEqual([])
}
/** Stored questions are exactly the packs', with no gaps and nothing extra. */
async function matches(target: Target, packs: Pack[]) {
  const state = await current(target)
  expect(state.rows.map(r => r.topic_id + r.body).sort())
    .toEqual(packs.flatMap(p => p.questions.map(e => p.id + JSON.stringify(e))).sort())
  expect(state.topics.map(t => t.id).sort()).toEqual(packs.map(p => p.id).sort())
  for (const t of desired(packs).topics) expect(state.topics.find(s => s.id === t.id)).toMatchObject(t)
  const counts = new Map(state.topics.map(t => [t.id, [t.choice_count, t.special_count]]))
  expect(state.rows.filter(r => r.slot >= counts.get(r.topic_id)![r.pool])).toEqual([])
  // One letter per question, in slot order, choice questions first. Rows come back in that order.
  const letters = new Map<string, string>()
  for (const r of state.rows) letters.set(r.topic_id, (letters.get(r.topic_id) ?? '') + normalize(r.topic_id, JSON.parse(r.body)).difficulty[0])
  for (const t of state.topics) expect(t.levels).toBe(letters.get(t.id)!)
  await consistent(target)
  expect(plan(packs, state).writes).toBe(0)
}

describe('importer', () => {
  test('the whole library loads with the same per-topic counts, and a second run writes nothing', async () => {
    const target = sqliteTarget(questionDb.raw)
    await matches(target, library)
    const counted = questionDb.raw.query('SELECT topic_id AS id, COUNT(*) AS n FROM questions GROUP BY topic_id').all() as any[]
    expect(new Map(counted.map(r => [r.id, r.n]))).toEqual(new Map(library.map(p => [p.id, p.questions.length])))
    expect((await sync(target, library)).writes).toBe(0)
  })

  test('additions, edits, removals, moves and new or retired topics write only what changed', async () => {
    const { target } = fresh()
    const before = small()
    const first = await sync(target, before)
    // 3 categories, 3 topics, 82 questions, 3 counts.
    expect(first.writes).toBe(91)
    await matches(target, before)

    const add = small(); add[0].questions.push(q('new'))
    expect((await sync(target, add)).writes).toBe(2) // the row and the count
    await matches(target, add)

    const edited = structuredClone(add); edited[0].questions[3] = ['a3?', 'Yes', 'No', 'Maybe', 'Fixed']
    expect((await sync(target, edited)).writes).toBe(1)
    await matches(target, edited)

    const reworded = structuredClone(edited); reworded[0].questions[5] = q('reworded')
    expect((await sync(target, reworded)).writes).toBe(1) // takes the freed position
    await matches(target, reworded)

    const removed = structuredClone(reworded); removed[0].questions.splice(2, 1)
    expect((await sync(target, removed)).writes).toBe(3) // move the last row down, delete it, lower the count
    await matches(target, removed)

    const moved = structuredClone(removed)
    moved[2].questions.push(...moved[0].questions.splice(0, 1))
    moved.push(pack('delta', 'Food', many('d', 20)))
    moved.splice(1, 1)
    await sync(target, moved, { allowMassRemoval: true })
    await matches(target, moved)
    expect((await current(target)).categories.map(c => c.id).sort()).toEqual(['food', 'science', 'world'])
  })

  test('stopping after any chunk leaves every count backed by rows, and running again finishes', async () => {
    const before = [pack('alpha', 'Science', many('a', 900)), pack('beta', 'World', many('b', 300))]
    const after = [pack('alpha', 'Science', [...many('a', 900).filter((_, i) => i % 3), ...many('z', 150)]), pack('gamma', 'World', many('g', 500))]
    const total = chunks(plan(after, await (async () => { const f = fresh(); await sync(f.target, before); return current(f.target) })()).steps).length
    expect(total).toBeGreaterThan(3)
    for (let stop = 0; stop < total; stop++) {
      const { target } = fresh()
      await sync(target, before)
      let done = 0
      const failing: Target = { query: target.query, exec: async statements => { if (done++ === stop) throw new Error('network'); return target.exec(statements) } }
      await expect(sync(failing, after, { allowMassRemoval: true })).rejects.toThrow('network')
      await consistent(target)
      await sync(target, after, { allowMassRemoval: true })
      await matches(target, after)
    }
  })

  test('write budget, dry run and the mass removal guard', async () => {
    const { target } = fresh()
    const packs = [pack('alpha', 'Science', many('a', 1000))]
    expect((await sync(target, packs, { dryRun: true })).writes).toBe(1003)
    expect((await current(target)).rows).toHaveLength(0)
    const partial = await sync(target, packs, { maxWrites: 500 })
    expect(partial.complete).toBe(false)
    expect(partial.applied).toBeLessThanOrEqual(500)
    await consistent(target)
    expect((await sync(target, packs)).complete).toBe(true)
    await matches(target, packs)
    const gutted = [pack('alpha', 'Science', many('a', 500))]
    await expect(sync(target, gutted)).rejects.toThrow('--allow-mass-removal')
    await matches(target, packs)
    await sync(target, gutted, { allowMassRemoval: true })
    await matches(target, gutted)
  })
})

/** Counts queries, and can fail or stall them. */
function watched(inner: QuestionDb) {
  const db = {
    queries: [] as string[], fail: 0, stall: false,
    async all<T>(sql: string, ...args: unknown[]) {
      db.queries.push(sql)
      if (db.stall) await new Promise(() => {})
      if (db.fail > 0) { db.fail--; throw new Error('D1 unavailable') }
      return inner.all<T>(sql, ...args)
    }
  }
  return db
}
async function loaded(packs = small()) {
  const { db, target } = fresh()
  await sync(target, packs)
  return { raw: db, target, spy: watched(db) }
}

describe('database decks', () => {
  test('rows are found by primary key and a match takes one query', async () => {
    const { sql, args } = lookup([{ topic: 'alpha', pool: 0, slot: 1 }, { topic: 'beta', pool: 0, slot: 2 }])
    const steps = (questionDb.raw.query('EXPLAIN QUERY PLAN ' + sql).all(...args) as any[]).map(r => r.detail).join('\n')
    expect(steps).toContain('SEARCH q USING PRIMARY KEY (topic_id=? AND pool=? AND slot=?)')
    expect(steps).not.toContain('SCAN q')
    const spy = watched(questionDb)
    const bank = new QuestionBank(spy)
    await bank.ready()
    spy.queries.length = 0
    for (let i = 0; i < 50; i++) await bank.deck('mixed', 7, [], ALL_KINDS)
    expect(spy.queries).toHaveLength(50)
  })

  test('positions are drawn without repeats', () => {
    for (const [n, count] of [[5, 9], [100, 10], [100000, 40]]) {
      const picks = draw(n, count)
      expect(new Set(picks).size).toBe(Math.min(n, count))
      expect(picks.every(i => i >= 0 && i < n)).toBe(true)
    }
    expect(draw(10, 10, new Set([1, 2])).sort()).toEqual([0, 3, 4, 5, 6, 7, 8, 9])
  })

  test('the only unseen questions are found, and seen ones repeat only when nothing else is left', async () => {
    const all = many('a', 90)
    const bank = new QuestionBank((await loaded([pack('alpha', 'Science', all)])).spy)
    const unseen = all.slice(40, 45).map(e => (e as string[])[0])
    const recent = all.map(e => (e as string[])[0]).filter(p => !unseen.includes(p)).map(prompt => questionHash({ prompt }))
    for (let i = 0; i < 20; i++) expect((await bank.deck('alpha', 5, recent)).map(questionId).sort()).toEqual(unseen)
    const everything = all.map(e => questionHash({ prompt: (e as string[])[0] }))
    expect(new Set((await bank.deck('alpha', 10, everything)).map(questionId)).size).toBe(10)
  })

  test('counts that went stale during an import are read again', async () => {
    const before = [pack('alpha', 'Science', many('a', 200))]
    const { spy, target } = await loaded(before)
    const bank = new QuestionBank(spy)
    await bank.ready()
    await sync(target, [pack('alpha', 'Science', many('a', 20))], { allowMassRemoval: true })
    for (let i = 0; i < 10; i++) expect(await bank.deck('alpha', 10)).toHaveLength(10)
  })

  test('one failed query is retried, stale counts survive an outage, and a stall times out', async () => {
    const { spy } = await loaded()
    let now = 0
    const bank = new QuestionBank(spy, () => now, 20)
    spy.fail = 1
    expect(await bank.deck('alpha', 5)).toHaveLength(5)
    now = 120000
    spy.fail = 2 // the refresh of the counts fails, the deck itself still works
    expect(await bank.deck('alpha', 5)).toHaveLength(5)
    spy.stall = true
    await expect(bank.deck('alpha', 5)).rejects.toThrow('timed out')
  })

  test('decks still deal before an import has filled in the levels', async () => {
    const { raw, spy } = await loaded()
    raw.raw.exec("UPDATE topics SET levels = ''")
    expect(await new QuestionBank(spy).deck('mixed', 7, [], ALL_KINDS)).toHaveLength(7)
  })

  test('a match reads about fifty rows, however large the library', async () => {
    let rows = 0
    const bank = new QuestionBank({ all: async <T>(sql: string, ...args: unknown[]) => {
      const out = await questionDb.all<T>(sql, ...args); if (sql.startsWith('WITH')) rows += out.length; return out } })
    for (let i = 0; i < 50; i++) await bank.deck('mixed', 7, [], ALL_KINDS)
    expect(rows / 50).toBeLessThan(60)
  })

  test('an empty database is an error, not an empty match', async () => {
    const bank = new QuestionBank(watched(sqlite()))
    await expect(bank.deck('mixed', 5)).rejects.toThrow('empty')
  })
})

/** An arena whose question queries wait until released. */
async function held() {
  const { spy } = await loaded()
  const gates: (() => void)[] = []
  let hold = false, broken = false
  const bank = new QuestionBank({ all: async <T>(sql: string, ...args: unknown[]) => {
    if (hold) await new Promise<void>(resolve => gates.push(resolve))
    if (broken) throw new Error('D1 unavailable')
    return spy.all<T>(sql, ...args)
  } })
  await bank.ready()
  let now = 0
  const arena = new Arena(bank, () => now)
  function peer() {
    const messages: any[] = []
    const client: Client = { send: m => messages.push(structuredClone(m)) }
    return { client, messages, get last() { return messages.at(-1) },
      send(action: string, extra = {}) { arena.receive(client, JSON.stringify({ action, id: messages.at(-1)?.id, turn: messages.at(-1)?.turn, ...extra })) } }
  }
  const release = async () => { hold = false; gates.splice(0).forEach(open => open()); await arena.settled() }
  return { arena, bank, peer, release, spy, step: (ms: number) => { now += ms; arena.tick() },
    hold: () => { hold = true }, break: () => { broken = true }, repair: () => { broken = false } }
}
const create = { mode: 'private', topic: 'alpha', size: 5 }

describe('arena while questions load', () => {
  test('a loading room takes no third player and cannot start twice', async () => {
    const t = await held()
    const a = t.peer(), b = t.peer(), c = t.peer()
    a.send('create', { ...create, mode: 'random' })
    t.hold()
    b.send('create', { ...create, mode: 'random' })
    a.send('practice')
    c.send('create', { ...create, mode: 'random' }) // waits in a room of its own
    const d = t.peer()
    d.send('join', { code: a.last.code })
    expect(d.last.type).toBe('exit')
    t.step(700000 - 690000)
    await t.release()
    expect(a.last.phase).toBe('ready')
    expect(b.last.phase).toBe('ready')
    expect(a.last.players).toHaveLength(2)
    expect(c.last.phase).toBe('waiting')
    expect(t.arena.rooms.size).toBe(2)
  })

  test('repeated rematch requests fetch one deck', async () => {
    const t = await held()
    const a = t.peer()
    a.send('create', { ...create, mode: 'bot' })
    await t.arena.settled()
    for (let i = 0; i < 40 && a.last.phase !== 'end'; i++) t.step(11000)
    const queries = t.spy.queries.length
    t.hold()
    a.send('again'); a.send('again'); a.send('cancelAgain')
    t.step(400000) // past the finished-room expiry
    await t.release()
    expect(a.last.phase).toBe('ready')
    expect(t.spy.queries.length).toBe(queries + 1)
  })

  test('a player who leaves mid-load is not dealt into a match', async () => {
    const t = await held()
    const a = t.peer(), b = t.peer()
    a.send('create', create)
    t.hold()
    b.send('join', { code: a.last.code })
    t.arena.disconnect(b.client, true)
    await t.release()
    expect(a.last).toMatchObject({ type: 'exit', kind: 'opponent-left' })
    expect(t.arena.rooms.size).toBe(0)
    expect(b.messages).toHaveLength(0)
  })

  test('a failed load ends the match with a retry message', async () => {
    const t = await held()
    const a = t.peer(), b = t.peer()
    a.send('create', create)
    t.break()
    b.send('join', { code: a.last.code })
    await t.arena.settled()
    expect(a.last).toMatchObject({ type: 'exit', kind: 'busy' })
    expect(b.last).toMatchObject({ type: 'exit', kind: 'busy' })
    expect(t.arena.rooms.size).toBe(0)
  })

  test('the first create waits for topics, once, and a closed socket is forgotten', async () => {
    const { spy } = await loaded()
    const arena = new Arena(new QuestionBank(spy))
    const got: any[] = []
    const a: Client = { send: m => got.push(m) }, gone: Client = { send: m => got.push(m) }
    arena.receive(a, JSON.stringify({ action: 'create', ...create }))
    arena.receive(a, JSON.stringify({ action: 'create', ...create }))
    arena.receive(gone, JSON.stringify({ action: 'create', ...create }))
    arena.disconnect(gone)
    await arena.settled()
    expect(arena.rooms.size).toBe(1)
    expect(got).toHaveLength(1)
  })

  test('challenges answer 503 and store nothing when questions cannot load', async () => {
    const db = sqlite()
    const challenges = new Challenges(db, new QuestionBank(watched(db)))
    await expect(challenges.create('device', { mode: 'friend', topic: 'alpha', size: 5 })).rejects.toMatchObject({ status: 503 })
    expect(await db.all('SELECT * FROM challenges')).toHaveLength(0)
  })

  test('a challenge replays its own copy of the deck after the questions are removed', async () => {
    const { raw, target, spy } = await loaded()
    const challenges = new Challenges(raw, new QuestionBank(spy))
    const { id } = await challenges.create('ada', { mode: 'friend', topic: 'alpha', size: 5 })
    const first = await challenges.next('ada', id)
    await sync(target, small().slice(1), { allowMassRemoval: true })
    expect((await challenges.next('ada', id)).question).toEqual(first.question)
  })
})

test('the Worker bundle carries no questions', async () => {
  const built = await Bun.build({ entrypoints: [import.meta.dir + '/../worker.ts'], external: ['cloudflare:workers', 'node:*'], target: 'node' })
  expect(built.success).toBe(true)
  const code = await built.outputs[0].text()
  const sample = library.flatMap(p => p.questions.filter(Array.isArray).slice(0, 3).map(e => (e as string[])[0]))
  expect(sample.filter(prompt => code.includes(prompt))).toEqual([])
  expect(code.length).toBeLessThan(2_000_000)
})
