import {test,expect} from 'bun:test'
import {readdir} from 'node:fs/promises'
import {convert,drawings,source} from '../scripts/learn'
import ai from '../crayons/learn/ai.js'
import logic,{grow} from '../crayons/learn/logic.js'
import maths from '../crayons/learn/maths.js'
import money from '../crayons/learn/money.js'
import yoga from '../crayons/learn/yoga.js'
import texts from '../crayons/learn/texts.js'
import hatha from '../crayons/learn/hatha.js'
import body from '../crayons/learn/body.js'
import health from '../crayons/learn/health.js'

const {paths}=await source(),drawn=await drawings()
const pictures=(list:typeof paths)=>list.flatMap(p=>p.units.flatMap(u=>u.steps.flatMap(s=>[...s.play,...s.reserve]))).filter(q=>q.kind==='picture'&&!q.image)
const art:Record<string,[string,string|((t:number)=>string)]>={...ai,...logic,...maths,...money,...yoga,...texts,...hatha,...body,...health} as any
const still=(id:string)=>{ const a=art[id][1]; return typeof a==='function'?a(0):a }
const plain=(s:string)=>s.toLowerCase().replace(/[“”"‘’'.,:!?]/g,'').replace(/\s+/g,' ').trim()

test('every picture question has its drawing',()=>{
  expect(pictures(paths).filter(q=>!drawn.has(`art/learn/${q.id}.webp`)).map(q=>q.id)).toEqual([])
})

test('each drawing belongs to a question and has been exported, with no file left over',async()=>{
  const known=new Set(pictures(paths).map(q=>q.id))
  expect(Object.keys(art).filter(id=>!known.has(id))).toEqual([])
  const files=async(dir:string)=>(await readdir(import.meta.dir+'/../public/art/learn'+dir)).filter(f=>f.endsWith('.webp')).sort()
  expect(await files('')).toEqual(Object.keys(art).map(id=>id+'.webp').sort())
  expect(await files('/form')).toEqual(Object.keys(art).filter(id=>typeof art[id][1]==='function').map(id=>id+'.webp').sort())
})

test('a moving drawing draws cleanly, and its question says it has a film',()=>{
  for(const id in art) { const a=art[id][1]; if(typeof a==='function') expect([id,/NaN|undefined/.test([0,.25,.5,.75].map(a).join(''))]).toEqual([id,false]) }
  const flags=pictures(paths).map(q=>[q.id,!!(convert(q,drawn) as any).film])
  expect(flags.filter(([id,film])=>film!==(typeof art[id as string][1]==='function'))).toEqual([])
})

test('words quoted in a picture description are in the drawing',()=>{
  const missing:string[]=[]
  for(const q of pictures(paths)) if(art[q.id]) {
    const words=plain([...still(q.id).matchAll(/<text[^>]*>([^<]*)</g)].map(m=>m[1]).join(' '))
    for(const [,quote] of (q as any).picture.matchAll(/“([^”]+)”/g)) if(!words.includes(plain(quote))) missing.push(q.id+': '+quote)
  }
  expect(missing).toEqual([])
})

test('the maze has five ways in and exactly one way back from the star',async()=>{
  const seed=+(await Bun.file(import.meta.dir+'/../crayons/learn/logic.js').text()).match(/M=grow\((\d+)\)/)![1],{n,m,joined,star,from}=grow(seed)
  const seen=new Set([star]),queue=[star]
  let links=0
  while(queue.length) {
    const q=queue.pop()!
    for(const v of [q%n?q-1:-1,q%n<n-1?q+1:-1,q-n,q+n]) if(v>=0&&v<n*m&&joined(q,v)) {links++;if(!seen.has(v)) {seen.add(v);queue.push(v)}}
  }
  expect([...seen].filter(q=>q%n===0&&!from.has(q)).length).toBe(1)
  expect(links/2).toBe(seen.size-1)
})
