// What the bank knows about its questions, and what real answers say about them.
//   bun run db:stats --local | --remote [--min 30] [--persist-to DIR]
// Reads only. Lists questions whose level or clock disagrees with how people actually answer.
import { parseArgs } from 'node:util'
import { resolve } from 'node:path'
import { d1Target } from './db-questions'
import { TIME_BANDS, timeBand, clockFor, normalize } from '../src/questions'
import type { Difficulty } from '../src/difficulty'

/** Share answered right by level. Four options guessed blind is 25%, true or false 50%. */
export const EXPECTED: Record<Difficulty, [number, number]> = { easy: [0.7, 1], medium: [0.45, 0.7], hard: [0, 0.45] }
export function measuredLevel(correct: number, shown: number): Difficulty {
  const share = correct / shown
  return share >= EXPECTED.easy[0] ? 'easy' : share >= EXPECTED.medium[0] ? 'medium' : 'hard'
}

if (import.meta.main) {
  const { values } = parseArgs({ options: { local: { type: 'boolean' }, remote: { type: 'boolean' }, min: { type: 'string', default: '30' }, 'persist-to': { type: 'string' } } })
  if (!!values.local === !!values.remote) { console.error('Usage: bun run db:stats --local | --remote [--min 30]'); process.exit(2) }
  const { target } = d1Target([values.remote ? '--remote' : '--local', ...values['persist-to'] ? ['--persist-to', resolve(values['persist-to'])] : []])
  const min = Number(values.min)

  console.log('Questions by level and length')
  const mix = await target.query<{ level: string, words: number, n: number }>('SELECT level, words, COUNT(*) AS n FROM questions GROUP BY level, words')
  for (const band of TIME_BANDS) {
    const count = (level: string) => mix.filter(r => r.level === level && timeBand(r.words) === band).reduce((n, r) => n + r.n, 0)
    console.log(`  ${band.name.padEnd(10)} easy ${count('easy')}  medium ${count('medium')}  hard ${count('hard')}`)
  }
  const unfilled = mix.filter(r => !r.level).reduce((n, r) => n + r.n, 0)
  if (unfilled) console.log(`  ${unfilled} rows have no facts yet. Run bun run db:questions.`)

  const [total] = await target.query<{ questions: number, shown: number, correct: number, missed: number }>(
    'SELECT COUNT(*) AS questions, SUM(shown) AS shown, SUM(correct) AS correct, SUM(missed) AS missed FROM question_stats')
  console.log(`\nAnswers recorded: ${total.shown ?? 0} on ${total.questions} questions. Right: ${total.correct ?? 0}. Out of time: ${total.missed ?? 0}.`)

  const rows = await target.query<{ topic_id: string, body: string, level: Difficulty, shown: number, correct: number, missed: number, ms: number }>(
    `SELECT q.topic_id, q.body, q.level, s.shown, s.correct, s.missed, s.ms FROM question_stats s
     JOIN questions q ON q.topic_id = s.topic_id AND q.id = s.id WHERE s.shown >= ${min | 0} ORDER BY s.shown DESC LIMIT 2000`)
  console.log(`Questions with at least ${min} answers: ${rows.length}`)
  for (const r of rows) {
    const q = normalize(r.topic_id, JSON.parse(r.body)), measured = measuredLevel(r.correct, r.shown)
    const answered = r.shown - r.missed, seconds = answered ? r.ms / answered / 1000 : 0, clock = clockFor(q) / 1000
    const notes = [
      measured !== r.level && `rated ${r.level}, plays ${measured} (${Math.round(r.correct / r.shown * 100)}% right)`,
      r.missed / r.shown > 0.2 && `${Math.round(r.missed / r.shown * 100)}% ran out of the ${clock} s clock`,
      answered >= min && seconds < clock * 0.3 && `answered in ${seconds.toFixed(1)} s of ${clock} s`
    ].filter(Boolean)
    if (notes.length) console.log(`  ${r.topic_id}: ${q.prompt.slice(0, 70)} | ${notes.join('; ')}`)
  }
}
