// Deals match decks from the database. Every lookup is by primary key, so the rows
// read for a match depend on its length, not on how many questions exist.
// See docs/question-database.md.
import { climbBand, type Difficulty, type DifficultyChoice } from './difficulty'
import { inMixed } from './logo-pictures'
import { CLASSIC, deal, normalize, questionHash, questionId, shape, shuffled,
  type Dealt, type Kind, type Question, type Topic } from './questions'

export interface QuestionDb { all<T = any>(sql: string, ...args: unknown[]): Promise<T[]> }

/** What the arena and challenges need. */
export interface Bank {
  /** Whether a topic can be played, or undefined until topic counts have loaded. */
  knows(topic: string): boolean | undefined
  ready(): Promise<void>
  has(topic: string): Promise<boolean>
  deck(topic: Topic, size: number, recent?: string[], kinds?: Kind[], difficulty?: DifficultyChoice): Promise<Dealt[]>
}

/**
 * n0: four-option questions (pool 0). n1: the other formats (pool 1). levels: one letter (e, m or h)
 * per question, pool 0 in slot order and then pool 1, so a match can ask for exact positions.
 */
type Info = { id: string, category: string, spoilers: number, n0: number, n1: number, levels: string,
  slots?: Record<Difficulty, number[]>[] }
type Want = { topic: string, pool: number, slot: number }
type Catalog = { at: number, topics: Map<string, Info>, categories: string[][] }

export const CATALOG_TTL_MS = 60000
export const QUERY_TIMEOUT_MS = 3000
// Random positions drawn per question, so recently seen ones can be skipped without a second query.
const DRAW = 4, DRAW_SPECIAL = 3
// When every draw was seen, topics up to this size are read whole.
const WHOLE_TOPIC = 96, REDRAW = 24
// A topic needs this many questions at a level to supply it in a mixed match, so they do not repeat.
const FITS = 5

/** Local testing only (the Bun server's QD_SPECIALS): how many new-format questions per match. */
let specialsOverride: number | null = null
export function setSpecialsForTesting(n: number | null) { specialsOverride = n }

/** `count` different integers below `n`, in random order, skipping any in `skip`. */
export function draw(n: number, count: number, skip = new Set<number>()) {
  const free = n - skip.size
  if (count >= free || n <= 256) return shuffled(Array.from({ length: n }, (_, i) => i).filter(i => !skip.has(i))).slice(0, count)
  const out = new Set<number>()
  while (out.size < count) {
    const i = Math.floor(Math.random() * n)
    if (!skip.has(i)) out.add(i)
  }
  return [...out]
}

/** One statement for any number of positions. Only topic ids are bound, so D1's 100 parameter limit is never near. */
export function lookup(wants: Want[]) {
  const topics = [...new Set(wants.map(w => w.topic))]
  const values = wants.map(w => `(?${topics.indexOf(w.topic) + 1},${w.pool | 0},${w.slot | 0})`).join(',')
  return {
    sql: `WITH want(t,p,s) AS (VALUES ${values}) SELECT q.topic_id AS topic, q.pool, q.slot, q.body ` +
      'FROM want CROSS JOIN questions q ON q.topic_id = want.t AND q.pool = want.p AND q.slot = want.s',
    args: topics
  }
}

export class QuestionBank implements Bank {
  private catalog?: Catalog
  private loading?: Promise<Catalog>

  /**
   * `coalesce` lets concurrent callers wait on one topic query. Leave it off where callers are
   * separate Worker requests: a request must not wait on I/O that another request started.
   */
  constructor(private db: QuestionDb, private now = Date.now, private timeout = QUERY_TIMEOUT_MS, private coalesce = true) {}

  knows(topic: string) {
    if (!this.catalog) return undefined
    // Serve the copy we have and refresh it in the background.
    if (this.now() - this.catalog.at >= CATALOG_TTL_MS) this.load().catch(() => {})
    return topic === 'mixed' || this.catalog.topics.has(topic)
  }

  async ready() { await this.load() }

  async has(topic: string) {
    const { topics } = await this.load()
    return topic === 'mixed' || topics.has(topic)
  }

  /**
   * Questions for a match. `kinds` lists the formats every player can answer; when more than
   * plain choice is allowed, one or two of the new formats are mixed in so each match has variety.
   */
  async deck(topic: Topic, size: number, recent: string[] = [], kinds: Kind[] = CLASSIC, difficulty: DifficultyChoice = 'climb') {
    let catalog = await this.load()
    for (let attempt = 0; ; attempt++) {
      const dealt = await this.pick(catalog, topic, size, recent, kinds, difficulty, attempt > 0)
      if (dealt) return dealt.map(deal)
      // An import moved or removed rows since the counts were read.
      catalog = await this.load(true)
    }
  }

  /** Null when the counts turn out to be stale and it is worth reloading them. */
  private async pick(catalog: Catalog, topic: Topic, size: number, recent: string[], kinds: Kind[], difficulty: DifficultyChoice, last: boolean) {
    const bands = Array.from({ length: size }, (_, i) => difficulty === 'climb' ? climbBand(i, size) : difficulty)
    const order = topic === 'mixed' ? mixedOrder(catalog, bands) : bands.map(() => topic)
    if (!order.length || !order.every(id => catalog.topics.has(id))) throw new Error('No questions for ' + topic)
    const specialsAllowed = kinds.length > 1

    // Positions that share a topic and level draw together, so their questions never collide.
    type Group = { topic: Info, band: Difficulty, count: number, drawn: Set<number>, any: Question[], special: Question[] }
    const groups = new Map<string, Group>()
    const at = order.map((id, i) => {
      const k = id + ' ' + bands[i]
      const g = groups.get(k) ?? groups.set(k, { topic: catalog.topics.get(id)!, band: bands[i], count: 0, drawn: new Set(), any: [], special: [] }).get(k)!
      g.count++
      return g
    })

    const fetch = async (requests: { into: Question[], want: Want }[]) => {
      const key = (w: Want) => w.topic + ' ' + w.pool + ' ' + w.slot
      const wants = [...new Map(requests.map(r => [key(r.want), r.want])).values()]
      if (!wants.length) return true
      const { sql, args } = lookup(wants)
      const rows = await this.query<Want & { body: string }>(sql, args)
      const found = new Map(rows.map(r => [key(r), normalize(r.topic, JSON.parse(r.body))]))
      for (const { into, want } of requests) {
        const q = found.get(key(want))
        if (q) into.push(q)
      }
      return found.size === wants.length
    }

    const first: { into: Question[], want: Want }[] = []
    for (const g of groups.values()) {
      for (const slot of drawBand(g.topic, 0, g.band, g.count * DRAW)) {
        g.drawn.add(slot)
        first.push({ into: g.any, want: { topic: g.topic.id, pool: 0, slot } })
      }
      if (specialsAllowed) for (const slot of drawBand(g.topic, 1, g.band, g.count * DRAW_SPECIAL))
        first.push({ into: g.special, want: { topic: g.topic.id, pool: 1, slot } })
    }
    if (!await fetch(first) && !last) return null

    const used = new Set<string>(), shapes = new Set<string>(), prior = new Set(recent)
    const fresh = (q: Question) => !prior.has(questionId(q)) && !prior.has(questionHash(q))
    const allowed = (q: Question) => kinds.includes(q.kind) && !used.has(questionId(q))
    const take = (q: Question) => { used.add(questionId(q)); shapes.add(shape(q.prompt)); return q }
    /** A fresh question from the nearest level before a repeat, phrased unlike the rest if possible. */
    const best = (list: Question[], band: Difficulty) => {
      const open = list.filter(allowed)
      for (const pass of [open.filter(fresh), open]) for (const level of nearer(band)) {
        const at = pass.filter(q => q.difficulty === level)
        // Pictures come first and may share their wording: the picture is what differs.
        if (at.length) return at.find(q => q.image) ?? at.find(q => !shapes.has(shape(q.prompt))) ?? at[0]
      }
    }

    // Every draw at some level was recently seen: look further before changing level or repeating one.
    // Levels of one topic share their candidates, since each can fall back on the others'.
    const candidates = (t: Info) => [...groups.values()].filter(g => g.topic === t).flatMap(g => g.any)
    const unseen = (t: Info) => new Set(candidates(t).filter(fresh).map(questionId)).size
    const needed = (t: Info) => at.filter(g => g.topic === t).length
    const more: { into: Question[], want: Want }[] = []
    for (const g of groups.values()) {
      const n = g.topic.n0
      if (g.drawn.size >= n) continue
      const atLevel = g.any.filter(q => fresh(q) && q.difficulty === g.band).length
      if ((atLevel >= g.count || !remaining(g.topic, g.band, g.drawn)) && unseen(g.topic) >= needed(g.topic)) continue
      for (const slot of drawBand(g.topic, 0, g.band, n <= WHOLE_TOPIC ? n : g.count * REDRAW, g.drawn))
        more.push({ into: g.any, want: { topic: g.topic.id, pool: 0, slot } })
    }
    if (more.length && !await fetch(more) && !last) return null

    const chosen = at.map((g, i) => {
      const q = best(candidates(g.topic), bands[i])
      if (!q) throw new Error('Not enough questions in ' + order[i])
      return take(q)
    })

    if (specialsAllowed) {
      const want = specialsOverride ?? (size >= 7 ? 2 : 1)
      let have = chosen.filter(q => q.kind !== 'choice').length
      for (const i of shuffled([...chosen.keys()])) {
        if (have >= want) break
        if (chosen[i].kind !== 'choice') continue
        // Most of these formats are rated medium or hard, so a climb keeps its easy opening.
        const easy = difficulty === 'climb' && bands[i] === 'easy'
        const q = best(at[i].special.filter(q => q.kind !== 'choice' && (!easy || q.difficulty === 'easy')), bands[i])
        if (!q) continue
        used.delete(questionId(chosen[i]))
        chosen[i] = take(q)
        have++
      }
    }
    return chosen
  }

  private async load(force = false): Promise<Catalog> {
    const have = this.catalog
    if (!force && have && this.now() - have.at < CATALOG_TTL_MS) return have
    const read = () => this.query<Info>(
      'SELECT id, category_id AS category, spoilers, choice_count AS n0, special_count AS n1, levels FROM topics WHERE choice_count > 0', [])
      .then(rows => {
        if (!rows.length) throw new Error('The question tables are empty')
        const categories = new Map<string, string[]>()
        // Keep spoiler-heavy quizzes opt-in and avoid weighting large categories more.
        for (const t of rows) if (!t.spoilers && inMixed(t.id)) categories.set(t.category, [...categories.get(t.category) ?? [], t.id])
        return this.catalog = { at: this.now(), topics: new Map(rows.map(t => [t.id, t])), categories: [...categories.values()] }
      })
    const pending = this.coalesce ? this.loading ??= read().finally(() => { this.loading = undefined }) : read()
    try { return await pending }
    catch (error) {
      if (!have) throw error
      console.error('Using the last topic counts:', error)
      return have
    }
  }

  /** Reads only, so trying twice is safe. D1 has no per-query timeout of its own. */
  private async query<T>(sql: string, args: unknown[]): Promise<T[]> {
    for (let attempt = 1; ; attempt++) {
      let timer: ReturnType<typeof setTimeout> | undefined
      try {
        return await Promise.race([
          this.db.all<T>(sql, ...args),
          new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('Question query timed out')), this.timeout) })
        ])
      } catch (error) {
        if (attempt === 2) throw error
      } finally { clearTimeout(timer) }
    }
  }
}

const nearer = (band: Difficulty): Difficulty[] =>
  band === 'easy' ? ['easy', 'medium', 'hard'] : band === 'hard' ? ['hard', 'medium', 'easy'] : ['medium', 'easy', 'hard']

/** Slots of a pool by level, worked out when a topic is first played. */
function bySlot(t: Info, pool: number) {
  return (t.slots ??= [0, 1].map(p => {
    const out: Record<Difficulty, number[]> = { easy: [], medium: [], hard: [] }
    // Until the first import after migration 0007 there are no levels; then anything may be drawn.
    const known = t.levels.length === t.n0 + t.n1
    for (let slot = 0; slot < (p ? t.n1 : t.n0); slot++) {
      const c = known ? t.levels[slot + (p ? t.n0 : 0)] : 'm'
      out[c === 'e' ? 'easy' : c === 'h' ? 'hard' : 'medium'].push(slot)
    }
    return out
  }))[pool]
}
const remaining = (t: Info, band: Difficulty, drawn: Set<number>) => bySlot(t, 0)[band].some(slot => !drawn.has(slot))

/** Random positions at a level, topped up from the nearest other level when there are too few. */
function drawBand(t: Info, pool: number, band: Difficulty, count: number, skip = new Set<number>()) {
  const out: number[] = []
  for (const level of nearer(band)) {
    if (out.length >= count) break
    const slots = bySlot(t, pool)[level]
    const taken = new Set([...slots.keys()].filter(i => skip.has(slots[i])))
    for (const i of draw(slots.length, Math.min(count - out.length, slots.length - taken.size), taken)) out.push(slots[i])
  }
  return out
}

/**
 * Topics for a mixed match, one per question. No category repeats until each has had a turn, and
 * each goes to a topic with enough questions at its level, since many topics have few easy ones.
 */
function mixedOrder({ categories, topics }: Catalog, bands: Difficulty[]) {
  if (!categories.length) return []
  const left = categories.map(ids => shuffled(ids))
  const waiting = () => shuffled(left.filter(ids => ids.length))
  let round = waiting()
  return bands.map(band => {
    if (!round.length) round = waiting()
    if (!round.length) { left.forEach((ids, i) => ids.push(...shuffled(categories[i]))); round = waiting() }
    const fits = (id: string) => bySlot(topics.get(id)!, 0)[band].length >= FITS
    const ids = round.find(ids => ids.some(fits)) ?? waiting().find(ids => ids.some(fits)) ?? round[0]
    const id = ids.find(fits) ?? ids[0]
    ids.splice(ids.indexOf(id), 1)
    round = round.filter(other => other !== ids)
    return id
  })
}
