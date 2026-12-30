import {test,expect} from 'bun:test'
import {join} from 'node:path'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {App,blank,inMatch} from '../web/app.jsx'
import {createLesson,dealt,findStep} from '../web/lesson.js'
import {blankLearn,carryOn} from '../public/learn.js'
import {attend} from '../public/progress.js'
import {dayKey} from '../public/daily.js'

const root=join(import.meta.dir,'../public')
const index=await Bun.file(root+'/content/learn/v1/index.json').json()
const show=(more:any={})=>renderToStaticMarkup(createElement(App as any,{s:{...blank(),learn:{index},...more},submit(){}}))
globalThis.matchMedia??=(()=>({matches:true})) as any
const real=globalThis.fetch
const files=async(url:any)=>{ const f=Bun.file(root+String(url).split('?')[0]); return new Response(f) }

async function play(launch:any,choose:(right:boolean,n:number)=>boolean,progress:any=blankLearn()) {
  globalThis.fetch=files as any
  const states:any[]=[],saved:any[]=[]
  const lesson=createLesson(launch,{index,progress:()=>saved.at(-1)??progress,day:()=>dayKey(),save:(p:any)=>saved.push(p),sound(){},change(){states.push({...lesson.state})}})
  try { await lesson.begin() } finally { globalThis.fetch=real }
  let n=0
  while(lesson.state.stage!=='end') {
    const s:any=lesson.state
    if(s.stage==='failed') throw new Error('failed')
    if(s.stage==='ask') {
      const {q}=s, ok=choose(true,n++)
      const pick=q.kind==='estimate'?{value:ok?q.key:q.min===q.key?q.max:q.min}:q.kind==='order'?{order:ok?q.key:[...q.key].reverse()}:{choice:ok?q.key:q.key===0?1:0}
      show({lesson:{...s},view:{name:'unit',id:'maths1'}})
      lesson.submit(pick)
      expect(lesson.state.stage).toBe('why')
      expect(lesson.state.right).toBe(ok)
      const html=show({lesson:{...lesson.state}})
      expect(html).toContain(ok?'That’s right':'Not quite')
    } else lesson.next()
  }
  return {state:lesson.state as any,saved,asked:n,html:show({lesson:{...lesson.state}})}
}

test('Learn home puts the next lesson first, then every subject, and none is named in the code as a must',()=>{
  const html=show({view:{name:'learn'}})
  for(const s of index.subjects) expect(html).toContain(s.courses.length>1?'/?subject='+s.id:'/?path='+s.courses[0].id)
  expect(html).toContain('lesson:poses1.1')
  expect(html).not.toContain('/?path=poses')
  const extra={schema:1,subjects:[...index.subjects,{id:'brand-new',title:'Brand New',courses:[{id:'brand-new',title:'Brand New'}]}],paths:[...index.paths,{id:'brand-new',title:'Brand New',units:index.paths[0].units}]}
  expect(show({view:{name:'learn'},learn:{index:extra}})).toContain('Brand New')
  expect(show({view:{name:'learn'},learn:{}})).toContain('Loading')
  expect(show({view:{name:'learn'},learn:{failed:true}})).toContain('Learn didn’t load')
})
test('a subject opens its ready courses and only names the others',()=>{
  const html=show({view:{name:'subject',id:'yoga'}})
  for(const c of index.subjects.find((s:any)=>s.id==='yoga').courses) {
    expect(html).toContain(c.title)
    if(c.soon) expect(html).not.toContain('path:'+c.id+'"')
    else expect(html).toContain('path:'+c.id+'"')
  }
  expect(show({view:{name:'subject',id:'nowhere'}})).toContain('That isn’t here')
})
test('a path shows every step and check of every unit, all open, and an unknown one says so',()=>{
  for(const path of index.paths) for(const html of [show({view:{name:'path',id:path.id}}),show({view:{name:'unit',id:path.units[1].id}})]) {
    for(const unit of path.units) {
      for(const step of unit.steps) expect(html).toContain('lesson:'+step.id+'"')
      expect(html).toContain('check:'+unit.id+'"')
    }
    expect(html).not.toContain('disabled')
    expect(html.match(/aria-current="step"/g)).toHaveLength(1)
  }
  expect(show({view:{name:'path',id:'nowhere'}})).toContain('That isn’t here')
  expect(show({view:{name:'unit',id:'nowhere'}})).toContain('That isn’t here')
})
test('Learn carries on with the path played last, in the unit already begun',()=>{
  const idea=(at:string)=>({at,ok:at,done:at,missed:false,n:0}),progress=(ideas:any)=>({...blankLearn(),ideas})
  expect(carryOn(index,blankLearn())).toMatchObject({path:{id:'poses'},next:'poses1.1',begun:false})
  expect(carryOn(index,progress({'poses1.1':idea('2026-12-01'),'ai3.1':idea('2026-12-02')}))).toMatchObject({path:{id:'ai'},unit:{id:'ai3'},next:'ai3.2',begun:true})
  expect(carryOn({paths:[]},blankLearn())).toBeNull()
})
test('a step: scene, six questions, the misses once more, then a saved result',async()=>{
  const step=index.paths[0].units[0].steps[0].id
  const {state,saved,asked,html}=await play({step},(_,n)=>n!==0)
  expect(asked).toBe(7)
  expect(state.result.score).toBe(5)
  expect(saved).toHaveLength(1)
  expect(saved[0].ideas[step].done).toBeTruthy()
  expect(html).toContain('5 of 6 right first time')
  expect(html).toContain(findStep(index,index.paths[0].units[0].steps[1].id)!.step.title)
})
test('a unit check passes at eight and shows what to go over',async()=>{
  const unit=index.paths.at(-1).units[0].id
  const {state,html}=await play({check:unit},(_,n)=>n>=2)
  expect(state.result.passed).toBe(true)
  expect(html).toContain('Passed!')
  expect(html).toContain('Worth going over')
  const failed=await play({check:unit},(_,n)=>n>=3)
  expect(failed.state.result.passed).toBe(false)
  expect(failed.html).toContain('Not yet')
})
test('a run counts as a match on screen, and a failed load offers another try',async()=>{
  expect(inMatch({...blank(),lesson:{}})).toBe(true)
  globalThis.fetch=(async()=>new Response('',{status:500})) as any
  const lesson=createLesson({step:index.paths[0].units[1].steps[0].id},{index,progress:blankLearn,day:dayKey,save(){},sound(){},change(){}})
  try { await lesson.begin() } finally { globalThis.fetch=real }
  expect(show({lesson:{...lesson.state}})).toContain('retryLesson')
})
test('ordering questions never arrive solved, and sliders wait to be moved',async()=>{
  const units=await Promise.all(index.paths.flatMap((p:any)=>p.units.map(async(u:any)=>({path:p.id,...await Bun.file(`${root}/content/learn/v1/${u.id}.json`).json()}))))
  const all=units.flatMap((u:any)=>u.steps.flatMap((s:any)=>s.play.map((q:any)=>({path:u.path,q,s,unit:u}))))
  for(const {path,q} of all.filter((x:any)=>x.q.kind==='order')) for(let i=0;i<10;i++) expect(dealt(path,q).key.every((v:number,n:number)=>v===n)).toBe(false)
  const x:any=all.find((x:any)=>x.q.kind==='estimate')
  const run={kind:'step',id:x.s.id,queue:[{idea:x.s.id,q:x.q.id}],at:0,marks:[]}
  const html=show({lesson:{kind:'step',stage:'ask',path:x.path,title:'t',step:x.s,run,item:run.queue[0],entry:x.q,q:dealt(x.path,x.q)}})
  expect(html).toContain('Slide to answer')
  expect(html).toContain('disabled')
})
test('a finished run keeps the days in a row and adds no XP',()=>{
  const profile:any={...blank().profile,daily:undefined}
  const before=JSON.stringify(profile.stats)
  attend(profile)
  expect(profile.daily).toBeTruthy()
  expect(JSON.stringify(profile.stats)).toBe(before)
})
