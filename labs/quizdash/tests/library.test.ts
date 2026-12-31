import {showsTopic} from '../src/logo-pictures'
import {test,expect} from 'bun:test'
import {dayKey} from '../public/daily.js'
import {library,validateEntry} from '../scripts/library'
import {folders,grouped,info,topics} from '../public/lobby.js'
import {existsSync,readFileSync} from 'node:fs'
import {App,blank} from '../web/app'
import {picks} from '../web/home'
import {shelves} from '../web/shelves'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
const screen=(view:any,profile={})=>renderToStaticMarkup(createElement(App,{s:{...blank(),view,profile:{...blank().profile,...profile}}} as any))
import {bank} from './bank'
import {mkdtemp,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

test('all metadata matches validated server packs and excludes answers',async()=>{
  const packs=(await library()).filter(p=>showsTopic('web',p.id))
  expect(packs.map(p=>p.id)).toEqual(topics)
  for(const pack of packs){
    expect(info[pack.id].count).toBe(pack.questions.length)
    expect(info[pack.id].questions).toBeUndefined()
  }
  for(let i=0;i<25;i++) {
    const mixed=await bank.deck('mixed',7)
    expect(mixed.some(q=>info[q.topic].spoilers)).toBe(false)
    expect(new Set(mixed.map(q=>info[q.topic].category)).size).toBe(7)
  }
})
test('ios category folders match the web lobby',()=>{
  const swift=readFileSync(new URL('../ios/Quizdash/Game/TopicGroup.swift',import.meta.url),'utf8')
  expect(swift).not.toContain('More quizzes')
  expect(swift).not.toContain('TV & movies')
  for(const folder of folders){
    expect(swift).toContain(`"${folder.title}"`)
    for(const id of folder.broad) expect(swift).toContain(`"${id}"`)
    expect(topics).toEqual(expect.arrayContaining(folder.broad))
  }
  const names=new Set(folders.map(f=>f.title))
  for(const id of topics) expect(names.has(info[id].category)).toBe(true)
})
test('Topics has every category, and each category every topic in it',()=>{
  const all=screen({name:'topics'})
  for(const g of grouped(topics)) {
    expect(all).toContain(`href="/?category=${encodeURIComponent(g.title)}"`)
    const inside=screen({name:'category',id:g.title})
    for(const id of g.ids) expect(inside.split(`data-do="topic:${id}"`)).toHaveLength(2)
  }
  expect(all).not.toContain('data-do="category:Saved"')
  expect(screen({name:'topics'},{saved:['flags']})).toContain('data-do="category:Saved"')
})
test('home suggests what is new, then what you play, and never repeats a topic',()=>{
  const keys=(s:any)=>picks({...blank(),...s}).map(p=>p.key)
  expect(keys({})).toEqual(['daily','flags','mixed'])
  expect(keys({quiz:{day:'2026-12-30',score:90}})).not.toContain('daily')
  const profile={...blank().profile,stats:{flags:{xp:20},comics:{xp:10}},history:['comics','mixed','comics','flags','space'].map(topic=>({topic}))}
  expect(keys({profile,turns:2})).toEqual(['daily','turn','comics','flags','space','mixed'])
  for(let day=1;day<29;day++) {
    const list=keys({profile,turns:1,today:`2026-12-${String(day).padStart(2,'0')}`})
    expect(new Set(list).size).toBe(list.length)
  }
})
test('home suggests Learn once a course is begun, and lets other suggestions go',async()=>{
  const index=await Bun.file(new URL('../public/content/learn/v1/index.json',import.meta.url)).json(),ago=(n:number)=>dayKey(new Date(Date.now()-n*86400000))
  const idea=(n:number,due:number)=>({at:ago(n),ok:ago(n),done:ago(n),missed:false,n:0,due:ago(-due)}),learnt=(ideas:any)=>({...blank().profile,learn:{ideas}})
  const list=(profile:any,s:any={})=>picks({...blank(),learn:{index},profile,...s}),find=(profile:any)=>list(profile).find(p=>p.key==='learn')
  // Nobody else sees a difference.
  expect(list(blank().profile).map(p=>p.key)).toEqual(['daily','flags','mixed'])
  expect(picks({...blank(),profile:learnt({'ai1.1':idea(1,6)})}).map(p=>p.key)).not.toContain('learn')
  const next=find(learnt({'ai1.1':idea(1,6)}))!
  expect(next).toMatchObject({why:'Carry on learning',name:index.paths.find((p:any)=>p.id==='ai').units[0].steps[1].title,press:'Carry on',action:'lesson:ai1.2',family:'Tech'})
  expect(find(learnt({'ai1.1':idea(8,-1)}))).toMatchObject({why:'From what you learned',name:'1 idea to review',press:'Review',action:'recall'})
  expect(find(learnt({'ai1.1':idea(8,-1),'ai1.2':idea(8,0)}))!.name).toBe('2 ideas to review')
  expect(find(learnt({'ai1.1':idea(14,6)}))).toBeDefined()
  expect(find(learnt({'ai1.1':idea(15,6)}))).toBeUndefined()
  // A course drawn as a figure gets the yoga drawing: her head would show above the bird's.
  expect(find(learnt({'hatha1.1':idea(1,6)}))!.art).toContain('tiles/yoga-fitness.webp')
  const busy={...learnt({'ai1.1':idea(1,6)}),history:[{topic:'comics'},{topic:'space'}]}
  expect(list(busy).map(p=>p.key)).toEqual(['daily','learn','comics','flags','mixed'])
  expect(list(busy,{quiz:{score:9}}).map(p=>p.key)).toEqual(['learn','comics','space','flags','mixed'])
  expect(list({...busy,ready:1},{turns:1}).map(p=>p.key)).toEqual(['gift','daily','turn','learn','mixed'])
})
test('a topic with a course leads to it, and no other topic mentions Learn',async()=>{
  const index=await Bun.file(new URL('../public/content/learn/v1/index.json',import.meta.url)).json(),map=await Bun.file(new URL('../content/learn/topics.json',import.meta.url)).json()
  const page=(id:string,learn:any={index},ideas:any={})=>renderToStaticMarkup(createElement(App,{s:{...blank(),view:{name:'topic',id},learn,profile:{...blank().profile,learn:{ideas}}}} as any))
  for(const id of topics) expect([id,page(id).includes('<strong>Learn</strong>')]).toEqual([id,id in map])
  for(const [id,to] of Object.entries<string>(map)) {
    expect(topics).toContain(id)
    const [kind,target]=to.split(':')
    expect(page(id)).toContain(`href="/?${kind}=${target}"`)
    expect((kind==='subject'?index.subjects:index.paths).some((x:any)=>x.id===target)).toBe(true)
  }
  expect(page('artificial-intelligence')).toContain('<small>8 units</small>')
  expect(page('artificial-intelligence',{index},{'ai1.1':{done:'2026-12-31'}})).toContain('<small>1 of 48 steps</small>')
  expect(page('yoga-fitness')).toContain('<small>6 courses</small>')
  // It holds its place while loading, and goes if the course is not visible.
  expect(page('money',{loading:true})).toContain('<strong>Learn</strong>')
  expect(page('money',{index:{...index,paths:index.paths.filter((p:any)=>p.id!=='money')}})).not.toContain('<strong>Learn</strong>')
})
test('TV and movies use vertical covers and the rest are tiles',()=>{
  for(const id of topics) {
    const {category,format}=info[id]
    if(format!=='tile') expect(['TV shows','Movies','Music']).toContain(category)
  }
})
test('films and shows have posters, and the rest of the web is our own art',async()=>{
  const pages=screen({name:'home'})+grouped(topics).map(g=>screen({name:'category',id:g.title})).join('')
  const script=await Bun.file(new URL('../scripts/fetch-posters.ts',import.meta.url)).text()
  for(const id of topics.filter(id=>info[id].format==='poster')) {
    expect(pages).toContain(`/art/posters/${id}.jpg`)
    // The script must know which poster to fetch.
    expect(script).toMatch(new RegExp(`^  '?${id}'?: \\[`,'m'))
  }
  for(const [,src] of pages.matchAll(/ src="([^"]+)"/g)) {
    expect(src).toStartWith('/art/')
    // Posters are fetched per copy and never in git, so they may not be here.
    if(src.startsWith('/art/posters/')) continue
    expect(existsSync(new URL('../public'+src.split('?')[0],import.meta.url))).toBe(true)
  }
})
test('categories, saved topics and search',()=>{
  const saved=screen({name:'category',id:'Saved'},{saved:['flags']})
  expect(saved).toContain('World Flags')
  expect(saved).not.toContain('Breaking Bad')
  expect(screen({name:'category',id:'Saved'})).toContain('No saved topics yet')
  // Wide surveys come before single topics.
  const shows=screen({name:'category',id:'TV shows'})
  expect(shows.indexOf('TV Rewind')).toBeLessThan(shows.indexOf('Breaking Bad'))
  expect(shows).not.toContain('World Flags')
  const search=(q:string)=>screen({name:'topics',q})
  expect(search('ted lasso')).toContain('1 topic')
  expect(search('friends')).toContain('Sitcom Classics')
  expect(search('basketball')).toContain('US Sports')
  expect(search('zxqw')).toContain('Nothing called')
})
test('a finished challenge earns XP and awards once',()=>{
  const profile:any={stats:{science:{xp:90,total:10,correct:9}}}
  const results=[{topic:'science',correct:true},{topic:'science',correct:false}]
  award(profile,'c1',results)
  award(profile,'c1',results)
  expect(profile.stats.science).toEqual({xp:100,total:12,correct:10})
  expect(Object.keys(profile.earned)).toEqual(['science.100'])
})
test('review can extend a pack without altering the catalog and rejects duplicates',async()=>{
  const folder=await mkdtemp(join(tmpdir(),'quizdash-check-'))
  const additions={extends:'science',sources:['https://example.org/'],questions:Array.from({length:10},(_,i)=>['Test question '+i,'A','B','C','D'])}
  const save=()=>writeFile(join(folder,'science.json'),JSON.stringify(additions))
  await save()
  const count=async(draft?:string)=>(await library(draft)).find(p=>p.id==='science')!.questions.length
  expect(await count(folder)).toBe(await count()+10)
  additions.questions[1]=additions.questions[0]
  await save()
  await expect(library(folder)).rejects.toThrow('Duplicate question')
  expect(()=>validateEntry(['Test?','A','B','C','a'],new Set())).toThrow('Repeated option')
})

import {award,record} from '../public/progress.js'
import {tiers} from '../public/awards.js'
test('award dates are recorded once and match the native milestones',async()=>{
  expect(await Bun.file(import.meta.dir+'/../ios/Quizdash/Resources/awards.json').json()).toEqual(tiers)
  const profile={history:[],stats:{science:{xp:90,total:10,correct:9}}}
  const results=[{topic:'science',kind:'order',key:[1,0],winner:0,picks:[{order:[1,0]}]},
    {topic:'science',kind:'estimate',key:200,tolerance:2,winner:1,picks:[{value:199}]}]
  const game={me:0,topic:'science',results,id:'match'}
  const saved=record(profile,game)
  expect(saved.correct).toBe(2)
  expect(saved.awards).toEqual(['science.100'])
  expect(record(profile,game)).toBeUndefined()
  expect(record(profile,{...game,id:'second'}).awards).toEqual([])
})
test('every topic in a long category has a place on one shelf',()=>{
  for(const g of grouped(topics)) {
    if(!shelves[g.title]) { expect(g.ids.length).toBeLessThan(10); continue }
    const named=shelves[g.title].flatMap(([,,ids]:string[])=>ids.split(' ').filter(Boolean))
    expect(new Set(named).size).toBe(named.length)
    expect(named.filter((id:string)=>!g.ids.includes(id))).toEqual([])
    if(!['TV shows','Movies'].includes(g.title)) expect(g.ids.filter((id:string)=>!named.includes(id))).toEqual([])
    const page=screen({name:'category',id:g.title})
    for(const id of g.ids) expect(page).toContain(`data-do="topic:${id}"`)
  }
})
