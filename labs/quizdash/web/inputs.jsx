import React,{useState} from 'react'
import {solution,responseText} from '../public/answers.js'

export function AnswerControl({q,submit,locked,result,me,pending}) {
  const [order,setOrder]=useState([])
  const [value,setValue]=useState(()=>q.kind==='estimate'?q.min+Math.round((q.max-q.min)/2/q.step)*q.step:0)
  if(result)return <div className="specialAnswer"><small>Answer</small><h3>{solution(result)}</h3><p>Your pick · {responseText(result,result.picks[me])}</p></div>
  if(locked)return <div className="specialAnswer">{pending&&responseText(q,pending)}</div>
  if(q.kind==='estimate')return <div className="estimate">
    <output>{value} {q.unit}</output>
    <input style={{'--progress':(value-q.min)/(q.max-q.min)*100+'%'}} aria-label="Your estimate" type="range" min={q.min} max={q.max} step={q.step} value={value} onChange={e=>setValue(e.target.valueAsNumber)}/>
    <div className="line"><span>{q.min}</span><span>{q.max}</span></div>
    <button className="pill light" onClick={()=>submit({value})}>Lock estimate</button>
  </div>
  return <div className="ordering">
    <p>Tap in order · {q.labels.join(' → ')}</p>
    <div className="answers">{q.options.map((item,i)=>{
      const index=order.indexOf(i)
      return <button key={i} className={'answer'+(index<0?'':' locked')} onClick={()=>setOrder(index<0?[...order,i]:order.filter(n=>n!==i))}>
        <span>{index<0?'·':index+1}</span><strong>{item}</strong></button>
    })}</div>
    <button disabled={order.length!==q.options.length} className="pill light" onClick={()=>submit({order})}>Lock order</button>
  </div>
}
