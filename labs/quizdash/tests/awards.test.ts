import {expect,test} from 'bun:test'
import {feats,featProgress,held,giveFeats,giveCourses,courseKey,courseProgress} from '../public/awards.js'
import courses from '../content/learn/courses.json'
import visible from '../content/learn/visible.json'
import {about,nextAward} from '../web/awards.jsx'

const right=[true,true,true,true,true]
test('feats are won once, and only for what they ask',()=>{
  const p:any={stats:{},earned:{}}
  giveFeats(p,{marks:[true,false,true,true,true],won:false,mode:'random'},1)
  expect(p.earned).toEqual({})
  giveFeats(p,{marks:right,won:true,mode:'private',bot:true},2)
  expect(p.earned).toEqual({'feat-win.1':2,'feat-perfect.1':2})
  giveFeats(p,{marks:right,won:true,mode:'private'},3)
  giveFeats(p,{marks:right.slice(1),won:true,mode:'party'},4)
  expect(p.earned).toEqual({'feat-win.1':2,'feat-perfect.1':2,'feat-friend.1':3,'feat-party.1':4})
})
test('counted feats follow the daily run and the topics played',()=>{
  const p:any={stats:Object.fromEntries(Array.from({length:9},(_,i)=>['t'+i,{xp:0,total:1,correct:0}])),daily:{count:6},earned:{}}
  const of=(id:string)=>featProgress(feats.find(f=>f.id===id)!,p)
  expect([of('week').have,of('explorer').have]).toEqual([6,9])
  giveFeats(p,{}); expect(p.earned).toEqual({})
  p.daily.count=7; p.stats.t9={xp:0,total:1,correct:0}
  giveFeats(p,{},5); expect(p.earned).toEqual({'feat-explorer.1':5,'feat-week.1':5})
  p.daily.count=1
  expect(of('week').done).toBe(true)
})
test('awards are listed newest first, and their keys pass the account check',()=>{
  const p:any={stats:{space:{xp:120,total:9,correct:9},gone:{xp:50,total:5,correct:5}},earned:{'space.15':10,'space.100':30,'feat-win.1':20}}
  expect(held(p,id=>id!=='gone')).toEqual(['space.100','feat-win.1','space.15'])
  for(const f of feats) expect('feat-'+f.id+'.1').toMatch(/^[a-z][a-z0-9-]*\.[0-9]+$/)
})

const passes=(units:string[],day='2026-03-04')=>Object.fromEntries(units.map(u=>[u,{best:10,tries:1,passed:day}]))
test('a course gives its medal once every unit check is passed, dated by the last one, and no XP',()=>{
  const ai=courses.find(c=>c.id==='ai')!,most=ai.units.slice(1),p:any={stats:{},earned:{},learn:{ways:{},ideas:{},checks:passes(most)}}
  giveCourses(p,courses); expect(p.earned).toEqual({})
  expect(courseProgress(ai,p)).toEqual({have:7,need:8,done:false})
  expect(nextAward(p)!.key).toBe('course-ai.1')
  p.learn.checks[ai.units[0]!]={best:5,tries:1}
  giveCourses(p,courses); expect(p.earned).toEqual({})
  p.learn.checks[ai.units[0]!].passed='2026-03-09'
  giveCourses(p,courses)
  const date=p.earned['course-ai.1']
  expect(new Date(date).toDateString()).toBe(new Date(2026,2,9).toDateString())
  giveCourses(p,courses,1); expect(p.earned).toEqual({'course-ai.1':date})
  expect(p.stats).toEqual({})
  expect(held(p,()=>true,courses)).toEqual(['course-ai.1'])
  expect(about('course-ai.1',p)).toMatchObject({name:'Artificial Intelligence',done:true,course:'ai'})
})
test('a medal kept in the account stays, whatever the checks say',()=>{
  expect(courseProgress(courses[0]!,{earned:{[courseKey(courses[0]!.id)]:5}} as any).done).toBe(true)
})
test('every open course has a medal in both apps, and the lists match',async()=>{
  expect(courses.map(c=>c.id)).toEqual(visible)
  expect(await Bun.file('ios/Quizdash/Resources/learn-courses.json').json()).toEqual(courses)
  const index=await Bun.file('public/content/learn/v1/index.json').json()
  expect(courses.map(c=>[c.id,c.title,c.units])).toEqual(index.paths.map((p:any)=>[p.id,p.title,p.units.map((u:any)=>u.id)]))
  for(const {id} of courses) {
    expect(courseKey(id)).toMatch(/^[a-z][a-z0-9-]*\.[0-9]+$/)
    const art=`medal-course-${id}.webp`,[web,app]=await Promise.all(['public/art/','ios/Quizdash/Resources/Art/'].map(f=>Bun.file(f+art).bytes()))
    expect(web!.length).toBeGreaterThan(10000); expect(Bun.hash(web!)).toBe(Bun.hash(app!))
  }
})

test('building the medal pictures keeps the rest of the awards file',async()=>{
  const root=import.meta.dir+'/../',code=await Bun.file(root+'public/awards.js').text(),script=await Bun.file(root+'brand/awards.mjs').text()
  const block=/^export const tiers=\[[\s\S]*?^\]\n/m
  // The build once replaced the whole file with the tiers, and every other award went with it.
  expect(script).toContain(String(block))
  expect(code.match(block)?.[0].trim()).toBe('export const tiers='+(await Bun.file(root+'brand/awards.json').text()).trim())
  expect(code.replace(block,'')).toContain('export const feats=')
})
