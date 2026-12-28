import { expect, test } from 'bun:test'
import { serve } from '../server'
import { questionId } from '../src/questions'
import { questions } from './bank'

// Opt in on machines that permit listening on a loopback port.
test.skipIf(!process.env.TEST_SOCKETS && !process.env.TEST_LIVE)('two independent WebSocket clients finish a duel', async()=>{
  const local = process.env.TEST_LIVE ? null : serve(0)
  const origin = local ? 'http://localhost:'+local.server.port : 'https://quizdash.designedbyalok.com'
  const url = origin.replace(/^http/,'ws')+'/ws'
  const sockets: WebSocket[] = []
  const connect = (payload: object, headers: Record<string,string> = {Origin:origin}) => {
    const ws = new WebSocket(url,{headers})
    sockets.push(ws)
    const first = Promise.withResolvers<any>()
    const last = Promise.withResolvers<any>()
    let answered = -1
    ws.onopen = () => ws.send(JSON.stringify(payload))
    ws.onerror = () => { first.reject(Error('socket error')); last.reject(Error('socket error')) }
    ws.onmessage = event => {
      const state = JSON.parse(event.data)
      first.resolve(state)
      if (state.phase==='play' && state.turn!==answered) {
        answered=state.turn
        const {options} = state.question
        const key = options.indexOf(questions.find(q=>questionId(q)===questionId(state.question))!.options[0])
        ws.send(JSON.stringify({action:'pick',id:state.id,turn:state.turn,choice:state.me ? (key+1)%4 : key}))
      }
      if(state.phase==='end') last.resolve(state)
    }
    return { first:first.promise, last:last.promise }
  }
  try {
    const host = connect({action:'create',name:'First',topic:'flags',mode:'private',size:5})
    const {code} = await host.first
    expect(code).toHaveLength(5)
    // The guest connects like a native app: a session token and no Origin header.
    const session = await (await fetch(origin+'/api/session',{method:'POST'})).json()
    const guest = connect({v:1,action:'join',name:'Second',code,topic:'flags'},{Authorization:'Bearer '+session.token})
    expect((await guest.first).phase).toBe('ready')
    const [a,b] = await Promise.all([host.last,guest.last])
    expect(a.results).toEqual(b.results)
    expect(new Set(a.results.map(questionId)).size).toBe(5)
    // An older app is in the room, so both sides keep one point per question.
    expect(a.max).toBe(5)
    // A flags match mixes pictures with written questions. Every picture needs its description.
    expect(a.results.every(q=>!q.image===!q.alt)).toBe(true)
    expect(a.players.map(p=>p.score)).toEqual([5,0])
    expect(b.players).toEqual(a.players)
  } finally {
    sockets.forEach(ws=>ws.close())
    if (local) { clearInterval(local.clock); local.server.stop(true) }
  }
},45000)
