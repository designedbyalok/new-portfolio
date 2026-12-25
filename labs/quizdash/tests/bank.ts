// The packs loaded into an in-memory database, for tests that deal real decks.
import { sqlite, sqliteTarget } from '../src/sqlite'
import { QuestionBank } from '../src/question-bank'
import { normalize } from '../src/questions'
import { library } from '../scripts/library'
import { sync } from '../scripts/question-sync'

export const packs = await library()
export const questionDb = sqlite()
await sync(sqliteTarget(questionDb.raw), packs)
export const bank = new QuestionBank(questionDb)
await bank.ready()
export const topics = packs.map(p => p.id)
export const questions = packs.flatMap(p => p.questions.map(entry => normalize(p.id, entry)))
