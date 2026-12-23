// Expands existing live packs with clean, unused CC BY-SA 4.0 questions from the local source cache.
// Usage: bun scripts/expand-live.ts [--dry-run] [--cap 100 | --all]
import { readFile, writeFile, readdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { library, readPacks, validateEntry, type Pack, type Entry } from './library'
import { clean, key, terms, Seen, loadSources, urls, license, type Raw, type Candidate } from './question-sources'
import { topics as rules } from './import-topics'
import { omit, edits, editPrompt } from './question-edits'

const root = resolve(import.meta.dir, '..')
const liveDir = join(root, 'content/live')
const dryRun = process.argv.includes('--dry-run')
const allMode = process.argv.includes('--all')
const capArg = process.argv.indexOf('--cap')
const maxClassic = allMode ? Infinity : (capArg >= 0 ? Number(process.argv[capArg + 1]) : 100)
const maxBool = allMode ? Infinity : Math.max(4, Math.floor(maxClassic / 10))
const loc = (c: { source: number; line: number }) => c.source + '-' + c.line

// Safety + media + stale-fact guards; length limits aligned with library.ts (140 / 55).
const skip = /\b(?:nowadays|topless|will be released|currently|current|as of|as at|at present|last year|this year|this season|up to date|to date|all (?:of )?(?:these|the above)|none of|both [abcd] and|neither [abcd]|above answers|all four|shown|pictured|photo|photograph|picture|in this image|listen|clip|hear|see here|screenshot|video below|this song|this sound|this scene|nude|naked|porn\w*|rape|raped|orgasm|sex\w*|suicid\w*|masturb\w*|erotic|penis|vagina|breasts?|condom|fetish|cocaine|methamphetamine|marijuana|pornography|racist|slut|virginity|asshole|shit|fuck\w*|bitch\w*|nigg\w*|retard\w*|fagg\w*|genital\w*|boobs?|prostitut\w*|corpse|tortur\w*|serial killer|heroin|homicide|molest\w*|miscarriage|underage|abortions?|deez nuts|satirical candidate|crap|piss|incest|genocide|terrorist|terrorism|homosexual|tobacco|sperm|erection|penises|butt|nazis?|hitler|profanity|hentai|bastard|gestapo|gore|slaves?|slavery|assassinated|assassination|massacre|murdered|murder|poop|wife beating|brutal|deadliest|bloodiest|executed|fart|violent death|drugged|anatomical term|testicles?|stupid|dumbest|steroids|retarded)\b|_{2,}|\.{3}|https?:|[<>|\u2014\uFFFD]|&\w+;|[\u0000-\u001f]/iu
const unsafeChoice = /^(?:all|none|both|neither|never|true|false|unknown|not listed|not given|no answer|[a-d] and [a-d])\b/i
const fallback: Record<string, string> = {
  television: 'tv-rewind', Television: 'tv-rewind',
  movies: 'movies', Film: 'movies',
  music: 'music', Music: 'music',
  sports: 'sports', Sports: 'sports',
  'science-technology': 'science', 'Science & Nature': 'science',
  animals: 'nature', Animals: 'nature',
  history: 'history', History: 'history',
  geography: 'geography', Geography: 'geography',
  world: 'geography',
  'video-games': 'gaming', 'Video Games': 'gaming',
}

function buildCandidate(row: Raw): Candidate | undefined {
  if (![row.prompt, row.right, ...(row.choices ?? [])].every(v => typeof v === 'string')) return
  const prompt = clean(row.prompt), right = clean(row.right), choices = row.choices.map(clean)
  const bool = choices.length === 2 && ['true', 'false'].every(v => choices.some(s => s.toLowerCase() === v))
  if (prompt.length < 15 || prompt.length > 140 || !choices.includes(right)) return
  if (skip.test([prompt, ...choices].join(' '))) return
  if (new Set(choices.map(key)).size !== choices.length || !choices.every(s => key(s) && s.length <= 55)) return
  if (!bool && (choices.length !== 4 || choices.some(s => unsafeChoice.test(s)))) return
  if (bool && /\b(?:true or false|true|false)\b/i.test(prompt)) return
  if (!bool && right.length >= 4 && (' ' + prompt.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ') + ' ').includes(' ' + right.toLowerCase() + ' ')) return
  const words = terms(prompt)
  if (words.length < 2) return
  const entry: Entry = bool
    ? { kind: 'truefalse', prompt, answer: right.toLowerCase() === 'true' }
    : [prompt, right, ...choices.filter(s => s !== right)]
  try { validateEntry(entry, new Set()) } catch { return }
  return { ...row, prompt, right, choices, entry, key: key(prompt), words }
}

function priority(c: Candidate) {
  return (c.source === 0 ? 8 : 0) + (c.prompt.length <= 95 ? 4 : 0) + (c.prompt.length >= 25 ? 2 : 0) +
    (c.difficulty === 'easy' ? 3 : c.difficulty === 'medium' ? 2 : 0) + (edits[loc(c)] ? 20 : 0) -
    (/\b(?:not|except|never|least|incorrect|false)\b/i.test(c.prompt) ? 3 : 0)
}

function validForTopic(topic: string, c: Candidate) {
  if (omit.has(loc(c))) return false
  if (/\b(?:you think|till date|right way to spell|the image|shown here|complete the|these lyrics|what comes next|finish the|this scene)\b/i.test(c.prompt)) return false
  if (topic === 'directors') return /who direct|director (?:of|behind|directed)|directed by (?:who|which)|what director|which director/i.test(c.prompt)
  if (topic === 'albums') return /(?:who|artist|group|singer|band|whose)/i.test(c.prompt)
  if (topic === 'space') return !/film|movie|war[s]?|sport|state|song|won|band|space shuttle challenger|newspaper|tv |space between/i.test(c.prompt)
  if (topic === 'world-leaders') return !/team|album|song|band|movie|film|scout|cartoon|characters?|series|game|fictional|first name of the leader/i.test(c.prompt)
  if (topic === 'capitals') return /^what is the capital (?:city )?of [a-z .'-]+\?$/i.test(c.prompt)
  return true
}

const live = await library()
const published = new Set(live.map(p => p.id))
const seen = new Seen()
for (const p of live) {
  for (const q of p.questions) seen.add(Array.isArray(q) ? q[0] : q.prompt, Array.isArray(q) ? q[1] : q.options?.[0] ?? '')
  for (const [pr, a] of p.examples ?? []) seen.add(pr, a)
}
const draftDir = join(root, 'content/drafts/2026-12-24')
const draftPacks = await readPacks(draftDir).catch(() => [] as Pack[])
for (const p of draftPacks) {
  for (const q of p.questions) seen.add(Array.isArray(q) ? q[0] : q.prompt, Array.isArray(q) ? q[1] : q.options?.[0] ?? '')
  for (const [pr, a] of p.examples ?? []) seen.add(pr, a)
}

const reserved = new Set<string>()
const draftsRoot = join(root, 'content/drafts')
for (const f of await readdir(draftsRoot, { withFileTypes: true }).catch(() => [])) {
  if (!f.isDirectory()) continue
  const attr = Bun.file(join(draftsRoot, f.name, 'sources/attribution.json'))
  if (await attr.exists()) {
    const manifest = await attr.json()
    for (const topic of Object.values<any>(manifest.topics ?? {})) {
      for (const ref of [...(topic.warmups ?? []), ...(topic.questions ?? [])]) {
        reserved.add(manifest.sources[ref.source] + '#L' + ref.line)
      }
    }
  }
}

const raw = await loadSources()
const pool = raw
  .filter(row => !reserved.has(urls[row.source] + '#L' + row.line))
  .map(row => {
    row.prompt = editPrompt(loc(row), row.prompt)
    return buildCandidate(row)
  })
  .filter((c): c is Candidate => !!c)
  .sort((a, b) => priority(b) - priority(a) || Bun.hash.crc32(a.prompt) - Bun.hash.crc32(b.prompt))

const added = new Map<string, Candidate[]>()
const counts = new Map<string, { classic: number; bool: number }>()
for (const c of pool) {
  const rule = rules.find(r => r.group.test(c.group) && r.match.test(c.prompt) && !r.skip?.test(c.prompt))
  let target = rule && published.has(rule.id) ? rule.id : fallback[c.group]
  if (c.group === 'world' && /\b(?:this state|u\.s\. state|american state|states former)\b/i.test(c.prompt)) target = 'usa'
  if (!target || !published.has(target) || !validForTopic(target, c)) continue
  const st = counts.get(target) ?? { classic: 0, bool: 0 }
  const isBool = !Array.isArray(c.entry)
  if (isBool ? st.bool >= maxBool : st.classic >= maxClassic) continue
  if (seen.has(c)) continue
  seen.add(c.prompt, c.right)
  isBool ? st.bool++ : st.classic++
  counts.set(target, st)
  if (!added.has(target)) added.set(target, [])
  added.get(target)!.push(c)
}

let totalAdded = 0
const attribution: Record<string, { reviewId: string; source: number; line: number; prompt: string }[]> = {}
for (const [id, items] of [...added.entries()].sort((a, b) => b[1].length - a[1].length)) {
  totalAdded += items.length
  console.log(`  ${id.padEnd(20)} +${items.length} (${counts.get(id)!.classic} classic, ${counts.get(id)!.bool} T/F)`)
  attribution[id] = items.map(c => ({ reviewId: loc(c), source: c.source, line: c.line, prompt: c.prompt }))
  if (!dryRun) {
    const file = join(liveDir, id + '.json')
    const data: Pack = JSON.parse(await readFile(file, 'utf8'))
    data.questions.push(...items.map(c => c.entry))
    data.community = true
    const srcSet = new Set(data.sources ?? [])
    for (const c of items) srcSet.add(urls[c.source])
    srcSet.add('https://opentdb.com/api_config.php')
    data.sources = [...srcSet]
    await writeFile(file, JSON.stringify(data, null, 2) + '\n')
  }
}

if (!dryRun && totalAdded > 0) {
  await writeFile(
    join(root, 'content/sources-expansion-all-2026-12-24.json'),
    JSON.stringify({ date: '2026-12-24', license, sources: urls, totalAdded, topics: attribution }, null, 2) + '\n'
  )
}
console.log(dryRun ? `Dry run: would add ${totalAdded} questions across ${added.size} live topics.` : `Expanded ${added.size} live topics with ${totalAdded} new questions.`)
