// The rules of Learn: what comes next, what comes back, and when an idea counts as learned.
// No screens, storage or clock here. Days are the player's own calendar days, as YYYY-MM-DD (dayKey in daily.js).
//
// An idea is what one step teaches, so ideas share their step's id. Every function returns new
// objects and changes nothing it is given, and a run is plain JSON that can be saved half way.

export const PASS = 8, CHECK = 10, OLDER = 2, REVIEW = 10
/** An idea is missed when this many of a step's questions were wrong the first time. */
export const MISSED = 2
/** Days from one review to the next, for an idea that was missed and for one that was right. */
export const GAPS = {missed:[1,3,7,21], right:[7,21]}
/** new: New to This. basics: Know the Basics. test: Test Me. */
export const WAYS = ['new','basics','test']

/**
 * ways: {[path]: {id, at}}. id: one of WAYS. at: when it was picked, in milliseconds, so the latest pick wins.
 * ideas: {[step]: {at, missed, n, due?, ok?, learned?, done?, used?}}
 *   at: last day it was asked. n: reviews passed since `missed` last changed. due: day of the next review, none once finished.
 *   ok: first day it was right. learned: day it was right again. done: first day its step was finished.
 *   used: questions already asked in checks and reviews, oldest first.
 * checks: {[unit]: {best, tries, passed?}}
 */
export const blankLearn = () => ({ways:{},ideas:{},checks:{}})
/** How the player came into a path. Someone new to one subject can know another well. */
export const wayInto = (progress,path) => WAYS.includes(progress.ways[path]?.id)?progress.ways[path].id:'new'
export const chooseWay = (progress,path,id,at) => ({...progress,ways:{...progress.ways,[path]:{id,at}}})

const later = (day,days) => new Date(Date.parse(day+'T00:00:00Z')+days*86400000).toISOString().slice(0,10)
function shuffled(list,random) {
  const out = [...list]
  for(let i=out.length-1;i>0;i--) { const j = Math.floor(random()*(i+1)); [out[i],out[j]] = [out[j],out[i]] }
  return out
}

/** An idea after it was right or missed on a day. */
export function mark(idea,right,day) {
  // A day back, such as after flying west, counts as the same day.
  if(idea&&day<idea.at) day = idea.at
  if(!right) return {...idea,at:day,missed:true,n:0,due:later(day,GAPS.missed[0])}
  const next = {...idea,at:day,ok:idea?.ok??day}
  if(!idea) return {...next,missed:false,n:0,due:later(day,GAPS.right[0])}
  if(day>next.ok) next.learned ??= day
  // Right before its day, such as in a unit check, is good news but not the review it was waiting for.
  if(!idea.due||day<idea.due) return next
  next.n = idea.n+1
  const gap = GAPS[idea.missed?'missed':'right'][next.n]
  if(gap) next.due = later(day,gap)
  else delete next.due
  return next
}

/** What to open next in a unit: a step's id, 'check', or null when there is nothing left. `unit` is from index.json. */
export function nextIn(unit,{ideas,checks},way='new') {
  const check = checks[unit.id]
  if(way==='test') {
    if(!check) return 'check'
    if(check.passed) return null
    // After a failed check, only the steps it showed were missed.
    return unit.steps.find(s=>ideas[s.id]?.missed&&!ideas[s.id].done)?.id ?? 'check'
  }
  return unit.steps.find(s=>!ideas[s.id]?.done)?.id ?? (check?.passed?null:'check')
}

/** Where to carry on in a path: a unit already begun, then the first with something left. Nothing when it is all done. */
export function nextInPath(path,progress) {
  const way = wayInto(progress,path.id), open = path.units.map(unit=>({unit,next:nextIn(unit,progress,way)})).filter(u=>u.next)
  const begun = ({unit}) => progress.checks[unit.id]||unit.steps.some(s=>progress.ideas[s.id]?.done)
  return open.find(begun)??open[0]??null
}
/**
 * Where to go once a unit is finished: the next unit in order whose check isn't passed, going round to the start
 * of the path after the last one. Nothing when every check is passed.
 */
export function nextUnit(path,unitId,progress) {
  const from = path.units.findIndex(u=>u.id===unitId)+1
  const unit = [...path.units.slice(from),...path.units.slice(0,from)].find(u=>u.id!==unitId&&!progress.checks[u.id]?.passed)
  return unit?{unit,next:nextIn(unit,progress,wayInto(progress,path.id))}:null
}
/** The day a path's last unit check was passed, once every one has been. */
export function finishedOn(units,progress) {
  const days = units.map(id=>progress?.checks?.[id]?.passed)
  return days.length&&days.every(Boolean)?days.sort().at(-1):null
}
/** What a finished course adds up to. Checks can be passed without doing the steps, so `steps` may be anything from 0. `back` is how many ideas still have a review to come. */
export function courseTotals(path,progress) {
  const ideas = path.units.flatMap(u=>u.steps).map(s=>progress.ideas[s.id]).filter(Boolean)
  return {checks:path.units.length,steps:ideas.filter(i=>i.done).length,learned:ideas.filter(i=>i.learned).length,back:ideas.filter(i=>i.due&&!i.learned).length}
}
/** The one thing to put first on Learn: the path played last, or the first one with something left. */
export function carryOn(index,progress) {
  const last = path => path.units.flatMap(u=>u.steps.map(s=>progress.ideas[s.id]?.at??'')).sort().at(-1)??''
  const order = index.subjects?.flatMap(s=>s.courses.map(c=>c.id))??[], place = path => { const i = order.indexOf(path.id); return i<0?order.length:i }
  for(const path of [...index.paths].sort((a,b)=>last(a)<last(b)?1:last(a)>last(b)?-1:place(a)-place(b))) {
    const at = nextInPath(path,progress)
    if(at) return {path,...at,begun:!!last(path)}
  }
  return null
}

/** How many days Home still suggests Learn after the last lesson, check or review. */
export const HOME = 14
/** Whether Home may suggest Learn at all. It needs no list of paths, so Home loads that only when this is true. */
export const lately = ({ideas},day) => { const last = Object.values(ideas).map(i=>i.at).sort().at(-1); return !!last&&day<=later(last,HOME) }
/** Learn's one suggestion on Home: ideas due first, then the next step of a path already begun. `path` is an id. */
export function onHome(index,progress,day) {
  if(!lately(progress,day)) return null
  const due = dueOn(index,progress,day)
  if(due.length) return {path:due[0].path,due:due.length}
  const on = carryOn(index,progress)
  return on?.begun?{path:on.path.id,unit:on.unit.id,next:on.next}:null
}

const run = (kind,id,queue) => ({kind,id,queue,at:0,marks:[]})
/** The six questions of a step, in order. `step` is from its unit's file. */
export const startStep = step => run('step',step.id,step.play.map(q=>({idea:step.id,q:q.id})))

/** A question for a check or review: from the reserve if one is unused, then one only seen in the step, then the one asked longest ago. */
function ask(step,used,random,fits) {
  const rank = q => used.includes(q.id)?2+used.lastIndexOf(q.id):step.reserve.includes(q)?0:1
  return shuffled([...step.reserve,...step.play].filter(fits),random).sort((a,b)=>rank(a)-rank(b))[0].id
}
/** `steps`: every step named in `ids`, by id. The same idea can be asked twice, never the same question. */
function questions(ids,steps,progress,random,fits=()=>true) {
  const used = {}
  return ids.map(idea=>{
    const list = used[idea] ??= [...progress.ideas[idea]?.used??[]], q = ask(steps[idea],list,random,fits)
    list.push(q)
    return {idea,q}
  })
}

/**
 * The ideas a unit check asks about, so the app knows which unit files to load. Two come from other units the
 * player has begun, longest waiting first. With none begun, all ten come from this unit. `path` is from index.json.
 */
export function planCheck(path,unitId,progress,random=Math.random) {
  const {ideas} = progress, own = path.units.find(u=>u.id===unitId).steps.map(s=>s.id)
  const wait = id => ideas[id].due??'9999'
  const older = shuffled(path.units.filter(u=>u.id!==unitId).flatMap(u=>u.steps.map(s=>s.id)).filter(id=>ideas[id]),random)
    .sort((a,b)=>wait(a)<wait(b)?-1:wait(a)>wait(b)?1:0).slice(0,OLDER)
  // Every step has a turn before any has a second one, which goes to missed ideas first.
  const mixed = shuffled(own,random), again = [...mixed.filter(id=>ideas[id]?.missed),...mixed.filter(id=>!ideas[id]?.missed)]
  const plan = []
  for(let i=0;plan.length<CHECK-older.length;i++) plan.push(i<own.length?mixed[i]:again[i%own.length])
  return [...plan,...older]
}
/** A check never asks true or false: a guess is right half the time. Every step has plenty of other questions. */
export const startCheck = (unitId,plan,steps,progress,random=Math.random) =>
  run('check',unitId,shuffled(questions(plan,steps,progress,random,q=>q.kind!=='truefalse'),random))

/** Ideas to review today, longest waiting first. Paths missing from the index, such as hidden ones, wait. */
export const dueOn = (index,{ideas},day) => index.paths.flatMap(p=>p.units.flatMap(u=>u.steps.map(s=>({path:p.id,unit:u.id,idea:s.id}))))
  .filter(({idea})=>ideas[idea]?.due<=day).sort((a,b)=>ideas[a.idea].due<ideas[b.idea].due?-1:ideas[a.idea].due>ideas[b.idea].due?1:0)
/** One question for each idea. `due` is up to REVIEW rows from dueOn. */
export const startReview = (due,steps,progress,random=Math.random) => run('review',null,questions(due.map(d=>d.idea),steps,progress,random))

export const current = run => run.queue[run.at]??null
/** After an answer. A question missed in a step comes back once, at the end. */
export function answer(run,right) {
  const now = current(run)
  if(!now) return run
  const queue = !right&&run.kind==='step'&&!now.retry?[...run.queue,{...now,retry:true}]:run.queue
  return {...run,queue,at:run.at+1,marks:[...run.marks,!!right]}
}

/**
 * Saves a finished run. Only first tries count, and leaving early changes nothing.
 * Returns the new progress, the score, the ideas missed and newly learned, and for a check whether it passed.
 */
export function finish(progress,run,day) {
  if(current(run)) throw new Error('This run is not finished')
  const firsts = run.queue.map((item,i)=>({...item,right:run.marks[i]})).filter(item=>!item.retry)
  const score = firsts.filter(f=>f.right).length, ideas = {...progress.ideas}, missed = [], learned = []
  for(const id of new Set(firsts.map(f=>f.idea))) {
    const asked = firsts.filter(f=>f.idea===id), wrong = asked.filter(f=>!f.right).length
    const right = wrong<(run.kind==='step'?MISSED:1), was = ideas[id], now = mark(was,right,day)
    if(run.kind==='step') now.done ??= day
    else { const ids = asked.map(f=>f.q); now.used = [...(was?.used??[]).filter(q=>!ids.includes(q)),...ids] }
    if(!right) missed.push(id)
    if(now.learned&&!was?.learned) learned.push(id)
    ideas[id] = now
  }
  const result = {progress:{...progress,ideas},score,of:firsts.length,missed,learned}
  if(run.kind!=='check') return result
  const old = progress.checks[run.id], passed = score>=PASS, first = old?.passed??(passed?day:undefined)
  result.progress.checks = {...progress.checks,[run.id]:{best:Math.max(old?.best??0,score),tries:(old?.tries??0)+1,...(first&&{passed:first})}}
  return {...result,passed}
}

// ---------- Two devices ----------
// Merging gives the same result in any order and as often as you like, so devices can sync whenever they can.
// Accounts keep one part for each path: {way?, ideas, checks}. See src/learn-sync.ts.

/** The path a unit, step or question belongs to: maths for maths1, maths1.2 and maths1.2.3. */
export const pathOf = id => /^([a-z](?:[a-z0-9-]*[a-z])?)\d+(?:\.\d+)*$/.exec(id)?.[1]
const only = (list,path) => Object.fromEntries(Object.entries(list).filter(([id])=>pathOf(id)===path))
/** One path's part of the progress. */
export const partOf = ({ways,ideas,checks},path) => ({...(ways[path]?.id&&{way:ways[path]}),ideas:only(ideas,path),checks:only(checks,path)})
/** Every path with something to save. */
export const pathsIn = ({ways,ideas,checks}) => [...new Set([...Object.keys(ways).filter(p=>ways[p]?.id),...[...Object.keys(ideas),...Object.keys(checks)].map(pathOf)])].filter(Boolean)

const first = (a,b) => a&&b?(a<b?a:b):a??b
const sorted = value => JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)
export const sameProgress = (a,b) => sorted(a)===sorted(b)

/** Which record decides what happens next: the one asked last. On the same day, the one to review soonest, so a miss counts. */
function newer(a,b) {
  if(a.at!==b.at) return a.at>b.at
  const due = [a.due??'9999',b.due??'9999']
  if(due[0]!==due[1]) return due[0]<due[1]
  if(a.missed!==b.missed) return a.missed
  if(a.n!==b.n) return a.n<b.n
  const used = [a.used?.length??0,b.used?.length??0]
  return used[0]!==used[1]?used[0]>used[1]:sorted(a)>=sorted(b)
}
function mergeIdea(a,b) {
  if(!a||!b) return a??b
  const [top,other] = newer(a,b)?[a,b]:[b,a], next = {...top}
  // Right on one day here and on another day there is right on two days, which is learned.
  const twice = a.ok&&b.ok&&a.ok!==b.ok?(a.ok>b.ok?a.ok:b.ok):undefined
  const days = {ok:first(a.ok,b.ok),learned:first(first(a.learned,b.learned),twice),done:first(a.done,b.done)}
  for(const key in days) if(days[key]) next[key] = days[key]
  const used = [...(other.used??[]).filter(q=>!top.used?.includes(q)),...top.used??[]]
  if(used.length) next.used = used
  return next
}
function mergeCheck(a,b) {
  if(!a||!b) return a??b
  const passed = first(a.passed,b.passed)
  return {best:Math.max(a.best,b.best),tries:Math.max(a.tries,b.tries),...(passed&&{passed})}
}
const mergeWay = (a,b) => !a?.id||!b?.id?(a?.id?a:b?.id?b:undefined):a.at!==b.at?(a.at>b.at?a:b):a.id<b.id?a:b
const each = (a={},b={},merge) => Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].map(id=>[id,merge(a[id],b[id])]).filter(([,v])=>v))

/** One path from two devices. */
export function mergePath(a,b) {
  const way = mergeWay(a?.way,b?.way)
  return {...(way&&{way}),ideas:each(a?.ideas,b?.ideas,mergeIdea),checks:each(a?.checks,b?.checks,mergeCheck)}
}
/** Everything from two devices. */
export const mergeLearn = (a,b) => ({ways:each(a?.ways,b?.ways,mergeWay),ideas:each(a?.ideas,b?.ideas,mergeIdea),checks:each(a?.checks,b?.checks,mergeCheck)})
