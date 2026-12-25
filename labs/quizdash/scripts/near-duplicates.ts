// Lists or removes questions that ask the same thing twice: same answer, nearly the same words.
// Removed ones go to .data/removed-duplicates.json. Usage: bun scripts/near-duplicates.ts [--write]
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { key, terms } from './question-sources'

const root = resolve(import.meta.dir, '..'), live = join(root, 'content/live')
const byAnswer = new Map<string, { words: Set<string>, prompt: string, topic: string }[]>()
const removed: any[] = []
const files = readdirSync(live).filter(f => f.endsWith('.json')).map(f => ({ f, d: JSON.parse(readFileSync(join(live, f), 'utf8')) }))
  .sort((a, b) => a.d.questions.length - b.d.questions.length) // the specific topic keeps the question
for (const { f, d } of files) {
  const keep = d.questions.filter((q: any) => {
    const answer = Array.isArray(q) ? q[1] : q.kind === undefined || q.kind === 'choice' ? q.options[0] : undefined
    if (q.image || !answer) return true
    // Lookups differ by a single title, so similar words do not make them the same question.
    if (/^(In which (year|city|language|state|sport)|Who (directed the \S+ film|wrote the book)|Which (country|city|element)|What is the (capital|symbol|chemical))/.test(Array.isArray(q) ? q[0] : q.prompt)) return true
    const prompt = Array.isArray(q) ? q[0] : q.prompt, words = new Set(terms(prompt)), k = key(answer)
    const list = byAnswer.get(k) ?? byAnswer.set(k, []).get(k)!
    // A different number or year is a different question.
    const digits = (s: string) => (s.match(/\d+/g) ?? []).join()
    for (const old of list) {
      let same = 0
      for (const w of words) if (old.words.has(w)) same++
      const all = words.size + old.words.size - same
      if (words.size >= 3 && all - same <= 2 && same / all >= .75 && digits(old.prompt) === digits(prompt)) {
        removed.push({ topic: d.id, question: q, sameAs: old.prompt, in: old.topic })
        return false
      }
    }
    list.push({ words, prompt, topic: d.id })
    return true
  })
  if (keep.length !== d.questions.length && process.argv.includes('--write')) writeFileSync(join(live, f), JSON.stringify({ ...d, questions: keep }, null, 2) + '\n')
}
if (process.argv.includes('--write')) writeFileSync(join(root, '.data/removed-duplicates.json'), JSON.stringify(removed, null, 1))
console.log(removed.length, 'near duplicates')
for (const r of removed.filter((_, i) => i % Math.ceil(removed.length / 25) === 0)) console.log(`${r.topic}: ${Array.isArray(r.question) ? r.question[0] : r.question.prompt}\n    = ${r.sameAs} (${r.in})`)
