import {test,expect} from 'bun:test'
import {answer,blankLearn,current,dueOn,finish,mark,nextIn,nextUnit,onHome,planCheck,startCheck,startReview,startStep,wayInto,CHECK} from '../public/learn.js'
import {build,drawings,source,type LearnStep,type LearnUnit} from '../scripts/learn'

const {paths}=await source(),files=build(paths,paths.map(p=>p.id),await drawings())
const index=JSON.parse(files['index.json']),ai=index.paths.find((p:any)=>p.id==='ai')
const unit=(id:string)=>JSON.parse(files[id+'.json']) as LearnUnit
const steps:Record<string,LearnStep>=Object.fromEntries(['ai1','ai2','ai3'].flatMap(id=>unit(id).steps.map(s=>[s.id,s])))
/** Plays a run to its end. `right` is given each question and says whether it was answered right. */
const play=(run:any,right:(item:any,i:number)=>boolean=()=>true)=>{ for(let i=0;current(run);i++)run=answer(run,right(current(run),i)); return run }
const after=(progress:any,run:any,day:string,right?:any)=>finish(progress,play(run,right),day)
const D='2027-01-01'
/** Same numbers every run. */
const seeded=(n=1)=>()=>(n=n*16807%2147483647)/2147483647
const wrongFirst=(n:number)=>(item:any,i:number)=>i>=n||!!item.retry

test('a step asks its six questions in order, then each missed one once more',()=>{
  const step=steps['ai1.1'],ids=step.play.map(q=>q.id)
  expect(play(startStep(step)).queue.map((q:any)=>q.q)).toEqual(ids)
  const run=play(startStep(step),(item,i)=>i!==1&&i!==4)
  expect(run.queue.map((q:any)=>q.q)).toEqual([...ids,ids[1],ids[4]])
  // Missed again on the retry: it does not come back a third time.
  expect(play(startStep(step),()=>false).queue.length).toBe(12)
})
test('only first tries count toward a step, and one slip does not make the idea missed',()=>{
  const one=after(blankLearn(),startStep(steps['ai1.1']),D,wrongFirst(1)),two=after(blankLearn(),startStep(steps['ai1.1']),D,wrongFirst(2))
  expect([one.score,one.of,one.missed]).toEqual([5,6,[]])
  expect([two.score,two.of,two.missed]).toEqual([4,6,['ai1.1']])
  expect(one.progress.ideas['ai1.1']).toMatchObject({done:D,ok:D,due:'2027-01-08'})
  expect(two.progress.ideas['ai1.1']).toMatchObject({done:D,missed:true,due:'2027-01-02'})
})
test('leaving a step early changes nothing, and a saved run carries on',()=>{
  const progress=blankLearn(),before=JSON.stringify(progress),half=answer(startStep(steps['ai1.1']),false)
  expect(()=>finish(progress,half,D)).toThrow('not finished')
  expect(finish(progress,play(JSON.parse(JSON.stringify(half))),D).score).toBe(5)
  expect(JSON.stringify(progress)).toBe(before)
})

/** The days an idea comes back when every review is done on its day and answered right. */
const returns=(right:boolean)=>{ let idea:any=mark(undefined,right,D);const days=[];while(idea.due){days.push(idea.due);idea=mark(idea,true,idea.due)}return days }
test('missed ideas return after 1, 3, 7 and 21 days, right ones after 7 and 21',()=>{
  expect(returns(false)).toEqual(['2027-01-02','2027-01-05','2027-01-12','2027-02-02'])
  expect(returns(true)).toEqual(['2027-01-08','2027-01-29'])
})
test('a late review counts from the day it was done, and a miss starts the short gaps again',()=>{
  const late=mark(mark(undefined,true,D),true,'2027-02-10')
  expect(late.due).toBe('2027-03-03')
  expect(mark(late,false,'2027-03-03')).toMatchObject({missed:true,n:0,due:'2027-03-04'})
})
test('an idea is learned when it is right again on a later day',()=>{
  const first=mark(undefined,true,D)
  expect(first.learned).toBeUndefined()
  expect(mark(first,true,D).learned).toBeUndefined()
  expect(mark(first,true,'2027-01-08').learned).toBe('2027-01-08')
  // Missed first: the next right answer is its first, and the one after that is "again".
  const missed=mark(undefined,false,D),right=mark(missed,true,'2027-01-02')
  expect(right.learned).toBeUndefined()
  expect(mark(right,true,'2027-01-05').learned).toBe('2027-01-05')
})
test('a learned idea stays learned when missed, but comes back tomorrow',()=>{
  const learned=mark(mark(undefined,true,D),true,'2027-01-08')
  expect(mark(learned,false,'2027-01-29')).toMatchObject({learned:'2027-01-08',due:'2027-01-30'})
})
test('right before its day can teach an idea but does not skip the review, and playing twice in a day changes no dates',()=>{
  const first=mark(undefined,true,D)
  expect(mark(first,true,'2027-01-03')).toMatchObject({learned:'2027-01-03',due:'2027-01-08',n:0})
  const missed=mark(undefined,false,D)
  expect(mark(missed,true,D)).toMatchObject({due:'2027-01-02',missed:true})
  // The clock went back a day.
  expect(mark(first,true,'2026-12-31')).toEqual(first)
})

test('the first unit check is ten questions from the unit, every step asked, none twice',()=>{
  for(let n=1;n<=50;n++) {
    const random=seeded(n),plan=planCheck(ai,'ai1',blankLearn(),random),run=startCheck('ai1',plan,steps,blankLearn(),random)
    expect(run.queue.length).toBe(CHECK)
    expect(new Set(run.queue.map((q:any)=>q.q)).size).toBe(CHECK)
    expect(new Set(plan).size).toBe(6)
    expect(plan.every((id:string)=>id.startsWith('ai1.'))).toBe(true)
    // Every step still has a reserve question, so each idea is asked at least one the step itself never showed.
    for(const id of new Set(plan)) expect(run.queue.some((q:any)=>q.idea===id&&steps[id].reserve.some(r=>r.id===q.q))).toBe(true)
  }
})
test('later checks take two questions from other units begun, longest waiting first',()=>{
  let progress:any=blankLearn()
  progress=after(progress,startStep(steps['ai1.1']),D).progress
  expect(planCheck(ai,'ai2',progress).filter((id:string)=>id==='ai1.1').length).toBe(1)
  progress=after(progress,startStep(steps['ai1.2']),D,wrongFirst(3)).progress
  progress=after(progress,startStep(steps['ai3.1']),'2027-01-02').progress
  const plan=planCheck(ai,'ai2',progress)
  expect(plan.slice(-2)).toEqual(['ai1.2','ai1.1'])
  expect(plan.filter((id:string)=>id.startsWith('ai2.')).length).toBe(8)
})
test('the extra questions go to missed ideas first',()=>{
  let progress:any=blankLearn()
  for(const id of ['ai1.3','ai1.5']) progress=after(progress,startStep(steps[id]),D,wrongFirst(4)).progress
  progress=after(progress,startStep(steps['ai2.1']),D).progress
  progress=after(progress,startStep(steps['ai2.2']),D).progress
  const plan=planCheck(ai,'ai1',progress).filter((id:string)=>id.startsWith('ai1.'))
  expect(plan.filter((id:string)=>plan.indexOf(id)!==plan.lastIndexOf(id)).sort()).toEqual(['ai1.3','ai1.3','ai1.5','ai1.5'])
})
test('eight right passes, misses do not come back during the check, and a pass is never lost',()=>{
  const start=()=>startCheck('ai1',planCheck(ai,'ai1',blankLearn()),steps,blankLearn())
  const seven=after(blankLearn(),start(),D,(_:any,i:number)=>i>=3),eight=after(blankLearn(),start(),D,(_:any,i:number)=>i>=2)
  expect([seven.passed,seven.score,seven.of]).toEqual([false,7,10])
  expect(eight.passed).toBe(true)
  const again=after(eight.progress,start(),'2027-01-05',()=>false)
  expect(again.passed).toBe(false)
  expect(again.progress.checks.ai1).toEqual({best:8,tries:2,passed:D})
})
test('a second try asks questions the first one did not, while there are any',()=>{
  const first=startCheck('ai1',planCheck(ai,'ai1',blankLearn()),steps,blankLearn()),{progress}=after(blankLearn(),first,D,()=>false)
  const second=startCheck('ai1',planCheck(ai,'ai1',progress),steps,progress),seen=first.queue.map((q:any)=>q.q)
  expect(second.queue.some((q:any)=>seen.includes(q.q))).toBe(false)
})

test('five checks in a row on any unit, every answer missed, never ask true or false',()=>{
  for(const path of index.paths) {
    const all:Record<string,LearnStep>=Object.fromEntries(path.units.flatMap((u:any)=>unit(u.id).steps.map(s=>[s.id,s])))
    const kind=Object.fromEntries(Object.values(all).flatMap(s=>[...s.play,...s.reserve].map(q=>[q.id,q.kind])))
    let progress:any=blankLearn()
    // One progress for the whole path, so the questions from earlier units are covered too.
    for(const u of path.units) for(let n=1;n<=5;n++) {
      const run=startCheck(u.id,planCheck(path,u.id,progress,seeded(n)),all,progress,seeded(n)),ids=run.queue.map((q:any)=>q.q)
      expect([u.id,n,ids.filter((q:string)=>kind[q]==='truefalse')]).toEqual([u.id,n,[]])
      expect(new Set(ids).size).toBe(CHECK)
      progress=after(progress,run,D,()=>false).progress
    }
  }
})
test('a finished unit leads to the next one not passed, then round to the start, then nowhere',()=>{
  const passed=(...n:number[])=>({...blankLearn(),checks:Object.fromEntries(n.map(i=>['ai'+i,{best:9,tries:1,passed:D}]))}) as any
  const to=(from:number,progress:any)=>nextUnit(ai,'ai'+from,progress)
  expect(to(1,passed(1))).toMatchObject({unit:{id:'ai2'},next:'ai2.1'})
  // A unit begun elsewhere doesn't jump the queue, and a passed one is skipped.
  expect(to(1,{...passed(1,2),ideas:{'ai6.1':{done:D}}})!.unit.id).toBe('ai3')
  expect(to(8,passed(1,3,8))!.unit.id).toBe('ai2')
  expect(to(2,{...passed(2),ideas:Object.fromEntries(ai.units[2].steps.map((s:any)=>[s.id,{done:D}]))})).toMatchObject({unit:{id:'ai3'},next:'check'})
  expect(to(2,{...passed(2),ways:{ai:{id:'test',at:1}}})!.next).toBe('check')
  expect(to(4,passed(1,2,3,4,5,6,7,8))).toBeNull()
})

test('Home suggests a review, then the next step, and stops after 14 days',()=>{
  const idea=(at:string,due='2027-06-01')=>({at,ok:at,done:at,missed:false,n:0,due}),on=(ideas:any,day:string,checks:any={})=>onHome(index,{...blankLearn(),ideas,checks} as any,day)
  expect(onHome(index,blankLearn() as any,D)).toBeNull()
  expect(on({'ai1.1':idea('2026-12-01')},'2026-12-02')).toEqual({path:'ai',unit:'ai1',next:'ai1.2'})
  expect(on({'ai1.1':idea('2026-12-01','2026-12-08'),'logic1.1':idea('2026-12-02','2026-12-09')},'2026-12-10')).toEqual({path:'ai',due:2})
  expect(on({'ai1.1':idea('2026-12-01')},'2026-12-15')).not.toBeNull()
  expect(on({'ai1.1':idea('2026-12-01','2026-12-08')},'2026-12-16')).toBeNull()
  // With every step and check of the only course begun finished, there is nothing to carry on with.
  const all=Object.fromEntries(ai.units.flatMap((u:any)=>u.steps.map((s:any)=>[s.id,idea('2026-12-01')]))),checks=Object.fromEntries(ai.units.map((u:any)=>[u.id,{best:9,tries:1,passed:'2026-12-01'}]))
  expect(on(all,'2026-12-02',checks)).toBeNull()
})

test('reviews list what is due, longest waiting first, and skip hidden paths',()=>{
  let progress:any=blankLearn()
  progress=after(progress,startStep(steps['ai1.1']),D).progress
  progress=after(progress,startStep(steps['ai1.2']),D,wrongFirst(2)).progress
  expect(dueOn(index,progress,D)).toEqual([])
  expect(dueOn(index,progress,'2027-01-02')).toEqual([{path:'ai',unit:'ai1',idea:'ai1.2'}])
  expect(dueOn(index,progress,'2027-01-08').map((d:any)=>d.idea)).toEqual(['ai1.2','ai1.1'])
  expect(dueOn({...index,paths:index.paths.filter((p:any)=>p.id!=='ai')},progress,'2027-01-08')).toEqual([])
})
test('a review asks one question an idea, new ones first, and never runs out',()=>{
  let progress=after(blankLearn(),startStep(steps['ai1.1']),D).progress
  const step=steps['ai1.1'],seen:string[]=[]
  for(let i=0;i<14;i++) {
    const day=new Date(Date.UTC(2027,1,1+i)).toISOString().slice(0,10),run=startReview([{idea:'ai1.1'}],steps,progress)
    expect(run.queue.length).toBe(1)
    seen.push(run.queue[0].q)
    progress=after(progress,run,day,()=>false).progress
  }
  const every=[...step.reserve,...step.play].map(q=>q.id)
  expect(seen.slice(0,step.reserve.length).sort()).toEqual(step.reserve.map(q=>q.id).sort())
  expect(new Set(seen.slice(0,every.length)).size).toBe(every.length)
  // Then it starts over with the one asked longest ago.
  expect(seen[every.length]).toBe(seen[0])
})

test('steps lead to the check, in any order you like',()=>{
  const one=ai.units[0]
  let progress:any=blankLearn()
  expect(nextIn(one,progress)).toBe('ai1.1')
  progress=after(progress,startStep(steps['ai1.3']),D).progress
  expect(nextIn(one,progress)).toBe('ai1.1')
  for(const s of one.steps) progress=after(progress,startStep(steps[s.id]),D).progress
  expect(nextIn(one,progress)).toBe('check')
  progress=after(progress,startCheck('ai1',planCheck(ai,'ai1',progress),steps,progress),D).progress
  expect(nextIn(one,progress)).toBeNull()
})
test('each path keeps its own way in, and starts as new',()=>{
  const progress:any={...blankLearn(),ways:{maths:{id:'test',at:1},ai:{id:'nonsense',at:1}}}
  expect(['maths','ai','money'].map(p=>wayInto(progress,p))).toEqual(['test','new','new'])
})
test('Test Me starts with the check, then only the steps it showed were missed',()=>{
  const one=ai.units[0],start:any=blankLearn()
  expect(nextIn(one,start,'test')).toBe('check')
  const check=()=>startCheck('ai1',planCheck(ai,'ai1',start),steps,start)
  expect(nextIn(one,after(start,check(),D).progress,'test')).toBeNull()
  let progress:any=after(start,check(),D,(item:any)=>!['ai1.2','ai1.4','ai1.5'].includes(item.idea)).progress
  for(const id of ['ai1.2','ai1.4','ai1.5']) {
    expect(nextIn(one,progress,'test')).toBe(id)
    progress=after(progress,startStep(steps[id]),D).progress
  }
  expect(nextIn(one,progress,'test')).toBe('check')
})
