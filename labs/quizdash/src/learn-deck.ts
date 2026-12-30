// Questions for a challenge on a Learn unit or a whole course. They come from the files the apps read
// (public/content/learn/v1, made by scripts/learn.ts), so only visible courses can be sent. Their answers are
// public, which is why these challenges never count for rankings or question statistics: see ./challenges.
import courses from '../content/learn/courses.json'
import units from '../content/learn/units.json'
import type { LearnUnit } from '../scripts/learn'
import { deal, normalize, questionHash, shuffled, type Dealt } from './questions'

/** What the apps show: a unit of a course, or the course itself. */
export type Lesson = { id: string, path: string, title: string }
/** Reads one unit's published file. */
export type ReadUnit = (id: string) => Promise<LearnUnit>

export const LEARN_SIZE = 7
const PREFIX = 'learn:'
/** How a challenge's topic column names a lesson. No match topic has a colon. */
export const topicOf = (id: string) => PREFIX + id
export const isLesson = (topic: string) => topic.startsWith(PREFIX)

const known = new Map<string, Lesson>([...courses.map(c => [c.id, { id: c.id, path: c.id, title: c.title }] as const), ...units.map(u => [u.id, u] as const)])
export const findLesson = (id: unknown) => typeof id === 'string' ? known.get(id) : undefined
/** The lesson a stored challenge is about. A course taken down since keeps a plain name. */
export const lessonOf = (topic: string): Lesson | undefined =>
  isLesson(topic) ? known.get(topic.slice(PREFIX.length)) ?? { id: topic.slice(PREFIX.length), path: '', title: 'Learn' } : undefined

/** Shuffled for the screen. An ordering question never arrives already solved. */
function dealt(entry: any): Dealt {
  for (;;) {
    // Apps from before Learn challenges look a question's topic up, and "mixed" is the one that names no topic.
    const q = deal(normalize('mixed', entry))
    if (q.kind !== 'order' || (q.key as number[]).some((v, i) => v !== i)) return q
  }
}

/**
 * Seven questions spread over the unit's steps, or over the course's units, easiest first since the last counts double.
 * Never true or false, as in unit checks: a guess is right half the time. Ones in `seen` come only when the rest run out.
 */
export async function lessonDeck({ id, path }: Lesson, read: ReadUnit, seen: string[] = []): Promise<Dealt[]> {
  const parts = id === path
    ? (await Promise.all(shuffled(courses.find(c => c.id === id)!.units).slice(0, LEARN_SIZE).map(read))).map(u => u.steps)
    : (await read(id)).steps.map(s => [s])
  const old = new Set(seen), used = new Set<string>()
  const piles = shuffled(parts.map(steps => shuffled(steps.flatMap(s => [...s.play, ...s.reserve]).filter(q => q.kind !== 'truefalse'))))
  const chosen: any[] = []
  for (const fresh of [true, false]) for (let empty = 0, i = 0; chosen.length < LEARN_SIZE && empty < piles.length; i++) {
    const q = piles[i % piles.length].find((q: any) => !used.has(questionHash(q)) && !(fresh && old.has(questionHash(q))))
    if (!q) { empty++; continue }
    empty = 0
    used.add(questionHash(q))
    chosen.push(q)
  }
  if (chosen.length < LEARN_SIZE) throw new Error('Not enough questions in ' + id)
  const rank = ['easy', 'medium', 'hard']
  return chosen.sort((a, b) => rank.indexOf(a.level) - rank.indexOf(b.level)).map(dealt)
}
