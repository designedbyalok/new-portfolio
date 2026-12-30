import {test,expect} from 'bun:test'
import vm from 'node:vm'
import {join} from 'node:path'
import {rules} from '../scripts/ios-learn'
import {blankLearn,mergePath,sameProgress} from '../public/learn.js'

const root=join(import.meta.dir,'..'),index=await Bun.file(join(root,'public/content/learn/v1/index.json')).text(),code=await rules()
/** The app's side, as LearnStore.swift does it. `offline` serves only the units already kept. */
function phone({progress=blankLearn() as any,kept=[] as string[],account=''}={}) {
  const p:any={progress,kept,account,offline:false,cloud:{},shown:[],finished:0,asks:[]}
  const native={
    player:()=>p.account,day:()=>p.day??'2027-01-10',progress:()=>JSON.stringify(p.progress),kept:()=>JSON.stringify(p.kept),sound(){},
    async load(file:string,done:any) {
      const id=file.match(/v1\/(\w+)\.json/)![1]!
      if(p.offline&&!p.kept.includes(id))return done(null)
      if(!p.kept.includes(id))p.kept.push(id)
      done(await Bun.file(join(root,'public',file.split('?')[0]!)).text())
    },
    async ask(method:string,path:string,body:string,done:any) {
      await 0; p.asks.push(method+path)
      if(p.offline)return done(null)
      if(method==='GET')return done(JSON.stringify({paths:p.cloud}))
      done(JSON.stringify(p.cloud[path.slice(1)]=mergePath(p.cloud[path.slice(1)],JSON.parse(body))))
    },
    save(text:string,finished:boolean){ p.progress=JSON.parse(text); if(finished)p.finished++ },show(text:string){ p.shown.push(JSON.parse(text)) }
  }
  const world:any=vm.createContext({native}); vm.runInContext(code,world); world.learn.index(index)
  p.learn=world.learn
  p.now=()=>p.shown.at(-1)
  p.until=async(...stages:string[])=>{ for(let i=0;i<200&&!stages.includes(p.now()?.stage);i++)await Bun.sleep(2); expect(stages).toContain(p.now()?.stage); return p.now() }
  p.overview=()=>JSON.parse(p.learn.overview(JSON.stringify(p.progress),p.day??'2027-01-10'))
  p.play=async(launch:any,right:(n:number)=>boolean=()=>true)=>{
    p.shown=[]; p.learn.open(JSON.stringify(launch))
    if((await p.until('scene','ask','failed')).stage==='scene')p.learn.next()
    for(let n=0;p.now().stage==='ask';n++) {
      const {question:q}=p.now()
      // The answer is only given out afterwards, so look it up the way the app never can: by trying.
      const picks=q.kind==='choice'||q.kind==='truefalse'?q.options.map((_:any,choice:number)=>({choice})):null
      const key=answers(q); p.learn.submit(JSON.stringify(right(n)?key:picks?picks.find((x:any)=>x.choice!==key.choice):q.kind==='estimate'?{value:key.value===q.min?q.max:q.min}:{order:[...key.order!].reverse()}))
      expect(p.now().stage).toBe('why'); expect(p.now().right).toBe(right(n)); expect(p.now().why).toBeTruthy(); expect(p.now().sources).toBeArray()
      p.learn.next()
    }
    return p.now()
  }
  return p
}
const all:any[]=[]
for(const file of new Bun.Glob('*[0-9].json').scanSync(join(root,'public/content/learn/v1')))for(const s of (await Bun.file(join(root,'public/content/learn/v1',file)).json()).steps)all.push(...s.play,...s.reserve)
function answers(q:any):{choice?:number,value?:number,order?:number[]} {
  const same=(a:any[],b:any[])=>a.length===b.length&&a.every(x=>b.includes(x))
  const raw=all.find(r=>r.prompt===q.prompt&&r.kind===q.kind&&r.image===q.image&&(q.kind==='choice'?same(r.options,q.options):q.kind==='order'?same(r.items,q.options):true))
  if(q.kind==='choice')return {choice:q.options.indexOf(raw.options[0])}
  if(q.kind==='truefalse')return {choice:raw.answer?0:1}
  return q.kind==='estimate'?{value:raw.answer}:{order:raw.items.map((x:string)=>q.options.indexOf(x))}
}

test('the app carries the current rules and course list',async()=>{
  // Run bun scripts/ios-learn.ts when this fails.
  expect(await Bun.file(join(root,'ios/Quizdash/Resources/learn-rules.js')).text()).toBe(code)
  expect(await Bun.file(join(root,'ios/Quizdash/Resources/learn-index.json')).text()).toBe(index)
})
test('a step plays from scene to end, asks missed questions again and moves on',async()=>{
  const p=phone(),end=await p.play({step:'poses1.1'},n=>n!==1)
  expect(p.shown.find((s:any)=>s.stage==='scene').scene).toBeTruthy()
  expect(end).toMatchObject({stage:'end',kind:'step',count:7,end:{score:5,of:6,next:'poses1.2'}})
  expect(p.finished).toBe(1)
  expect(p.overview()).toMatchObject({due:0,first:{path:'poses',unit:'poses1',next:'poses1.2',begun:true},home:{path:'poses',unit:'poses1',next:'poses1.2'}})
  expect(phone().overview().home).toBeUndefined()
  expect(phone().overview().topics).toEqual(await Bun.file(join(root,'content/learn/topics.json')).json())
})
test('a moving drawing reaches the phone with its film, and a still one without',async()=>{
  const pictures=async(step:string)=>{ const p=phone(); await p.play({step}); return [...new Set(p.shown.filter((s:any)=>s.question?.image).map((s:any)=>s.question.image+' '+!!s.question.film))] }
  expect(await pictures('body2.1')).toEqual(['art/learn/body2.1.5.webp true'])
  const still=await pictures('maths1.2')
  expect(still.length).toBeGreaterThan(0); expect(still.filter(x=>x.endsWith('true'))).toEqual([])
})
test('nothing is given away before the answer, and leaving saves nothing',async()=>{
  const p=phone(); p.learn.open('{"step":"maths1.1"}'); await p.until('scene'); p.learn.next()
  expect(p.now().stage).toBe('ask'); expect(p.now().key).toBeUndefined(); expect(p.now().why).toBeUndefined(); expect(p.now().question.answer).toBeUndefined()
  p.learn.stop(); expect(p.finished).toBe(0); expect(p.progress).toEqual(blankLearn())
})
test('every visible unit has a check that plays to the end',async()=>{
  for(const path of JSON.parse(index).paths)for(const [i,unit] of path.units.entries()) {
    const end=await phone().play({check:unit.id}),to=path.units[(i+1)%path.units.length]
    expect(end).toMatchObject({stage:'end',end:{score:10,of:10,passed:true,onward:{unit:to.id,title:to.title,next:to.steps[0].id}}})
  }
})
test('the check that finishes a course says so, once',async()=>{
  const path=JSON.parse(index).paths.find((p:any)=>p.id==='ai'),p=phone({progress:{...blankLearn(),checks:Object.fromEntries(path.units.slice(1).map((u:any)=>[u.id,{best:9,tries:1,passed:'2026-12-01'}]))}})
  expect((await p.play({check:'ai1'})).end.course).toEqual({id:'ai',title:'Artificial Intelligence',checks:8,steps:0,learned:0,back:expect.any(Number)})
  expect((await p.play({check:'ai1'})).end.course).toBeUndefined()
})
test('without a connection: an opened unit plays, others say so, and checks and reviews use what is kept',async()=>{
  const p=phone(); await p.play({step:'poses1.1'}); await p.play({step:'poses2.1'})
  p.offline=true; p.kept=['poses1']
  expect((await p.play({step:'poses1.2'})).stage).toBe('end')
  expect((await p.play({step:'poses3.1'})).stage).toBe('failed')
  expect(await p.play({check:'poses1'})).toMatchObject({stage:'end',end:{of:10}})
  expect((await p.play({check:'poses4'})).stage).toBe('failed')
  p.day='2027-02-20'
  expect(p.overview().due).toBeGreaterThan(1)
  const review=await p.play({reviews:true})
  expect(review.stage).toBe('end'); expect(review.path).toBe('poses')
  p.kept=[]; expect((await p.play({reviews:true})).stage).toBe('failed')
})
test('progress made offline as a guest reaches the account, and the account reaches the phone',async()=>{
  const p=phone(); p.offline=true; p.kept=['poses1']; await p.play({step:'poses1.1'}); p.learn.share(); await Bun.sleep(5)
  expect(p.asks).toEqual([])
  const other=phone(); await other.play({step:'ai1.1'})
  p.cloud={ai:mergePath(undefined,{ideas:other.progress.ideas,checks:{}} as any)}
  p.offline=false; p.account='me'; p.learn.share(); await Bun.sleep(20)
  expect(Object.keys(p.cloud).sort()).toEqual(['ai','poses'])
  expect(Object.keys(p.progress.ideas).sort()).toEqual(['ai1.1','poses1.1'])
  expect(sameProgress(p.progress.ideas['ai1.1'],other.progress.ideas['ai1.1'])).toBe(true)
  p.asks=[]; p.learn.choose('poses','test',5); await Bun.sleep(20)
  expect(p.asks).toEqual(['PUT/poses']); expect(p.cloud.poses.way.id).toBe('test'); expect(p.overview().paths.poses.now.next).toBe('check')
})
