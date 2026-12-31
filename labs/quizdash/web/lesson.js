// Plays one run of Learn: a step, a unit check or today's reviews. No clock and no server: the questions
// are static files (scripts/learn.ts) and the rules are in public/learn.js. web/learn.jsx draws it.
import {deal,isCorrect,normalize,questionHash} from '../src/questions.ts'
import {answer,courseTotals,current,dueOn,finish,finishedOn,nextIn,nextUnit,planCheck,startCheck,startReview,startStep,wayInto,REVIEW} from '../public/learn.js'

const folder = '/content/learn/v1/'
async function get(file) {
  const response = await fetch(folder+file)
  if(!response.ok) throw new Error('Could not load '+file)
  return response.json()
}
export const loadIndex = () => get('index.json')
const units = new Map()
/** A unit's file, kept once loaded. A failed load is not kept, so trying again works. */
async function loadUnit({id,version}) {
  const key = id+'.json?v='+version
  if(!units.has(key)) units.set(key,await get(key))
  return units.get(key)
}

/** Where a path, unit or step sits in the index. */
export const findPath = (index,id) => index?.paths.find(p=>p.id===id)
export const findSubject = (index,id) => index?.subjects?.find(s=>s.id===id)
/** The subject a path belongs to, when it has a page of its own. A subject with one course opens that course. */
export const subjectOf = (index,path) => index?.subjects?.find(s=>s.courses.length>1&&s.courses.some(c=>c.id===path))
export function findUnit(index,id) {
  for(const path of index?.paths??[]) for(const unit of path.units) if(unit.id===id) return {path,unit}
}
export function findStep(index,id) {
  for(const path of index?.paths??[]) for(const unit of path.units) { const step = unit.steps.find(s=>s.id===id); if(step) return {path,unit,step} }
}

/** The answers are lettered A to D, so when they name things lettered in a picture (Tray A, Tray B), each goes beside its own letter. */
function lettered(q) {
  const named = q.options.map(option=>option.match(/^\w+ ([A-D])(?:,|$)/)?.[1]), letters = named.filter(Boolean).sort().join('')
  if(letters.length<2||!'ABCD'.startsWith(letters)) return q
  const rest = q.options.filter((_,i)=>!named[i]), options = [...letters].map(letter=>q.options[named.indexOf(letter)]).concat(rest)
  return {...q,options,key:options.indexOf(q.options[q.key])}
}
/** Shuffled for the screen. An ordering question never arrives already solved. */
export function dealt(path,entry) {
  for(;;) {
    // Only Learn has films for its drawings, so the match rules don't know about them.
    const q = {...deal(normalize(path,entry)),...(entry.film&&{film:true})}
    if(q.kind==='choice') return lettered(q)
    if(q.kind!=='order'||q.key.some((v,i)=>v!==i)) return q
  }
}

/** Why the answer is what it is. Some courses also say why the option picked is wrong: options are shuffled, and those reasons follow the order they were written in. */
export function reason(entry,q,mine,right) {
  const slip = !right&&entry.wrong?.[entry.options.indexOf(q.options[mine?.choice])-1]
  return (slip?slip+' ':'')+entry.why
}

/**
 * `launch` is {step:id}, {check:unit id} or {reviews:true}.
 * Stages: loading, failed, scene, trick, ask, why (answered, with the reason), end.
 * `tricks` is for an app that can play them (web/tricks). Without it, a course taught through tricks is played like any other.
 */
export function createLesson(launch,{index,progress,day,save,sound,change,tricks=false}) {
  const s = {kind:launch.step?'step':launch.check?'check':'review',launch,stage:'loading'}
  let gone = false, byId = {}, forward
  const set = next => { if(!gone) { Object.assign(s,next); change() } }

  function ask() {
    const item = current(s.run), entry = byId[item.q], at = findStep(index,item.idea)
    set({stage:'ask',item,entry,path:at.path.id,q:dealt(at.path.id,entry),mine:null,result:null})
    sound('go')
  }
  function end() {
    const today = day(), before = progress(), result = finish(before,s.run,today)
    if(s.halved) { result.score /= 2; result.of /= 2 }
    // Written before the screen changes, so closing the tab here loses nothing.
    save(result.progress)
    const unit = s.unit&&findUnit(index,s.unit.id).unit, next = unit&&nextIn(unit,result.progress,wayInto(result.progress,s.path))
    // A finished unit leads to another one.
    const onward = unit&&(result.passed||s.kind==='step'&&!next)?nextUnit(findPath(index,s.path),unit.id,result.progress):null
    // The check that finishes the whole course ends on its own screen, once.
    const path = findPath(index,s.path), all = path?.units.map(u=>u.id)
    const course = result.passed&&finishedOn(all,result.progress)&&!finishedOn(all,before)?{id:path.id,title:path.title,...courseTotals(path,result.progress)}:undefined
    // So a challenge sent from here asks a friend something the player hasn't just answered.
    const asked = [...new Set(s.run.queue.flatMap(item=>byId[item.q]?questionHash(byId[item.q]):[]))]
    set({stage:'end',asked,result,course,next:result.passed?null:next,onward,left:dueOn(index,result.progress,today).length})
    sound(result.passed||result.score===result.of?'win':'end')
  }
  /** The trick has its own screens. It says how to go on after a question, and at the end how each of its scored parts went. */
  function trick() {
    set({stage:'trick',sound,going:next=>{ forward = next },failed:()=>set({stage:'failed'}),played(used) {
      forward = null
      const parts = Object.entries(used), once = {queue:parts.map(([q])=>({idea:launch.step,q})),marks:parts.map(([,right])=>right)}
      // A trick asks fewer than a step's six, where two wrong bring the idea back tomorrow. Here half wrong does.
      const wrong = once.marks.filter(right=>!right).length
      s.halved = wrong===1&&parts.length===2
      const queue = s.halved?[...once.queue,...once.queue]:once.queue, marks = s.halved?[...once.marks,...once.marks]:once.marks
      s.run = {kind:'step',id:launch.step,queue,marks,at:queue.length}
      end()
    }})
  }
  return {
    state:s,
    async begin() {
      try {
        const now = progress()
        let ideas, plan
        if(s.kind==='step') {
          const at = findStep(index,launch.step)
          Object.assign(s,{path:at.path.id,unit:at.unit,title:at.step.title})
          ideas = [launch.step]
        } else if(s.kind==='check') {
          const at = findUnit(index,launch.check)
          Object.assign(s,{path:at.path.id,unit:at.unit,title:at.unit.title})
          ideas = plan = planCheck(at.path,launch.check,now)
        } else {
          plan = dueOn(index,now,day()).slice(0,REVIEW)
          if(!plan.length) throw new Error('Nothing to review')
          Object.assign(s,{path:plan[0].path,title:'Reviews'})
          ideas = plan.map(d=>d.idea)
        }
        change()
        const files = await Promise.all([...new Set(ideas.map(id=>findStep(index,id).unit))].map(loadUnit))
        if(gone) return
        const steps = Object.fromEntries(files.flatMap(f=>f.steps).map(step=>[step.id,step]))
        byId = Object.fromEntries(Object.values(steps).flatMap(step=>[...step.play,...step.reserve]).map(q=>[q.id,q]))
        s.step = steps[launch.step]
        s.run = s.kind==='step'?startStep(s.step):s.kind==='check'?startCheck(launch.check,plan,steps,now):startReview(plan,steps,now)
        s.pictures = [...new Set(s.run.queue.flatMap(item=>byId[item.q].image??[]))]
        if(s.kind==='step'&&wayInto(now,s.path)==='new') {
          s.tricky = tricks&&!!s.step.explain
          if(s.tricky&&s.step.opening) s.step = {...s.step,scene:s.step.opening}
          set({stage:'scene'})
        }
        else ask()
      } catch(error) { console.error('Learn:',error); set({stage:'failed'}) }
    },
    submit(pick) {
      if(s.stage!=='ask') return
      const right = isCorrect(s.q,{...pick,time:0})
      set({stage:'why',mine:pick,right,result:{key:s.q.key,tolerance:s.q.tolerance},run:answer(s.run,right)})
      sound(right?'right':'wrong')
    },
    next() {
      if(s.stage==='trick') forward?.()
      else if(s.stage==='scene') s.tricky?trick():ask()
      else if(s.stage==='why') current(s.run)?ask():end()
    },
    stop() { gone = true }
  }
}
