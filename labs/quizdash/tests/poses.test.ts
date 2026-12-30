import {test,expect} from 'bun:test'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import sharp from 'sharp'
import {poses} from '../crayons/poses/poses.js'
import {frames,still} from '../crayons/poses/draw.js'

const art=join(import.meta.dir,'../public/art/yoga-poses'),all=Object.entries(poses) as [string,any][]
test('all 66 poses are drawn, and each film starts and ends as the picture at rest expects',async()=>{
  expect(all.map(([id])=>id)).toEqual(Array.from({length:66},(_,i)=>String(i+1).padStart(3,'0')))
  await Promise.all(all.map(async([id,pose])=>{
    expect(existsSync(join(art,id+'.webp'))).toBe(true)
    const film=await sharp(join(art,'form',id+'.webp')).metadata(),shots=frames(pose)
    // web/pose.jsx counts the frames from the film's shape.
    expect(film.height!/(film.width!*.75)).toBe(shots.length)
    expect(still(id,pose,shots.at(-1)).person).toBe(still(id).person)
  }))
})
test('no pose loses a joint on the way, and nobody leaves the picture',()=>{
  for(const [id,pose] of all) {
    for(const s of frames(pose)) expect([id,/NaN|undefined|Infinity/.test(still(id,pose,s).person)]).toEqual([id,false])
    const end=pose.stages.at(-1),[x,y]=pose.at
    for(const p of [end.head.at,end.legL.toe,end.legR.toe,end.armL.to,end.armR.to]) {
      const [px,py]=pose.turned?[p[1],-p[0]]:p
      expect([id,x+px*pose.scale>0&&x+px*pose.scale<160&&y+py*pose.scale>0&&y+py*pose.scale<120]).toEqual([id,true])
    }
  }
})

test('the match topic asks every pose once, and its answer is the pose that is drawn', async () => {
  const pack = await Bun.file(new URL('../content/live/yoga-poses.json',import.meta.url)).json()
  const asked = new Map<string,string>(pack.questions.map((q:any)=>[q.image.match(/(\d{3})\.webp$/)[1],q.options[0]]))
  expect(asked.size).toBe(pack.questions.length)
  expect([...asked.keys()].sort()).toEqual(Object.keys(poses).sort())
  for(const [id,name] of asked) expect(name,id).toBe((poses as any)[id].name)
  // A description that says the name would give the answer away to anyone using a screen reader.
  for(const q of pack.questions) expect(q.alt.toLowerCase()).not.toContain(q.options[0].toLowerCase())
})

test('every pose has an English and a Sanskrit name, and the second name never gives an answer away', async () => {
  const names = await Bun.file(new URL('../content/pose-names.json',import.meta.url)).json()
  expect(names.map((n:string[])=>n[0])).toEqual(Object.values(poses).map((p:any)=>p.name))
  expect(new Set(names.map((n:string[])=>n[1])).size).toBe(66)
  const {otherNames} = await import('../web/pose-names.js'), pose = {prompt:'Which pose is this?',options:['Tree Pose','Crow Pose']}
  expect(otherNames(pose,false)).toEqual(['Vrikshasana','Bakasana'])
  const asked = {prompt:'What is the Sanskrit name of this pose?',options:['Vrikshasana','Bakasana']}
  expect(otherNames(asked,false)).toEqual([])
  expect(otherNames(asked,true)).toEqual(['Tree Pose','Crow Pose'])
  expect(otherNames({prompt:'Which one?',options:['Tree Pose','Neither']},true)).toEqual([])
  // Every question that shows a second name before it is answered: no such name may stand in the prompt.
  let shown = 0
  const walk = (o:any) => { if(!o||typeof o!=='object')return
    const options = o.options??o.items
    if(o.prompt&&Array.isArray(options)) { const others = otherNames({prompt:o.prompt,options},false); if(others.length)shown++; for(const n of others) for(const word of n.toLowerCase().split(' ').filter(w=>w.length>3)) expect([o.id,o.prompt.toLowerCase().includes(word)]).toEqual([o.id,false]) }
    Object.values(o).forEach(walk) }
  for(let i=1;i<=7;i++) walk(await Bun.file(new URL(`../public/content/learn/v1/poses${i}.json`,import.meta.url)).json())
  expect(shown).toBeGreaterThan(80); console.log('second names shown in',shown,'questions')
})
