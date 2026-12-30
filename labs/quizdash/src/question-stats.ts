// Totals of how people answer each question: how often it is right, and how long it takes.
// They show which levels and clocks are wrong. See `bun run db:stats` and docs/question-database.md.
import { isCorrect, questionHash, type Dealt, type Pick } from './questions'

export type Answer = { topic: string, id: string, correct: boolean, time: number | null }
type Db = { run(sql: string, ...args: unknown[]): Promise<unknown> }

/** One person's answers to the questions they were asked. A null pick is a question that timed out. */
export const answersOf = (questions: Dealt[], picks: (Pick | undefined)[]): Answer[] => questions.map((q, i) =>
  ({ topic: q.topic, id: questionHash(q), correct: isCorrect(q, picks[i] ?? null), time: picks[i]?.time ?? null }))

/** One statement and one written row per question, however many people answered it. */
export async function recordAnswers(db: Db, answers: Answer[]) {
  const rows = new Map<string, [string, string, number, number, number, number]>()
  for (const a of answers) {
    const row = rows.get(a.topic + ' ' + a.id) ?? rows.set(a.topic + ' ' + a.id, [a.topic, a.id, 0, 0, 0, 0]).get(a.topic + ' ' + a.id)!
    row[2]++
    if (a.correct) row[3]++
    if (a.time == null) row[4]++
    else row[5] += Math.round(a.time)
  }
  if (!rows.size) return
  await db.run(`INSERT INTO question_stats (topic_id, id, shown, correct, missed, ms) VALUES ${[...rows].map(() => '(?,?,?,?,?,?)').join(',')}
    ON CONFLICT(topic_id, id) DO UPDATE SET shown = shown + excluded.shown, correct = correct + excluded.correct,
      missed = missed + excluded.missed, ms = ms + excluded.ms`, ...[...rows.values()].flat())
}
