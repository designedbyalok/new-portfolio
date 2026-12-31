// Brings the question tables in line with the packs, writing only what changed.
// Shared by the import command, the local Bun server and the tests.
import { entryKey, type Entry, type Pack } from './library'
import { normalize, questionHash, readingWords } from '../src/questions'

export interface Target {
  query<T = any>(sql: string): Promise<T[]>
  /** Runs the statements in order. Returns rows written when the database reports it. */
  exec(statements: string[], rows?: number): Promise<number | undefined>
}
export interface SyncOptions { dryRun?: boolean, maxWrites?: number, allowMassRemoval?: boolean, log?: (line: string) => void,
  /** Limits for one exec call. */
  chunk?: { bytes: number, rows: number } }

type Category = { id: string, title: string, position: number }
type Topic = { id: string, category_id: string, title: string, spoilers: number, community: number, choice_count: number, special_count: number, levels?: string }
type Row = { topic_id: string, pool: number, slot: number, body: string, id?: string | null, level?: string | null, words?: number | null }
export type State = { categories: Category[], topics: Topic[], rows: Row[] }
/** A statement and the rows it writes. */
type Step = { sql: string, writes: number }
export type Change = { topic: string, added: number, edited: number, removed: number }

const PAGE = 5000
// Linux caps one command-line argument at 128 KB, and D1 caps a statement at 100 KB.
const STATEMENT_BYTES = 40000, CHUNK_BYTES = 90000, CHUNK_ROWS = 400

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const quote = (s: string) => "'" + s.replaceAll("'", "''") + "'"
const bytes = (s: string) => new TextEncoder().encode(s).length
/** What is stored beside a question's body: its stable id, its level and how many words there are to read. */
export function facts(topic: string, body: string) {
  const q = normalize(topic, JSON.parse(body))
  return { id: questionHash(q), level: q.difficulty, words: readingWords(q) }
}
const same = (row: Row | undefined, f: ReturnType<typeof facts>) => row?.id === f.id && row.level === f.level && row.words === f.words
const poolOf = (topic: string, entry: Entry) => normalize(topic, entry).kind === 'choice' ? 0 : 1

export function desired(packs: Pack[]) {
  const categories = new Map<string, Category>()
  const topics: Topic[] = []
  const pools = new Map<string, Entry[]>() // by "topic pool"
  for (const p of packs) {
    const category = slug(p.category)
    if (!categories.has(category)) categories.set(category, { id: category, title: p.category, position: categories.size })
    const split: [Entry[], Entry[]] = [[], []]
    for (const entry of p.questions) split[poolOf(p.id, entry)].push(entry)
    split.forEach((entries, pool) => pools.set(p.id + ' ' + pool, entries))
    topics.push({ id: p.id, category_id: category, title: p.title, spoilers: +!!p.spoilers, community: +!!p.community,
      choice_count: split[0].length, special_count: split[1].length })
  }
  return { categories: [...categories.values()], topics, pools }
}

export async function current(db: Target): Promise<State> {
  const tables = await db.query<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('categories','topics','questions')")
  if (tables.length < 3) return { categories: [], topics: [], rows: [] }
  const categories = await db.query<Category>('SELECT * FROM categories')
  const topics = await db.query<Topic>('SELECT * FROM topics')
  const rows: Row[] = []
  for (let last: Row | undefined; ;) {
    const after = last ? `WHERE (topic_id, pool, slot) > (${quote(last.topic_id)}, ${last.pool}, ${last.slot}) ` : ''
    const page = await db.query<Row>(`SELECT topic_id, pool, slot, body, id, level, words FROM questions ${after}ORDER BY topic_id, pool, slot LIMIT ${PAGE}`)
    rows.push(...page)
    if (page.length < PAGE) return { categories, topics, rows }
    last = page[page.length - 1]
  }
}

/**
 * The statements that turn the current tables into the desired ones, in an order where a
 * topic's count never points past its rows, so stopping anywhere is safe and running again
 * finishes the job.
 */
export function plan(packs: Pack[], state: State) {
  const want = desired(packs)
  const steps: Step[] = []
  const changes: Change[] = []
  const haveCategories = new Map(state.categories.map(c => [c.id, c]))
  const haveTopics = new Map(state.topics.map(t => [t.id, t]))

  for (const c of want.categories) {
    const old = haveCategories.get(c.id)
    if (!old || old.title !== c.title || old.position !== c.position) steps.push({ writes: 1,
      sql: `INSERT INTO categories (id, title, position) VALUES (${quote(c.id)}, ${quote(c.title)}, ${c.position}) ` +
        'ON CONFLICT(id) DO UPDATE SET title = excluded.title, position = excluded.position' })
  }
  for (const t of want.topics) {
    const old = haveTopics.get(t.id)
    if (!old) steps.push({ writes: 1, sql: 'INSERT INTO topics (id, category_id, title, spoilers, community) VALUES ' +
      `(${quote(t.id)}, ${quote(t.category_id)}, ${quote(t.title)}, ${t.spoilers}, ${t.community}) ON CONFLICT(id) DO NOTHING` })
    else if (old.category_id !== t.category_id || old.title !== t.title || old.spoilers !== t.spoilers || old.community !== t.community)
      steps.push({ writes: 1, sql: `UPDATE topics SET category_id = ${quote(t.category_id)}, title = ${quote(t.title)}, ` +
        `spoilers = ${t.spoilers}, community = ${t.community} WHERE id = ${quote(t.id)}` })
  }

  const have = new Map<string, Map<number, string>>(), stored = new Map<string, Row>()
  for (const r of state.rows) {
    const k = r.topic_id + ' ' + r.pool
    ;(have.get(k) ?? have.set(k, new Map()).get(k)!).set(r.slot, r.body)
    stored.set(k + ' ' + r.slot, r)
  }
  const keyOf = (body: string) => entryKey(JSON.parse(body))
  const wantedKeys = new Set([...want.pools.values()].flat().map(entryKey))
  const haveKeys = new Set(state.rows.map(r => keyOf(r.body)))
  const removedKeys = [...haveKeys].filter(k => !wantedKeys.has(k)).length
  const gone = state.topics.filter(t => !want.topics.some(w => w.id === t.id))

  for (const topic of [...want.topics, ...gone]) {
    const change = { topic: topic.id, added: 0, edited: 0, removed: 0 }
    const removing = gone.includes(topic)
    const counts: { column: string, count: number }[] = []
    const shrink: Step[] = []
    let levels = ''
    for (const pool of [0, 1]) {
      const k = topic.id + ' ' + pool
      const slots = have.get(k) ?? new Map<number, string>()
      const wanted = new Map((want.pools.get(k) ?? []).map(e => [entryKey(e), JSON.stringify(e)]))
      const size = wanted.size
      const keys = new Set(wanted.keys())
      const final: (string | undefined)[] = new Array(size)
      const moved: string[] = []
      // Questions already stored stay where they are; those past the new end move down.
      for (const [slot, body] of [...slots].sort((a, b) => a[0] - b[0])) {
        const key = keyOf(body), next = wanted.get(key)
        if (next === undefined) continue
        wanted.delete(key)
        if (next !== body) change.edited++
        if (slot < size) final[slot] = next
        else moved.push(next)
      }
      change.added += wanted.size
      change.removed += [...slots.values()].filter(body => !keys.has(keyOf(body))).length
      const fill = [...moved, ...wanted.values()]
      const writes: [number, string, ReturnType<typeof facts>][] = []
      for (let slot = 0; slot < size; slot++) {
        const body = final[slot] ?? fill.shift()!, f = facts(topic.id, body)
        levels += f.level[0]
        // A row is also written when only its stored facts are missing or out of date.
        if (slots.get(slot) !== body || !same(stored.get(k + ' ' + slot), f)) writes.push([slot, body, f])
      }
      steps.push(...inserts(topic.id, pool, writes))
      const column = pool ? 'special_count' : 'choice_count'
      const old = haveTopics.get(topic.id)?.[column] ?? 0
      if (old !== size) counts.push({ column, count: size })
      const excess = [...slots.keys()].filter(slot => slot >= size).length
      if (excess) shrink.push({ writes: excess, sql: `DELETE FROM questions WHERE topic_id = ${quote(topic.id)} AND pool = ${pool} AND slot >= ${size}` })
    }
    const set = counts.map(c => c.column + ' = ' + c.count)
    if (haveTopics.get(topic.id)?.levels !== levels) set.push('levels = ' + quote(levels))
    if (set.length) steps.push({ writes: 1, sql: `UPDATE topics SET ${set.join(', ')} WHERE id = ${quote(topic.id)}` })
    steps.push(...shrink)
    if (removing) steps.push({ writes: 1, sql: `DELETE FROM topics WHERE id = ${quote(topic.id)}` })
    if (change.added || change.edited || change.removed) changes.push(change)
  }
  for (const c of state.categories) if (!want.categories.some(w => w.id === c.id))
    steps.push({ writes: 1, sql: `DELETE FROM categories WHERE id = ${quote(c.id)}` })

  return { steps, changes, writes: steps.reduce((n, s) => n + s.writes, 0), removedKeys, storedRows: state.rows.length }
}

/** Multi-row upserts, each well under D1's statement size limit. */
function inserts(topic: string, pool: number, writes: [number, string, ReturnType<typeof facts>][]): Step[] {
  const steps: Step[] = []
  let values: string[] = [], size = 0
  const flush = () => {
    if (!values.length) return
    steps.push({ writes: values.length, sql: `INSERT INTO questions (topic_id, pool, slot, body, id, level, words) VALUES ${values.join(',')} ` +
      'ON CONFLICT(topic_id, pool, slot) DO UPDATE SET body = excluded.body, id = excluded.id, level = excluded.level, words = excluded.words' })
    values = []; size = 0
  }
  for (const [slot, body, f] of writes) {
    const value = `(${quote(topic)},${pool},${slot},${quote(body)},${quote(f.id)},${quote(f.level)},${f.words})`
    if (size + bytes(value) > STATEMENT_BYTES || values.length >= CHUNK_ROWS / 4) flush()
    values.push(value); size += bytes(value) + 1
  }
  flush()
  return steps
}

export function chunks(steps: Step[], limit = { bytes: CHUNK_BYTES, rows: CHUNK_ROWS }) {
  const out: Step[][] = []
  let size = 0, rows = 0
  for (const step of steps) {
    const n = bytes(step.sql) + 2
    if (!out.length || size + n > limit.bytes || rows + step.writes > limit.rows) { out.push([]); size = 0; rows = 0 }
    out[out.length - 1].push(step)
    size += n; rows += step.writes
  }
  return out
}

export async function sync(db: Target, packs: Pack[], options: SyncOptions = {}) {
  const { dryRun, maxWrites = Infinity, allowMassRemoval, chunk: limit, log = () => {} } = options
  const result = plan(packs, await current(db))
  for (const c of result.changes) log(`${c.topic}: +${c.added} ~${c.edited} -${c.removed}`)
  if (!allowMassRemoval && result.removedKeys > Math.max(20, result.storedRows * 0.05)) {
    const message = `${result.removedKeys} of ${result.storedRows} stored questions are not in these packs. ` +
      'Check the branch you are on, or pass --allow-mass-removal.'
    if (!dryRun) throw new Error(message)
    log(message)
  }
  let written = 0, planned = 0, reported = true
  if (!dryRun) for (const chunk of chunks(result.steps, limit)) {
    const writes = chunk.reduce((n, s) => n + s.writes, 0)
    if (planned + writes > maxWrites) break
    const rows = await db.exec(chunk.map(s => s.sql), writes)
    planned += writes
    if (rows === undefined) reported = false
    else written += rows
  }
  return { ...result, applied: planned, reportedWrites: reported ? written : undefined, complete: dryRun ? result.writes === 0 : planned === result.writes }
}
