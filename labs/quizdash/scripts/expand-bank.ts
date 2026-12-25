// Stages, checks and merges agent-written questions. Staging lives in .data/expansion (never public).
//   lint FILE            report lines a writer must fix
//   sheet NAME FILE...   write a blind sheet (options shuffled, no key) for a checker
//   grade NAME           keep only questions the checker answered the same way
//   merge [--write]      add graded questions to content/live
// Line formats: ["e","Prompt","right","wrong","wrong","wrong"], ["m","Statement",true],
// ["h","Order these ...",["first","second","third"],"Earliest","Latest"]. e, m, h set the difficulty.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { entryKey, validateEntry, type Entry } from './library'
import { key, terms } from './question-sources'

const root = resolve(import.meta.dir, '..')
export const stage = join(root, '.data/expansion')
const live = join(root, 'content/live')
const levels: Record<string, 'easy' | 'medium' | 'hard'> = { e: 'easy', m: 'medium', h: 'hard' }
const banned: [RegExp, string][] = [
  [/\b(which|what) (company|production house|studio|banner|channel|network)\b.*\b(produced|created|made|aired|broadcast)/i, 'production or channel trivia'],
  [/\bwho (produced|is the producer)\b/i, 'producer trivia'],
  [/\b(in )?(which|what) (year|city|town) was .* born\b/i, 'birth trivia'],
  [/\bfirst (air|premiere)/i, 'air date trivia'],
  [/\b(currently|current|as of now|nowadays|latest|this year|so far)\b/i, 'goes out of date'],
]

export function parse(line: string): Entry {
  const row = JSON.parse(line)
  const level = levels[row[0]]
  if (!level) throw new Error('first item must be e, m or h')
  if (typeof row[2] === 'boolean' && row.length === 3) return { kind: 'truefalse', prompt: row[1], answer: row[2], level }
  if (Array.isArray(row[2])) return { kind: 'order', prompt: row[1], items: row[2], level, ...(row[4] ? { labels: [row[3], row[4]] as [string, string] } : {}) }
  if (row.length !== 6) throw new Error('needs a level, a prompt and four options')
  return { kind: 'choice', prompt: row[1], options: row.slice(2), level }
}
const promptOf = (e: Entry) => Array.isArray(e) ? e[0] : e.prompt
const answerOf = (e: any): string => Array.isArray(e) ? e[1] : e.kind === 'truefalse' ? String(e.answer) : e.kind === 'order' ? e.items.join() : String(e.options?.[0] ?? e.answer)

/** Problems a schema cannot see. */
export function problem(e: any): string | undefined {
  for (const [re, why] of banned) if (re.test(e.prompt)) return why
  if (e.kind !== 'choice') return
  const [right, ...wrong] = e.options as string[]
  const said = ' ' + terms(e.prompt).join(' ') + ' ', words = terms(right)
  if (words.length && words.every(w => said.includes(' ' + w + ' ')) && !wrong.some(o => terms(o).every(w => said.includes(' ' + w + ' ')))) return 'prompt contains the answer'
  const longest = Math.max(...wrong.map(o => o.length))
  if (right.length > 20 && right.length > longest * 1.9) return 'right answer stands out by length'
  if (e.options.some((o: string) => /^(all|none|both|neither) (of|the)\b/i.test(o))) return 'no all or none options'
}

/** Same answer and mostly the same words means the same question, however it is phrased. */
export class Near {
  exact = new Set<string>()
  byAnswer = new Map<string, Set<string>[]>()
  find(e: Entry): string | undefined {
    if (this.exact.has(entryKey(e))) return 'duplicate wording'
    const words = new Set(terms(promptOf(e)))
    const a = answerOf(e), min = a === 'true' || a === 'false' ? 0.7 : 0.6
    for (const old of this.byAnswer.get(key(a)) ?? []) {
      let same = 0
      for (const w of words) if (old.has(w)) same++
      if (same / (words.size + old.size - same) >= min) return 'near duplicate'
    }
  }
  add(e: Entry) {
    this.exact.add(entryKey(e))
    const k = key(answerOf(e))
    if (!this.byAnswer.has(k)) this.byAnswer.set(k, [])
    this.byAnswer.get(k)!.push(new Set(terms(promptOf(e))))
  }
}
const lines = (file: string) => readFileSync(file, 'utf8').split('\n').map(s => s.trim()).filter(Boolean)
const loadLive = () => readdirSync(live).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(join(live, f), 'utf8')))
/** Compares wording against every pack, and meaning against one topic when given. Merging checks meaning everywhere. */
function liveNear(topic?: string) {
  const near = new Near()
  for (const p of loadLive()) for (const q of p.questions) {
    if (topic && p.id !== topic) near.exact.add(entryKey(q))
    else near.add(q)
  }
  return near
}
/** Why a line cannot be used, or the entry. */
function read(line: string, near: Near): { entry?: Entry, why?: string } {
  try {
    const entry = parse(line)
    validateEntry(entry, new Set())
    const why = problem(entry) ?? near.find(entry)
    return why ? { why } : { entry }
  } catch (e: any) { return { why: String(e.message).split('\n')[0].slice(0, 80) } }
}
/** A new pack from content/topic-plan.tsv, its cover credit and the writer's intro and warm-ups. */
const colors = ['#ff765f', '#35c9b1', '#ffb93d', '#8f7bff', '#4aa8f0', '#ff6fa3', '#7ccf5a', '#f08a3c']
function newPack(id: string) {
  const row = lines(join(root, 'content/topic-plan.tsv')).map(l => l.split('\t')).find(r => r[0] === id)
  const cover = JSON.parse(readFileSync(join(root, 'content/published-covers.json'), 'utf8'))[id]
  const meta = JSON.parse(readFileSync(join(stage, id + '.meta.json'), 'utf8'))
  if (!row || !cover) throw new Error('No plan or cover for ' + id)
  const tidy = (s: string) => s.replace(/\s*\u2014\s*/g, ', ').replace(/[<>]/g, '')
  return { id, title: row[1], category: row[2], color: colors[rank(id) % colors.length], intro: tidy(meta.intro),
    ...(cover.landscape ? { landscape: true } : {}), examples: meta.examples.map((e: string[]) => e.map(tidy)),
    sources: meta.sources, keywords: meta.keywords, cover: `art/${id}.webp`,
    credit: tidy(`${cover.title} by ${cover.author} (${cover.license})`), questions: [] as Entry[] }
}
const rank = (s: string) => Bun.hash.crc32(s)

if (import.meta.main) {
  const [cmd, name, ...rest] = process.argv.slice(2)
  mkdirSync(join(stage, 'check'), { recursive: true })
  mkdirSync(join(stage, 'graded'), { recursive: true })
  if (cmd === 'lint') {
    const near = liveNear(basename(name).split('__')[0])
    let ok = 0
    const bad: string[] = []
    lines(name).forEach((line, i) => {
      const { entry, why } = read(line, near)
      if (entry) { near.add(entry); ok++ } else bad.push(`${i + 1}: ${why} :: ${line.slice(0, 90)}`)
    })
    console.log(`${ok} good, ${bad.length} rejected`)
    console.log(bad.slice(0, 40).join('\n'))
  } else if (cmd === 'sheet') {
    const near = liveNear(name.split('__')[0])
    const items: any[] = [], out: string[] = []
    for (const file of rest) for (const line of existsSync(file) ? lines(file) : []) {
      const { entry } = read(line, near) as { entry: any }
      if (!entry) continue
      near.add(entry)
      const n = items.length + 1
      if (entry.kind === 'truefalse') {
        items.push({ entry, want: entry.answer ? 'T' : 'F' })
        out.push(`${n}. (T/F) ${entry.prompt}`)
      } else {
        const right = entry.kind === 'choice' ? [entry.options[0]] : entry.items
        const shown = [...(entry.options ?? entry.items)].sort((a: string, b: string) => rank(entry.prompt + a) - rank(entry.prompt + b))
        items.push({ entry, want: right.map((o: string) => 'ABCDE'[shown.indexOf(o)]).join('') })
        out.push(`${n}. ${entry.kind === 'order' ? '(ORDER' + (entry.labels ? ', ' + entry.labels.join(' to ') : '') + ') ' : ''}${entry.prompt} | ${shown.map((o: string, i: number) => 'ABCDE'[i] + ') ' + o).join('  ')}`)
      }
    }
    writeFileSync(join(stage, 'graded', name + '.key.json'), JSON.stringify(items))
    writeFileSync(join(stage, 'check', name + '.txt'), out.join('\n') + '\n')
    console.log(`${items.length} questions on ${join(stage, 'check', name + '.txt')}`)
  } else if (cmd === 'grade') {
    const items = JSON.parse(readFileSync(join(stage, 'graded', name + '.key.json'), 'utf8'))
    const said = new Map(lines(join(stage, 'check', name + '.answers.txt')).map(l => { const [n, a, ...why] = l.split(/[\s.:]+/); return [Number(n), { a: (a ?? '').toUpperCase(), why: why.join(' ') }] as const }))
    const kept: Entry[] = [], dropped: string[] = []
    items.forEach((it: any, i: number) => {
      const got = said.get(i + 1)
      if (got?.a === it.want) kept.push(it.entry)
      else dropped.push(`${got?.a ?? 'missing'} want ${it.want} ${got?.why ?? ''} :: ${it.entry.prompt}`)
    })
    writeFileSync(join(stage, 'graded', name + '.kept.json'), JSON.stringify(kept))
    writeFileSync(join(stage, 'graded', name + '.dropped.txt'), dropped.join('\n'))
    console.log(`${name}: kept ${kept.length} of ${items.length}`)
  } else if (cmd === 'merge') {
    const write = process.argv.includes('--write')
    const near = liveNear()
    let total = 0
    const packs = new Map<string, any>()
    for (const f of readdirSync(join(stage, 'graded')).filter(f => f.endsWith('.kept.json')).sort()) {
      const id = basename(f).split('__')[0], file = join(live, id + '.json')
      const pack = packs.get(id) ?? (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : newPack(id))
      packs.set(id, pack)
      let added = 0
      for (const e of JSON.parse(readFileSync(join(stage, 'graded', f), 'utf8'))) {
        if (near.find(e)) continue
        near.add(e); pack.questions.push(e); added++
      }
      total += added
    }
    if (write) for (const [id, pack] of packs) writeFileSync(join(live, id + '.json'), JSON.stringify(pack, null, 2) + '\n')
    console.log(packs.size, 'topics')
    console.log(`${write ? 'Added' : 'Would add'} ${total} questions`)
  } else console.log('Use lint, sheet, grade or merge.')
}
