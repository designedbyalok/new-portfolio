// What the iPhone app runs for Learn, so both apps follow the same rules: see scripts/ios-learn.ts and LearnStore.swift.
// The app gives `native` before this loads. Everything that crosses over is text, and `null` stands for a failure:
//   player() -> account id or ''        day() -> YYYY-MM-DD        progress() -> this phone's progress        kept() -> ids of the units on this phone
//   load(file,done) and ask(method,path,body,done) call done(text or null) later
//   save(progress,finished)             show(lesson)               sound(name)
//   trick(word) tells the page playing a trick (web/ios-trick.js) to go on, or how a question went: next, right or wrong
const native = globalThis.native, quiet = () => {}
globalThis.console ??= {log:quiet,warn:quiet,error:quiet}
globalThis.fetch = file => new Promise(done=>native.load(file,text=>done({ok:text!=null,json:async()=>JSON.parse(text)})))

import {blankLearn,carryOn,chooseWay,dueOn,mergeLearn,nextInPath,onHome,sameProgress,wayInto} from '../public/learn.js'
import {isCorrect,visible} from '../src/questions.ts'
import {createSync} from './learn-cloud.js'
import {createLesson,dealt,findPath,findSubject,reason} from './lesson.js'
import topicCourses from '../content/learn/topics.json'

let index = {subjects:[],paths:[]}, lesson, trick
const learned = () => ({...blankLearn(),...JSON.parse(native.progress())})
const sync = createSync({player:()=>native.player(),ask:(method,path,body)=>new Promise((done,fail)=>
  native.ask(method,path,body?JSON.stringify(body):'',text=>text==null?fail(new Error('Learn sync failed')):done(JSON.parse(text))))})
const share = () => { sync(learned,progress=>{
  const now = mergeLearn(learned(),progress)
  if(!sameProgress(now,learned())) native.save(JSON.stringify(now),false)
}) }

/** A trick's own screens are drawn by its page. When it asks one of the lesson's questions, the app draws that as it does any other. */
function tricked(s) {
  const {marks=[],ask} = trick, base = {kind:s.kind,path:s.path,title:s.title,unit:s.unit?.id,trick:{step:s.step.id,marks,...(ask&&{caption:ask.caption,turn:ask.turn})}}
  if(!ask) return JSON.stringify({...base,stage:'trick'})
  const {entry,q,mine,right} = ask
  return JSON.stringify({...base,stage:mine?'why':'ask',question:{...visible(q),...(q.film&&{film:true})},about:s.step.id,
    ...(mine&&{mine,right,key:q.key,why:reason(entry,q,mine,right),sources:entry.sources})})
}

/** What a screen needs of a lesson. A trick's page is made ready while its opening is on. */
function shown(s) {
  if(s.stage==='trick') return tricked(s)
  const {stage,kind,path='',title='',item,entry,q,mine,right,result,run,step,next,onward,course,left=0} = s, asking = stage==='ask'||stage==='why'
  return JSON.stringify({
    stage,kind,path,title,unit:s.unit?.id,
    ...(run&&{count:run.queue.length,marks:run.marks}),
    ...(step&&{scene:step.scene,idea:step.idea,tip:step.try}),
    ...(stage==='scene'&&s.tricky&&{trick:{step:step.id,marks:[]}}),
    ...(asking&&{question:{...visible(q),...(q.film&&{film:true})},about:item.idea,retry:!!item.retry}),
    ...(stage==='why'&&{mine,right,key:q.key,why:reason(entry,q,mine,right),sources:entry.sources}),
    ...(stage==='end'&&{end:{asked:s.asked,score:result.score,of:result.of,missed:result.missed,learned:result.learned,passed:!!result.passed,next:next??undefined,left,course,...(onward&&{onward:{unit:onward.unit.id,title:onward.unit.title,next:onward.next}})}})
  })
}

function open(launch,from,fallback) {
  lesson?.stop(); trick = {}
  const mine = lesson = createLesson(launch,{
    tricks:true,index:from,progress:learned,day:()=>native.day(),sound:name=>native.sound(name),
    save(progress) { native.save(JSON.stringify(progress),true); share() },
    change() {
      if(lesson!==mine) return
      if(mine.state.stage==='trick') mine.state.going(()=>native.trick('next'))
      if(mine.state.stage!=='failed'||!fallback) return native.show(shown(mine.state))
      // Without a connection, checks and reviews use what is on this phone.
      const kept = JSON.parse(native.kept())
      open(launch,{...from,paths:from.paths.map(p=>({...p,units:p.units.filter(u=>kept.includes(u.id))})).filter(p=>p.units.length)},false)
    }
  })
  mine.begin()
}

globalThis.learn = {
  index(text) { index = JSON.parse(text) },
  /** What Learn's screens show: ideas due, the lesson to put first, and each path's way in and next lesson. */
  overview(progress,day) {
    const now = {...blankLearn(),...JSON.parse(progress)}, first = carryOn(index,now)
    const at = path => { const next = nextInPath(path,now); return next&&{unit:next.unit.id,next:next.next} }
    return JSON.stringify({
      due:dueOn(index,now,day).length,
      first:first?{path:first.path.id,unit:first.unit.id,next:first.next,begun:first.begun}:undefined,
      home:onHome(index,now,day)??undefined,
      topics:Object.fromEntries(Object.entries(topicCourses).filter(([,to])=>{ const [kind,id] = to.split(':'); return (kind==='subject'?findSubject:findPath)(index,id) })),
      paths:Object.fromEntries(index.paths.map(p=>[p.id,{way:wayInto(now,p.id),now:at(p)??undefined}]))
    })
  },
  choose(path,way,at) { native.save(JSON.stringify(chooseWay(learned(),path,way,at)),false); share() },
  open:launch=>open(JSON.parse(launch),index,!JSON.parse(launch).step),
  submit(text) {
    const mine = JSON.parse(text), {ask} = trick??{}
    if(lesson?.state.stage!=='trick') return lesson?.submit(mine)
    if(!ask||ask.mine) return
    const right = isCorrect(ask.q,{...mine,time:0})
    Object.assign(ask,{mine,right})
    native.sound(right?'right':'wrong')
    native.trick(right?'right':'wrong')
    native.show(shown(lesson.state))
  },
  /** The step a trick is played from, for its page. */
  step:()=>lesson?.state.step?JSON.stringify(lesson.state.step):'',
  /** What the trick's page says: see web/ios-trick.js. */
  trick(text) {
    const said = JSON.parse(text), s = lesson?.state
    if(s?.stage!=='trick') return
    if(said.sound) return native.sound(said.sound)
    if(said.failed) return s.failed()
    if(said.used) return s.played(said.used)
    const entry = said.ask&&[...s.step.play,...s.step.reserve].find(q=>q.id===said.ask.id)
    trick = {marks:said.marks,...(entry&&{ask:{...said.ask,entry,q:dealt(s.path,entry)}})}
    native.show(shown(s))
  },
  next:()=>lesson?.next(),
  stop() { lesson?.stop(); lesson = undefined },
  share
}
