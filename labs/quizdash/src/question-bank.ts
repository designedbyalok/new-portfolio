// Deals match decks from the database. Every lookup is by primary key, so the rows
// read for a match depend on its length, not on how many questions exist.
// See docs/question-database.md.
import { CLASSIC, deal, normalize, questionHash, questionId, shuffled,
  type Dealt, type Kind, type Question, type Topic } from './questions'

export interface QuestionDb { all<T = any>(sql: string, ...args: unknown[]): Promise<T[]> }

/** What the arena and challenges need. */
export interface Bank {
  /** Whether a topic can be played, or undefined until topic counts have loaded. */
  knows(topic: string): boolean | undefined
  ready(): Promise<void>
  has(topic: string): Promise<boolean>
  deck(topic: Topic, size: number, recent?: string[], kinds?: Kind[]): Promise<Dealt[]>
}

/** n0: four-option questions (pool 0). n1: the other formats (pool 1). */
type Info = { id: string, category: string, spoilers: number, n0: number, n1: number }
type Want = { topic: string, pool: number, slot: number }
type Catalog = { at: number, topics: Map<string, Info>, categories: string[][] }

export const CATALOG_TTL_MS = 60000
export const QUERY_TIMEOUT_MS = 3000
// Random positions drawn per question, so recently seen ones can be skipped without a second query.
const DRAW = 4, DRAW_SPECIAL = 3
// When every draw was seen, topics up to this size are read whole.
const WHOLE_TOPIC = 96, REDRAW = 24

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
  async deck(topic: Topic, size: number, recent: string[] = [], kinds: Kind[] = CLASSIC) {
    let catalog = await this.load()
    for (let attempt = 0; ; attempt++) {
      const dealt = await this.pick(catalog, topic, size, recent, kinds, attempt > 0)
      if (dealt) return dealt.map(deal)
      // An import moved or removed rows since the counts were read.
      catalog = await this.load(true)
    }
  }

  /** Null when the counts turn out to be stale and it is worth reloading them. */
  private async pick(catalog: Catalog, topic: Topic, size: number, recent: string[], kinds: Kind[], last: boolean) {
    const order = topic === 'mixed' ? mixedOrder(catalog) : [topic]
    if (!order.length || !order.every(id => catalog.topics.has(id))) throw new Error('No questions for ' + topic)
    const specialsAllowed = kinds.length > 1
    const positions = Array.from({ length: size }, (_, i) => order[i % order.length])
    const perTopic = new Map<string, number>()
    for (const id of positions) perTopic.set(id, (perTopic.get(id) ?? 0) + 1)

    // Candidates per topic, in the random order they were drawn, so the first unseen one is a fair pick.
    const any = new Map<string, Question[]>(), special = new Map<string, Question[]>()
    const drawn = new Map<string, Set<number>>()
    const total = (t: Info) => t.n0 + (specialsAllowed ? t.n1 : 0)
    const at = (t: Info, i: number): Want => i < t.n0 ? { topic: t.id, pool: 0, slot: i } : { topic: t.id, pool: 1, slot: i - t.n0 }
    const fetch = async (requests: { into: Map<string, Question[]>, want: Want }[]) => {
      const key = (w: Want) => w.topic + ' ' + w.pool + ' ' + w.slot
      const wants = [...new Map(requests.map(r => [key(r.want), r.want])).values()]
      if (!wants.length) return true
      const { sql, args } = lookup(wants)
      const rows = await this.query<Want & { body: string }>(sql, args)
      const found = new Map(rows.map(r => [key(r), normalize(r.topic, JSON.parse(r.body))]))
      for (const { into, want } of requests) {
        const q = found.get(key(want))
        if (q) (into.get(want.topic) ?? into.set(want.topic, []).get(want.topic)!).push(q)
      }
      return found.size === wants.length
    }

    const first: { into: Map<string, Question[]>, want: Want }[] = []
    for (const [id, count] of perTopic) {
      const t = catalog.topics.get(id)!
      const picks = draw(total(t), count * DRAW)
      drawn.set(id, new Set(picks))
      for (const i of picks) first.push({ into: any, want: at(t, i) })
      if (specialsAllowed) for (const slot of draw(t.n1, count * DRAW_SPECIAL)) first.push({ into: special, want: { topic: id, pool: 1, slot } })
    }
    if (!await fetch(first) && !last) return null

    const used = new Set<string>(), prior = new Set(recent)
    const fresh = (q: Question) => !prior.has(questionId(q)) && !prior.has(questionHash(q))
    const allowed = (q: Question) => kinds.includes(q.kind) && !used.has(questionId(q))
    const take = (q: Question) => { used.add(questionId(q)); return q }
    const chosen: (Question | undefined)[] = positions.map(id => {
      const q = (any.get(id) ?? []).find(q => allowed(q) && fresh(q))
      return q && take(q)
    })

    // Every draw for these positions was recently seen: look further before repeating one.
    const short = new Map<string, number>()
    chosen.forEach((q, i) => { if (!q) short.set(positions[i], (short.get(positions[i]) ?? 0) + 1) })
    if (short.size) {
      const more: { into: Map<string, Question[]>, want: Want }[] = []
      for (const [id, count] of short) {
        const t = catalog.topics.get(id)!, n = total(t)
        for (const i of draw(n, n <= WHOLE_TOPIC ? n : count * REDRAW, drawn.get(id))) more.push({ into: any, want: at(t, i) })
      }
      if (!await fetch(more) && !last) return null
      for (let i = 0; i < chosen.length; i++) {
        if (chosen[i]) continue
        const pool = (any.get(positions[i]) ?? []).filter(allowed)
        const q = pool.find(fresh) ?? pool[0]
        if (!q) throw new Error('Not enough questions in ' + positions[i])
        chosen[i] = take(q)
      }
    }

    const questions = chosen as Question[]
    if (specialsAllowed) {
      const want = specialsOverride ?? (size >= 7 ? 2 : 1)
      let have = questions.filter(q => q.kind !== 'choice').length
      for (const i of shuffled([...questions.keys()])) {
        if (have >= want) break
        if (questions[i].kind !== 'choice') continue
        const specials = (special.get(positions[i]) ?? []).filter(q => q.kind !== 'choice' && allowed(q))
        const q = specials.find(fresh) ?? specials[0]
        if (!q) continue
        used.delete(questionId(questions[i]))
        questions[i] = take(q)
        have++
      }
    }
    return questions
  }

  private async load(force = false): Promise<Catalog> {
    const have = this.catalog
    if (!force && have && this.now() - have.at < CATALOG_TTL_MS) return have
    const read = () => this.query<Info>(
      'SELECT id, category_id AS category, spoilers, choice_count AS n0, special_count AS n1 FROM topics WHERE choice_count > 0', [])
      .then(rows => {
        if (!rows.length) throw new Error('The question tables are empty')
        const categories = new Map<string, string[]>()
        // Keep spoiler-heavy quizzes opt-in and avoid weighting large categories more.
        for (const t of rows) if (!t.spoilers) categories.set(t.category, [...categories.get(t.category) ?? [], t.id])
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

/** One topic from each category in turn, without repeating a topic. */
function mixedOrder({ categories }: Catalog) {
  const groups = shuffled(categories).map(ids => shuffled(ids))
  const order: string[] = []
  while (groups.some(ids => ids.length)) for (const ids of groups) {
    const id = ids.pop()
    if (id) order.push(id)
  }
  return order
}
