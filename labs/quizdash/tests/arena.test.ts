import { describe, expect, test } from 'bun:test'
import { Arena, type Client } from '../src/arena'
import { bank, topics, deck, questionId } from '../src/questions'
import { record, level } from '../public/progress.js'

function setup() {
  let now = 0
  const arena = new Arena(()=>now)
  const step = (ms:number) => { now+=ms; arena.tick() }
  function peer(name:string) {
    let state:any
    const client: Client = {send: msg=>state=structuredClone(msg)}
    const act = (action:string,extra={}) => {
      arena.receive(client, JSON.stringify({action,name,id:state?.id,turn:state?.turn,...extra}))
      return state
    }
    return {
      client,act,get state(){return state},
      create:(mode='private',topic='sports',size=5)=>act('create',{mode,topic,size}),
      pick:(choice:number)=>act('pick',{choice})
    }
  }
  const a = peer('Ada'), b = peer('Lin')
  function pair(){
    a.create()
    b.act('join',{code:a.state.code})
    step(3200)
    return a.client.player!.room
  }
  return {a,b,peer,arena,step,pair}
}

test('bank has complete topics and fresh, valid decks',()=>{
  expect(topics.length).toBeGreaterThanOrEqual(21)
  expect(new Set(bank.map(questionId)).size).toBe(bank.length)
  for(const q of bank) {
    expect(q.options).toHaveLength(4)
    expect(new Set(q.options.filter(Boolean)).size).toBe(4)
  }
  for(const topic of topics) {
    const first = deck(topic,10)
    const next = deck(topic,10,first.map(questionId))
    expect(new Set([...first,...next].map(questionId)).size).toBe(20)
    for (const q of first) expect(q.options[q.key]).toBe(bank.find(row=>questionId(row)===questionId(q))!.options[0])
  }
  expect(new Set(deck('mixed',7).map(q=>q.topic)).size).toBe(7)
})

describe('two-player rules',()=>{
  test('only matches live players in the same queue',()=>{
    const {a,b,peer} = setup()
    a.create('random')
    expect(b.act('join',{code:a.state.code}).type).toBe('exit')
    b.create('random','history')
    peer('long').create('random','sports',10)
    expect(a.state.phase).toBe('waiting')
    const c = peer('third')
    c.create('random')
    expect(c.state.phase).toBe('ready')
    expect(c.state.id).toBe(a.state.id)
    expect(c.state.token).not.toBe(a.state.token)
    expect(b.state.phase).toBe('waiting')
  })

  test('first correct arrival wins, picks stay hidden and cannot be overwritten',()=>{
    const {a,b,pair,step,peer} = setup()
    const room = pair()
    const key = room.rounds[0].key
    expect(peer('late').act('join',{code:a.state.code}).type).toBe('exit')
    expect(a.state.question).toEqual(b.state.question)
    expect(a.state.question.key).toBeUndefined()
    expect(a.state.results).toHaveLength(0)
    step(75)
    b.pick(key)
    b.pick((key+1)%4)
    expect(a.state.choice).toBeUndefined()
    expect(a.state.locked).toEqual([false,true])
    expect(a.state.players[1].score).toBe(0)
    step(10)
    a.pick(key)
    expect(a.state.phase).toBe('reveal')
    expect(a.state.results[0].picks).toEqual([{choice:key,time:85},{choice:key,time:75}])
    expect(a.state.players[1].score).toBe(1)
    expect(a.state.players[0].score).toBe(0)
    step(2200)
    a.act('pick',{turn:0,choice:key})
    a.pick(4)
    expect(room.rounds[1].picks[0]).toBeNull()
    a.pick((room.rounds[1].key+1)%4)
    b.pick(room.rounds[1].key)
    expect(b.state.players[1].score).toBe(2)
  })

  test('timeouts give no point when neither is right, and no second chance',()=>{
    const {a,b,pair,step} = setup()
    const room = pair()
    a.pick((room.rounds[0].key+1)%4)
    step(10000)
    b.pick(room.rounds[0].key)
    expect(a.state.results[0].winner).toBe(-1)
    expect(a.state.results[0].picks[1]).toBeNull()
    expect(a.state.players.map(p=>p.score)).toEqual([0,0])
  })

  test('only a valid reconnect restores a seat and a locked answer',()=>{
    const {arena,a,b,pair,step,peer} = setup()
    pair()
    a.pick(1)
    const {token,code} = a.state
    arena.disconnect(a.client)
    expect(b.state.players[0].away).toBe(true)
    step(1200)
    const c = peer('new')
    expect(c.act('resume',{code,token:'bad'}).type).toBe('exit')
    expect(c.act('resume',{code,token}).choice).toBe(1)
    arena.disconnect(c.client)
    step(16000)
    expect(b.state.type).toBe('exit')
    expect(arena.rooms.size).toBe(0)
  })

  test('complete match, XP once per match, level crossing and mutual rematch',()=>{
    const {a,b,pair,step} = setup()
    const room = pair(), id = room.id
    const old = room.rounds.map(questionId)
    for (const q of room.rounds) { a.pick(q.key); b.pick(q.key); step(2200) }
    expect(a.state.phase).toBe('end')
    expect(a.state.results).toHaveLength(5)
    const profile = {stats:{sports:{xp:50,correct:5,total:5}},history:[]}
    expect(record(profile,a.state).upgrades).toEqual(['sports'])
    expect(record(profile,a.state)).toBeUndefined()
    expect(level(profile.stats.sports.xp)).toEqual({number:2,progress:25})
    expect(record({stats:{},history:[]},b.state).xp).toBe(50)
    a.act('again')
    expect(a.state.phase).toBe('end')
    b.act('again')
    expect(a.state.id).not.toBe(id)
    expect(a.state.phase).toBe('ready')
    expect(a.state.players[0].score).toBe(0)
    expect(room.rounds.some(q=>old.includes(q.prompt))).toBe(false)
  })

  test('bot is opt-in, visibly labeled and plays a complete match',()=>{
    const {a,step} = setup()
    a.create('random','mixed',7)
    step(20000)
    expect(a.state.phase).toBe('waiting')
    a.act('practice')
    expect(a.state.players[1].bot).toBe(true)
    step(3200)
    for(let i=0;i<7;i++) {
      step(6000)
      expect(a.state.locked[1]).toBe(true)
      a.pick(0)
      step(2200)
    }
    expect(a.state.phase).toBe('end')
    a.act('again')
    expect(a.state.phase).toBe('ready')
  })
})

test('an invitation to another topic cannot consume a room, images reveal no answer keys',()=>{
  const {a,b,step}=setup()
  a.create('private','flags')
  const code=a.state.code
  expect(b.act('join',{code,topic:'science'}).type).toBe('exit')
  expect(b.act('join',{code,topic:'flags'}).preload).toHaveLength(5)
  step(3200)
  expect(b.state.question).toEqual(a.state.question)
  expect(b.state.question.image).toMatch(/^art\/flags\//)
  expect(b.state.question.key).toBeUndefined()
  const room=a.client.player!.room
  for(const q of room.rounds) { a.pick(q.key); b.pick(q.key); step(2200) }
  expect(record({stats:{},history:[]},a.state).streak).toBe(5)
})
