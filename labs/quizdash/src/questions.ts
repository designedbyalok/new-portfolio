import {packs} from './packs'
import type {Pack} from '../scripts/library'

export type Topic = string
export interface Question {
  topic:string
  prompt:string
  options:string[]
  image?:string
  alt?:string
}

export const topics = packs.map(p=>p.id)
const byTopic = new Map<string,Question[]>()
const byCategory = new Map<string,string[]>()
for(const pack of packs as Pack[]) {
  const {id,category,spoilers,questions} = pack
  byTopic.set(id,questions.map(row=>{
    if(!Array.isArray(row)) return {topic:id,...row}
    const [prompt,...options] = row
    return {topic:id,prompt,options}
  }))
  // Keep spoiler-heavy quizzes opt-in and avoid weighting large categories more.
  if (!spoilers) {
    const group = byCategory.get(category) ?? []
    group.push(id)
    byCategory.set(category,group)
  }
}
export const bank = Array.from(byTopic.values()).flat()
export function shuffled<T>(input:T[]):T[] {
  const out = input.slice()
  for(let i=out.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1))
    ;[out[i],out[j]]=[out[j],out[i]]
  }
  return out
}
export const questionId = (q:Question)=>q.image || q.prompt

function mixedOrder() {
  const groups = shuffled([...byCategory.values()]).map(ids=>shuffled(ids))
  const order:string[]=[]
  while(groups.some(ids=>ids.length)) for(const ids of groups) {
    const id=ids.pop()
    if(id) order.push(id)
  }
  return order
}

export function deck(topic: Topic, size:number, recent:string[] = []) {
  const order = topic==='mixed' ? mixedOrder() : [topic]
  const used = new Set<string>(), prior = new Set(recent)
  return Array.from({length:size},(_,i)=>{
    const candidates = byTopic.get(order[i%order.length])!.filter(q=>!used.has(questionId(q)))
    const fresh = candidates.filter(q=>!prior.has(questionId(q)))
    const pool = fresh.length ? fresh : candidates
    const q = pool[Math.floor(Math.random()*pool.length)]
    used.add(questionId(q))
    const options=shuffled(q.options)
    return {...q,options,key:options.indexOf(q.options[0])}
  })
}
