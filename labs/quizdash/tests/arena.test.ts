import { describe, expect, test } from 'bun:test'
import { Arena, type Client } from '../src/arena'
import { bank, topics, deck, questionId, questionHash, readPick, isCorrect, roundWinner, visible, ALL_KINDS } from '../src/questions'
import { record, level, questionHash as browserHash, seenFor } from '../public/progress.js'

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
  for(const q of bank.filter(q => q.kind === 'choice')) {
    expect(q.options).toHaveLength(4)
    expect(new Set(q.options.filter(Boolean)).size).toBe(4)
  }
  for(const topic of topics) {
    // Classic decks (web and older apps) only ever contain four-option questions.
    const first = deck(topic,10)
    const next = deck(topic,10,first.map(questionId))
    expect(new Set([...first,...next].map(questionId)).size).toBe(20)
    expect(first.every(q => q.kind === 'choice')).toBe(true)
    for (const q of first) expect(q.options[q.key as number]).toBe(bank.find(row=>questionId(row)===questionId(q))!.options[0])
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

  test('live opponents only meet when they picked the same difficulty', () => {
    const { peer } = setup()
    const easy = peer('Ada')
    const hard = peer('Lin')
    easy.act('create', { mode: 'random', topic: 'sports', size: 5, difficulty: 'easy' })
    hard.act('create', { mode: 'random', topic: 'sports', size: 5, difficulty: 'hard' })
    expect(easy.state.phase).toBe('waiting')
    expect(hard.state.phase).toBe('waiting')
    const next = peer('Kai')
    next.act('create', { mode: 'random', topic: 'sports', size: 5, difficulty: 'easy' })
    expect(next.state.phase).toBe('ready')
    expect(next.state.id).toBe(easy.state.id)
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
    expect(b.state.players[0].again).toBe(true)
    a.act('cancelAgain')
    expect(b.state.players[0].again).toBe(false)
    b.act('again')
    expect(a.state.phase).toBe('end')
    a.act('again')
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

/** Draws decks until one contains the requested format. */
function dealt(kind: string, topic: string) {
  for (let i = 0; i < 200; i++) {
    const q = deck(topic, 10, [], ALL_KINDS).find(q => q.kind === kind)
    if (q) return q
  }
  throw new Error('no ' + kind + ' in ' + topic)
}

describe('new question formats', () => {
  test('packs that have another format still mix one or two into a full deck', () => {
    const withSpecials = topics.filter(topic => bank.some(q => q.topic === topic && q.kind !== 'choice'))
    expect(withSpecials.length).toBeGreaterThan(40)
    for (let i = 0; i < 20; i++) {
      const specials = deck('mixed', 7, [], ALL_KINDS).filter(q => q.kind !== 'choice').length
      expect(specials).toBeGreaterThanOrEqual(1)
      expect(specials).toBeLessThanOrEqual(2)
    }
  })

  test('what players see never contains the answer', () => {
    for (const q of deck('science', 10, [], ALL_KINDS)) {
      const seen = JSON.stringify(visible(q))
      expect(seen).not.toContain('"key"')
      expect(seen).not.toContain('"answer"')
      expect(seen).not.toContain('"tolerance"')
    }
  })

  test('estimates: within tolerance is correct, and the closer guess wins', () => {
    const q = dealt('estimate', 'history')
    const key = q.key as number
    expect(readPick(q, { value: q.max! + 1 }, 100)).toBeNull()
    expect(isCorrect(q, { value: key, time: 1 })).toBe(true)
    expect(isCorrect(q, { value: key + q.tolerance! + 1, time: 1 })).toBe(false)
    expect(roundWinner(q, { value: key + 3, time: 500 }, { value: key - 1, time: 9000 })).toBe(1)
    expect(roundWinner(q, { value: key + 2, time: 500 }, { value: key - 2, time: 900 })).toBe(0)
    expect(roundWinner(q, { value: q.min!, time: 1 }, null)).toBe(key - q.min! > (q.max! - q.min!) * 0.25 ? -1 : 0)
  })

  test('order: only the exact sequence counts; true or false takes two choices', () => {
    const q = dealt('order', 'space')
    const key = q.key as number[]
    expect(q.options.length).toBe(key.length)
    expect(readPick(q, { order: [0, 0, 1, 2] }, 1)).toBeNull()
    expect(isCorrect(q, { order: key, time: 1 })).toBe(true)
    expect(isCorrect(q, { order: [...key].reverse(), time: 1 })).toBe(false)
    const tf = dealt('truefalse', 'nature')
    expect(tf.options).toEqual(['True', 'False'])
    expect(readPick(tf, { choice: 2 }, 1)).toBeNull()
  })

  test('live rooms use new formats only when every player supports them', () => {
    const { arena, step } = setup()
    const client = () => { let last: any; return { c: { send: (m: unknown) => { last = m } }, get last() { return last } } }
    const app = client(), web = client()
    arena.receive(app.c, JSON.stringify({ v: 2, action: 'create', mode: 'private', topic: 'mixed', size: 7, name: 'App' }))
    arena.receive(web.c, JSON.stringify({ action: 'join', code: app.last.code, name: 'Web' }))
    const room = (app.c as any).player.room
    expect(room.rounds.every((q: any) => q.kind === 'choice')).toBe(true)
    const solo = client()
    arena.receive(solo.c, JSON.stringify({ v: 2, action: 'create', mode: 'bot', topic: 'mixed', size: 7, name: 'Solo' }))
    expect((solo.c as any).player.room.rounds.some((q: any) => q.kind !== 'choice')).toBe(true)
    step(1)
  })

  test('seen hashes avoid repeats across separate matches and keep client/server hashes identical', () => {
    const first = deck('science', 10)
    const hashes = first.map(q => {
      expect(browserHash(q)).toBe(questionHash(q))
      return questionHash(q)
    })
    const next = deck('science', 10, hashes)
    expect(next.every(q => !hashes.includes(questionHash(q)))).toBe(true)

    const { a, arena } = setup()
    const profile: any = { name: 'Ada', avatar: 0, sound: true, saved: [], earned: {}, stats: {}, history: [], seen: {} }
    record(profile, { id: 'm1', topic: 'science', mode: 'bot', me: 0, players: [{ name: 'Ada', score: 1 }, { name: 'Dash', score: 0 }],
      results: first.map(q => ({ ...q, picks: [{ choice: q.key as number, time: 100 }, null], winner: 0 })) })
    expect(seenFor(profile, 'science')).toHaveLength(10)
    a.act('create', { mode: 'bot', topic: 'science', size: 10, seen: seenFor(profile, 'science') })
    const played = a.client.player!.room.rounds
    expect(played.every((q: any) => !hashes.includes(questionHash(q)))).toBe(true)
    arena.disconnect(a.client, true)
  })
})
