import {test,expect} from 'bun:test'
import {library,validateEntry} from '../scripts/library'
import {library as shelves,info,topics} from '../public/lobby.js'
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
test('saved filters, categories and cross-category search',()=>{
  const profile={stats:{},saved:['flags']}
  const saved=shelves(profile,'Recommended','Saved')
  expect(saved).toContain('World flags')
  expect(saved).not.toContain('Breaking Bad')
  expect(shelves(profile,'Recommended','TV shows')).toContain('Breaking Bad')
  expect(shelves(profile,'Recommended','World','ted lasso')).toContain('Ted Lasso')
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
