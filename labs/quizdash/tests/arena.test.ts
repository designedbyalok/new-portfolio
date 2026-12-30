import { describe, expect, test } from 'bun:test'
import { Arena, type Client } from '../src/arena'
import { questionId, questionHash, readPick, isCorrect, roundWinner, points, visible, ALL_KINDS } from '../src/questions'
import { bank, questions, topics } from './bank'
import { record, level, questionHash as browserHash, seenFor } from '../public/progress.js'

function setup() {
  let now = 0
  const arena = new Arena(bank, ()=>now)
  const step = (ms:number) => { now+=ms; arena.tick() }
  function peer(name:string) {
    let state:any
    const client: Client = {send: msg=>state=structuredClone(msg)}
    const act = async (action:string,extra={}) => {
      arena.receive(client, JSON.stringify({action,name,id:state?.id,turn:state?.turn,...extra}))
      await arena.settled()
      return state
    }
    return {
      client,act,get state(){return state},
      create:(mode='private',topic='sports',size=5)=>act('create',{mode,topic,size}),
      pick:(choice:number)=>act('pick',{choice})
    }
  }
  const a = peer('Ada'), b = peer('Lin')
  async function pair(){
    await a.create()
    await b.act('join',{code:a.state.code})
    step(3200)
    return a.client.player!.room
  }
  return {a,b,peer,arena,step,pair}
}

test('bank has complete topics and fresh, valid decks',async ()=>{
  expect(topics.length).toBeGreaterThanOrEqual(21)
  expect(new Set(questions.map(questionId)).size).toBe(questions.length)
  for(const q of questions.filter(q => q.kind === 'choice')) {
    expect(q.options).toHaveLength(4)
    expect(new Set(q.options.filter(Boolean)).size).toBe(4)
  }
  const byId = new Map(questions.map(row=>[questionId(row),row]))
  for(const topic of topics) {
    // Classic decks (web and older apps) only ever contain four-option questions.
    const first = await bank.deck(topic,10)
    const next = await bank.deck(topic,10,first.map(questionId))
    expect(new Set([...first,...next].map(questionId)).size).toBe(20)
    expect(first.every(q => q.kind === 'choice')).toBe(true)
    for (const q of first) expect(q.options[q.key as number]).toBe(byId.get(questionId(q))!.options[0])
  }
  expect(new Set((await bank.deck('mixed',7)).map(q=>q.topic)).size).toBe(7)
})

describe('two-player rules',()=>{
  test('only matches live players in the same queue',async ()=>{
    const {a,b,peer} = setup()
    await a.create('random')
    expect((await b.act('join',{code:a.state.code})).type).toBe('exit')
    await b.create('random','history')
    await peer('long').create('random','sports',10)
    expect(a.state.phase).toBe('waiting')
    const c = peer('third')
    await c.create('random')
    expect(c.state.phase).toBe('ready')
    expect(c.state.id).toBe(a.state.id)
    expect(c.state.token).not.toBe(a.state.token)
    expect(b.state.phase).toBe('waiting')
  })

  test('live opponents only meet when they picked the same difficulty', async () => {
    const { peer, arena } = setup()
    const easy = peer('Ada')
    const hard = peer('Lin')
    easy.act('create', { mode: 'random', topic: 'sports', size: 5, difficulty: 'easy' })
    hard.act('create', { mode: 'random', topic: 'sports', size: 5, difficulty: 'hard' })
    await arena.settled()
    expect(easy.state.phase).toBe('waiting')
    expect(hard.state.phase).toBe('waiting')
    const next = peer('Kai')
    next.act('create', { mode: 'random', topic: 'sports', size: 5, difficulty: 'easy' })
    await arena.settled()
    expect(next.state.phase).toBe('ready')
    expect(next.state.id).toBe(easy.state.id)
  })

  test('first correct arrival wins, picks stay hidden and cannot be overwritten',async ()=>{
    const {a,b,pair,step,peer} = setup()
    const room = await pair()
    const key = room.rounds[0].key
    expect((await peer('late').act('join',{code:a.state.code})).type).toBe('exit')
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
    await a.act('pick',{turn:0,choice:key})
    a.pick(4)
    expect(room.rounds[1].picks[0]).toBeNull()
    a.pick((room.rounds[1].key+1)%4)
    b.pick(room.rounds[1].key)
    expect(b.state.players[1].score).toBe(2)
  })

  test('timeouts give no point when neither is right, and no second chance',async ()=>{
    const {a,b,pair,step} = setup()
    const room = await pair()
    a.pick((room.rounds[0].key+1)%4)
    step(room.rounds[0].clock!)
    b.pick(room.rounds[0].key)
    expect(a.state.results[0].winner).toBe(-1)
    expect(a.state.results[0].picks[1]).toBeNull()
    expect(a.state.players.map(p=>p.score)).toEqual([0,0])
  })

  test('only a valid reconnect restores a seat and a locked answer',async ()=>{
    const {arena,a,b,pair,step,peer} = setup()
    await pair()
    a.pick(1)
    const {token,code} = a.state
    arena.disconnect(a.client)
    expect(b.state.players[0].away).toBe(true)
    step(1200)
    const c = peer('new')
    expect((await c.act('resume',{code,token:'bad'})).type).toBe('exit')
    expect((await c.act('resume',{code,token})).choice).toBe(1)
    arena.disconnect(c.client)
    step(16000)
    expect(b.state.type).toBe('exit')
    expect(arena.rooms.size).toBe(0)
  })

  test('complete match, XP once per match, level crossing and mutual rematch',async ()=>{
    const {a,b,pair,step} = setup()
    const room = await pair(), id = room.id
    const old = room.rounds.map(questionId)
    for (const q of room.rounds) { a.pick(q.key); b.pick(q.key); step(2200) }
    expect(a.state.phase).toBe('end')
    expect(a.state.results).toHaveLength(5)
    const profile = {stats:{sports:{xp:50,correct:5,total:5}},history:[]}
    expect(record(profile,a.state).upgrades).toEqual(['sports'])
    expect(record(profile,a.state)).toBeUndefined()
    expect(level(profile.stats.sports.xp)).toEqual({number:2,progress:25})
    expect(record({stats:{},history:[]},b.state).xp).toBe(50)
    await a.act('again')
    expect(a.state.phase).toBe('end')
    expect(b.state.players[0].again).toBe(true)
    await a.act('cancelAgain')
    expect(b.state.players[0].again).toBe(false)
    await b.act('again')
    expect(a.state.phase).toBe('end')
    await a.act('again')
    expect(a.state.id).not.toBe(id)
    expect(a.state.phase).toBe('ready')
    expect(a.state.players[0].score).toBe(0)
    expect(room.rounds.some(q=>old.includes(q.prompt))).toBe(false)
  })

  test('bot is opt-in, visibly labeled and plays a complete match',async ()=>{
    const {a,step} = setup()
    await a.create('random','mixed',7)
    step(20000)
    expect(a.state.phase).toBe('waiting')
    await a.act('practice')
    expect(a.state.players[1].bot).toBe(true)
    step(3200)
    for(let i=0;i<7;i++) {
      step(a.state.question.clock * .6)
      expect(a.state.locked[1]).toBe(true)
      a.pick(0)
      step(2200)
    }
    expect(a.state.phase).toBe('end')
    await a.act('again')
    expect(a.state.phase).toBe('ready')
  })
})

test('an invitation to another topic cannot consume a room, images reveal no answer keys',async ()=>{
  const {a,b,step}=setup()
  await a.create('private','flags')
  const code=a.state.code
  expect((await b.act('join',{code,topic:'science'})).type).toBe('exit')
  const joined=await b.act('join',{code,topic:'flags'}), room=a.client.player!.room
  // Every picture in the match is preloaded, sorted so the list does not give away the order.
  const pictures=room.rounds.flatMap((q:any)=>q.image ? [q.image] : [])
  expect(pictures.length).toBeGreaterThan(0)
  expect(joined.preload).toEqual([...pictures].sort())
  for(const path of pictures) expect(path).toMatch(/^art\/flags\/\d+\.webp$/)
  step(3200)
  for(const q of room.rounds) {
    expect(b.state.question).toEqual(a.state.question)
    expect(b.state.question.image).toBe(q.image)
    expect(b.state.question.key).toBeUndefined()
    a.pick(q.key); b.pick(q.key); step(2200)
  }
  expect(record({stats:{},history:[]},a.state).streak).toBe(5)
})

test('a flags match is mostly pictures, though the topic also has written questions',async ()=>{
  let pictures=0
  for(let i=0;i<60;i++) pictures+=(await bank.deck('flags',7)).filter(q=>q.image).length
  expect(pictures/60/7).toBeGreaterThan(.4)
})

/** Draws decks until one contains the requested format. */
async function dealt(kind: string, topic: string) {
  for (let i = 0; i < 5000; i++) {
    const q = (await bank.deck(topic, 10, [], ALL_KINDS)).find(q => q.kind === kind)
    if (q) return q
  }
  throw new Error('no ' + kind + ' in ' + topic)
}

describe('new question formats', () => {
  test('packs that have another format still mix one or two into a full deck', async () => {
    expect(new Set(questions.filter(q => q.kind !== 'choice').map(q => q.topic)).size).toBeGreaterThan(40)
    for (let i = 0; i < 20; i++) {
      const specials = (await bank.deck('mixed', 7, [], ALL_KINDS)).filter(q => q.kind !== 'choice').length
      expect(specials).toBeGreaterThanOrEqual(1)
    }
  })

  test('what players see never contains the answer', async ()=>{
    for (const q of await bank.deck('science', 10, [], ALL_KINDS)) {
      const seen = JSON.stringify(visible(q))
      expect(seen).not.toContain('"key"')
      expect(seen).not.toContain('"answer"')
      expect(seen).not.toContain('"tolerance"')
    }
  })

  test('estimates: within tolerance is correct, and the closer guess wins', async ()=>{
    const q = await dealt('estimate', 'history')
    const key = q.key as number
    expect(readPick(q, { value: q.max! + 1 }, 100)).toBeNull()
    expect(isCorrect(q, { value: key, time: 1 })).toBe(true)
    expect(isCorrect(q, { value: key + q.tolerance! + 1, time: 1 })).toBe(false)
    expect(roundWinner(q, { value: key + 3, time: 500 }, { value: key - 1, time: 9000 })).toBe(1)
    expect(roundWinner(q, { value: key + 2, time: 500 }, { value: key - 2, time: 900 })).toBe(0)
    expect(roundWinner(q, { value: q.min!, time: 1 }, null)).toBe(key - q.min! > (q.max! - q.min!) * 0.25 ? -1 : 0)
  })

  test('order: only the exact sequence counts; true or false takes two choices', async ()=>{
    const q = await dealt('order', 'ipl')
    const key = q.key as number[]
    expect(q.options.length).toBe(key.length)
    expect(readPick(q, { order: [0, 0, 1, 2] }, 1)).toBeNull()
    expect(isCorrect(q, { order: key, time: 1 })).toBe(true)
    expect(isCorrect(q, { order: [...key].reverse(), time: 1 })).toBe(false)
    const tf = await dealt('truefalse', 'nature')
    expect(tf.options).toEqual(['True', 'False'])
    expect(readPick(tf, { choice: 2 }, 1)).toBeNull()
  })

  test('live rooms use new formats only when every player supports them', async ()=>{
    const { arena, step } = setup()
    const client = () => { let last: any; return { c: { send: (m: unknown) => { last = m } }, get last() { return last } } }
    const app = client(), web = client()
    arena.receive(app.c, JSON.stringify({ v: 2, action: 'create', mode: 'private', topic: 'mixed', size: 7, name: 'App' }))
    arena.receive(web.c, JSON.stringify({ action: 'join', code: app.last.code, name: 'Web' }))
    await arena.settled()
    const room = (app.c as any).player.room
    expect(room.rounds.every((q: any) => q.kind === 'choice')).toBe(true)
    const solo = client()
    arena.receive(solo.c, JSON.stringify({ v: 2, action: 'create', mode: 'bot', topic: 'mixed', size: 7, name: 'Solo' }))
    await arena.settled()
    expect((solo.c as any).player.room.rounds.some((q: any) => q.kind !== 'choice')).toBe(true)
    step(1)
  })

  test('seen hashes avoid repeats across separate matches and keep client/server hashes identical', async ()=>{
    const first = await bank.deck('science', 10)
    const hashes = first.map(q => {
      expect(browserHash(q)).toBe(questionHash(q))
      return questionHash(q)
    })
    const next = await bank.deck('science', 10, hashes)
    expect(next.every(q => !hashes.includes(questionHash(q)))).toBe(true)

    const { a, arena } = setup()
    const profile: any = { name: 'Ada', avatar: 0, sound: true, saved: [], earned: {}, stats: {}, history: [], seen: {} }
    record(profile, { id: 'm1', topic: 'science', mode: 'bot', me: 0, players: [{ name: 'Ada', score: 1 }, { name: 'Dash', score: 0 }],
      results: first.map(q => ({ ...q, picks: [{ choice: q.key as number, time: 100 }, null], winner: 0 })) })
    expect(seenFor(profile, 'science')).toHaveLength(10)
    await a.act('create', { mode: 'bot', topic: 'science', size: 10, seen: seenFor(profile, 'science') })
    const played = a.client.player!.room.rounds
    expect(played.every((q: any) => !hashes.includes(questionHash(q)))).toBe(true)
    arena.disconnect(a.client, true)
  })

  test('a new room does not repeat what either player was asked in the last one', async () => {
    const { arena } = setup()
    const player = (device: string) => {
      const client: Client = { send: () => {}, device }
      return client
    }
    const play = async () => {
      // Fresh sockets that send no history, like the first iPhone app.
      const [ada, lin] = [player('ada'), player('lin')]
      arena.receive(ada, JSON.stringify({ action: 'create', v: 2, mode: 'private', topic: 'modern-family', size: 10, difficulty: 'easy' }))
      await arena.settled()
      arena.receive(lin, JSON.stringify({ action: 'join', v: 2, code: ada.player!.room.code }))
      await arena.settled()
      const asked = ada.player!.room.rounds.map(questionHash)
      arena.disconnect(ada, true)
      arena.disconnect(lin, true)
      return asked
    }
    const all = [...await play(), ...await play(), ...await play()]
    expect(all).toHaveLength(30)
    expect(new Set(all).size).toBe(30)
  })
})

describe('protocol 3', () => {
  function match(versions = [3, 3]) {
    let now = 0
    const arena = new Arena(bank, () => now)
    const step = (ms: number) => { now += ms; arena.tick() }
    const peers = versions.map(v => {
      const got: any[] = []
      const client: Client = { send: m => got.push(structuredClone(m)) }
      return { client, got,
        get state() { return got.findLast(m => m.type === 'state') },
        get reactions() { return got.filter(m => m.type === 'react') },
        act(action: string, extra = {}) { arena.receive(client, JSON.stringify({ v, action, id: this.state?.id, turn: this.state?.turn, ...extra })) } }
    })
    const start = async () => {
      peers[0].act('create', { mode: 'private', topic: 'sports', size: 5 })
      peers[1].act('join', { code: peers[0].state.code })
      await arena.settled()
      step(3200)
      return peers[0].client.player!.room
    }
    return { arena, step, peers, start }
  }
  const answer = (q: any, right = true) => q.kind === 'estimate' ? { value: right ? q.key : Math.abs(q.key - q.min) > Math.abs(q.key - q.max) ? q.min : q.max }
    : q.kind === 'order' ? { order: right ? q.key : [...q.key].reverse() } : { choice: right ? q.key : (q.key + 1) % q.options.length }

  test('both players score for speed, and the last question counts double', async () => {
    const { step, peers: [a, b], start } = match()
    const room = await start()
    expect(a.state.max).toBe(120)
    for (const [i, q] of room.rounds.entries()) {
      // Five and thirty-five hundredths of the question's own clock.
      step(q.clock * .05); a.act('pick', answer(q))
      step(q.clock * .3); b.act('pick', answer(q, i !== 1))
      expect(a.state.results.at(-1).points).toEqual([i === 4 ? 40 : 20, i === 1 ? 0 : i === 4 ? 34 : 17])
      expect(a.state.results.at(-1).winner).toBe(0)
      step(2200)
    }
    expect(a.state.phase).toBe('end')
    expect(b.state.players.map((p: any) => p.score)).toEqual([120, 85])
  })

  test('points run from 20 down to 11, and a wrong answer gets none', () => {
    const q: any = { kind: 'choice', key: 2 }
    expect([0, 999, 1000, 5400, 9000, 9999].map(time => points(q, { choice: 2, time }, false))).toEqual([20, 20, 19, 15, 11, 11])
    expect(points(q, { choice: 2, time: 9999 }, true)).toBe(22)
    expect([points(q, { choice: 1, time: 0 }, true), points(q, null, true)]).toEqual([0, 0])
  })

  test('a match with an older app keeps one point per question for both players', async () => {
    const { step, peers: [a, b], start } = match([3, 2])
    const room = await start()
    step(100); b.act('pick', answer(room.rounds[0]))
    step(100); a.act('pick', answer(room.rounds[0]))
    expect([a.state.max, b.state.max]).toEqual([5, 5])
    expect(a.state.players.map((p: any) => p.score)).toEqual([0, 1])
    expect(a.state.results[0].points).toBeUndefined()
    a.act('react', { reaction: 'nice' })
    expect(b.reactions).toHaveLength(0)
  })

  test('reactions reach only the other player, one at a time, and only known ones', async () => {
    const { step, peers: [a, b], start } = match()
    await start()
    a.act('react', { reaction: 'played' })
    a.act('react', { reaction: 'laugh' })
    for (const reaction of ['toString', '<b>', 7, undefined]) { step(1300); a.act('react', { reaction }) }
    expect(b.reactions).toEqual([{ type: 'react', v: 5, id: a.state.id, from: 0, reaction: 'played' }])
    expect(a.reactions).toHaveLength(0)
    a.act('react', { reaction: 'laugh' })
    a.act('react', { reaction: 'laugh', id: 'old-match' })
    expect(b.reactions).toHaveLength(2)
  })
})
