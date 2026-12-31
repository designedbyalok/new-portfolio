// Checks content/learn/library.json and mind.json, and splits the visible paths into one small file per unit:
//   public/content/learn/v1/index.json     subjects, paths, units and step titles, with a version for each unit
//   public/content/learn/v1/<unit>.json    the steps and questions of one unit
// Learn has no clock, opponents or rankings, so unlike match questions its answers may be public.
import {looks} from '../crayons/detailed/medals.js'
import {pathOf} from '../public/learn.js'
import {mkdir,readdir,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {strict as assert} from 'node:assert'
import {validateEntry} from './library'
import {trickArt} from './trick-art'
import type {Difficulty} from '../src/difficulty'

const root=join(import.meta.dir,'..'),out=join(root,'public/content/learn/v1')
export const PLAY=6, RESERVE=4
const levels=['easy','medium','hard']

type Source={name:string,url:string}
type Raw={id:string,kind:'choice'|'picture'|'truefalse'|'estimate'|'order',level:Difficulty,prompt:string,why:string,sources:Source[],[field:string]:any}
/** A course taught through tricks (mind.json) also has these. `opening` replaces the scene when the trick is played. */
type Extras={opening?:string,explain?:string,study?:{text:string,sources:Source[]},try?:string}
type RawStep={id:string,number:number,title:string,idea:string,scene:string,play:Raw[],reserve:Raw[]}&Extras
type RawUnit={id:string,number:number,title:string,steps:RawStep[]}
export type RawPath={id:string,title:string,units:RawUnit[]}

/** A question in the same shape as a match pack's entry, plus what only Learn has. The right option is still first. */
export type LearnQuestion={id:string,kind:'choice'|'truefalse'|'estimate'|'order',level:Difficulty,prompt:string,why:string,sources:Source[],[field:string]:any}
export type LearnStep={id:string,title:string,idea:string,scene:string,play:LearnQuestion[],reserve:LearnQuestion[]}&Extras
export type LearnUnit={id:string,path:string,title:string,steps:LearnStep[]}

const text=(value:unknown)=>typeof value==='string'&&!!value.trim()&&!/[<>\u2014\x00-\x1f]/.test(value)

/** Art still to be drawn is saved under the question's id. Name That Pose names its own file. */
const imageOf=(q:Raw)=>q.image??`art/learn/${q.id}.webp`

/** The app's own shape for a question, or null for a picture nobody has drawn yet. */
export function convert(q:Raw,drawn:Set<string>):LearnQuestion|null {
  const {id,level,prompt,why,sources}=q,rest={why,sources,...(q.wrong&&{wrong:q.wrong})}
  switch(q.kind) {
    case 'choice': return {id,kind:'choice',level,prompt,options:q.options,...rest}
    case 'picture': {
      const image=imageOf(q)
      return drawn.has(image)?{id,kind:'choice',level,prompt,options:q.options,image,alt:q.alt??q.picture,...(drawn.has(image.replace('art/learn/','art/learn/form/'))&&image.startsWith('art/learn/')&&{film:true}),...rest}:null
    }
    case 'truefalse': return {id,kind:'truefalse',level,prompt,answer:q.answer,...rest}
    case 'estimate': return {id,kind:'estimate',level,prompt,answer:q.answer,min:q.min,max:q.max,step:q.step,tolerance:q.tolerance,...(q.unit&&{unit:q.unit}),...rest}
    case 'order': return {id,kind:'order',level,prompt,items:q.items,labels:q.ends,...rest}
    default: throw new Error('Unknown kind in '+id+': '+q.kind)
  }
}

const within=(id:string,parent:string)=>id.startsWith(parent+'.')&&/^\d+$/.test(id.slice(parent.length+1))
/** Fails on anything a player would notice. Every path is checked, visible or not. */
export function check(paths:RawPath[]) {
  const ids=new Set<string>()
  const claim=(id:unknown,shape:RegExp)=>{
    assert(typeof id==='string'&&shape.test(id),'Invalid id: '+id)
    assert(!ids.has(id),'Repeated id: '+id)
    ids.add(id)
  }
  assert(paths.length,'No paths')
  for(const path of paths) {
    // Saved progress finds the path from the start of an id (pathOf in public/learn.js), so ids must nest and a path can't end in a number.
    claim(path.id,/^[a-z]([a-z0-9-]*[a-z])?$/)
    assert(text(path.title)&&path.units.length,'Empty path: '+path.id)
    for(const unit of path.units) {
      claim(unit.id,/^[a-z][a-z0-9-]*\d$/)
      assert(pathOf(unit.id)===path.id,'Unit id must be its path and a number: '+unit.id)
      assert(text(unit.title)&&unit.steps.length,'Empty unit: '+unit.id)
      for(const step of unit.steps) {
        claim(step.id,/^[a-z][a-z0-9.-]*$/)
        assert(within(step.id,unit.id),'Step id must be its unit, a dot and a number: '+step.id)
        assert([step.title,step.idea,step.scene].every(text),'Step needs a title, idea and scene: '+step.id)
        assert(step.play.length===PLAY&&step.reserve.length>=RESERVE,`Step needs ${PLAY} questions and at least ${RESERVE} in reserve: `+step.id)
        if(step.explain!==undefined) assert([step.explain,step.study?.text,step.try,step.opening??step.scene].every(text),'A trick needs an explanation, a study and something to try: '+step.id)
        for(const q of [...step.play,...step.reserve]) {
          claim(q.id,/^[a-z][a-z0-9.-]*$/)
          assert(within(q.id,step.id),'Question id must be its step, a dot and a number: '+q.id)
          try {
            assert(levels.includes(q.level),'Unknown level')
            assert(text(q.why),'Missing why')
            assert(Array.isArray(q.sources)&&q.sources.every(s=>text(s.name)&&new URL(s.url).protocol==='https:'),'Sources need a name and an https link')
            // Why each wrong option is wrong, in the order of the options.
            if(q.wrong) assert(q.wrong.length===q.options.length-1&&q.wrong.every(text),'Each wrong option needs its reason')
            if(q.kind==='picture') assert(text(q.picture)&&text(q.alt??q.picture),'Describe the picture')
            if(q.kind==='choice'||q.kind==='picture') assert(q.answer===0,'The right option must be first')
            // Checked as if drawn. Questions may share wording or a picture here: the id tells them apart.
            const {kind,...entry}=convert(q,new Set([imageOf(q)]))!
            validateEntry((entry.image?entry:{kind,...entry}) as any,new Set(),{anyStart:true})
          } catch(error) { throw new Error(q.id+': '+(error as Error).message) }
        }
      }
    }
  }
}

/**
 * One unit as the apps read it. A question whose picture isn't drawn is left out, and the reserve
 * question nearest its level takes its place, so a step always has six.
 */
export function buildUnit(path:string,unit:RawUnit,drawn:Set<string>):LearnUnit {
  return {id:unit.id,path,title:unit.title,steps:unit.steps.map(step=>{
    const reserve=step.reserve.map(q=>convert(q,drawn)).filter(q=>q!==null)
    const play=step.play.map(raw=>{
      const q=convert(raw,drawn)
      if(q) return q
      const gap=(r:LearnQuestion)=>Math.abs(levels.indexOf(r.level)-levels.indexOf(raw.level))
      const best=reserve.toSorted((a,b)=>gap(a)-gap(b))[0]
      assert(best,'No reserve question left to stand in for '+raw.id)
      reserve.splice(reserve.indexOf(best),1)
      return best
    })
    const {opening,explain,study,try:tip}=step
    return {id:step.id,title:step.title,idea:step.idea,scene:step.scene,...(explain&&{...(opening&&{opening}),explain,study,try:tip}),play,reserve}
  })}
}

export async function drawings() {
  const files=await readdir(join(root,'public/art'),{recursive:true})
  return new Set(files.filter(f=>/^(learn|yoga-poses|mind|big)\//.test(f)&&f.endsWith('.webp')).map(f=>'art/'+f))
}

/** `note` is the small print at the foot of its courses. A course's `title` replaces the one in library.json. */
export type Subject={id:string,title:string,note?:string,courses:{id:string,title?:string,level?:string,about?:string}[]}
/** The subjects with something to open. A course that isn't visible yet is listed as coming soon, and a visible path nobody placed gets its own subject. */
export function group(paths:RawPath[],visible:string[],subjects:Subject[]) {
  const placed=subjects.flatMap(s=>s.courses.map(c=>c.id)),known=(id:string)=>paths.find(p=>p.id===id)
  assert(new Set(placed).size===placed.length,'A course is listed twice in subjects.json')
  assert(new Set(subjects.map(s=>s.id)).size===subjects.length,'A subject is listed twice in subjects.json')
  for(const id of placed) assert(known(id),'Unknown course in subjects.json: '+id)
  const extra=visible.filter(id=>!placed.includes(id)).map(id=>({id,title:known(id)!.title,courses:[{id}]}))
  return [...subjects,...extra].filter(s=>s.courses.some(c=>visible.includes(c.id)))
    .map(s=>({...s,courses:s.courses.map(c=>({...c,title:c.title??known(c.id)!.title,...(!visible.includes(c.id)&&{soon:true})}))}))
}

/** Every file to publish, by name. `art` is what each unit's tricks show: see scripts/trick-art.ts. */
export function build(paths:RawPath[],visible:string[],drawn:Set<string>,subjects:Subject[]=[],art:Record<string,string[]>={}) {
  check(paths)
  assert(new Set(visible).size===visible.length,'A path is listed twice in visible.json')
  const files:Record<string,string>={}
  const index=visible.map(id=>{
    const path=paths.find(p=>p.id===id)
    assert(path,'Unknown path in visible.json: '+id)
    return {id,title:subjects.flatMap(s=>s.courses).find(c=>c.id===id)?.title??path.title,units:path.units.map(raw=>{
      const unit=buildUnit(id,raw,drawn),json=JSON.stringify({...unit,...(art[raw.id]?.length&&{art:art[raw.id]})})+'\n'
      files[unit.id+'.json']=json
      // Apps ask for <unit>.json?v=<version>, so they keep a unit until it changes.
      const version=new Bun.CryptoHasher('sha256').update(json).digest('hex').slice(0,12)
      return {id:unit.id,title:unit.title,version,steps:unit.steps.map(({id,title})=>({id,title}))}
    })}
  })
  files['index.json']=JSON.stringify({schema:1,subjects:group(paths,visible,subjects),paths:index})+'\n'
  return files
}

export const source=async()=>({
  paths:[...(await Bun.file(join(root,'content/learn/library.json')).json()).paths,await Bun.file(join(root,'content/learn/mind.json')).json(),await Bun.file(join(root,'content/learn/big.json')).json()] as RawPath[],
  visible:await Bun.file(join(root,'content/learn/visible.json')).json() as string[],
  subjects:await Bun.file(join(root,'content/learn/subjects.json')).json() as Subject[]
})

/** Courses still being written: content/learn/drafts.json. They are checked, and never published. */
export const drafts=async()=>await Bun.file(join(root,'content/learn/drafts.json')).json() as {paths:RawPath[],subjects:Subject[]}
/** Every file, with the drafts among them. Only a local server asks for this: QD_LEARN_PREVIEW in server.ts. */
export async function preview() {
  const {paths,visible,subjects}=await source(),draft=await drafts(),all=[...paths,...draft.paths]
  return build(all,[...visible,...draft.paths.map(p=>p.id)],await drawings(),[...subjects,...draft.subjects],await art(all))
}

export const art=async(paths:RawPath[])=>Object.fromEntries(await Promise.all(paths.flatMap(p=>p.units).filter(u=>u.steps.some(s=>s.explain!==undefined)).map(async u=>[u.id,await trickArt(u.id)] as const)))

if(import.meta.main) {
  const unfinished=(await drafts()).paths; if(unfinished.length) check(unfinished)
  const {paths,visible,subjects}=await source(),drawn=await drawings(),files=build(paths,visible,drawn,subjects,await art(paths))
  // Start clean, so a path taken off the list is no longer served.
  await rm(out,{recursive:true,force:true})
  await mkdir(out,{recursive:true})
  for(const [name,body] of Object.entries(files)) await Bun.write(join(out,name),body)
  // What the awards need to know of each course, without loading Learn.
  const list=JSON.parse(files['index.json']!).paths.map((p:any)=>({id:p.id,title:p.title,color:looks[p.id as keyof typeof looks][0].ribbon[0],units:p.units.map((u:any)=>u.id)}))
  await Bun.write(join(root,'content/learn/courses.json'),'[\n'+list.map((c:any)=>' '+JSON.stringify(c)).join(',\n')+'\n]\n')
  // The names of the units, for the server: see src/learn-deck.ts.
  const named=JSON.parse(files['index.json']!).paths.flatMap((p:any)=>p.units.map((u:any)=>({id:u.id,path:p.id,title:u.title})))
  await Bun.write(join(root,'content/learn/units.json'),'[\n'+named.map((u:any)=>' '+JSON.stringify(u)).join(',\n')+'\n]\n')
  const waiting=paths.flatMap(p=>p.units.flatMap(u=>u.steps.flatMap(s=>[...s.play,...s.reserve]))).filter(q=>!convert(q,drawn)).length
  console.log(`Learn built. ${visible.length} of ${paths.length} paths visible, ${Object.keys(files).length-1} units, ${waiting} pictures still to draw.`)
}
