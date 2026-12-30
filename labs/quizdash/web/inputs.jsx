import React,{useEffect,useRef,useState} from 'react'
import {responseText} from '../public/answers.js'
import {Symbol,Avatar} from './ui'
import {otherNames} from './pose-names'

/** The answer area for any question format. Live matches and challenges both use it. */
export function QuestionInput(props) {
  switch(props.q.kind) {
    case 'truefalse': return <TrueFalse {...props}/>
    case 'estimate': return <Estimate {...props}/>
    case 'order': return <Order {...props}/>
    default: return <Answers {...props}/>
  }
}

/** A pose's second name, under its first. */
const Other=({name})=>name?<small className="other"><span className="hush">, </span>{name}</small>:null

function Answers({q,enabled,mine,result,theirs,faces,crowd,submit}) {
  crowd??=faces&&[mine,theirs].map((pick,who)=>({pick,avatar:faces[who]}))
  const others=otherNames(q,!!result)
  return <div className="answers">{q.options.map((text,i)=>{
    const chosen=mine?.choice===i
    const state=result?(i===result.key?'right':chosen?'wrong':'dim'):chosen?'locked':mine?'dim':''
    const said={right:'correct answer',wrong:'your answer, wrong',locked:'your answer'}[state]
    return <button key={i} type="button" className={'answer '+state} disabled={!enabled} onClick={()=>submit({choice:i})}>
      <span className="letter" aria-hidden="true">{'ABCD'[i]}</span><strong>{text}<Other name={others[i]}/></strong>{said&&<span className="hush">, {said}</span>}
      {result&&crowd&&<span className="pickers">{crowd.map(({pick,avatar},who)=>pick?.choice===i&&<Avatar key={who} n={avatar}/>)}</span>}
      {state&&state!=='dim'&&<Symbol name={{right:'CircleCheck',wrong:'X',locked:'Lock'}[state]} size={22}/>}
    </button>
  })}</div>
}

/** The statement on a card. Swipe right for true, left for false, or use the buttons. */
function TrueFalse({q,enabled,mine,result,submit,heading}) {
  const card=useRef(null),from=useRef(null)
  const [lean,setLean]=useState(null)
  const shown=result?result.key:mine?.choice??lean
  const place=x=>{
    card.current.style.setProperty('--x',x+'px')
    card.current.style.setProperty('--turn',x/18+'deg')
    setLean(x>20?0:x<-20?1:null)
  }
  const stop=e=>{
    if(from.current==null)return
    const x=e.type==='pointerup'?e.clientX-from.current:0
    from.current=null
    card.current.classList.remove('held')
    place(0)
    if(Math.abs(x)>90)submit({choice:x>0?0:1})
  }
  const verdict=result&&mine&&(result.key===mine.choice?'win':'loss')
  return <div className="trueFalse">
    <div ref={card} className={'statement '+(shown==null?'':shown===0?'true':'false')}
      onPointerDown={e=>{if(!enabled||e.button)return;from.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.classList.add('held')}}
      onPointerMove={e=>{if(from.current!=null)place(e.clientX-from.current)}} onPointerUp={stop} onPointerCancel={stop}>
      {shown!=null&&<em>{shown===0?'TRUE':'FALSE'}</em>}
      <h1 ref={heading} tabIndex="-1">{q.prompt}</h1>
      {verdict&&<span className={'verdict '+verdict}><Symbol name={verdict==='win'?'Check':'X'} size={26}/></span>}
    </div>
    <div className="verdicts">{[1,0].map(i=>{
      const state=result?(i===result.key?'right':mine?.choice===i?'wrong':'dim'):mine?.choice===i?'locked':mine?'dim':''
      return <button key={i} type="button" disabled={!enabled} className={'answer '+(i?'no ':'yes ')+state} onClick={()=>submit({choice:i})}><Symbol name={i?'X':'Check'} size={22}/><strong>{i?'False':'True'}</strong></button>
    })}</div>
  </div>
}

const said = (n,unit) => (unit==='year'||!unit&&n>=1000&&n<=2100?String(n):n.toLocaleString())+(unit&&unit!=='year'?' '+unit:'')

/** `unset`: shows no number until the slider is moved, for questions whose answer may sit where it starts. */
function Estimate({q,unset,enabled,mine,result,theirs,submit}) {
  const {min,max,step=1,unit}=q
  const snap=v=>Math.min(max,Math.max(min,+(min+Math.round((v-min)/step)*step).toFixed(6)))
  const [value,setValue]=useState(()=>snap((min+max)/2)),[moved,setMoved]=useState(!unset)
  const move=v=>{ setMoved(true); setValue(v) }
  const guess=mine?.value??value,at=v=>(v-min)/(max-min)*100+'%'
  return <div className="estimate">
    {moved||result?<output>{said(guess,unit)}</output>:<output className="unset">Slide to answer</output>}
    {result?<div className="scale glass">
      <div className="track">
        {theirs?.value!=null&&<i className="them" style={{left:at(theirs.value)}}><small>Them</small></i>}
        {mine?.value!=null&&<i className="you" style={{left:at(mine.value)}}><small>You</small></i>}
        <i className="key" style={{left:at(result.key)}}><small>Answer</small></i>
      </div>
      <p>Answer: {said(result.key,unit)}{mine?.value!=null&&` · You were ${said(Math.abs(+(mine.value-result.key).toFixed(6)),unit)} off`}</p>
    </div>:<>
      <div className="slider glass">
        <button type="button" className="round" aria-label="Decrease" disabled={!enabled} onClick={()=>move(snap(value-step))}><Symbol name="Minus"/></button>
        <input type="range" aria-label={q.prompt} aria-valuetext={moved?said(guess,unit):'Not set'} min={min} max={max} step={step} value={guess} disabled={!enabled} style={{'--progress':at(guess)}} onChange={e=>move(e.target.valueAsNumber)}/>
        <button type="button" className="round" aria-label="Increase" disabled={!enabled} onClick={()=>move(snap(value+step))}><Symbol name="Plus"/></button>
      </div>
      <div className="between"><small>{said(min,unit)}</small><small>{said(max,unit)}</small></div>
      <button type="button" className="pill primary" disabled={!enabled||!moved} onClick={()=>submit({value})}>{enabled?'Lock in':'Locked in'}</button>
    </>}
  </div>
}

/** Tap items in order. Tap a numbered one to take it back. The reveal shows the right order. */
function Order({q,enabled,mine,result,submit}) {
  const [order,setOrder]=useState([])
  const others=otherNames(q,!!result)
  const labels=q.labels??['First','Last'],current=mine?.order??order
  const list=useRef(null),before=useRef(null)
  // Rows glide to their right place on the reveal.
  if(result&&!before.current&&list.current)before.current=new Map([...list.current.children].map(el=>[el.dataset.item,el.getBoundingClientRect().top]))
  useEffect(()=>{
    if(!result||!before.current||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    for(const el of list.current.children){
      const y=before.current.get(el.dataset.item)-el.getBoundingClientRect().top
      if(y)el.animate([{transform:`translateY(${y}px)`},{transform:'none'}],{duration:450,easing:'cubic-bezier(.3,1.3,.5,1)'})
    }
  },[!!result])
  return <div className="ordering">
    <div className="between"><small><Symbol name="ArrowUp" size={14}/> {labels[0]}</small><button type="button" className="link" hidden={!enabled||!order.length} onClick={()=>setOrder([])}>Reset</button></div>
    <div ref={list} className="orderList">{(result?result.key:q.options.map((_,i)=>i)).map((i,place)=>{
      const rank=current.indexOf(i),right=result&&rank===place
      return <button key={i} data-item={i} type="button" disabled={!enabled} aria-pressed={result?undefined:rank>=0} className={'answer '+(result?(right?'right':'wrong soft'):rank>=0?'picked':'')} onClick={()=>setOrder(rank<0?[...order,i]:order.filter(n=>n!==i))}>
        <span className="letter">{result?place+1:rank<0?'':rank+1}</span><strong>{q.options[i]}<Other name={others[i]}/></strong>
        {result&&!right&&<small>{rank<0?'Not placed':'You: '+(rank+1)}</small>}{result&&<Symbol name={right?'CircleCheck':'X'}/>}
      </button>
    })}</div>
    <div className="between"><small><Symbol name="ArrowDown" size={14}/> {labels[1]}</small></div>
    {!result&&<button type="button" className="pill primary" disabled={!enabled||order.length<q.options.length} onClick={()=>submit({order})}>{enabled?'Lock in order':'Locked in'}</button>}
  </div>
}
export {responseText}
