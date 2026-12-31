import {test,expect} from 'bun:test'
import {existsSync} from 'node:fs'
import {readdir} from 'node:fs/promises'
import {art,build,buildUnit,check,convert,drawings,group,source,PLAY,type LearnUnit,type RawPath} from '../scripts/learn'
import {deal,isCorrect,normalize} from '../src/questions'

const {paths,visible,subjects}=await source(),drawn=await drawings()
const folder=import.meta.dir+'/../public/content/learn/v1/'
const units=(files:Record<string,string>)=>Object.entries(files).filter(([name])=>name!=='index.json').map(([,body])=>JSON.parse(body) as LearnUnit)
const copy=()=>structuredClone(paths.slice(0,1)) as RawPath[]

test('the whole library passes, hidden paths included',()=>{
  expect(()=>check(paths)).not.toThrow()
})

test('published files match the library, with nothing left over from hidden paths',async()=>{
  const files=build(paths,visible,drawn,subjects,await art(paths))
  expect((await readdir(folder)).sort()).toEqual(Object.keys(files).sort())
  for(const [name,body] of Object.entries(files)) expect(await Bun.file(folder+name).text()).toBe(body)
  expect(new Set(units(files).map(u=>u.path))).toEqual(new Set(visible))
})

test('every path can be shown before its art is drawn: six questions a step, and every picture exists',()=>{
  const all=units(build(paths,paths.map(p=>p.id),drawn))
  for(const step of all.flatMap(u=>u.steps)) {
    expect(step.play.length).toBe(PLAY)
    expect(step.reserve.length).toBeGreaterThan(0)
    const list=[...step.play,...step.reserve]
    expect(new Set(list.map(q=>q.id)).size).toBe(list.length)
    for(const q of list) if(q.image) {
      expect(q.alt).toBeTruthy()
      expect(existsSync(import.meta.dir+'/../public/'+q.image)).toBe(true)
    }
  }
})

test('the game reads every question, and its own answer is right',()=>{
  for(const unit of units(build(paths,paths.map(p=>p.id),drawn))) for(const step of unit.steps) for(const entry of [...step.play,...step.reserve]) {
    const q=deal(normalize(unit.path,entry))
    expect(q.kind).toBe(entry.kind)
    const pick=q.kind==='estimate'?{value:entry.answer,time:0}:q.kind==='order'?{order:q.key as number[],time:0}:{choice:q.key as number,time:0}
    expect(isCorrect(q,pick)).toBe(true)
    if(q.kind==='choice') expect(q.options[q.key as number]).toBe(entry.options[0])
    if(q.kind==='truefalse') expect(q.key).toBe(entry.answer?0:1)
    if(q.kind==='order') { expect((q.key as number[]).map(i=>q.options[i])).toEqual(entry.items); expect(q.labels).toEqual(entry.labels) }
  }
})

test('a drawing puts its question back in place',()=>{
  const unit=paths.find(p=>p.id==='ai')!.units[0],step=unit.steps[0],at=step.play.findIndex(q=>q.kind==='picture'),q=step.play[at]
  expect(convert(q,new Set())).toBeNull()
  const without=buildUnit('ai',unit,new Set()).steps[0]
  expect(without.play.map(p=>p.id)).not.toContain(q.id)
  expect(step.reserve.map(r=>r.id)).toContain(without.play[at].id)
  const image=`art/learn/${q.id}.webp`,withArt=buildUnit('ai',unit,new Set([image])).steps[0]
  expect(withArt.play[at]).toMatchObject({id:q.id,image,alt:q.picture})
})

test('mistakes in a new library stop the build and name the question',()=>{
  const broken=(change:(p:RawPath[])=>void)=>()=>{ const p=copy(); change(p); check(p) }
  const first=(p:RawPath[])=>p[0].units[0].steps[0],id=first(copy()).play[0].id
  expect(broken(p=>{first(p).play[0].why=''})).toThrow(id)
  expect(broken(p=>{first(p).play[0].options[1]=first(p).play[0].options[0]})).toThrow(id)
  expect(broken(p=>{first(p).play[0].sources=[{name:'A',url:'http://example.com'}]})).toThrow(id)
  expect(broken(p=>{first(p).play[1].id=id})).toThrow('Repeated id')
  expect(broken(p=>{first(p).play.pop()})).toThrow('Step needs')
  expect(()=>build(copy(),['nowhere'],drawn)).toThrow('Unknown path')
})

test('subjects: Yoga holds its courses, unready ones are named but closed, and nothing visible goes missing',()=>{
  const listed=group(paths,visible,subjects),yoga=listed.find(s=>s.id==='yoga')!
  expect(yoga.courses.map(c=>c.id)).toEqual(['yoga','poses','hatha','texts','body','health'])
  expect(yoga.courses.every(c=>visible.includes(c.id))).toBe(true)
  for(const c of listed.flatMap(s=>s.courses)) expect(!!(c as any).soon).toBe(!visible.includes(c.id))
  expect(listed.flatMap(s=>s.courses.map(c=>c.id))).toEqual(expect.arrayContaining(visible))
  // A path nobody placed still shows, on its own. A subject with nothing ready doesn't.
  expect(group(paths,visible,[]).map(s=>s.id).sort()).toEqual([...visible].sort())
  expect(group(paths,['ai'],subjects).map(s=>s.id)).toEqual(['ai'])
  expect(()=>group(paths,visible,[{id:'x',title:'X',courses:[{id:'nowhere'}]}])).toThrow('nowhere')
})
