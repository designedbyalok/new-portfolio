// Rewrites mass-produced lookups ("In which year was the Hindi film X released?") so neighbours
// do not read alike. Every fact stays: one question in, one question out. Repeatable, since the
// form is chosen from a hash of the original wording.
// Usage: bun scripts/vary-lookups.ts [--write]
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { entryKey, validateEntry, type Entry } from './library'

const live = process.env.PACKS ?? join(resolve(import.meta.dir, '..'), 'content/live')
const packs = readdirSync(live).filter(f => f.endsWith('.json')).sort().map(f => ({ f, d: JSON.parse(readFileSync(join(live, f), 'utf8')) }))
type Level = 'easy' | 'medium' | 'hard'
type Fact = { name: string, group: string, value: string }
const patterns: Record<string, RegExp> = {
  filmYear: /^In which year was the (\S+) film (.+) released\?$/, director: /^Who directed the (\S+) film (.+)\?$/,
  language: /^In which language is the film (.+)\?$/, bornYear: /^In which year was (.+) born\?$/, bornCity: /^In which city was (.+) born\?$/,
  showYear: /^In which year did the Indian series (.+) first air\?$/, book: /^Who wrote the book (.+)\?$/,
  state: /^In which state is (?:the city of )?(.+)\?$/, element: /^Which element is represented by (\S+)\?$/,
  office: /^Who was (Prime Minister|President|Vice President) of India on 1 July (\d{4})\?$/,
  company: /^Which company(?: or channel)? created the Indian series (.+)\?$/, creator: /^Who created the Indian series (.+)\?$/,
}
function match(q: any) {
  const [prompt, right] = Array.isArray(q) ? q : []
  if (!prompt) return
  for (const [type, re] of Object.entries(patterns)) {
    const m = prompt.match(re)
    if (m) return { type, group: m[2] ? m[1] : '', name: (m[2] ?? m[1]) as string, value: right as string }
  }
}
// Facts by type, keeping only names with a single value: a remade title cannot be compared safely.
const facts: Record<string, Fact[]> = {}
for (const { d } of packs) for (const q of d.questions) { const m = match(q); if (m) (facts[m.type] ??= []).push(m) }
const single: Record<string, Map<string, Fact>> = {}
for (const [type, list] of Object.entries(facts)) {
  const seen = new Map<string, Fact | null>()
  for (const f of list) { const old = seen.get(f.name); seen.set(f.name, old === undefined || (old && old.value === f.value) ? f : null) }
  single[type] = new Map([...seen].filter((e): e is [string, Fact] => !!e[1]))
}
const pools = Object.fromEntries(Object.entries(single).map(([t, m]) => [t, [...m.values()]]))
const languageOf = (name: string) => single.language.get(name)?.value ?? single.filmYear.get(name)?.group

let seed = 0
const rand = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const pick = <T>(a: T[]) => a[Math.floor(rand() * a.length)]
/** Up to n different facts that pass the test, tried at random. */
function some(type: string, n: number, ok: (f: Fact) => boolean) {
  const out: Fact[] = [], pool = pools[type]
  for (let i = 0; i < 600 && out.length < n; i++) { const f = pick(pool); if (f.name.length <= 40 && ok(f) && !out.some(o => o.name === f.name || o.value === f.value)) out.push(f) }
  return out.length === n ? out : undefined
}
const choice = (level: Level, prompt: string, options: (string | undefined)[] | undefined) =>
  options && options.length === 4 && options.every(Boolean) ? { kind: 'choice', prompt, options, level } as Entry : undefined
const judge = (level: Level, prompt: string, answer: boolean) => ({ kind: 'truefalse', prompt, answer, level }) as Entry
const names = (list?: Fact[]) => list?.map(f => f.name)
const near = (f: Fact, g: Fact, gap: number) => Math.abs(+f.value - +g.value) <= gap

/** Two people or titles on a timeline: what came first, what came next, in which order. */
function timeline(type: string, f: Fact, words: { before: string[], after: string[], order: string[], in: string[], tf: string[] }, anchors: Fact[]) {
  const y = +f.value, same = (g: Fact) => g.name !== f.name && (!f.group || g.group === f.group)
  return [
    () => { const r = some(type, 1, g => same(g) && +g.value <= y - 3 && near(f, g, 15)), w = some(type, 3, g => same(g) && +g.value >= y + 2 && near(f, g, 15)); return r && w && choice('medium', pick(words.before), names([...r, ...w])) },
    () => { const r = some(type, 1, g => same(g) && +g.value >= y + 3 && near(f, g, 15)), w = some(type, 3, g => same(g) && +g.value <= y - 2 && near(f, g, 15)); return r && w && choice('medium', pick(words.after), names([...r, ...w])) },
    () => { const o = some(type, 3, g => same(g) && !near(f, g, 2) && near(f, g, 25)); if (!o) return
      const all = [f, ...o].sort((a, b) => +a.value - +b.value)
      return all.every((g, i) => !i || +g.value - +all[i - 1].value >= 3) ? { kind: 'order', prompt: pick(words.order), items: all.map(g => g.name), labels: ['Earliest', 'Latest'], level: 'hard' } as Entry : undefined },
    () => { const w = some(type, 3, g => same(g) && !near(f, g, 2) && near(f, g, 20)); return w && choice('medium', pick(words.in), names([f, ...w])) },
    () => { const a = pick(anchors); const first = y < +a.value; return Math.abs(y - +a.value) < 3 || a.name === f.name ? undefined
      : rand() < .5 ? judge('medium', pick(words.tf).replace('%', a.name).replace('~', 'before'), first) : judge('medium', pick(words.tf).replace('%', a.name).replace('~', 'after'), !first) },
  ]
}
const film = (name: string, value: string): Fact => ({ name, group: '', value })
const hits = [film('Sholay', '1975'), film('Dilwale Dulhania Le Jayenge', '1995'), film('Lagaan', '2001'), film('3 Idiots', '2009'), film('Mughal-e-Azam', '1960'), film('Hum Aapke Hain Koun', '1994'), film('Dangal', '2016')]
const people = [film('Shah Rukh Khan', '1965'), film('Amitabh Bachchan', '1942'), film('Sachin Tendulkar', '1973'), film('Priyanka Chopra', '1982'), film('Virat Kohli', '1988'), film('Hrithik Roshan', '1974')]
const shows = [film('the first season of KBC', '2000'), film('Taarak Mehta Ka Ooltah Chashmah', '2008'), film('CID', '1998')]

/** Forms that ask something new, and plain rewordings to fall back on. */
function forms(m: Fact & { type: string }, q: string[]): { twists: (() => Entry | undefined)[], plain: string[], level: Level } {
  const { name: n, group: g, value: v } = m, wrong = q.slice(2)
  switch (m.type) {
    case 'filmYear': return { level: 'hard',
      twists: timeline('filmYear', m, {
        before: [`Which of these ${g} films reached cinemas before ${n}?`, `${n} was not first. Which ${g} film here is older?`, `Pick the film that had already released when ${n} came out.`],
        after: [`Which of these ${g} films came out after ${n}?`, `${n} released first. Which ${g} film here followed it?`, `If you watched ${n} in its opening week, which film was still to come?`],
        order: [`Line up ${n} and three more by release, oldest first`, `${n} and friends: put these ${g} films in release order`],
        in: [`Which ${g} film lit up cinemas in ${v}?`, `Rewind to ${v}. Which of these ${g} films was new?`, `It is ${v} and you want a new ${g} film. Which one is showing?`, `Spot the ${v} release among these ${g} films.`],
        tf: [`${n} reached cinemas ~ %.`, `The ${g} film ${n} came out ~ %.`] }, hits),
      plain: [`${n} hit cinemas in which year?`, `When did ${g} audiences first get to see ${n}?`, `Take a guess: what year did ${n} come out?`, `Which year belongs to the ${g} film ${n}?`, `Pin the year: ${n}, a ${g} film.`, `Tickets for ${n} first went on sale in which year?`, `${n} is a ${g} film from which year?`] }
    case 'director': return { level: 'medium', twists: [
      () => choice('medium', pick([`${v} directed which of these ${g} films?`, `Which of these ${g} films is ${v}'s work?`, `One of these ${g} films was made by ${v}. Which?`, `Pick the ${v} film.`, `Fans of ${v} will spot it: which film here is theirs?`]), names([m, ...(some('director', 3, f => f.group === g && f.value !== v) ?? [])])),
      () => { const mates = pools.director.filter(f => f.value === v && f.name !== n), odd = some('director', 1, f => f.group === g && f.value !== v)
        return mates.length >= 2 && odd ? choice('hard', `${n} and two others here are ${v} films. Which is the odd one out?`, [odd[0].name, n, mates[0].name, mates[1].name]) : undefined },
      () => { const no = rand() < .5; return judge('medium', pick([`${n} was directed by ${no ? pick(wrong) : v}.`, `${no ? pick(wrong) : v} called the shots on the ${g} film ${n}.`]), !no) },
    ], plain: [`Who called action on ${n}?`, `${n}: whose film is it?`, `Name the director behind the ${g} film ${n}.`, `Who sat in the director's chair for ${n}?`, `The ${g} film ${n} was directed by whom?`, `Which filmmaker gave us ${n}?`, `Whose name follows "Directed by" in ${n}?`] }
    case 'language': return { level: 'easy', twists: [
      () => { const same = some2(v, n, 3), odd = single.language.has(n) ? other(v) : undefined; return same && odd ? choice('medium', pick([`Three of these films share a language with ${n}. Which one does not?`, `${n} fits with three of these by language. Find the outsider.`]), [odd, ...same]) : undefined },
      () => { const no = rand() < .5, l = no ? pick(wrong) : v; return judge('easy', pick([`${n} is a ${l} film.`, `You would hear ${l} in the original version of ${n}.`]), !no) },
    ], plain: [`${n}: which language was it made in?`, `Which language would you hear in the original ${n}?`, `Playing ${n} without a dub. Which language is it?`, `Which film industry made ${n}? Pick its language.`, `The cast of ${n} speaks which language?`, `In which language is ${n}, before any dubbing?`] }
    case 'bornYear': return { level: 'hard',
      twists: timeline('bornYear', m, {
        before: [`Who here is older than ${n}?`, `One of these was born before ${n}. Who?`, `${n} would call which of these a senior by age?`],
        after: [`Who here is younger than ${n}?`, `One of these was born after ${n}. Who?`, `${n} was born first. Who came along later?`],
        order: [`Line up ${n} and three others by birth, eldest first`, `Eldest to youngest: ${n} and company`],
        in: [`Who among these was born in ${v}?`, `Which of these names is a ${v} baby?`, `One birth certificate here says ${v}. Whose?`],
        tf: [`${n} was born ~ %.`, `By birth year, ${n} comes ~ %.`] }, people),
      plain: [`${n}'s birth year is which of these?`, `Guess the birth year: ${n}.`, `Which year was ${n} born?`, `${n} arrived in the world in which year?`, `Pick the year on ${n}'s birth certificate.`] }
    case 'bornCity': return { level: 'medium', twists: [
      () => choice('medium', pick([`Which of these names was born in ${v}?`, `${v} is the birthplace of which of these?`, `Who here can call ${v} their birthplace?`, `One of these was born in ${v}. Who?`]), names([m, ...(some('bornCity', 3, f => f.value !== v) ?? [])])),
      () => { const no = rand() < .5; return judge('medium', `${n} was born in ${no ? pick(wrong) : v}.`, !no) },
    ], plain: [`${n} was born in which of these places?`, `Where does ${n}'s story begin?`, `Pick the birthplace of ${n}.`, `Which place can claim ${n} as its own by birth?`, `Before the fame, ${n} was born where?`] }
    case 'showYear': return { level: 'hard',
      twists: timeline('showYear', m, {
        before: [`Which of these shows was on air before ${n}?`, `${n} was not first. Which show here is older?`],
        after: [`Which of these shows began after ${n}?`, `${n} started first. Which show came later?`],
        order: [`Line up ${n} and three more shows by start, oldest first`],
        in: [`Remote in hand, it is ${v}. Which show is brand new?`, `Which of these Indian shows began in ${v}?`],
        tf: [`${n} began ~ %.`] }, shows),
      plain: [`Families first tuned in to ${n} in which year?`, `When did ${n} first appear on TV?`, `Guess the debut year of ${n}.`, `${n} started its run in which year?`, `Which year did India meet ${n}?`] }
    case 'book': return { level: 'medium', twists: [
      () => choice('medium', pick([`Which of these books came from ${v}?`, `${v} is the author of which book?`, `On a shelf of ${v} books, which one belongs?`]), names([m, ...(some('book', 3, f => f.value !== v) ?? [])])),
      () => { const no = rand() < .5; return judge('medium', `${no ? pick(wrong) : v} is the author of ${n}.`, !no) },
    ], plain: [`Whose name is on the cover of ${n}?`, `${n} came from whose pen?`, `Name the author of ${n}.`, `Which writer gave us ${n}?`, `You loved ${n}. Whose other books should you look for?`, `Who wrote ${n}?`] }
    case 'state': return { level: 'medium', twists: [
      () => choice('medium', pick([`Which of these is in ${v}?`, `You are in ${v}. Which of these can you visit?`, `Only one of these is found in ${v}. Which?`]), names([m, ...(some('state', 3, f => f.value !== v) ?? [])])?.map(s => s?.replace(/^the /, 'The '))),
      () => { const no = rand() < .5; return judge('easy', `To visit ${n}, you would travel to ${no ? pick(wrong) : v}.`, !no) },
    ], plain: [`${n[0].toUpperCase() + n.slice(1)} is in which state?`, `Which state would you travel to for ${n}?`, `Your train is headed to ${n}. Which state is that?`, `Find ${n} on the map. Which state?`] }
    case 'element': return { level: 'medium', twists: [
      () => { const w = some('element', 3, f => f.value !== v); return w && choice('medium', pick([`What is the chemical symbol for ${v}?`, `${v} hides behind which symbol?`]), names([m, ...w])) },
    ], plain: [`${n} on the periodic table is which element?`, `Which element goes by the symbol ${n}?`, `A jar in the lab is labelled ${n}. What is inside?`, `Crack the symbol: ${n} stands for what?`] }
    // Keep the exact date: presidents usually change in late July, so the month alone is ambiguous.
    case 'office': return { level: 'hard', twists: [], plain: [`Rewind to 1 July ${n}. Who is India's ${g}?`, `India's ${g} on 1 July ${n} was who?`, `The date is 1 July ${n}. Name the ${g} of India.`, `A newspaper dated 1 July ${n} mentions India's ${g}. Who is it?`, `On 1 July ${n}, whose nameplate read ${g} of India?`] }
    case 'company': return { level: 'hard', twists: [
      () => choice('hard', `${v} was behind which of these shows?`, names([m, ...(some('company', 3, f => f.value !== v) ?? [])])),
    ], plain: [`Superfans only: who made the show ${n}?`, `Look past the cast. Who was behind ${n}?`, `The end credits of ${n} name which maker?`] }
    default: return { level: 'medium', twists: [
      () => choice('medium', `Which show was the brainchild of ${v}?`, names([m, ...(some('creator', 3, f => f.value !== v) ?? [])])),
    ], plain: [`Whose idea was the show ${n}?`, `Who dreamed up ${n}?`, `${n} was created by whom?`] }
  }
}
const some2 = (lang: string, not: string, n: number) => some3(n, f => f.value === lang && f.name !== not)
function some3(n: number, ok: (f: Fact) => boolean) {
  const out: string[] = []
  for (let i = 0; i < 900 && out.length < n; i++) { const f = pick(pools.language); if (f.name.length <= 40 && ok(f) && !out.includes(f.name) && languageOf(f.name) === f.value) out.push(f.name) }
  return out.length === n ? out : undefined
}
const other = (lang: string) => some3(1, f => f.value !== lang)?.[0]

const used = new Set<string>()
for (const { d } of packs) for (const q of d.questions) if (!match(q)) used.add(entryKey(q))
const tally: Record<string, number> = {}, kinds: Record<string, number> = {}, samples: string[] = []
let kept = 0
for (const pack of packs) {
  let changed = false
  const small = pack.d.questions.length < 60 // keep enough four-option questions for a full match
  pack.d.questions = pack.d.questions.map((q: any) => {
    const m = match(q)
    if (!m) return q
    seed = Bun.hash.crc32(q[0]) | 0
    const { twists, plain, level } = forms(m, q)
    const tries: (() => Entry | undefined)[] = [
      ...(rand() < .6 ? [...twists].sort(() => rand() - .5) : []),
      ...[...plain].sort(() => rand() - .5).map(p => () => choice(level, p, q.slice(1))), ...twists]
    for (const make of tries) {
      const e = make()
      if (!e || used.has(entryKey(e)) || (small && (e as any).kind !== 'choice')) continue
      try { validateEntry(e, new Set()) } catch { continue }
      used.add(entryKey(e)); changed = true
      tally[m.type] = (tally[m.type] ?? 0) + 1; kinds[(e as any).kind] = (kinds[(e as any).kind] ?? 0) + 1
      if (rand() < .004) samples.push(JSON.stringify(e))
      return e
    }
    used.add(entryKey(q)); kept++
    return q
  })
  if (changed && process.argv.includes('--write')) writeFileSync(join(live, pack.f), JSON.stringify(pack.d, null, 2) + '\n')
}
console.log(tally, kinds, 'unchanged', kept)
console.log(samples.slice(0, 45).join('\n'))
