// Question formats and scoring. No question content lives here: decks come from the
// database through ./question-bank, so the Worker bundle holds no answers.
import type {Entry} from '../scripts/library'
import {rateDifficulty, type Difficulty} from './difficulty'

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
  /** easy, medium, or hard, as rated in the pack. Wording decides only for an entry with no level. */
  difficulty: Difficulty
  /** Seconds on the clock, when the pack sets them for this question. Otherwise the time bands decide. */
  seconds?: number
}

/** A player's answer. Which field is set depends on the question kind. */
export type Pick = { choice?: number, value?: number, order?: number[], time: number } | null

/** A pack entry, as written in content/live and stored in questions.body. */
export function normalize(topic: string, row: Entry | any): Question {
  const q = read(topic, row)
  if (!Array.isArray(row) && row.seconds != null) q.seconds = row.seconds
  return q
}
function read(topic: string, row: Entry | any): Question {
  if (Array.isArray(row)) {
    const [prompt, ...options] = row
    return { topic, kind: 'choice', prompt, options, difficulty: rateDifficulty(prompt, options[0] ?? '') }
  }
  switch (row.kind) {
    case 'truefalse':
      return { topic, kind: 'truefalse', prompt: row.prompt, options: ['True', 'False'], answer: row.answer ? 0 : 1,
               difficulty: row.level ?? rateDifficulty(row.prompt, row.answer ? 'True' : 'False') }
    case 'estimate': {
      const step = row.step ?? 1
      return { topic, kind: 'estimate', prompt: row.prompt, options: [], answer: row.answer, min: row.min, max: row.max,
               step, unit: row.unit ?? '', tolerance: row.tolerance ?? Math.max(step, Math.round((row.max - row.min) * 0.02)),
               difficulty: row.level ?? rateDifficulty(row.prompt, String(row.answer)) }
    }
    case 'order':
      return { topic, kind: 'order', prompt: row.prompt, options: row.items, labels: row.labels ?? ['First', 'Last'],
               difficulty: row.level ?? rateDifficulty(row.prompt, '') }
    default:
      return { topic, kind: 'choice', prompt: row.prompt, options: row.options, image: row.image, alt: row.alt,
               difficulty: row.level ?? rateDifficulty(row.prompt, row.options?.[0] ?? '') }
  }
}

export function shuffled<T>(input:T[]):T[] {
  const out = input.slice()
  for(let i=out.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1))
    ;[out[i],out[j]]=[out[j],out[i]]
  }
  return out
}
export const questionId = (q:{image?:string, prompt:string})=>q.image || q.prompt
/**
 * The sentence pattern behind a prompt, with names, titles and numbers blanked out, so
 * "Who created Friends?" and "Who created Seinfeld?" count as the same kind of question.
 */
export function shape(prompt: string): string {
  return (prompt[0].toLowerCase() + prompt.slice(1))
    .replace(/"[^"]*"|“[^”]*”/g, '#')
    .replace(/\p{Lu}[\p{L}\p{N}'’.!-]*(?:\s+(?:(?:of|the|and|de|ka|ki|ke)\s+)?[\p{Lu}\p{N}][\p{L}\p{N}'’.!-]*)*/gu, '#')
    .replace(/\d+/g, '#')
}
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

/** Question hashes a client says it has already played, ignoring anything malformed. */
export const MAX_SEEN = 120
export function seenHashes(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw.slice(0, MAX_SEEN).filter(item => typeof item === 'string' && /^[0-9a-z]{1,8}$/.test(item))
}

/** The clock of decks dealt before each question had its own, and the shortest one. */
export const QUESTION_MS = 10000
export const LONGEST_MS = 35000
/** Words a player reads before answering: the prompt and the options shown. True and False are not counted. */
export const readingWords = (q: { kind: Kind, prompt: string, options: string[] }) =>
  [q.prompt, ...q.kind === 'truefalse' ? [] : q.options].join(' ').split(/\s+/).filter(Boolean).length
/**
 * Seconds a question stays open, by how much there is to read and how hard it is.
 * Each row covers reading its longest question at three words a second, then 5, 6 or 8 seconds to think.
 */
export const TIME_BANDS: { name: string, words: number, seconds: Record<Difficulty, number> }[] = [
  { name: 'short', words: 15, seconds: { easy: 10, medium: 11, hard: 13 } },
  { name: 'medium', words: 25, seconds: { easy: 13, medium: 14, hard: 16 } },
  { name: 'long', words: 40, seconds: { easy: 18, medium: 19, hard: 21 } },
  { name: 'very long', words: 60, seconds: { easy: 25, medium: 26, hard: 28 } },
  { name: 'longest', words: Infinity, seconds: { easy: 30, medium: 31, hard: 33 } }
]
/** Seconds added for what the player has to do besides read: drag a slider, tap items in order, study a picture. */
export const EXTRA_SECONDS = { estimate: 3, order: 5, picture: 2 }
export const timeBand = (words: number) => TIME_BANDS.find(band => words <= band.words)!

/** How long a question stays open, in ms. A pack entry can set its own `seconds`. */
export function clockFor(q: { kind: Kind, prompt: string, options: string[], difficulty: Difficulty, image?: string, seconds?: number }): number {
  const seconds = q.seconds ?? timeBand(readingWords(q)).seconds[q.difficulty] +
    (q.kind === 'estimate' ? EXTRA_SECONDS.estimate : q.kind === 'order' ? EXTRA_SECONDS.order : 0) + (q.image ? EXTRA_SECONDS.picture : 0)
  return Math.min(LONGEST_MS, Math.max(QUESTION_MS, seconds * 1000))
}
export const clockOf = (q: { clock?: number }) => q.clock ?? QUESTION_MS

/** A question as played: options shown in random order, with the key for scoring and its clock. */
export function deal(question: Question) {
  const q: Question & { clock?: number } = { ...question, clock: clockFor(question) }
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

export type Dealt = ReturnType<typeof deal>

/** What a player sees: never the answer. */
export function visible(q: Dealt) {
  const {topic, kind, prompt, options, image, alt, min, max, step, unit, labels} = q
  return {topic, kind, prompt, options, image, alt, min, max, step, unit, labels, clock: clockOf(q)}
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
 * Points for one answer: 20 in the first tenth of the question's clock, one less for each tenth after, 11 at the least.
 * The last question counts double. A wrong or missing answer is 0.
 */
export function points(q: Dealt, p: Pick, last: boolean): number {
  return isCorrect(q, p) ? Math.max(11, 20 - Math.floor(p!.time * 10 / clockOf(q))) * (last ? 2 : 1) : 0
}
/** The most a match of this length can score. */
export const maxPoints = (size: number) => 20 * (size + 1)

/** The fastest correct player. -1 when nobody was right, or the fastest two tied. */
export function faster(q: Dealt, ...picks: Pick[]): number {
  const right = picks.map((p, i) => ({ i, time: isCorrect(q, p) ? p!.time : Infinity })).sort((a, b) => a.time - b.time)
  return right[0].time === Infinity || right[0].time === right[1]?.time ? -1 : right[0].i
}

/**
 * Matches with an app older than protocol 3 score one point per question instead.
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
  return faster(q, a, b)
}
