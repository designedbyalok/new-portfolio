// Validate before writing either side. Draft checks never change the playable catalog.
import {readdir, writeFile, readFile, stat, mkdir,copyFile} from 'node:fs/promises'
import {PROTOCOL, MIN_PROTOCOL} from '../src/protocol'
import {join, resolve} from 'node:path'
import type {Difficulty} from '../src/difficulty'
import {strict as assert} from 'node:assert'
import {checkEvidence,digest,evidence} from './evidence'

const root = resolve(import.meta.dir,'..')
export type Entry = string[]
  | {kind?: undefined, prompt:string, options:string[], image:string, alt:string, level?:Difficulty}
  | {kind:'choice', prompt:string, options:string[], level?:Difficulty}
  | {kind:'truefalse', prompt:string, answer:boolean, level?:Difficulty}
  | {kind:'estimate', prompt:string, answer:number, min:number, max:number, step?:number, unit?:string, tolerance?:number, level?:Difficulty}
  | {kind:'order', prompt:string, items:string[], labels?:[string,string], level?:Difficulty}
export interface Pack {
  id:string, title:string, category:string, order?:number, color:string, cover:string, credit:string,
  intro:string, examples:[string,string][], sources?:string[], questions:Entry[],
  landscape?:boolean, spoilers?:boolean, community?:boolean, keywords?:string[]
}
function text(value:unknown) {
  return typeof value==='string' && value.trim() && !/[<>\u2014\x00-\x1f]/.test(value)
}
export async function coverPath(file:string,draft?:string) {
  assert(/^art\/[a-z0-9/-]+\.(webp|png|jpg)$/.test(file),'Expected a local art file')
  if(draft && await Bun.file(join(resolve(draft),file)).exists()) return join(resolve(draft),file)
  return join(root,'public',file)
}
async function art(file:string,draft?:string) {
  assert((await stat(await coverPath(file,draft))).size>0,'Empty art file')
}
/** What makes two entries the same question: the wording without punctuation, or the picture. */
export function entryKey(entry:Entry):string {
  if (!Array.isArray(entry) && !entry.kind) return (entry as any).image
  return (Array.isArray(entry) ? entry[0] : entry.prompt).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')
}
export function validateEntry(entry:Entry, seen:Set<string>) {
  const prompt = Array.isArray(entry) ? entry[0] : entry.prompt
  assert(text(prompt) && prompt.length<=140,'Invalid or long prompt')
  const level = (entry as {level?:string}).level
  assert(level===undefined || ['easy','medium','hard'].includes(level),'Unknown level: '+prompt)
  const seconds = (entry as {seconds?:number}).seconds
  assert(seconds===undefined || Number.isInteger(seconds) && seconds>=10 && seconds<=35,'Seconds must be 10 to 35: '+prompt)
  const key = entryKey(entry)
  assert(!seen.has(key),'Duplicate question: '+key)
  seen.add(key)
  if (!Array.isArray(entry) && entry.kind === 'truefalse') {
    assert(typeof entry.answer === 'boolean','True or false needs a boolean answer: '+prompt)
    return
  }
  if (!Array.isArray(entry) && entry.kind === 'estimate') {
    const {answer, min, max, step = 1, tolerance = 0} = entry
    assert([answer, min, max, step, tolerance].every(n => typeof n === 'number' && Number.isFinite(n)),'Estimate needs numbers: '+prompt)
    assert(min < max && answer >= min && answer <= max && step > 0 && tolerance >= 0,'Estimate range must contain the answer: '+prompt)
    assert(Number.isInteger(Math.round((answer - min) / step * 1e6) / 1e6),'Answer must land on a slider step: '+prompt)
    assert((max - min) / step <= 2000,'Slider has too many steps: '+prompt)
    if (entry.unit !== undefined) assert(entry.unit.length <= 8,'Short unit only: '+prompt)
    // The slider starts in the middle; the answer must not sit there.
    const start = min + Math.round((max - min) / 2 / step) * step
    assert(Math.abs(answer - start) > Math.max(tolerance, step) * 2,'Answer is too close to where the slider starts: '+prompt)
    return
  }
  if (!Array.isArray(entry) && entry.kind === 'order') {
    assert(entry.items.length >= 3 && entry.items.length <= 5 && entry.items.every(s => text(s) && s.length <= 40),'Order needs 3 to 5 short items: '+prompt)
    assert(new Set(entry.items.map(s => s.toLowerCase())).size === entry.items.length,'Repeated item: '+prompt)
    if (entry.labels) assert(entry.labels.length === 2 && entry.labels.every(text),'Two labels: '+prompt)
    return
  }
  const options = Array.isArray(entry) ? entry.slice(1) : entry.options
  assert(options.length===4 && options.every(s=>text(s) && s.length<=55),'Need four short answers: '+prompt)
  assert(new Set(options.map(s=>s.trim().toLowerCase())).size===4,'Repeated option: '+prompt)
  if(!Array.isArray(entry) && !entry.kind) assert(text(entry.alt) && text(entry.image),'Missing picture or description')
}
const previous = new Set(['geography','movies','sports','science','music','history','gaming','nature','space'])
export async function readPacks(folder:string) {
  const names=(await readdir(folder)).filter(f=>f.endsWith('.json')).sort()
  return Promise.all(names.map(async file=>{
    const data=JSON.parse(await readFile(join(folder,file),'utf8'))
    assert(file===(data.extends??data.id)+'.json','Filename must match quiz ID: '+file)
    return data
  }))
}
export async function library(draft?:string) {
  let packs: Pack[] = await readPacks(join(root,'content/live'))
  // Reconstruct the pre-release catalog for a partially published review.
  // Grouped quizzes can put an approved item in a different pack or in the guide.
  if(draft) {
    const record=Bun.file(join(resolve(draft),'sources/release.json'))
    if(await record.exists()){
      const {entries,newTopics}=await record.json()
      const {verification}=await evidence(resolve(draft))
      const released=new Set<string>()
      for(const [rid,[id,field,hash]] of Object.entries<[string,string,string]>(entries)){
        assert(verification[rid]?.status==='checked','Unverified release item '+rid)
        released.add([id,field,hash].join('/'))
      }
      for(const p of packs)for(const field of ['questions','examples'] as const){
        const keep=(entry:unknown)=>!released.delete([p.id,field,digest(JSON.stringify(entry))].join('/'))
        if(field==='questions')p.questions=p.questions.filter(keep)
        else p.examples=p.examples.filter(keep)
      }
      assert(!released.size,'Released item changed. Reconcile the review manifest.')
      packs=packs.filter(p=>!newTopics.includes(p.id))
    }
  }
  const ids = new Set(packs.map(p=>p.id))
  if (draft) {
    const files=await readPacks(resolve(draft))
    assert(files.length,'Empty draft folder')
    await checkEvidence(resolve(draft),files)
    for(const p of files) {
      assert(p.sources?.length && p.sources.every((s:string)=>new URL(s).protocol==='https:'),'Provide source links')
      if(p.extends) {
        const base=packs.find(q=>q.id===p.extends)
        assert(base && ids.has(p.extends),'Unknown target')
        assert(p.questions.length>=10,'Add at least ten questions')
        base.questions.push(...p.questions)
      } else {
        assert(!ids.has(p.id),'ID already in use')
        assert(text(p.coverConcept)||p.cover,'Describe the cover')
        packs.push(p)
      }
    }
  }
  const seen=new Set<string>()
  for (const p of packs) {
    assert(/^[a-z][a-z0-9-]*$/.test(p.id) && !['mixed','constructor'].includes(p.id),'Invalid id')
    assert([p.title,p.category,p.intro].every(text) && !/["&:]/.test(p.category+p.title),'Invalid display fields: '+p.id)
    assert(/^#[0-9a-f]{6}$/i.test(p.color) && p.title.length<=32,'Check title/color: '+p.id)
    assert(p.examples.length>=2 && p.examples.every(e=>e.length===2 && e.every(text)),'Add at least two warm-ups')
    if (!previous.has(p.id) || p.sources) assert(p.sources?.length && p.sources.every(s=>new URL(s).protocol==='https:'),'Missing sources')
    assert(!['All','Saved'].includes(p.category),'Reserved category')
    assert(typeof p.id==='string' && p.category.length<=32,'Check ID and category')
    for (const flag of [p.spoilers,p.landscape]) assert(flag===undefined || typeof flag==='boolean','Invalid display flag')
    if(!draft || ids.has(p.id) || p.cover) {
      await art(p.cover,ids.has(p.id)?undefined:draft)
      assert(text(p.credit),'Record cover provenance')
    }
    assert(p.questions.length>=20,'Need at least 20 questions in '+p.id)
    assert(p.questions.filter(q=>Array.isArray(q)||!q.kind||q.kind==='choice').length>=20,'Need 20 classic questions in '+p.id)
    for (const entry of p.questions) {
      validateEntry(entry,seen)
      if(!Array.isArray(entry) && !entry.kind) await art(entry.image)
    }
  }
  return packs.sort((a,b)=>(a.order??500)-(b.order??500)||a.title.localeCompare(b.title))
}

// The native apps read this file and cache it. It never contains answers.
// version changes only when the published library changes, so apps can skip downloads.
export function appCatalog(packs:Pack[]) {
  const quizzes=packs.map(({id,title,category,color,cover,landscape,spoilers,intro,examples,questions})=>
    ({id,title,category,color,cover,landscape:!!landscape,spoilers:!!spoilers,intro,examples,
      count:questions.length,visual:questions.some(q=>!Array.isArray(q) && !q.kind)}))
  const categories=[...new Set(quizzes.map(q=>q.category))]
  const version=new Bun.CryptoHasher('sha256').update(JSON.stringify(quizzes)).digest('hex').slice(0,16)
  return {schema:1,version,protocol:PROTOCOL,minProtocol:MIN_PROTOCOL,categories,quizzes}
}
async function writeCatalog(packs:Pack[]) {
  await mkdir(join(root,'public/content/v1'),{recursive:true})
  const json=JSON.stringify(appCatalog(packs))+'\n'
  await writeFile(join(root,'public/content/v1/catalog.json'),json)
  // The iOS app ships this snapshot so the first launch needs no network.
  await writeFile(join(root,'ios/Quizdash/Resources/catalog.json'),json)
  for(const {cover} of packs){
    const dest=join(root,'ios/Quizdash/Resources/Art',cover.slice(4))
    await mkdir(join(dest,'..'),{recursive:true})
    await copyFile(join(root,'public',cover),dest)
  }
  const {pictures}=JSON.parse(await readFile(join(root,'content/noto-art.json'),'utf8'))
  for(const name of Object.keys(pictures)) await copyFile(join(root,'public/art/category-'+name+'.webp'),join(root,'ios/Quizdash/Resources/Art/category-'+name+'.webp'))
}

if (import.meta.main) {
  const check=process.argv[2]==='--draft'
  const draft=process.argv[check?3:2]
  if(check) assert(draft,'Provide a draft directory')
  const packs=await library(draft)
  if (!draft) {
    const index=packs.map(({id},i)=>`import p${i} from '../content/live/${id}.json'`).join('\n')
    const items=packs.map((_,i)=>'p'+i)
    await writeFile(join(root,'src/packs.ts'),`// Generated by scripts/library.ts, for the site build only. The game reads questions from the database.
${index}
export const packs = [${items.join(', ')}]
`)
    const publicData=packs.map(({id,title,category,color,cover,landscape,spoilers,keywords,questions})=>
      ({id,title,category,color,cover,landscape,spoilers,keywords,count:questions.length,visual:questions.some(q=>!Array.isArray(q) && !q.kind)}))
    await writeFile(join(root,'public/catalog.js'),'// Generated from the approved library.\nexport const catalog = '+JSON.stringify(publicData,null,2)+'\n')
    await writeCatalog(packs)
  }
  console.log(draft?'Draft checked without publishing.':'Catalog built.',packs.length,'quizzes,',packs.reduce((n,p)=>n+p.questions.length,0),'questions')
}
