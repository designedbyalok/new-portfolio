import {test,expect} from 'bun:test'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {createLesson} from '../web/lesson.js'
import {Lesson,Why} from '../web/learn.jsx'
import {blankLearn,chooseWay} from '../public/learn.js'
import {convert,drawings,source} from '../scripts/learn'

const root=join(import.meta.dir,'../public'),index=await Bun.file(root+'/content/learn/v1/index.json').json()
const mind=(await source()).paths.find(p=>p.id==='mind')! as any
const real=globalThis.fetch
globalThis.matchMedia??=(()=>({matches:true})) as any
async function open(tricks:boolean,progress:any=blankLearn()) {
  globalThis.fetch=(async(url:any)=>new Response(Bun.file(root+String(url).split('?')[0]))) as any
  const saved:any[]=[],lesson=createLesson({step:'mind1.1'},{index,progress:()=>progress,day:()=>'2027-01-01',save:(p:any)=>saved.push(p),sound(){},change(){},tricks})
  try { await lesson.begin() } finally { globalThis.fetch=real }
  return {lesson,saved,s:lesson.state as any}
}

test('someone new gets the opening and the trick, and its result is saved like any step',async()=>{
  const {lesson,saved,s}=await open(true)
  expect(s.stage).toBe('scene'); expect(s.step.scene).toBe(mind.units[0].steps[0].opening)
  lesson.next(); expect(s.stage).toBe('trick')
  let moved=0; s.going(()=>moved++); lesson.next(); expect(moved).toBe(1)
  // Parts of the trick count too, though they aren't questions from the file.
  s.played({stall:true,sort:true,'mind1.1.5':true,'mind1.1.6':false})
  expect(s.stage).toBe('end'); expect(s.result).toMatchObject({score:3,of:4,missed:[]})
  expect(saved[0].ideas['mind1.1'].done).toBe('2027-01-01')
  expect(renderToStaticMarkup(createElement(Lesson as any,{lesson:s,learn:{index}}))).toContain('Try it today')
})
test('half wrong brings the idea back tomorrow, even with only two questions',async()=>{
  for(const [used,missed] of [[{a:true,b:false},1],[{a:false,b:false},1],[{a:true,b:true},0],[{a:true,b:true,c:false},0]] as any) {
    const {lesson,s}=await open(true); lesson.next(); s.played(used)
    expect([s.result.score,s.result.of,s.result.missed.length]).toEqual([Object.values(used).filter(Boolean).length,Object.keys(used).length,missed])
  }
})
test('no trick for someone who knows the basics, or in an app that can’t play them',async()=>{
  expect((await open(true,chooseWay(blankLearn(),'mind','basics',1))).s.stage).toBe('ask')
  const {lesson,s}=await open(false)
  expect(s.step.scene).toBe(mind.units[0].steps[0].scene)
  lesson.next(); expect(s.stage).toBe('ask')
})
test('a wrong pick is told why that option is wrong',()=>{
  const entry={why:'Because.',wrong:['Not b.','Not c.'],sources:[],options:['a','b','c']},q={options:['c','a','b']}
  const show=(choice:number,right=false)=>renderToStaticMarkup(createElement(Why as any,{s:{right,entry,q,mine:{choice},run:{queue:[],at:0}}}))
  expect(show(0)).toContain('Not c. Because.'); expect(show(2)).toContain('Not b. Because.'); expect(show(1,true)).toContain('<p>Because.')
})
test('the pictures the tricks use are there',async()=>{
  const code=(await Promise.all(['core','unit1','unit2','unit3','unit4','unit5','unit6','index'].map(f=>Bun.file(import.meta.dir+`/../web/tricks/${f}.js`).text()))).join('\n')+await Bun.file(root+'/tricks.css').text()
  const named=[...code.matchAll(/\/art\/mind\/([a-z0-9-]+\.(?:webp|svg))/g)].map(m=>m[1])
  // Most are named through a helper: pic('coin'), layer('kite')
  named.push(...[...code.matchAll(/\bpic\('([a-z0-9/]+)'/g)].filter(m=>!m[1].endsWith('/')).map(m=>m[1]+'.webp'),...[...code.matchAll(/\blayer\('([a-z0-9]+)'/g)].map(m=>`in/${m[1]}.webp`))
  // …and the ones unit 3 picks by name
  named.push(...['snacka','snackb','snackc','snackd','ticketmagic','ticketmusic','coin','note','palm','pocket',...['thali','rice','roti','currya','curryb','pickle','spoon'].map(n=>'in/'+n)].map(n=>n+'.webp'))
  // …and the travel cards and hotels of unit 4
  named.push(...['hotela','hotelb','beacha','beachb','hilla','hillb','in/ballred','in/wingblue','in/wingpink','in/winggreen','in/wingyellow','streeta','streetb','seatsun','seatshade','fanred','fanblue','fangreen','fanyellow'].map(n=>n+'.webp'))
  // …and the films, cutlery and tins of unit 6
  named.push(...['filmcake','filmgoat','filmband','filmsea','filmrail','filmfield','in/spoonone','in/forkone','in/tintop','in/booktop','in/jugtop'].map(n=>n+'.webp'),...[...code.matchAll(/thing\('\w+','([a-z/]+)'/g)].map(m=>m[1]+'.webp'))
  expect(named.length).toBeGreaterThan(5)
  expect(named.filter(f=>!existsSync(root+'/art/mind/'+f))).toEqual([])
  // The site's security rules block pictures written into the styles.
  expect(code).not.toContain('url("data:')
})
test('no question is waiting for a picture',async()=>{
  const drawn=await drawings(),waiting=mind.units.flatMap((u:any)=>u.steps.flatMap((s:any)=>[...s.play,...s.reserve])).filter((q:any)=>!convert(q,drawn))
  expect(waiting.map((q:any)=>q.id)).toEqual([])
})
test('every lesson with a trick of its own is introduced by Dash first',()=>{
  for(const u of mind.units) for(const s of u.steps) expect([s.id,Boolean(s.opening)]).toEqual([s.id,true])
})

// ---- courses still being written: content/learn/drafts.json ----
test('a draft course passes every check and is never published',async()=>{
  const {check,drafts,preview,source}=await import('../scripts/learn'),{paths:draft}=await drafts(),{paths,visible}=await source()
  check([...paths,...draft])
  for(const p of draft) {
    expect(visible).not.toContain(p.id)
    for(const u of p.units) expect(existsSync(`${root}/content/learn/v1/${u.id}.json`)).toBe(false)
  }
  expect(await Bun.file(root+'/content/learn/v1/index.json').text()).not.toContain('"id":"big"')
  const files=await preview(),index=JSON.parse(files['index.json']!)
  expect(index.paths.at(-1).id).toBe('big')
  // Every picture it needs is there, and no question had to be swapped for a missing one.
  for(const u of draft[0]!.units) {
    const unit=JSON.parse(files[u.id+'.json']!)
    expect(unit.steps.map((s:any)=>s.play.map((q:any)=>q.id))).toEqual(u.steps.map(s=>s.play.map(q=>q.id)))
    const code=await Bun.file(`${import.meta.dir}/../web/tricks/${u.id}.js`).text(),drawn=JSON.parse(files[u.id+'.json']!).art as string[]
    const named=[...code.matchAll(/(?:pic|view)\('([a-z0-9/]+)'/g)].map(m=>m[1]!)
    expect(named.length).toBeGreaterThan(1)
    for(const n of named) { expect([n,existsSync(`${root}/art/big/${n}.webp`)]).toEqual([n,true]); expect(drawn).toContain(`art/big/${n}.webp`) }
    // Each written lesson has an opening of its own.
    for(const s of u.steps) expect(code).toContain(`'${s.id}':()=>[`)
  }
})
test('a philosopher is never given words they did not say',async()=>{
  const code=await Bun.file(import.meta.dir+'/../web/tricks/big8.js').text(),thinkers=code.slice(code.indexOf('const THINKERS'),code.indexOf('const NEEDS'))
  expect(thinkers).not.toMatch(/[“”"]/)
})
test('the new planks and the holes in the sheet sit where they are drawn',async()=>{
  const drawing=await Bun.file(import.meta.dir+'/../prototypes/learn-mind/boat-things.js').text(),app=(await Bun.file(import.meta.dir+'/../web/tricks/big3.js').text())
  const tidy=(t:string)=>t.replace(/\s/g,''),one=(t:string,re:RegExp)=>{const m=tidy(t).match(re);expect(m).not.toBeNull();return m![1]}
  expect(one(app,/HOLES=(\[\[.*?\]\])/)).toBe(one(drawing,/HOLES=(\[\[.*?\]\])/))
  expect(one(app,/\(j%2\?(\[[\d,]+\]:\[[\d,]+\])/)).toBe(one(drawing,/\(j%2\?(\[[\d,]+\]:\[[\d,]+\])/))
})
