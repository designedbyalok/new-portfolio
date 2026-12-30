import { pack, recolor } from '../public/looks.js'
import { describe, expect, test } from 'bun:test'
import { Arena, type Client } from '../src/arena'
import { Rankings } from '../src/rankings'
import { sqlite } from '../src/sqlite'
import { bank } from './bank'
import { record, headToHead } from '../public/progress.js'

const PLAY = 3200, REVEAL = 2200
function setup() {
  let now = 0
  const finished: any[] = []
  const arena = new Arena(bank, () => now, undefined, (topic, results) => finished.push({ topic, results }))
  const step = (ms: number) => { now += ms; arena.tick() }
  function peer(name: string, more: Partial<Client> = {}) {
    let state: any
    const heard: any[] = []
    const client: Client = { device: 'd_' + name, pid: 'p_' + name, ...more, send: (msg: any) => { if (msg.type === 'state' || msg.type === 'exit') state = structuredClone(msg); else heard.push(msg) } }
    const act = async (action: string, extra = {}) => {
      arena.receive(client, JSON.stringify({ v: 5, action, name, id: state?.id, turn: state?.turn, ...extra }))
      await arena.settled()
      return state
    }
    return { client, act, heard, get state() { return state } }
  }
  type Peer = ReturnType<typeof peer>
  async function party(names: string[], extra = {}) {
    const all = names.map(n => peer(n))
    await all[0].act('create', { mode: 'party', topic: 'sports', size: 5, ...extra })
    for (const p of all.slice(1)) await p.act('join', { code: all[0].state.code })
    return all
  }
  const room = (p: Peer) => p.client.player!.room
  /** Answers rightly or wrongly, whatever the format. */
  const answer = (p: Peer, right = true) => {
    const q: any = room(p).rounds[room(p).turn]
    if (q.kind === 'order') return p.act('pick', { order: right ? q.key : [...q.key].reverse() })
    if (q.kind === 'estimate') return p.act('pick', { value: right ? q.key : q.key - q.min > q.max - q.key ? q.min : q.max })
    return p.act('pick', { choice: right ? q.key : (q.key + 1) % (q.options?.length || 2) })
  }
  /** Plays to the end. `right` says who gets every question. */
  async function finish(all: Peer[], right: boolean[]) {
    for (let turn = 0; turn < 5; turn++) {
      for (const [i, p] of all.entries()) { await answer(p, right[i]); step(100) }
      step(REVEAL)
    }
  }
  return { arena, step, peer, party, room, answer, finish, finished }
}

describe('party rooms', () => {
  test('two to eight people gather, and the host starts', async () => {
    const { party, peer } = setup()
    const [a, ...rest] = await party(['Ada', 'Lin', 'Kai', 'Mia', 'Om', 'Ravi', 'Zoe', 'Tara'])
    expect(a.state).toMatchObject({ phase: 'waiting', mode: 'party', host: 0, teams: false })
    expect(a.state.players).toHaveLength(8)
    expect(new Set(a.state.players.map(p => p.avatar)).size).toBe(8)
    expect(await peer('Late').act('join', { code: a.state.code })).toMatchObject({ type: 'exit', kind: 'unavailable', reason: 'This party is full.' })
    await rest[0].act('begin')
    expect(a.state.phase).toBe('waiting')
    await a.act('begin')
    expect(rest.map(p => p.state.phase)).toEqual(Array(7).fill('ready'))
    expect(rest.map(p => p.state.me)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(await peer('Later').act('join', { code: a.state.code })).toMatchObject({ type: 'exit', kind: 'playing' })
  })

  test('one person cannot start, and older apps are asked to update', async () => {
    const { party, peer } = setup()
    const [a] = await party(['Ada'])
    await a.act('begin')
    expect(a.state.phase).toBe('waiting')
    expect(await peer('Old').act('join', { v: 4, code: a.state.code })).toMatchObject({ type: 'exit', kind: 'update' })
  })

  test('two dressed players with the same mascot get different ones and keep their clothes', async () => {
    const { peer } = setup()
    const a = peer('a'), b = peer('b')
    const crown = pack({ mascot: 4, head: 9, title: 1 }), shades = pack({ mascot: 4, eyes: 2 })
    await a.act('create', { mode: 'party', topic: 'sports', size: 5, avatar: crown })
    await b.act('join', { code: a.state.code, avatar: shades })
    expect(a.state.players.map(p => p.avatar)).toEqual([crown, recolor(shades, 5)])
  })

  test('same names and mascots are told apart, but rankings keep the real ones', async () => {
    const { party, step, finish, finished, peer } = setup()
    const [a] = await party(['Player'])
    const b = peer('b')
    await b.act('join', { name: 'Player', code: a.state.code })
    expect(a.state.players.map(p => [p.name, p.avatar])).toEqual([['Player', 0], ['Player 2', 1]])
    await a.act('begin')
    step(PLAY)
    await finish([a, b], [true, true])
    expect(finished[0].results.map(r => [r.name, r.avatar])).toEqual([['Player', 0], ['Player', 0]])
  })

  test('everyone scores for speed, the fastest wins the question, and answers stay hidden', async () => {
    const { party, step, answer, finish, finished } = setup()
    const all = await party(['Ada', 'Lin', 'Kai']), [a, b, c] = all
    await a.act('begin')
    step(PLAY)
    await answer(c)
    expect(a.state.locked).toEqual([false, false, true])
    expect(a.state.question.key).toBeUndefined()
    expect(a.state.results).toEqual([])
    // Into the second tenth of the question's clock.
    step(a.state.question.clock * .15)
    await answer(a)
    await answer(b, false)
    expect(a.state.phase).toBe('reveal')
    expect(a.state.results[0]).toMatchObject({ points: [19, 0, 20], winner: 2 })
    step(REVEAL)
    for (let turn = 1; turn < 5; turn++) { for (const p of all) await answer(p); step(REVEAL) }
    expect(a.state.phase).toBe('end')
    expect(a.state.players.map(p => p.score)).toEqual([119, 100, 120])
    expect(a.state.max).toBe(120)
    expect(finished).toHaveLength(1)
    expect(finished[0].results.map(r => r.points)).toEqual([119, 100, 120])
  })

  test('the game goes on when someone leaves or drops, until one is left', async () => {
    const { party, step, answer, arena } = setup()
    const [a, b, c, d] = await party(['Ada', 'Lin', 'Kai', 'Mia'])
    await a.act('begin')
    step(PLAY)
    await answer(a)
    await answer(b)
    await answer(c)
    expect(a.state.phase).toBe('play')
    // The last one everybody waits for leaves, so the question is over.
    await d.act('leave')
    expect(a.state.phase).toBe('reveal')
    expect(a.state.players[3].left).toBe(true)
    arena.disconnect(c.client)
    expect(a.state.players[2].away).toBe(true)
    step(REVEAL)
    step(10000)
    step(REVEAL)
    step(5000)
    expect(a.state.players[2].left).toBe(true)
    expect(a.state.type).toBe('state')
    await b.act('leave')
    expect(a.state).toMatchObject({ type: 'exit', kind: 'opponent-left' })
    expect(arena.rooms.size).toBe(0)
  })

  test('a dropped player takes their seat back', async () => {
    const { party, step, peer, arena } = setup()
    const [a, b] = await party(['Ada', 'Lin'])
    const { code, token } = b.state
    // Off to the messages app to share the code: the seat is held for two minutes.
    arena.disconnect(b.client)
    step(60000)
    const again = peer('Lin')
    expect((await again.act('resume', { code, token })).me).toBe(1)
    arena.disconnect(again.client)
    step(120001)
    expect(a.state.players).toHaveLength(1)
    expect((await peer('Lin').act('resume', { code, token })).kind).toBe('unavailable')
  })

  test('hosting passes on when the host leaves', async () => {
    const { party, arena } = setup()
    const [a, b, c] = await party(['Ada', 'Lin', 'Kai'])
    await a.act('leave')
    expect(b.state).toMatchObject({ host: 0, me: 0 })
    arena.disconnect(b.client)
    expect(c.state).toMatchObject({ host: 1, me: 1 })
  })

  test('the host can remove someone, who cannot come back', async () => {
    const { party } = setup()
    const [a, b, c] = await party(['Ada', 'Lin', 'Kai'])
    await b.act('remove', { seat: 3 })
    expect(a.state.players).toHaveLength(3)
    await a.act('remove', { seat: 3 })
    expect(c.state).toMatchObject({ type: 'exit', kind: 'removed' })
    expect(a.state.players.map(p => p.name)).toEqual(['Ada', 'Lin'])
    expect((await c.act('join', { code: a.state.code })).kind).toBe('removed')
  })

  test('people who blocked each other never share a party', async () => {
    const { party, peer } = setup()
    const [a] = await party(['Ada', 'Lin'])
    expect((await peer('Kai', { barred: ['d_Lin'] }).act('join', { code: a.state.code })).kind).toBe('unavailable')
  })

  test('reactions reach everyone else', async () => {
    const { party, step } = setup()
    const [a, b, c] = await party(['Ada', 'Lin', 'Kai'])
    await a.act('begin')
    step(PLAY)
    await b.act('react', { reaction: 'nice' })
    expect(a.heard).toMatchObject([{ type: 'react', from: 1, reaction: 'nice' }])
    expect(c.heard).toHaveLength(1)
    expect(b.heard).toHaveLength(0)
  })

  test('the host takes everyone back to the lobby for another game', async () => {
    const { party, step, finish, peer, room } = setup()
    const all = await party(['Ada', 'Lin', 'Kai']), [a, b, c] = all
    await a.act('begin')
    step(PLAY)
    const first = room(a).rounds.map(q => q.prompt)
    await finish(all, [true, false, true])
    await c.act('leave')
    await b.act('again')
    expect(a.state.phase).toBe('end')
    await a.act('again')
    expect(b.state).toMatchObject({ phase: 'waiting' })
    expect(b.state.players.map(p => [p.name, p.score])).toEqual([['Ada', 0], ['Lin', 0]])
    await peer('Mia').act('join', { code: a.state.code })
    await a.act('begin')
    expect(room(a).rounds.some(q => first.includes(q.prompt))).toBe(false)
    expect(a.state.players).toHaveLength(3)
  })
})

describe('two against two', () => {
  test('joins fill the smaller team, sides can be swapped, and it takes two each', async () => {
    const { party, peer } = setup()
    const [a, b, c] = await party(['Ada', 'Lin', 'Kai'], { teams: true })
    expect(a.state.players.map(p => p.team)).toEqual([0, 1, 0])
    await a.act('begin')
    expect(a.state.phase).toBe('waiting')
    const d = peer('Mia')
    await d.act('join', { code: a.state.code })
    expect(d.state.players[3].team).toBe(1)
    expect((await peer('Om').act('join', { code: a.state.code })).reason).toBe('This party is full.')
    await b.act('side', { team: 0 })
    await a.act('begin')
    expect(a.state.phase).toBe('waiting')
    await c.act('side', { team: 1 })
    expect(a.state.players.map(p => p.team)).toEqual([0, 0, 1, 1])
    await a.act('begin')
    expect(a.state.phase).toBe('ready')
  })

  test('only the host turns teams on, and not with more than four', async () => {
    const { party } = setup()
    const five = await party(['Ada', 'Lin', 'Kai', 'Mia', 'Om'])
    await five[0].act('teams', { teams: true })
    expect(five[0].state.teams).toBe(false)
    await five[4].act('leave')
    await five[1].act('teams', { teams: true })
    expect(five[0].state.teams).toBe(false)
    await five[0].act('teams', { teams: true })
    expect(five[0].state).toMatchObject({ teams: true })
    expect(five[0].state.players.map(p => p.team)).toEqual([0, 1, 0, 1])
  })

  test('the match ends when a whole team has gone', async () => {
    const { party, step } = setup()
    const [a, b, c, d] = await party(['Ada', 'Lin', 'Kai', 'Mia'], { teams: true })
    await a.act('begin')
    step(PLAY)
    await b.act('leave')
    expect(a.state.type).toBe('state')
    await d.act('leave')
    expect(a.state).toMatchObject({ type: 'exit', reason: 'The other team left the match.' })
    expect(c.state.type).toBe('exit')
  })
})

test('eight players are ranked without passing D1’s limit on values', async () => {
  const db = sqlite(':memory:')
  const batches: number[] = []
  const spy = { ...db, all: db.all.bind(db), first: db.first.bind(db), run: db.run.bind(db), batch: (list: any[]) => { batches.push(...list.map(s => s.length - 1)); return db.batch(list) } }
  await new Rankings(spy as any).record('sports', Array.from({ length: 8 }, (_, i) => ({ player: 'd_' + i, name: 'P' + i, avatar: i, points: 10 + i })))
  expect(Math.max(...batches)).toBeLessThanOrEqual(100)
  expect((await db.all<{ n: number }>('SELECT COUNT(*) AS n FROM scores'))[0].n).toBe(32)
})

test('a party is kept in history as you against your closest rival, or team against team', async () => {
  const { party, step, finish } = setup()
  const all = await party(['Ada', 'Lin', 'Kai', 'Mia'])
  await all[0].act('begin')
  step(PLAY)
  await finish(all, [false, true, true, false])
  const two = headToHead(all[2].state)
  expect(two.me).toBe(0)
  expect(two.players).toHaveLength(2)
  expect(two.players.map(p => p.name)).toEqual(['Kai', 'Lin'])
  expect(two.party).toEqual({ place: 1, of: 4, teams: false })
  expect(two.results.every(q => q.picks.length === 2 && q.points.length === 2)).toBe(true)
  const profile: any = { history: [], stats: {}, seen: {}, earned: {} }
  record(profile, all[2].state)
  expect(profile.history[0]).toMatchObject({ mode: 'party', correct: 5, me: 0, party: { place: 1, of: 4 } })

  const teams = setup(), four = await teams.party(['Ada', 'Lin', 'Kai', 'Mia'], { teams: true })
  await four[0].act('begin')
  teams.step(PLAY)
  await teams.finish(four, [true, false, true, false])
  const mine = headToHead(four[2].state)
  expect(mine.players[0].score).toBe(240)
  expect(mine.players[1].score).toBe(0)
  expect(mine.players[1].name).toBe('Lin and Mia')
  expect(mine.party).toEqual({ place: 1, of: 2, teams: true })
})
