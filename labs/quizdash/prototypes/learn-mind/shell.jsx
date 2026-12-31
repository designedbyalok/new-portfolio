// The app's own Learn screens, for this course: its path, opening, questions, reasons, unit checks and end. server.ts bundles it.
// Nothing here is redrawn. If the app's screens change, this course changes with them.
import React,{useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {flushSync} from 'react-dom'
import {Path,Lesson,Why} from '../../web/learn.jsx'
import {QuestionStage} from '../../web/match.jsx'
import {createLesson,dealt,findUnit} from '../../web/lesson.js'
import {isCorrect} from '../../src/questions.ts'
import {blankLearn,chooseWay,finish,nextIn,nextUnit,wayInto} from '../../public/learn.js'
import {dayKey} from '../../public/daily.js'
import {chime,unlock} from '../../public/audio.js'

const PATH='mind',quiet=/[?&]still/.test(location.search)
addEventListener('pointerdown',unlock)
const sound=id=>{ if(!quiet)chime(id) }
let index,saved,write,go,roots=new Map(),live=null
const progress=()=>saved.learn??=blankLearn()
const keepProgress=next=>{ saved.learn=next; write() }
function draw(el,node){ let root=roots.get(el); if(!root)roots.set(el,root=createRoot(el)); flushSync(()=>root.render(node)) }
function clear(el){ const root=roots.get(el); if(root){ roots.delete(el); root.unmount() } }

/** The end of a lesson has one thing more than the app's: something to try today, in the same card. */
function Ended({s,tip}) {
  useLayoutEffect(()=>{
    const idea=document.querySelector('.lessonEnd .ideaCard'); if(!idea||!tip)return
    const card=idea.cloneNode(true); card.querySelector('small').textContent='Try it today'; card.querySelector('p').textContent=tip; card.classList.add('tryIt'); idea.after(card)
    return ()=>card.remove()
  },[])
  return <Lesson lesson={s} learn={{index}} submit={()=>{}}/>
}

window.AppUI={
  setup(course,o){
    saved=o.saved; write=o.save; go=o.go
    index={schema:1,subjects:[{id:PATH,title:course.title,courses:[{id:PATH,title:course.title}]}],paths:[{id:PATH,title:course.title,units:course.units.map(u=>({id:u.id,title:u.title,version:'1',steps:u.steps.map(({id,title})=>({id,title}))}))}]}
  },
  sound,
  way:()=>wayInto(progress(),PATH),
  setWay(id,el,unit){ keepProgress(chooseWay(progress(),PATH,id,Date.now())); this.path(el,unit) },
  path(el,unit){ draw(el,<Path key={unit??'top'} id={PATH} unit={unit} learn={{index}} progress={progress()}/>) },
  scene(el,title,scene){ draw(el,<Lesson key={'scene'+title} lesson={{stage:'scene',title,step:{scene}}} learn={{index}}/>) },
  /** One question in #mind. `done(right)` runs once it is answered. */
  question(el,entry,{name,caption,turn,wrong,done}) {
    const q=dealt(PATH,entry); let mine=null,result=null,right=false
    const submit=pick=>{
      if(mine)return
      mine=pick; right=isCorrect(q,{...pick,time:0}); result={key:q.key,tolerance:q.tolerance}
      sound(right?'right':'wrong'); done(right); el.parentNode.classList.add('answered'); show()
    }
    const show=()=>{
      const text=!right&&mine?.choice!=null&&entry.kind==='choice'?wrong?.[entry.options.indexOf(q.options[mine.choice])-1]:''
      draw(el,<><QuestionStage key={'q'+entry.id} q={q} turn={turn} name={name} caption={caption} unset enabled={!mine} mine={mine} result={result} submit={submit}/>
        {mine&&<Why key="why" s={{right,run:{queue:[1],at:0},entry:{why:(text?text+' ':'')+entry.why,sources:entry.sources??[]}}}/>}</>)
    }
    show()
  },
  /** Saves a finished lesson by the app's rules and shows the app's end screen. */
  end(el,lesson,used,tip){
    const answers=Object.entries(used),run={kind:'step',id:lesson.id,queue:answers.map(([q])=>({idea:lesson.id,q})),at:answers.length,marks:answers.map(([,r])=>r)}
    if(!answers.length){ run.queue=[{idea:lesson.id,q:'none'}]; run.marks=[true]; run.at=1 }
    // These lessons ask fewer questions than the app's six, where two wrong bring the idea back tomorrow. Here half wrong does.
    const wrong=run.marks.filter(r=>!r).length,twice=wrong*2>=run.at&&wrong<2
    if(twice){ run.queue=[...run.queue,...run.queue]; run.marks=[...run.marks,...run.marks]; run.at*=2 }
    const result=finish(progress(),run,dayKey()),{path,unit}=findUnit(index,lesson.id.split('.')[0])
    if(twice){ result.score/=2; result.of/=2 }
    sound(result.score===result.of?'win':'end')
    keepProgress(result.progress)
    const next=nextIn(unit,result.progress,wayInto(result.progress,PATH)),onward=next?null:nextUnit(path,unit.id,result.progress)
    draw(el,<Ended key={'end'+lesson.id} tip={tip} s={{stage:'end',kind:'step',unit,step:lesson,result,next,onward}}/>)
  },
  /** A unit check, played wholly by the app's own code. */
  check(el,unit){
    this.stop()
    const l=live=createLesson({check:unit},{index,progress,day:()=>dayKey(),save:keepProgress,sound,change:()=>{ if(live===l)draw(el,<Lesson key={'check'+unit} lesson={{...l.state,course:undefined}} learn={{index}} submit={l.submit}/>) }})
    l.begin()
  },
  onward(){ live?.next() },
  retry(){ live?.begin() },
  stop(){ live?.stop(); live=null },
  clear
}
