import {test,expect} from 'bun:test'
import {library,validateEntry} from '../scripts/library'
import {folders,grouped,info,topics} from '../public/lobby.js'
import {existsSync,readFileSync} from 'node:fs'
import {App,blank} from '../web/app'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
const screen=(view:any,profile={})=>renderToStaticMarkup(createElement(App,{s:{...blank(),view,profile:{...blank().profile,...profile}}} as any))
import {deck} from '../src/questions'
import {mkdtemp,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

test('all metadata matches validated server packs and excludes answers',async()=>{
  const packs=await library()
  expect(packs.map(p=>p.id)).toEqual(topics)
  for(const pack of packs){
    expect(info[pack.id].count).toBe(pack.questions.length)
    expect(info[pack.id].questions).toBeUndefined()
  }
  for(let i=0;i<25;i++) {
    const mixed=deck('mixed',7)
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
test('home has a shelf for every category and links to every topic',()=>{
  const home=screen({name:'home'})
  for(const g of grouped(topics)) expect(home).toContain(`href="/?category=${encodeURIComponent(g.title)}"`)
  for(const id of topics) expect(home).toContain(`data-do="topic:${id}"`)
  expect(home).not.toContain('Jump back in')
  const mine=screen({name:'home'},{saved:['flags'],history:[{topic:'comics'},{topic:'mixed'},{topic:'comics'}]})
  expect(mine).toContain('Jump back in')
  expect(mine).toContain('class="continue"')
  expect(mine.match(/class="continue"/g)).toHaveLength(1)
  expect(mine).toContain('data-do="category:Saved"')
})
test('TV, movies and books use vertical covers and the rest are tiles',()=>{
  for(const id of topics) {
    const {category,format}=info[id]
    expect(format!=='tile').toBe(['TV shows','Movies'].includes(category)||['comics','indian-books'].includes(id))
  }
})
test('every cover on the web is our own art',()=>{
  const home=screen({name:'home'})
  for(const [,src] of home.matchAll(/ src="([^"]+)"/g)) {
    expect(src).toStartWith('/art/')
    expect(existsSync(new URL('../public'+src,import.meta.url))).toBe(true)
  }
})
test('categories, saved topics and search',()=>{
  const saved=screen({name:'category',id:'Saved'},{saved:['flags']})
  expect(saved).toContain('World flags')
  expect(saved).not.toContain('Breaking Bad')
  expect(screen({name:'category',id:'Saved'})).toContain('No saved quizzes yet')
  // Wide surveys come before single topics.
  const shows=screen({name:'category',id:'TV shows'})
  expect(shows.indexOf('TV rewind')).toBeLessThan(shows.indexOf('Breaking Bad'))
  expect(shows).not.toContain('World flags')
  const search=(q:string)=>screen({name:'search',q})
  expect(search('ted lasso')).toContain('1 topic')
  expect(search('friends')).toContain('Sitcom classics')
  expect(search('basketball')).toContain('US sports')
  expect(search('zxqw')).toContain('No quizzes found')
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
