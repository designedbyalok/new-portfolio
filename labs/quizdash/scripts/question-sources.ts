// Editorial tools only. No remote requests or answer keys in either game client.
import {decodeHTML} from 'entities'
import {join} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import {validateEntry,type Entry} from './library'

export const license='https://creativecommons.org/licenses/by-sa/4.0/'
export const sourceDir=join(import.meta.dir,'../.data/question-sources')
const mirror='lipschultz/open-trivia-dataset'
const qa='uberspot/OpenTriviaQA'
const sha={mirror:'77d8e3cb5c8e264d50220eee75cfe08d233b1910',qa:'dcc1cdf36c2985ed5c849d1f2265c5041ffcdfb9'}
const files=['television','movies','music','sports','geography','history','animals','world','science-technology','video-games']
export const refs=[
  {name:'opentdb.json',repo:mirror,rev:sha.mirror,file:'data/all_questions.json'},
  ...files.map(f=>({name:'qa-'+f,repo:qa,rev:sha.qa,file:'categories/'+f}))
]
const checksums:Record<string,string>={
  "opentdb.json": "40aae7eab2644d73e9f97b164499cc98ca4f8226e03a2991469e4a5bef7caaba",
  "qa-animals": "53b0dbac5d70b232e5d2c9ea0f7742807a6b318fc409856daba15b7a87c70585",
  "qa-geography": "aab2381417cb2238b35677a0708113997f3dd644f4ebe61fe13ae75f05e220d8",
  "qa-history": "ecd250a6d8465b61f47ccf36bd5275002e70ffc45faff1a1ca6b7894dbb19e10",
  "qa-movies": "774945aa764551247a81ca50404e869bd09175534eee2ad8f920485f0442b6e8",
  "qa-music": "9a188c1bdb899a48adc4c6f5d7b6ca0f636e6f3f5afea5d7aa7e3456c496272d",
  "qa-science-technology": "50663ee5b9db905914f2706d238a369aa5a354dbe1dbaffa919b619bd4ec123f",
  "qa-sports": "5d8dbb522356780f3b1a3bedea02c27768fe24cb9a8d60c7d70485143cbfcc7a",
  "qa-television": "7be9a10497380733f2edebd3411bb373d6d5b8f8290fb4f21c0dd179c7d5ebff",
  "qa-video-games": "a174159be081b863cc13148e424fb9a65491b355f1abe568e52908718d88f86b",
  "qa-world": "1e8fcb2ca0394c3e6cc532e831a619ddda881e7cdf74515cded26fdce1c3ee19"
}
export const urls=refs.map(x=>`https://github.com/${x.repo}/blob/${x.rev}/${x.file}`)
export type Raw={group:string,source:number,line:number,prompt:string,right:string,choices:string[],difficulty?:string}
export type Candidate=Raw & {entry:Entry,key:string,words:string[]}
export const clean=(s:string)=>decodeHTML(s).normalize('NFC').replace(/[\u00ad\u200b]/gu,'')
  .replace(/[’‘]/gu,"'").replace(/[“”]/gu,'"').replace(/\s+/gu,' ').replace(/ +([?,.!])/gu,'$1').trim()
export const key=(s:string)=>s.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
export const terms=(s:string)=>[...new Set(s.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/['’]s\b/g,'')
  .split(/[^\p{L}\p{N}]+/u).filter(w=>w && !/^(and|in|an?|from|of|on|for|what|which|the|this|is|it|by|at|are|to|that|was|who|where|how|when|did|do|does|its|called|name|his|their|has|as|s|with|these|following|were|be|can|or|would|had|you|will|been|about|her|he|they|into)$/.test(w)))]
export function parseQA(text:string,source:number):Raw[] {
  const rows:Raw[]=[]
  const lines=text.split(/\r?\n/)
  for(let i=0;i<lines.length;i++) {
    if(!lines[i].startsWith('#Q ')||!lines[i+1]?.startsWith('^ ')) continue
    let j=i+2,choices:string[]=[]
    while(j<lines.length && /^[A-Z] /.test(lines[j])) {
      if(lines[j][0]!==String.fromCharCode(65+choices.length)){ choices=[]; break }
      choices.push(lines[j++].slice(2))
    }
    if(!choices.length||lines[j]?.trim()&&!lines[j].startsWith('#Q ')) continue
    rows.push({group:refs[source].name.slice(3),source,line:i+1,prompt:lines[i].slice(3),right:lines[i+1].slice(2),choices})
  }
  return rows
}
export function parseDB(text:string):Raw[] {
  const lines=[...text.matchAll(/^\s*"question":/gm)].map(m=>m.index)
  const rows:Raw[]=[]
  let previous=0,line=1
  for(const [i,q] of JSON.parse(text).entries()){
    line+=text.slice(previous,lines[i]).split('\n').length-1
    previous=lines[i]
    if(typeof q.category!=='string'||!Array.isArray(q.incorrect_answers))continue
    rows.push({group:clean(q.category).replace(/^Entertainment: /,''),source:0,line,
      prompt:q.question,right:q.correct_answer,choices:[q.correct_answer,...q.incorrect_answers],difficulty:q.difficulty})
  }
  return rows
}
export async function loadSources(){
  const rows:Raw[]=[]
  await mkdir(sourceDir,{recursive:true})
  for(const [i,r] of refs.entries()){
    const cache=join(sourceDir,r.rev+'-'+r.name)
    const cached=await Bun.file(cache).exists()
    let bytes:Uint8Array
    if(!cached) {
      const res=await fetch(`https://raw.githubusercontent.com/${r.repo}/${r.rev}/${r.file}`,{signal:AbortSignal.timeout(30000)})
      if(!res.ok)throw Error('Cannot retrieve '+r.name+' ('+res.status+')')
      bytes=new Uint8Array(await res.arrayBuffer())
    }else bytes=await Bun.file(cache).bytes()
    if(new Bun.CryptoHasher('sha256').update(bytes).digest('hex')!==checksums[r.name])
      throw Error('Unexpected source revision or damaged cache for '+r.name)
    if(!cached)await writeFile(cache,bytes)
    const text=new TextDecoder().decode(bytes)
    rows.push(...(i?parseQA(text,i):parseDB(text)))
  }
  return rows
}
// Deliberately conservative. Exclude contextual media, stale superlatives,
// unshufflable choices, mature content, missing keys and long rounds.
const skip=/\b(?:nowadays|topless|has the most|will be released|currently|current|now|today|so far|as of|as at|at present|still|recently|latest|recent|last year|most recent|ever|world record|holds? the record|all time|of all time|this year|this season|up to date|to date|newest|so far|total population|most popular|all (?:of )?(?:these|the above)|none of|both [abcd] and|neither [abcd]|above answers|all four|shown|pictured|photo|photograph|picture|in this image|listen|clip|hear|fill in|missing word|lyrics?|lyricist|lyrics|quoted|quotation|sound bite|audio|see here|screenshot|video below|this song|this sound|this scene|i am|my name|me|my|nude|naked|porn\w*|rape|raped|orgasm|sex\w*|suicid\w*|masturb\w*|erotic|penis|vagina|breasts?|condom|fetish|cocaine|methamphetamine|marijuana|pornography|racist|slut|virginity|asshole|shit|fuck\w*|bitch\w*|nigg\w*|retard\w*|fagg\w*|genital\w*|boobs?|prostitut\w*|corpse|tortur\w*|serial killer|heroin|homicide|molest\w*|miscarriage|underage|abortions?)\b|_{2,}|\.{3}|https?:|[<>|\u2014\uFFFD]|&\w+;|[\u0000-\u001f]/iu
const unsafeChoice=/^(?:all|none|both|neither|never|true|false|unknown|not listed|not given|no answer|[a-d] and [a-d])\b/i
export function candidate(input:Raw):Candidate|undefined {
  if(![input.prompt,input.right,...input.choices].every(v=>typeof v==='string'))return
  const prompt=clean(input.prompt),right=clean(input.right), choices=input.choices.map(clean)
  const bool=choices.length===2&&['true','false'].every(v=>choices.some(s=>s.toLowerCase()===v))
  if(prompt.length<19||prompt.length>114||!choices.includes(right)||skip.test([prompt,...choices].join(' ')))return
  if(new Set(choices.map(key)).size!==choices.length||!choices.every(s=>key(s)&&s.length<=36))return
  if(!bool && (choices.length!==4||choices.some(s=>unsafeChoice.test(s))))return
  if(!bool && !prompt.endsWith('?'))return
  if(bool && (!/[.!]$/.test(prompt)||/\b(?:true or false|true|false)\b/i.test(prompt)))return
  if(/(?:[?!].+\?|[?!]{2}|^["']|^.{0,15}\b(?:I|we)\b|\b(?:whats|whos|wheres|dont|doesnt|didnt|cant|wasnt|isnt|wont|thats|youre|arent|couldnt|hes|shes|theyll)\b)/i.test(prompt))return
  const words=terms(prompt)
  if(words.length<2||choices.reduce((n,s)=>n+s.length,0)+prompt.length>200)return
  if(!bool&&right.length>=4 && (' '+prompt.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ')+' ').includes(' '+right.toLowerCase()+' '))return
  const entry:Entry=bool?{kind:'truefalse',prompt,answer:right.toLowerCase()==='true'}:[prompt,right,...choices.filter(s=>s!==right)]
  try{validateEntry(entry,new Set())}catch{return}
  return {...input,prompt,right,choices,entry,key:key(prompt),words}
}

export class Seen {
  private keys=new Set<string>()
  private capitals=new Set<string>()
  private indexed=new Map<string,Set<string>[]>()
  add(prompt:string,answer:string) {
    if(/\bcapital\b/i.test(prompt)) {
      const match=prompt.match(/has (.+?) as (?:its|the) capital/i)
      if(match)this.capitals.add(key(match[1]))
      if(/capital (?:city )?of/i.test(prompt))this.capitals.add(key(answer.split(',')[0]))
    }
    const words=new Set(terms(prompt))
    this.keys.add(key(prompt))
    this.keys.add([...words].sort().join(' '))
    if(!answer||/^(true|false)$/i.test(answer))return
    const id=key(answer), list=this.indexed.get(id)??[]
    list.push(words)
    this.indexed.set(id,list)
  }
  has(c:Candidate){
    if(/\bcapital (?:city )?of/i.test(c.prompt)&&this.capitals.has(key(c.right)))return true
    if(this.keys.has(c.key)||this.keys.has([...c.words].sort().join(' ')))return true
    return this.indexed.get(key(c.right))?.some(other=>{
      const shared=c.words.filter(w=>other.has(w)).length
      return shared>=2 && shared>=Math.min(other.size,c.words.length)*0.6
    })??false
  }
}
