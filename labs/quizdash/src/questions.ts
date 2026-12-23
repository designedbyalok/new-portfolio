import {packs} from './packs'
import type {Pack} from '../scripts/library'
import {climbBand, rateDifficulty, type Difficulty, type DifficultyChoice} from './difficulty'

export type Topic = string
/** choice: pick one of four. truefalse: swipe true or false. estimate: slide to a number. order: tap items in order. */
export type Kind = 'choice' | 'truefalse' | 'estimate' | 'order'
export const CLASSIC: Kind[] = ['choice']
export const ALL_KINDS: Kind[] = ['choice', 'truefalse', 'estimate', 'order']

export interface Question {
  topic: string
  kind: Kind
  prompt: string
  /** choice: four answers, correct first. truefalse: True, False. order: items in the correct order. */
  options: string[]
  image?: string
  alt?: string
  /** truefalse: index of the right option. estimate: the number. */
  answer?: number
  min?: number
  max?: number
  step?: number
  unit?: string
  tolerance?: number
  /** order: what the first and last positions mean, such as Closest and Farthest. */
  labels?: [string, string]
  /** easy, medium, or hard. Set from the wording when the deck is built. */
  difficulty: Difficulty
}

/** A player's answer. Which field is set depends on the question kind. */
export type Pick = { choice?: number, value?: number, order?: number[], time: number } | null

/** A pack entry, as written in content/live and stored in questions.body. */
export function normalize(topic: string, row: any): Question {
  if (Array.isArray(row)) {
    const [prompt, ...options] = row
    return { topic, kind: 'choice', prompt, options, difficulty: rateDifficulty(prompt, options[0] ?? '') }
  }
  switch (row.kind) {
    case 'truefalse':
      return { topic, kind: 'truefalse', prompt: row.prompt, options: ['True', 'False'], answer: row.answer ? 0 : 1,
               difficulty: rateDifficulty(row.prompt, row.answer ? 'True' : 'False') }
    case 'estimate': {
      const step = row.step ?? 1
      return { topic, kind: 'estimate', prompt: row.prompt, options: [], answer: row.answer, min: row.min, max: row.max,
               step, unit: row.unit ?? '', tolerance: row.tolerance ?? Math.max(step, Math.round((row.max - row.min) * 0.02)),
               difficulty: rateDifficulty(row.prompt, String(row.answer)) }
    }
    case 'order':
      return { topic, kind: 'order', prompt: row.prompt, options: row.items, labels: row.labels ?? ['First', 'Last'],
               difficulty: rateDifficulty(row.prompt, '') }
    default:
      return { topic, kind: 'choice', prompt: row.prompt, options: row.options, image: row.image, alt: row.alt,
               difficulty: rateDifficulty(row.prompt, row.options?.[0] ?? '') }
  }
}

export const topics = packs.map(p=>p.id)
const byTopic = new Map<string,Question[]>()
const byCategory = new Map<string,string[]>()
for(const pack of packs as Pack[]) {
  const {id,category,spoilers,questions} = pack
  byTopic.set(id, questions.map(row => normalize(id, row)))
  // Keep spoiler-heavy quizzes opt-in and avoid weighting large categories more.
  if (!spoilers) {
    const group = byCategory.get(category) ?? []
    group.push(id)
    byCategory.set(category,group)
  }
}
export const bank = Array.from(byTopic.values()).flat()
export function shuffled<T>(input:T[]):T[] {
  const out = input.slice()
  for(let i=out.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1))
    ;[out[i],out[j]]=[out[j],out[i]]
  }
  return out
}
export const questionId = (q:{image?:string, prompt:string})=>q.image || q.prompt
/** Compact deterministic hash (FNV-1a base36) shared with the browser for seen-question tracking. */
export function questionHash(q:{image?:string, prompt:string}):string {
  const s = questionId(q)
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(36)
}

/**
 * Topics for a mixed match, one per slot. No category repeats until each has had a turn, and
 * each slot goes to a topic that `fits` its band, since most topics have no easy questions.
 */
function mixedTopics(bands: Difficulty[], fits: (id: string, band: Difficulty) => boolean) {
  const left = new Map([...byCategory].map(([category, ids]) => [category, shuffled(ids)]))
  const waiting = () => shuffled([...left.keys()].filter(c => left.get(c)!.length))
  let round = waiting()
  return bands.map(band => {
    const find = (categories: string[]) => {
      for (const c of categories) {
        const id = left.get(c)!.find(id => fits(id, band))
        if (id) return { c, id }
      }
    }
    if (!round.length) round = waiting()
    const { c, id } = find(round) ?? find(waiting()) ?? { c: round[0], id: left.get(round[0])![0] }
    round = round.filter(x => x !== c)
    left.set(c, left.get(c)!.filter(x => x !== id))
    return id
  })
}

/** A question as played: options shown in random order, with the key for scoring. */
function deal(q: Question) {
  switch (q.kind) {
    case 'choice': {
      const options = shuffled(q.options)
      return { ...q, options, key: options.indexOf(q.options[0]) as number | number[] }
    }
    case 'order': {
      const options = shuffled(q.options)
      // The correct sequence, as indexes into the shuffled options.
      return { ...q, options, key: q.options.map(item => options.indexOf(item)) as number | number[] }
    }
    default:
      return { ...q, key: q.answer as number | number[] }
  }
}

/**
 * Questions for a match. `kinds` lists the formats every player can answer; when more than
 * plain choice is allowed, one or two of the new formats are mixed in so each match has variety.
 */
const nearer = (band: Difficulty): Difficulty[] =>
  band === 'easy' ? ['easy', 'medium', 'hard'] : band === 'hard' ? ['hard', 'medium', 'easy'] : ['medium', 'easy', 'hard']

export function deck(topic: Topic, size:number, recent:string[] = [], kinds: Kind[] = CLASSIC, difficulty: DifficultyChoice = 'climb') {
  const used = new Set<string>(), prior = new Set(recent)
  const allowed = (q: Question) => kinds.includes(q.kind)
  const pickFrom = (pool: Question[], band: Difficulty) => {
    const unused = pool.filter(q => !used.has(questionId(q)))
    const unseen = (list: Question[]) => list.filter(q => !prior.has(questionId(q)) && !prior.has(questionHash(q)))
    // Use a fresh question from the nearest band before repeating one the player has seen.
    for (const pass of [unseen, (list: Question[]) => list]) {
      for (const want of nearer(band)) {
        const list = pass(unused.filter(q => q.difficulty === want))
        if (list.length) return list[Math.floor(Math.random() * list.length)]
      }
    }
    const rest = unseen(unused)
    const list = rest.length ? rest : unused
    return list[Math.floor(Math.random() * list.length)]
  }
  // Fill with four-option questions first, then swap in one or two other formats.
  // Picking from every format up front can land three specials before that swap runs.
  const base = (topicId: string) => {
    const all = byTopic.get(topicId)!.filter(allowed)
    if (kinds.length <= 1) return all
    const classic = all.filter(q => q.kind === 'choice')
    return classic.length ? classic : all
  }
  const bands = Array.from({length:size}, (_, i) => difficulty === 'climb' ? climbBand(i, size) : difficulty)
  // A few fresh questions, so a topic with a single easy one doesn't keep repeating it.
  const fits = (id: string, band: Difficulty) => {
    let fresh = 0
    for (const q of base(id)) {
      if (q.difficulty === band && !prior.has(questionId(q)) && !prior.has(questionHash(q)) && ++fresh === 5) return true
    }
    return false
  }
  const order = topic==='mixed' ? mixedTopics(bands, fits) : bands.map(() => topic)
  const chosen = bands.map((band, i) => {
    const q = pickFrom(base(order[i]), band)
    used.add(questionId(q))
    return q
  })
  if (kinds.length > 1) {
    const want = specialsOverride ?? (size >= 7 ? 2 : 1)
    let have = chosen.filter(q => q.kind !== 'choice').length
    for (const i of shuffled([...chosen.keys()])) {
      if (have >= want) break
      if (chosen[i].kind !== 'choice') continue
      const band = bands[i]
      const specials = byTopic.get(order[i])!.filter(q => q.kind !== 'choice' && allowed(q))
      // Most of these formats are rated medium or hard, so a climb keeps its easy opening.
      const open = specials.filter(q => !used.has(questionId(q)))
      if (!open.length || (difficulty === 'climb' && band === 'easy' && !open.some(q => q.difficulty === 'easy'))) continue
      const q = pickFrom(open, band)
      used.delete(questionId(chosen[i]))
      used.add(questionId(q))
      chosen[i] = q
      have++
    }
  }
  return chosen.map(deal)
}

export type Dealt = ReturnType<typeof deal>

/** Local testing only (the Bun server's QD_SPECIALS): how many new-format questions per match. */
let specialsOverride: number | null = null
export function setSpecialsForTesting(n: number | null) { specialsOverride = n }

/** What a player sees: never the answer. */
export function visible(q: Dealt) {
  const {topic, kind, prompt, options, image, alt, min, max, step, unit, labels} = q
  return {topic, kind, prompt, options, image, alt, min, max, step, unit, labels}
}

/** Checks a submitted answer has the right shape for its question, or returns null. */
export function readPick(q: Dealt, msg: any, time: number): Pick {
  switch (q.kind) {
    case 'choice':
    case 'truefalse': {
      const n = q.kind === 'choice' ? 4 : 2
      return Number.isInteger(msg.choice) && msg.choice >= 0 && msg.choice < n ? { choice: msg.choice, time } : null
    }
    case 'estimate':
      return typeof msg.value === 'number' && Number.isFinite(msg.value) && msg.value >= q.min! && msg.value <= q.max!
        ? { value: msg.value, time } : null
    case 'order': {
      const o = msg.order
      const n = q.options.length
      return Array.isArray(o) && o.length === n && new Set(o).size === n && o.every((i: unknown) => Number.isInteger(i) && (i as number) >= 0 && (i as number) < n)
        ? { order: o, time } : null
    }
  }
}

export function isCorrect(q: Dealt, p: Pick): boolean {
  if (!p) return false
  switch (q.kind) {
    case 'choice':
    case 'truefalse': return p.choice === q.key
    case 'estimate': return p.value != null && Math.abs(p.value - (q.key as number)) <= q.tolerance!
    case 'order': return !!p.order && (q.key as number[]).every((v, i) => p.order![i] === v)
  }
}

/**
 * Who wins the point. Estimates go to the closer guess (if it's within a quarter of the range);
 * everything else to the correct answer, the faster one if both are correct. -1 for nobody.
 */
export function roundWinner(q: Dealt, a: Pick, b: Pick): number {
  if (q.kind === 'estimate') {
    const reach = (q.max! - q.min!) * 0.25
    const dist = (p: Pick) => p?.value == null ? Infinity : Math.abs(p.value - (q.key as number))
    const da = dist(a), db = dist(b)
    if (Math.min(da, db) > reach) return -1
    if (da !== db) return da < db ? 0 : 1
    if (!a || !b) return -1
    return a.time < b.time ? 0 : b.time < a.time ? 1 : -1
  }
  const ca = isCorrect(q, a), cb = isCorrect(q, b)
  if (ca && cb) return a!.time < b!.time ? 0 : b!.time < a!.time ? 1 : -1
  return ca ? 0 : cb ? 1 : -1
}
