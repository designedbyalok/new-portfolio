import { expect, test } from 'bun:test'
import { Arena, type Client } from '../src/arena'
import { LAG_MAX, TRIP_MAX } from '../src/protocol'
import { matchClock } from '../public/clock.js'
import { bank } from './bank'

function setup() {
  let now = 1000
  const arena = new Arena(bank, () => now)
  const peer = (name: string) => {
    let state: any, synced: any
    const client: Client = { send: (msg: any) => { if (msg.type === 'sync') synced = msg; else state = structuredClone(msg) } }
    const act = async (action: string, extra = {}) => {
      arena.receive(client, JSON.stringify({ v: 6, action, name, id: state?.id, turn: state?.turn, ...extra }))
      await arena.settled()
    }
    return { client, act, get state() { return state }, get synced() { return synced } }
  }
  const a = peer('Ada'), b = peer('Lin')
  return { a, b, arena, get now() { return now }, step(ms: number) { now += ms; arena.tick() },
    async pair(one?: number, two?: number) {
      if (one !== undefined) await a.act('sync', { t: 1, rtt: one })
      if (two !== undefined) await b.act('sync', { t: 1, rtt: two })
      await a.act('create', { mode: 'private', topic: 'sports', size: 5 })
      await b.act('join', { code: a.state.code })
      this.step(a.state.until - now)
      return a.client.player!.room
    } }
}

test('the server tells the time, also before a match', async () => {
  const s = setup()
  await s.a.act('sync', { t: 42.5 })
  expect(s.a.synced).toEqual({ type: 'sync', t: 42.5, now: 1000 })
  expect(s.a.client.rtt).toBeUndefined()
  await s.a.act('sync', { t: 'x', rtt: 5 })
  expect(s.a.client.rtt).toBeUndefined()
})

test('both players get one start, late enough for the slower one, and a match takes no longer', async () => {
  const s = setup()
  await s.pair(40, 200)
  expect(s.a.state.phase).toBe('play')
  expect(s.a.state.at).toBe(s.now + 130)
  expect([s.b.state.at, s.b.state.until]).toEqual([s.a.state.at, s.a.state.until])
  const clock = s.a.state.until - s.a.state.at
  expect(clock).toBe(s.a.state.question.clock)
  s.step(130 + clock + TRIP_MAX)
  expect(s.a.state.phase).toBe('reveal')
  expect(s.a.state.until).toBe(s.now + 2200)
})

test('nobody waits long for a very slow player, and older apps do not wait at all', async () => {
  const slow = setup()
  await slow.pair(40, 5000)
  expect(slow.a.state.at).toBe(slow.now + LAG_MAX)
  const old = setup()
  await old.pair()
  expect(old.a.state.at).toBe(old.now)
})

test('playing alone starts at once', async () => {
  const s = setup()
  await s.a.act('sync', { t: 1, rtt: 200 })
  await s.a.act('create', { mode: 'solo', topic: 'sports', size: 5 })
  expect(s.a.state.at).toBe(s.now)
})

test('an answer counts from when it was given, within what its trip explains', async () => {
  const s = setup(), room = await s.pair(40, 200)
  const start = s.a.state.at
  s.step(start - s.now + 2100)
  // Given at 2.0 s, 100 ms on its way.
  await s.b.act('pick', { choice: 0, ms: 2000 })
  // Claims to be far quicker than its connection could be.
  await s.a.act('pick', { choice: 0, ms: 0 })
  expect(room.rounds[0].picks[1]!.time).toBe(2000)
  expect(room.rounds[0].picks[0]!.time).toBe(2100 - 100)
})

test('without a time, or from an older app, an answer counts from its arrival', async () => {
  const s = setup(), room = await s.pair(undefined, 100)
  s.step(s.a.state.at - s.now + 1500)
  await s.a.act('pick', { choice: 0, ms: 3 })
  await s.b.act('pick', { choice: 0 })
  expect(room.rounds[0].picks.map(p => p!.time)).toEqual([1500, 1500])
})

test('an answer given in the last moment still counts, and one given after it does not', async () => {
  const s = setup(), room = await s.pair(200, 200), { at, until } = s.a.state
  s.step(until - s.now + 80)
  expect(s.a.state.phase).toBe('play')
  await s.b.act('pick', { choice: 0, ms: until - at + 10 })
  await s.a.act('pick', { choice: 0, ms: until - at - 20 })
  expect(room.rounds[0].picks[0]!.time).toBe(until - at - 20)
  expect(room.rounds[0].picks[1]).toBeNull()
  s.step(200)
  expect(s.a.state.phase).toBe('reveal')
})

test('a device finds the server clock from its quickest round trip', () => {
  let here = 500
  const clock = matchClock(() => here)
  expect(clock.ready).toBe(false)
  const trip = (out: number, back: number) => {
    const { t } = clock.ask()
    here += out
    const now = here + 7000
    here += back
    clock.hear({ t, now })
  }
  trip(300, 20); trip(25, 25); trip(20, 400)
  expect(clock.local(9000)).toBe(2000)
  expect(clock.ask().rtt).toBe(420)
  clock.reset()
  expect(clock.ready).toBe(false)
})
