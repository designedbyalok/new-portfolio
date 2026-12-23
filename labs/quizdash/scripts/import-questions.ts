// bun run import:questions YYYY-MM-DD [count per quiz]
// Always write a private, new batch. Never modify published questions.
import {readdir,mkdir,rename,writeFile,mkdtemp,realpath} from 'node:fs/promises'
import {join} from 'node:path'
import {strict as assert} from 'node:assert'
import {library,readPacks} from './library'
import {candidate,Seen,loadSources,urls,license,refs,key,type Candidate} from './question-sources'
import {topics} from './import-topics'
import {omit,edits,editPrompt} from './question-edits'

const base=join(import.meta.dir,'../content/drafts')
const tones=['#ffa66b','#7adeca','#ff85a3','#90caff','#a5e281','#f9bc61','#ab9cff']
const loc=(c:{source:number,line:number})=>c.source+'-'+c.line
function priority(c:Candidate){
  // Prefer short self-contained prompts and options. Keep a mix of difficulty.
  return (c.source===0?8:0)+(c.prompt.length<=85?4:0)+(c.prompt.length>=30?2:0)+
    (c.difficulty==='easy'?3:c.difficulty==='medium'?2:0)+(edits[loc(c)]?20:0)-
    (/\b(?:not|except|never|least|incorrect|false)\b/i.test(c.prompt)?3:0)-
    (/\b(?:most|first|only|last|best|largest|smallest|highest|longest)\b/i.test(c.prompt)?2:0)
}
function valid(topic:string,c:Candidate){
  if(omit.has(loc(c))||/\b(?:deez nuts|satirical candidate|crap|piss|incest|genocide|terrorist|terrorism|homosexual|tobacco|drugs?|sperm|erection|penises|butt|nazis?|hitler|profanity|hentai|boob|bastard|ass|gestapo|gore|slaves?|slavery|killed|victims|assassinated|assassination|massacre|murdered|murder|killer|poop|wife beating|brutal|deadliest|bloodiest|executed|fart|violent death|sexual|drugged|anatomical term|testicles?|naked|stupid|dumbest|oral|hell|steroids|drunk|retarded)\b/i.test([c.prompt,...c.choices].join(' ')))return false
  if(/\b(?:you think|till date|record for|of all[- ]time|has won the most|more than any|all-time|all time|highest.grossing|best.selling|best selling|has never|has yet|how many times has|which of these is true|the image|shown here|which episode is this|what show is this|complete the|these lyrics|what comes next|finish the|the quote|says this|how many children|how many players have)\b/i.test(c.prompt))return false
  if(topic==='directors')return /who direct|director (?:of|behind|directed)|directed by (?:who|which)|what director|which director/i.test(c.prompt)
  if(topic==='albums')return /(?:who|artist|group|singer|band|whose)/i.test(c.prompt)
  if(topic==='space')return !/film|movie|war[s]?|sport|state|song|won|band|space shuttle challenger|newspaper|tv |space between/i.test(c.prompt)
  if(topic==='presidents')return !/president of (?!the united states|the u\.?s|america)|vice president of (?!the united)|president in |president was (?:born in|elected in) \d|president (?:of|for) [a-z]+ (?:university|association)|president.*(?:France|Korea|Yugoslavia|Haiti|Egypt|Syria|Bangladesh|Guatemala|China|European|African)|company|foundation|club |minister|fifa|olympic|cartoon|TV |film|band|corporation|episode/i.test(c.prompt)
  if(topic==='world-leaders')return !/team|album|song|band|movie|film|scout|cartoon|characters?|series|game|fictional|first name of the leader/i.test(c.prompt)
  if(topic==='capitals')return /^what is the capital (?:city )?of [a-z .'-]+\?$/i.test(c.prompt)
  return true
}
export async function build(date:string,limit:number){
  assert(/^\d{4}-\d\d-\d\d$/.test(date)&&new Date(date).toISOString().slice(0,10)===date,'Use YYYY-MM-DD')
  assert(Number.isInteger(limit)&&limit>=20&&limit<=100,'Choose 20 to 100 classic questions per new quiz')
  const live=await library(), seen=new Seen(),published=new Set(live.map(p=>p.id))
  const pending=new Set<string>()
  const initial=live.reduce((n,p)=>n+p.questions.length,0)
  await mkdir(base,{recursive:true})
  const folders=await readdir(base,{withFileTypes:true})
  assert(!folders.some(f=>f.name===date),'Batch exists. Use a fresh date.')
  // Even when an editor rewrites a question, don't import the same source line a second time.
  const reserved=new Set<string>()
  const drafts=await Promise.all(folders.filter(f=>f.isDirectory()&&/^\d{4}-\d\d-\d\d$/.test(f.name)).map(async f=>{
    const dir=join(base,f.name)
    const index=Bun.file(join(dir,'sources/attribution.json'))
    if(await index.exists()){
      const manifest=await index.json()
      for(const topic of Object.values<any>(manifest.topics)){
        for(const ref of [...topic.warmups,...topic.questions]){
          reserved.add(manifest.sources[ref.source]+'#L'+ref.line)
        }
      }
    }
    return readPacks(dir)
  }))
  for(const p of [...live,...drafts.flat()]){
    if(p.id&&!published.has(p.id))pending.add(p.id)
    for(const q of p.questions)seen.add(Array.isArray(q)?q[0]:q.prompt,Array.isArray(q)?q[1]:q.options?.[0]??'')
    for(const [prompt,right] of p.examples??[])seen.add(prompt,right)
  }
  const raw=await loadSources()
  const changed=new Set<string>()
  const pool=raw.filter(row=>!reserved.has(urls[row.source]+'#L'+row.line)).map(row=>{
    const original=row.prompt
    row.prompt=editPrompt(loc(row),row.prompt)
    if(original!==row.prompt)changed.add(loc(row))
    return candidate(row)
  }).filter((c):c is Candidate=>!!c)
    .sort((a,b)=>priority(b)-priority(a)||Bun.hash.crc32(a.prompt)-Bun.hash.crc32(b.prompt))
  const assigned=new Map<string,Candidate[]>()
  for(const c of pool){
    const t=topics.find(t=>t.group.test(c.group)&&t.match.test(c.prompt)&&!t.skip?.test(c.prompt))
    if(!t||!valid(t.id,c))continue
    if(!assigned.has(t.id))assigned.set(t.id,[])
    assigned.get(t.id)!.push(c)
  }
  const files=new Map<string,string>()
  const manifest:any={date,license,attribution:'Open Trivia Database contributors via lipschultz/open-trivia-dataset and uberspot/OpenTriviaQA contributors. Selected, decoded, copyedited, regrouped and reformatted for Quizdash. Imported questions and adaptations are shared under CC BY-SA 4.0.',sources:urls,topics:{}}
  const explain=(c:Candidate)=>({prompt:c.prompt,source:c.source,line:c.line,reviewId:loc(c),difficulty:c.difficulty??null,edited:changed.has(loc(c))})
  let count=0,added=0,extended=0
  for(const [i,rule] of topics.entries()){
    if(pending.has(rule.id))continue
    // After a new topic is approved, future imports can extend it in place.
    const t=published.has(rule.id)?{...rule,title:undefined}:rule
    if(!t.title&&!published.has(t.id))continue
    const matches=assigned.get(t.id)??[]
    const selected:Candidate[]=[], answers=new Map<string,number>(),used=new Seen()
    let classic=0,tf=0
    for(const c of matches){
      const isBool=!Array.isArray(c.entry)
      if(isBool?tf>=Math.min(4,Math.floor(limit/6)):classic>=(t.title?limit+2:Math.ceil(limit*.75)))continue
      const id=key(c.right)
      if(!isBool&&(answers.get(id)??0)>=(t.title?2:1))continue
      if(seen.has(c)||used.has(c))continue
      used.add(c.prompt,c.right)
      answers.set(id,(answers.get(id)??0)+1)
      selected.push(c)
      isBool?tf++:classic++
    }
    const min=t.title?20:10
    if(classic<min){console.log('Held back',t.id,classic);continue}
    // Give warm-ups their own questions. Never expose a timed answer on a public guide.
    const standalone=selected.filter(c=>Array.isArray(c.entry)&&!/\b(?:following|these|below|which of|not|except|these|listed|options|both|doesn.t|none|one of|which option)\b/i.test(c.prompt))
    const warmups=t.title?standalone.filter((c,i)=>!i||key(c.right)!==key(standalone[0].right)).slice(0,2):[]
    if(t.title&&(classic<22||warmups.length<2)){console.log('Needs more warm-ups',t.id,classic);continue}
    const timed=selected.filter(c=>!warmups.includes(c))
    for(const c of selected)seen.add(c.prompt,c.right)
    const sources=[...new Set(selected.map(c=>urls[c.source]))]
    if(selected.some(c=>!c.source))sources.push('https://opentdb.com/api_config.php')
    const data=t.title?{id:t.id,title:t.title,category:t.category,color:tones[i%tones.length],intro:t.intro,
      coverConcept:'Illustrate '+t.symbol+'. Use a single focal point, a soft rim light and clear space along the lower edge.',
      ...(t.category==='TV shows'||['star-wars','bond'].includes(t.id)?{spoilers:true,landscape:true}:{}),
      examples:warmups.map(c=>[c.prompt,c.right])}:{extends:t.id}
    const questions=timed.map(c=>c.entry)
    manifest.topics[t.id]={warmups:warmups.map(explain),questions:timed.map(explain)}
    files.set(t.id+'.json',JSON.stringify({...data,sources,questions},null,2)+'\n')
    count+=timed.length
    t.title?added++:extended++
    console.log(t.id,timed.length)
  }
  assert(count,'No eligible topics')
  const out=await mkdtemp(join(await realpath(base),'.import-'))
  await mkdir(join(out,'sources'))
  for(const [name,data] of files)await writeFile(join(out,name),data)
  const all=await library(out)
  assert(all.length===live.length+added&&all.reduce((n,p)=>n+p.questions.length,0)===initial+count)
  await writeFile(join(out,'sources/attribution.json'),JSON.stringify(manifest,null,2)+'\n')
  const sourceLines=urls.map((s,i)=>'- ['+refs[i].file+']('+s+')').join('\n')
  await writeFile(join(out,'SOURCES.md'),`# Quizdash review for ${date}

This private batch adds ${count} timed questions across ${added} new quizzes and ${extended} existing quizzes. It has not been published.

${manifest.attribution} [License](${license}) · [Open Trivia DB terms](https://opentdb.com/api_config.php)

## Evidence

Each entry in [the source index](sources/attribution.json) records the imported prompt, file and line for the named quiz. The review page matches prompts by text so reordering rows preserves their links. Update the index if editing a prompt. Its source number indexes the zero-based sources array. The line points to the source prompt and adjacent answer choices. The two warm-ups are separate. The pinned files below are community answer keys, not independent verification. The snapshots are dated December 2025 for Open Trivia DB and May 2026 for OpenTriviaQA. Treat claims about records, office holders, rankings and game versions as time-sensitive.

${sourceLines}

## Before approval

Check each answer, spelling, ambiguity, time sensitivity, category and spoiler status. Review the licensing and provenance of any selected material. Hold anything uncertain. Replace cover concepts with cleared artwork. Keep the attribution, license link, change notice and per-question records with imported content, including in both clients and on any guide that shows warm-ups. Keep answer keys private. Do not treat automated checks as fact verification.
`)
  await rename(out,join(base,date))
  console.log({parsed:raw.length,eligible:pool.length,added,extended,count,total:initial+count})
}
if(import.meta.main)await build(process.argv[2],Number(process.argv[3]??32))
