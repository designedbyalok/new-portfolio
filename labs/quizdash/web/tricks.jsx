import React,{useLayoutEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {flushSync} from 'react-dom'
import {isCorrect} from '../src/questions.ts'
import {QuestionStage,Progress} from './match'
import {Why} from './learn.jsx'
import {dealt} from './lesson.js'

// The tricks are their own file, fetched when a lesson that has one is played: scripts/site.ts.
let file
const player=()=>(file??=import(process.env.TRICKS).catch(e=>{file=null;throw e}))
/** Their styles are on the page only while a trick is, so they can't touch anything else. */
function styles() {
  const link=Object.assign(document.createElement('link'),{rel:'stylesheet',href:process.env.TRICKS_CSS})
  return [link,new Promise((done,fail)=>{ link.onload=done; link.onerror=()=>fail(new Error('Could not load the styles')); document.head.append(link) })]
}

/** Draws the app's own question and reason inside a trick's screen. */
function questions({path,sound}) {
  let root,at
  const clear=()=>{ const old=root; root=at=null; old?.unmount() }
  return {
    sound,clear,
    question(el,entry,{caption,turn,done,name}) {
      clear(); at=el; root=createRoot(el)
      const q=dealt(path,entry); let mine=null,right=false
      const submit=pick=>{ if(mine||at!==el)return; mine=pick; right=isCorrect(q,{...pick,time:0}); sound(right?'right':'wrong'); done(right); show() }
      const show=()=>flushSync(()=>root.render(<><QuestionStage key={entry.id} q={q} turn={turn} name={name} caption={caption} unset enabled={!mine} mine={mine} result={mine&&{key:q.key,tolerance:q.tolerance}} submit={submit}/>
        {mine&&<Why s={{right,q,mine,entry,run:{queue:[1],at:0}}}/>}</>))
      show()
    }
  }
}

/** A lesson that plays its trick on you first, then explains it. */
export function Trick({s}) {
  const middle=useRef(null),bar=useRef(null)
  useLayoutEffect(()=>{
    let gone=false,play
    const [link,styled]=styles()
    Promise.all([player(),styled]).then(([{mount}])=>{
      if(gone)return
      const ui=questions(s),question=ui.question
      play=mount({step:s.step,main:middle.current,stage:middle.current.parentElement,bar:bar.current,done:s.played,ui:{...ui,question:(el,entry,o)=>question(el,entry,{...o,name:s.title})}})
      s.going(play.next)
    }).catch(e=>{ if(!gone){ console.error('Learn:',e); s.failed() } })
    return ()=>{
      gone=true
      // React is still drawing here, and can't unmount another root until it is done.
      queueMicrotask(()=>{ play?.stop(); link.remove() })
    }
  },[])
  return <><Progress><span className="segments" role="img" ref={bar}/></Progress><main className="battle lesson" tabIndex="-1"><div className="battleMiddle" id="mind" ref={middle}/></main></>
}
