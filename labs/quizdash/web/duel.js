// Asynchronous challenges: both players answer the same questions at different times.
// See "4. Challenges" in PROTOCOL.md. The server times every answer.
import {correct} from '../public/answers.js'
import {questionHash} from '../public/progress.js'
import {api} from './session.js'

export const listChallenges = () => api('GET','challenges')

/** Plays one challenge alone against the clock. `launch` is {id} to open one, {mode,topic,size,difficulty,to} to start one, with `learn` ({id,path,title}) instead of a topic for a unit or course, where `to` is a friend's pid, or {daily:true} for the Daily Quiz. */
export function createDuel(launch,{name,avatar,seen,sound,award,change}) {
  const {daily}=launch
  const at=path=>daily?'daily'+path:'challenges/'+id+path
  const s={daily,stage:'loading',topic:launch.topic??'mixed',learn:launch.learn,size:launch.size??7,marks:[],deadline:0}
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
    const next=await api('POST',at('/next'),daily?{name,avatar}:{})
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
    const summary=await api('GET',at(''))
    if(gone)return
    if(daily) {
      // Finished after midnight: that quiz is gone, so there is no result to show.
      if(!summary.rounds)return set({stage:'failed',message:'That quiz has ended, and your points were saved. Today’s is ready to play.'})
      award('daily-'+summary.day,summary.rounds.map(q=>({topic:q.topic,hash:questionHash(q),correct:correct(q,0)})))
      launch.played?.(summary)
      set({stage:'finished',summary})
      return sound('end')
    }
    if(summary.rounds&&summary.you!=null)award(id,summary.rounds.map(q=>({topic:q.topic,hash:questionHash(q),correct:correct(q,summary.you)})),!!summary.learn)
    set({stage:'finished',summary})
    const [mine,theirs]=[summary.you,1-summary.you].map(seat=>summary.players.find(p=>p.seat===seat)?.score)
    sound(summary.status==='done'&&mine>theirs?'win':'end')
  })
  const begin=guard(async()=>{
    if(daily) {
      const summary=await api('GET','daily')
      set({summary,size:summary.size})
      return summary.status==='done'?finish():set({stage:'intro'})
    }
    if(!id) {
      const {mode,topic,size,difficulty,to,learn}=launch
      id=(await api('POST','challenges',{mode,topic,learn:learn?.id,size,difficulty,name,avatar,seen,to,v:4})).id
      set({summary:await api('GET',at(''))})
      return countdown()
    }
    const summary=await api('GET',at(''))
    set({summary,topic:summary.topic,learn:summary.learn,size:summary.size})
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
      if(!daily&&s.summary.you==null)await api('POST',at('/join'),{name,avatar})
      countdown()
    }),
    async submit(pick) {
      if(!waiting(s.turn?.turn))return
      const {turn}=s.turn
      set({mine:pick})
      sound('lock')
      try {
        const answer=await api('POST',at('/answer'),{turn,...pick})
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
