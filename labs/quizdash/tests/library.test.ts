import {test,expect} from 'bun:test'
import {library,validateEntry} from '../scripts/library'
import {folders,grouped,info,topics} from '../public/lobby.js'
import {readFileSync} from 'node:fs'
import {Library} from '../web/views'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
const shelves=(profile:any,sort:string,category:string,filter='')=>renderToStaticMarkup(createElement(Library,{profile,sort,category,filter}))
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
  const swift=readFileSync(new URL('../ios/Quizdash/Views/LobbyView.swift',import.meta.url),'utf8')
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
test('saved filters, categories and cross-category search',()=>{
  const profile={stats:{},saved:['flags']}
  const saved=shelves(profile,'Recommended','Saved')
  expect(saved).toContain('World flags')
  expect(saved).not.toContain('Breaking Bad')
  const home=shelves(profile,'Recommended','All')
  expect(home).toContain('Browse topics')
  expect(home).toContain('TV shows')
  expect(home).toContain('Movies')
  const showsCount=grouped(topics).find(g=>g.title==='TV shows').ids.length
  expect(home).toContain(`>${showsCount} topics<`)
  expect(home).not.toContain('Breaking Bad')
  expect(home).not.toContain('TV & movies')
  expect(home).not.toContain('More quizzes')
  const shows=shelves(profile,'Recommended','TV shows')
  expect(shows).toContain('Wide quizzes')
  expect(shows).toContain('TV rewind')
  expect(shows.indexOf('TV rewind')).toBeLessThan(shows.indexOf('Breaking Bad'))
  expect(shows).toContain('>Topics<')
  expect(shows).toContain('Breaking Bad')
  const world=shelves(profile,'Recommended','World')
  expect(world.indexOf('Geography')).toBeLessThan(world.indexOf('World flags'))
  expect(shelves(profile,'Recommended','World','ted lasso')).toContain('Ted Lasso')
  expect(shelves(profile,'Recommended','All','friends')).toContain('Sitcom classics')
  expect(shelves(profile,'Recommended','All','basketball')).toContain('US sports')
  expect(shelves(profile,'Recommended','All','zxqw')).toContain('No quizzes found')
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

import {record} from '../public/progress.js'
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
