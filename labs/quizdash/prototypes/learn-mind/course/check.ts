// Checks a unit against the app's own rules and the course brief: bun check.ts 2
import {check} from '../../../scripts/learn'
const n=process.argv[2],u=JSON.parse(await Bun.file(import.meta.dir+`/unit${n}.json`).text()),bad:string[]=[]
const say=(id:string,m:string)=>bad.push(id+': '+m)
try{check([{id:'mind',title:'How Your Mind Tricks You',units:[u]}] as any)}catch(e){say('app rules',(e as Error).message)}
if(u.id!=='mind'+n)say(u.id,'unit id');if(u.steps.length!==6)say(u.id,'needs 6 lessons')
for(const f of ['promise','place'])if(!u[f])say(u.id,'missing '+f)
let longest=0,choices=0,sourced=0,all=0;const urls=new Set<string>(),seen=new Map<string,string>(),kinds:Record<string,number>={},levels:Record<string,number>={}
const cap=(id:string,f:string,v:any,m:number)=>{if(typeof v!=='string'||!v.trim())say(id,'missing '+f);else{if([...v].length>m)say(id,`${f} is ${[...v].length} characters, limit ${m}`);if(/[—<>"]|(^|\s)'|'/.test(v))say(id,f+' has an em dash, straight quote or angle bracket')}}
for(const s of u.steps){
  cap(s.id,'title',s.title,34);cap(s.id,'idea',s.idea,90);cap(s.id,'scene',s.scene,170);cap(s.id,'try',s.try,140)
  for(const f of ['kind','setup','reveal','caught','notcaught'])cap(s.id,'trick.'+f,s.trick?.[f],600)
  cap(s.id,'explain.text',s.explain?.text,320);cap(s.id,'explain.picture',s.explain?.picture,600);cap(s.id,'study.text',s.study?.text,320)
  if(!s.study?.sources?.length&&s.number!==6)say(s.id,'study needs a source');for(const x of s.study?.sources??[])urls.add(x.url)
  const qs=[...s.play,...s.reserve];qs.forEach((q:any,i:number)=>{
    all++;kinds[q.kind]=(kinds[q.kind]??0)+1;levels[q.level]=(levels[q.level]??0)+1
    if(q.id!==`${s.id}.${i+1}`)say(q.id,`should be ${s.id}.${i+1}`)
    cap(q.id,'prompt',q.prompt,150);cap(q.id,'why',q.why,190)
    if(seen.has(q.prompt))say(q.id,'same prompt as '+seen.get(q.prompt));seen.set(q.prompt,q.id)
    if(q.sources?.length)sourced++;for(const x of q.sources??[])urls.add(x.url)
    if(q.kind==='choice'||q.kind==='picture'){choices++;q.options.forEach((o:string)=>cap(q.id,'option',o,48));const L=q.options.map((o:string)=>o.length);if(L[0]>Math.max(...L.slice(1)))longest++
      if(q.wrong?.length!==3)say(q.id,'needs 3 wrong-option reasons');else q.wrong.forEach((w:string)=>cap(q.id,'wrong',w,110))}
    if(q.kind==='estimate'&&(q.answer-q.min)%q.step)say(q.id,'answer is not on a step')
    if(i&&q.kind!=='choice'&&q.kind===qs[i-1].kind)say(q.id,'same kind twice in a row')
  })
}
if(longest/choices>.27)say(u.id,`right option is the longest in ${longest} of ${choices}; keep it to a quarter`)
console.log(`${all} questions, ${sourced} sourced, ${urls.size} links, right option longest ${longest}/${choices}`,kinds,levels)
if(bad.length){console.log(bad.join('\n'));process.exit(1)}console.log('Passed')
