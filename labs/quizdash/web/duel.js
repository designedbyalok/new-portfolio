// Asynchronous challenges: both players answer the same questions at different times.
// See "4. Challenges" in PROTOCOL.md. The server times every answer.
import {correct} from '../public/answers.js'
import {questionHash} from '../public/progress.js'

const KEY='quizdash.device'
function session() { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }
/** Browsers without challenges never ask the server for a list. */
export const hasDevice = () => session()?.exp>Date.now()
async function token() {
  if(hasDevice())return session().token
  const res=await fetch('/api/session',{method:'POST'})
  if(!res.ok)throw Error('Challenges are unavailable right now.')
  const made=await res.json()
  try { localStorage.setItem(KEY,JSON.stringify(made)) } catch {}
  return made.token
}
async function call(method,path='',body) {
  for(let again=false;;again=true) {
    let res
    try {
      res=await fetch('/api/challenges'+path,{method,headers:{Authorization:'Bearer '+await token(),...(body&&{'Content-Type':'application/json'})},body:body&&JSON.stringify(body)})
    } catch(e) { throw e instanceof TypeError?Error('Couldn’t reach Quizdash. Check your connection and try again.'):e }
    if(res.status===401&&!again){ try { localStorage.removeItem(KEY) } catch {} continue }
    if(res.ok)return res.json()
    const {error,message}=await res.json().catch(()=>({}))
    throw Object.assign(Error(message||'Something went wrong. Try again shortly.'),{kind:error})
  }
}
export const listChallenges = () => call('GET')

/** Plays one challenge alone against the clock. `launch` is {id} to open one, or {mode,topic,size,difficulty} to start one. */
export function createDuel(launch,{name,avatar,seen,sound,award,change}) {
  const s={stage:'loading',topic:launch.topic??'mixed',size:launch.size??7,marks:[],deadline:0}
  let id=launch.id,gone=false
  const timers=new Set()
  const later=(fn,ms)=>{const t=setTimeout(()=>{timers.delete(t);if(!gone)fn()},ms);timers.add(t)}
  const set=next=>{ if(!gone){Object.assign(s,next);change()} }
  const guard=fn=>async(...args)=>{ try { await fn(...args) } catch(e) { set({stage:'failed',message:e.message}) } }

  const countdown=()=>{
    sound('ready')
    set({stage:'countdown',deadline:performance.now()+3000})
    later(advance,3000)
  }
  const advance=guard(async()=>{
    const next=await call('POST',`/${id}/next`,{})
    if(gone)return
    if(next.done)return finish()
    // A resumed challenge may have timed-out questions in between.
    const marks=[...s.marks]
    while(marks.length<next.turn)marks.push(null)
    const deadline=performance.now()+(next.left??10000)
    set({stage:'question',turn:next,mine:null,answer:null,marks,deadline})
    sound('go')
    for(const n of [3,2,1])later(()=>{ if(waiting(next.turn))sound('tick') },Math.max(0,deadline-performance.now()-n*1000))
    later(()=>{
      if(!waiting(next.turn))return
      sound('wrong')
      set({stage:'reveal',marks:[...s.marks,null]})
      later(advance,1200)
    },deadline-performance.now()+250)
  })
  const waiting=turn=>s.stage==='question'&&s.turn.turn===turn&&!s.mine
  const finish=guard(async()=>{
    const summary=await call('GET','/'+id)
    if(gone)return
    if(summary.rounds&&summary.you!=null)award(id,summary.rounds.map(q=>({topic:q.topic,hash:questionHash(q),correct:correct(q,summary.you)})))
    set({stage:'finished',summary})
    const [mine,theirs]=[summary.you,1-summary.you].map(seat=>summary.players.find(p=>p.seat===seat)?.score)
    sound(summary.status==='done'&&mine>theirs?'win':'end')
  })
  const begin=guard(async()=>{
    if(!id) {
      const {mode,topic,size,difficulty}=launch
      id=(await call('POST','',{mode,topic,size,difficulty,name,avatar,seen,v:2})).id
      set({summary:await call('GET','/'+id)})
      return countdown()
    }
    const summary=await call('GET','/'+id)
    set({summary,topic:summary.topic,size:summary.size})
    if(['join','play','closed','expired'].includes(summary.status))set({stage:'intro'})
    else await finish()
  })
  return {
    state:s,
    begin,
    get id(){return id},
    play:guard(async()=>{
      if(s.busy)return
      set({busy:true})
      if(s.summary.you==null)await call('POST',`/${id}/join`,{name,avatar})
      countdown()
    }),
    async submit(pick) {
      if(!waiting(s.turn?.turn))return
      const {turn}=s.turn
      set({mine:pick})
      sound('lock')
      try {
        const answer=await call('POST',`/${id}/answer`,{turn,...pick})
        if(gone)return
        set({stage:'reveal',answer,marks:[...s.marks,answer.time==null?null:answer.correct]})
        sound(answer.correct?'right':'wrong')
        later(answer.done?finish:advance,1600)
      } catch(e) {
        if(e.kind==='out-of-turn')advance()
        else set({stage:'failed',message:e.message})
      }
    },
    stop(){ gone=true; for(const t of timers)clearTimeout(t) }
  }
}
