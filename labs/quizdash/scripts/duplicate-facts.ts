// Finds questions in one topic that may test the same fact in different words, for a person or agent to judge.
//   bun scripts/duplicate-facts.ts find            writes .data/dupes/pairs-N.txt
//   bun scripts/duplicate-facts.ts remove [--write] drops the ones listed in .data/dupes/same-N.txt
// near-duplicates.ts handles nearly identical wording; this looks for a shared answer and shared rare words.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { shape } from '../src/questions'
import { key, terms } from './question-sources'

const root = resolve(import.meta.dir, '..'), live = join(root, 'content/live'), out = join(root, '.data/dupes')
const PER_FILE = 450
type Entry = any
const text = (q: Entry): string => Array.isArray(q) ? q[0] : q.prompt
const answer = (q: Entry): string => Array.isArray(q) ? q[1] : q.kind === 'truefalse' ? '' : q.kind === undefined || q.kind === 'choice' ? q.options[0] : ''
const image = (q: Entry) => !Array.isArray(q) && q.image
const show = (q: Entry) => text(q) + ' => ' + (Array.isArray(q) || answer(q) ? answer(q) : q.kind === 'truefalse' ? (q.answer ? 'True' : 'False') : q.kind)
const [cmd, ...flags] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
if (cmd === 'find') {
  const lines: string[] = [], per: Record<string, number> = {}
  for (const f of readdirSync(live).filter(f => f.endsWith('.json')).sort()) {
    const { id, questions } = JSON.parse(readFileSync(join(live, f), 'utf8'))
    const items = questions.map((q: Entry, i: number) => ({ q, i, a: key(answer(q)), words: new Set(terms(text(q))), at: new Set(terms(answer(q))) }))
      .filter((x: any) => !image(x.q) && x.q.kind !== 'order')
    // The same sentence with one name swapped, such as "Who directed X?", asks about different things.
    const shapes = new Map<string, number>()
    for (const x of items) { x.shape = shape(text(x.q)); shapes.set(x.shape, (shapes.get(x.shape) ?? 0) + 1) }
    const template = (x: any) => shapes.get(x.shape)! >= 4
    const count = new Map<string, number>()
    for (const x of items) for (const w of new Set([...x.words, ...x.at])) count.set(w, (count.get(w) ?? 0) + 1)
    const rare = (w: string) => Math.log(items.length / count.get(w)!)
    const weight = (words: Iterable<string>) => { let n = 0; for (const w of words) n += rare(w); return n }
    for (let a = 0; a < items.length; a++) for (let b = a + 1; b < items.length; b++) {
      const x = items[a], y = items[b]
      const tf = !x.a || !y.a
      // An answer that appears in the other prompt covers "Which country is she from?" and "She is from Colombia."
      if (!tf && x.a !== y.a && !([...x.at].length && [...x.at].every(w => y.words.has(w)) && [...y.at].every(w => x.words.has(w)))) continue
      if (template(x) && template(y)) continue
      const X = new Set([...x.words, ...x.at]), Y = new Set([...y.words, ...y.at])
      const both = [...X].filter(w => Y.has(w))
      const prompts = [...x.words].filter(w => y.words.has(w))
      // Something specific in common, not just the wording of a common kind of question.
      if (!prompts.some(w => count.get(w)! <= (items.length <= 400 ? items.length * .15 : 20)) || (tf && both.length < 2)) continue
      // "Which country is Gloria from? Colombia" and "Gloria comes from Colombia."
      const stated = tf && x.a !== y.a && [...(x.a ? x : y).at].every(w => (x.a ? y : x).words.has(w))
      const score = weight(both) / Math.min(weight(X), weight(Y))
      if (score < (stated ? .28 : tf ? .65 : .4)) continue
      per[id] = (per[id] ?? 0) + 1
      lines.push([`${id}:${x.i}:${y.i}`, show(x.q), show(y.q)].join('\t'))
    }
  }
  const files = Math.ceil(lines.length / PER_FILE)
  for (let n = 0; n < files; n++) writeFileSync(join(out, `pairs-${n + 1}.txt`), lines.slice(n * PER_FILE, (n + 1) * PER_FILE).join('\n') + '\n')
  console.log(lines.length, 'pairs in', files, 'files.', Object.entries(per).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x.join(' ')).join(', '))
} else if (cmd === 'remove') {
  const pairs = new Map<string, string>()
  for (const f of readdirSync(out).filter(f => f.startsWith('pairs-'))) for (const l of readFileSync(join(out, f), 'utf8').split('\n')) if (l) pairs.set(l.split('\t')[0], l)
  const drop = new Map<string, Set<number>>(), log: string[] = []
  for (const f of readdirSync(out).filter(f => f.startsWith('same-')).sort()) for (const l of readFileSync(join(out, f), 'utf8').split('\n')) {
    // "topic:first:second A" drops the first question, "B" the second.
    const [id, which] = l.trim().split(/\s+/)
    if (!pairs.has(id) || !/^[AB]$/.test(which ?? '')) { if (l.trim()) console.log('Ignored', f, l); continue }
    const [topic, a, b] = id.split(':'), gone = drop.get(topic) ?? drop.set(topic, new Set()).get(topic)!
    if (gone.has(+a) || gone.has(+b)) continue // One of them already went.
    gone.add(which === 'A' ? +a : +b)
    log.push(which + '\t' + pairs.get(id))
  }
  let n = 0
  for (const [topic, gone] of drop) {
    const file = join(live, topic + '.json'), pack = JSON.parse(readFileSync(file, 'utf8'))
    n += gone.size
    pack.questions = pack.questions.filter((_: Entry, i: number) => !gone.has(i))
    if (flags.includes('--write')) writeFileSync(file, JSON.stringify(pack, null, 2) + '\n')
  }
  writeFileSync(join(out, 'removed.txt'), log.join('\n') + '\n')
  console.log(n, 'questions in', drop.size, 'topics', flags.includes('--write') ? 'removed' : 'would be removed')
} else console.log('Use find or remove.')
