import { expect, test } from 'bun:test'
import { Accounts } from '../src/accounts'
import { Arena, type Client } from '../src/arena'
import { Challenges } from '../src/challenges'
import { Friends, MAX_ASKED, routeFriends } from '../src/friends'
import { seal, unseal } from '../src/ids'
import { tidyUsername } from '../src/names'
import { Rankings, type Place } from '../src/rankings'
import { guestSession, issue, verify } from '../src/session'
import { sqlite } from '../src/sqlite'
import { bank } from './bank'

const secret = 'test secret'
const ids = { seal: (p: string) => seal(secret, p), unseal: (p: unknown) => unseal(secret, p) }
const pune: Place = { country: 'IN', region: 'Maharashtra', city: 'Pune' }
const DAY = 86400000

function setup() {
  let now = Date.parse('2026-12-29T10:00:00Z')
  const clock = () => now, db = sqlite()
  const rankings = new Rankings(db, clock, ids.seal)
  return { db, clock, step: (ms: number) => { now += ms }, rankings, friends: new Friends(db, ids.seal, ids.unseal, clock), challenges: new Challenges(db, bank, clock, rankings, ids) }
}
type Setup = ReturnType<typeof setup>
const add = async ({ friends }: Setup, from: string, to: string) => friends.add(from, { pid: await ids.seal(to), name: from, avatar: 1 })
const befriend = async (s: Setup, a: string, b: string) => { await add(s, a, b); return add(s, b, a) }
const names = (list: { name: string }[]) => list.map(x => x.name)
async function play({ challenges }: Setup, player: string, id: string) {
  for (;;) {
    const next: any = await challenges.next(player, id)
    if (next.done) return
    const { question: q, turn } = next
    const done = await challenges.answer(player, id, { turn, ...(q.kind === 'order' ? { order: q.options.map((_: string, i: number) => i) } : q.kind === 'estimate' ? { value: q.min } : { choice: 0 }) })
    if (done.done) return
  }
}

test('player ids are sealed: stable, private and impossible to make up', async () => {
  const a = await ids.seal('u_123'), b = await ids.seal('u_124')
  expect(a).toBe(await ids.seal('u_123'))
  expect(a).not.toBe(b)
  expect(a).not.toContain('123')
  expect(await ids.unseal(a)).toBe('u_123')
  expect(await unseal('another secret', a)).toBeNull()
  for (const bad of [null, '', 'u_123', a.slice(0, -2) + 'AA', a + 'x', 5, 'x'.repeat(500)]) expect(await ids.unseal(bad)).toBeNull()
})

test('usernames: tidy, unique, and not rude or official', async () => {
  expect(tidyUsername(' @Ravi_92 ')).toBe('ravi_92')
  for (const bad of ['ab', '1ravi', 'a-b-c', 'x'.repeat(16), 'admin', 'quizdash_team', 'dash', 'support1', 'fuck_you', 'अलोक', '', null]) expect(tidyUsername(bad)).toBeNull()
  const s = setup()
  expect(await s.friends.rename('ada', { username: 'Ada_1', name: 'Ada' })).toEqual({ username: 'ada_1' })
  await expect(s.friends.rename('lin', { username: 'ADA_1' })).rejects.toThrow('already has')
  await expect(s.friends.rename('lin', { username: 'no' })).rejects.toThrow('3 to 15')
  await s.friends.rename('ada', { username: 'ada_2' })
  expect((await s.friends.rename('lin', { username: 'ada_1' })).username).toBe('ada_1')
  expect((await s.friends.rename('lin', { username: '' })).username).toBeNull()
  expect((await s.friends.look('lin', { username: '@Ada_2' }))).toMatchObject({ name: 'Ada', username: 'ada_2', relation: 'none' })
  await expect(s.friends.look('lin', { username: 'nobody' })).rejects.toThrow('No one has')
})

test('asking, accepting, declining and removing', async () => {
  const s = setup()
  expect((await add(s, 'ada', 'lin')).relation).toBe('asked')
  await add(s, 'ada', 'lin')
  expect((await s.friends.list('ada')).asked).toHaveLength(1)
  const lin = await s.friends.list('lin')
  expect([names(lin.asking), lin.friends]).toEqual([['ada'], []])
  expect((await add(s, 'lin', 'ada')).relation).toBe('friend')
  expect(names((await s.friends.list('ada')).friends)).toEqual(['lin'])
  expect(names((await s.friends.list('lin')).friends)).toEqual(['ada'])
  expect((await s.friends.remove('lin', { pid: await ids.seal('ada') })).relation).toBe('none')
  expect((await s.friends.list('ada')).friends).toEqual([])
  await add(s, 'ada', 'lin')
  await s.friends.remove('lin', { pid: await ids.seal('ada') })
  expect((await s.friends.list('ada')).asked).toEqual([])
  await expect(add(s, 'ada', 'ada')).rejects.toThrow('That’s you')
  await expect(s.friends.add('ada', { pid: 'made up' })).rejects.toThrow('isn’t available')
  for (let i = 0; i < MAX_ASKED; i++) await add(s, 'ada', 'p' + i)
  await expect(add(s, 'ada', 'one more')).rejects.toThrow('requests waiting')
})

test('a friend link makes friends at once, until it is replaced', async () => {
  const s = setup(), { code } = await s.friends.relink('ada')
  expect((await s.friends.look('lin', { code })).relation).toBe('none')
  expect((await s.friends.add('lin', { code, name: 'Lin' })).relation).toBe('friend')
  expect(names((await s.friends.list('ada')).friends)).toEqual(['Lin'])
  await expect(s.friends.add('ada', { code })).rejects.toThrow('your own')
  await s.friends.relink('ada')
  await expect(s.friends.add('kai', { code })).rejects.toThrow('no longer works')
  expect((await s.friends.list('ada')).friends).toHaveLength(1)
})

test('blocking ends the friendship, hides both sides and is not announced', async () => {
  const s = setup()
  await s.friends.rename('ada', { username: 'ada', name: 'Ada' })
  await s.rankings.record('flags', [{ player: 'ada', name: 'Ada', avatar: 1, points: 50 }, { player: 'lin', name: 'Lin', avatar: 1, points: 40 }])
  await befriend(s, 'ada', 'lin')
  expect((await s.friends.block('ada', { pid: await ids.seal('lin') })).relation).toBe('blocked')
  const [ada, lin] = [await s.friends.list('ada'), await s.friends.list('lin')]
  expect([ada.friends, names(ada.blocked), lin.friends, lin.blocked]).toEqual([[], ['lin'], [], []])
  // Lin sees an ordinary request that never arrives, and cannot find Ada by name or link.
  expect((await add(s, 'lin', 'ada')).relation).toBe('asked')
  expect((await s.friends.list('ada')).asking).toEqual([])
  await expect(s.friends.look('lin', { username: 'ada' })).rejects.toThrow('No one has')
  await expect(s.friends.look('lin', { code: ada.code })).rejects.toThrow('no longer works')
  await expect(add(s, 'ada', 'lin')).rejects.toThrow('Unblock')
  const board = await s.rankings.board('ada', pune, { scope: 'world' })
  expect(board.rows.map((r: any) => [r.rank, r.name, r.points])).toEqual([[1, 'ada', 50], [2, 'Blocked player', 40]])
  await s.friends.unblock('ada', { pid: await ids.seal('lin') })
  expect((await add(s, 'lin', 'ada')).relation).toBe('asked')
  expect((await s.friends.list('ada')).asking).toHaveLength(1)
})

test('reports are kept once per reason, and block by default', async () => {
  const s = setup(), pid = await ids.seal('lin')
  await s.friends.rename('lin', { name: 'Lin', username: 'lin' })
  expect((await s.friends.report('ada', { pid, reason: 'name', block: false })).relation).toBe('none')
  expect((await s.friends.report('ada', { pid, reason: 'name' })).relation).toBe('blocked')
  await s.friends.report('ada', { pid, reason: 'cheating' })
  expect(await s.db.all('SELECT reporter, reported, reason, name, username FROM reports ORDER BY id')).toEqual([
    { reporter: 'ada', reported: 'lin', reason: 'name', name: 'Lin', username: 'lin' },
    { reporter: 'ada', reported: 'lin', reason: 'cheating', name: 'Lin', username: 'lin' }])
  await expect(s.friends.report('ada', { pid, reason: 'other' })).rejects.toThrow('Choose what')
  await expect(s.friends.report('lin', { pid, reason: 'name' })).rejects.toThrow('That’s you')
})

test('the friends board holds friends only, and rows never carry a private id', async () => {
  const s = setup()
  await s.rankings.record('flags', ['ada', 'lin', 'kai'].map((player, i) => ({ player, name: player, avatar: 1, points: 30 + i * 10 })))
  await befriend(s, 'ada', 'lin')
  await add(s, 'kai', 'ada')
  const board = await s.rankings.board('ada', pune, { scope: 'friends', topic: 'flags' })
  expect(names(board.rows)).toEqual(['lin', 'ada'])
  expect(board.you).toEqual({ rank: 2, points: 30 })
  expect(board.rows.map((r: any) => !!r.pid)).toEqual([true, false])
  expect(await ids.unseal(board.rows[0].pid)).toBe('lin')
  expect((await s.friends.list('ada')).friends[0].points).toBe(40)
  await s.rankings.setPlace('lin', pune, { hidden: true, name: 'lin' })
  expect((await s.friends.list('ada')).friends[0].points).toBeNull()
})

test('a challenge to a friend arrives once it is played, and only they can take it', async () => {
  const s = setup(), to = await ids.seal('lin'), body = { mode: 'friend', topic: 'flags', size: 5, name: 'ada', to, v: 4 }
  await expect(s.challenges.create('ada', body)).rejects.toThrow('friends list')
  await befriend(s, 'ada', 'lin')
  const { id } = await s.challenges.create('ada', body)
  expect(await s.challenges.list('lin')).toEqual([])
  await play(s, 'ada', id)
  const [got] = await s.challenges.list('lin')
  expect(got).toMatchObject({ id, status: 'join', you: null, to: { you: true } })
  expect((await s.challenges.list('ada'))[0]).toMatchObject({ status: 'open', to: { name: 'lin', you: false, declined: false } })
  expect((await s.challenges.summary('kai', id)).status).toBe('closed')
  expect((await s.challenges.summary('kai', id)).to).toBeUndefined()
  await expect(s.challenges.join('kai', id, {})).rejects.toThrow('someone else')
  await s.challenges.join('lin', id, { name: 'Lin' })
  await play(s, 'lin', id)
  const done = await s.challenges.summary('lin', id)
  expect([done.status, done.you]).toEqual(['done', 1])
  expect(await ids.unseal(done.players[0].pid)).toBe('ada')
  expect(done.players[1].pid).toBeUndefined()

  const second = (await s.challenges.create('ada', body)).id
  await play(s, 'ada', second)
  await s.challenges.decline('lin', second)
  expect((await s.challenges.list('lin')).map((c: any) => c.id)).toEqual([id])
  expect((await s.challenges.summary('ada', second)).to).toMatchObject({ declined: true })
  await expect(s.challenges.join('lin', second, {})).rejects.toThrow()
  await expect(s.challenges.decline('kai', second)).rejects.toThrow('not found')
})

test('blocked players are not matched, live or in open challenges', async () => {
  const s = setup()
  const { id } = await s.challenges.create('ada', { mode: 'open', topic: 'flags', size: 5, name: 'ada', v: 4 })
  await play(s, 'ada', id)
  await s.friends.block('ada', { pid: await ids.seal('lin') })
  expect((await s.challenges.create('lin', { mode: 'open', topic: 'flags', size: 5, name: 'lin', v: 4 })).seat).toBe(0)
  await expect(s.challenges.join('lin', id, {})).rejects.toThrow('not found')
  expect((await s.challenges.create('kai', { mode: 'open', topic: 'flags', size: 5, name: 'kai', v: 4 })).id).toBe(id)

  const arena = new Arena(bank, s.clock), sent: any[][] = [[], [], []]
  const client = async (i: number, device: string): Promise<Client> => ({ device, pid: await ids.seal(device), barred: await Friends.barred(s.db, device), send: m => sent[i].push(m) })
  const [ada, lin, kai] = [await client(0, 'ada'), await client(1, 'lin'), await client(2, 'kai')]
  const create = JSON.stringify({ action: 'create', v: 4, mode: 'random', topic: 'flags', size: 5, name: 'x' })
  for (const c of [ada, lin]) { arena.receive(c, create); await arena.settled() }
  expect([sent[0].at(-1).phase, sent[1].at(-1).phase]).toEqual(['waiting', 'waiting'])
  arena.receive(kai, create); await arena.settled()
  expect(sent[2].at(-1).phase).toBe('ready')
  const state = sent[2].at(-1)
  expect(await ids.unseal(state.players[1 - state.me].pid)).toBe(ada.player!.room === kai.player!.room ? 'ada' : 'lin')
  const host = await client(0, 'ada'), guest = await client(1, 'lin')
  arena.receive(host, JSON.stringify({ action: 'create', v: 4, mode: 'private', topic: 'flags', size: 5 })); await arena.settled()
  arena.receive(guest, JSON.stringify({ action: 'join', v: 4, code: host.player!.room.code }))
  expect(sent[1].at(-1)).toMatchObject({ type: 'exit', kind: 'unavailable' })
})

test('a friend request shows on the other screen after a match', async () => {
  const s = setup(), arena = new Arena(bank, s.clock), sent: any[][] = [[], []]
  const [a, b] = await Promise.all(['ada', 'lin'].map(async (device, i): Promise<Client> => ({ device, pid: await ids.seal(device), send: m => sent[i].push(m) })))
  arena.receive(a, JSON.stringify({ action: 'create', v: 4, mode: 'private', topic: 'flags', size: 5 })); await arena.settled()
  const room = a.player!.room
  arena.receive(b, JSON.stringify({ action: 'join', v: 4, code: room.code })); await arena.settled()
  const ask = () => arena.receive(a, JSON.stringify({ action: 'friend', v: 4, id: room.id }))
  ask()
  expect(sent[1].at(-1).type).toBe('state')
  for (let i = 0; i < 12; i++) { s.step(25001); arena.tick() }
  expect(room.phase).toBe('end')
  ask()
  expect(sent[1].at(-1)).toMatchObject({ type: 'friend', id: room.id })
})

test('friends follow a guest into their account, and go when it is deleted', async () => {
  const s = setup(), accounts = new Accounts(s.db, secret, undefined, s.clock)
  await befriend(s, 'guest', 'lin')
  await s.friends.rename('guest', { username: 'ada', name: 'Ada' })
  await s.friends.block('guest', { pid: await ids.seal('kai') })
  const made = await accounts.identify('apple-1', { name: 'Ada' }, { device: 'guest', exp: 0 })
  const player = 'u_' + made.user.id
  const list = await s.friends.list(player)
  expect([list.username, names(list.friends), list.blocked.length]).toEqual(['ada', ['lin'], 1])
  expect(names((await s.friends.list('lin')).friends)).toEqual(['Ada'])
  // A second guest: the account keeps its own username and gains the new friend, without befriending itself.
  await befriend(s, 'guest2', 'zoe')
  await s.friends.add('guest2', { username: 'ada' })
  await s.friends.rename('guest2', { username: 'other' })
  await accounts.identify('apple-1', {}, { device: 'guest2', exp: 0 })
  const both = await s.friends.list(player)
  expect([both.username, names(both.friends).sort(), both.asked, both.asking]).toEqual(['ada', ['lin', 'zoe'], [], []])
  await accounts.remove(player)
  expect((await s.friends.list('lin')).friends).toEqual([])
  for (const table of ['profiles', 'friends', 'blocks', 'players'])
    expect(JSON.stringify(await s.db.all('SELECT * FROM ' + table))).not.toContain(player)
})

test('a guest session renews for the same player, and lost guests are cleared', async () => {
  const s = setup(), first = await issue(secret)
  const ask = (token?: string) => guestSession(new Request('https://x/api/session', { method: 'POST', headers: token ? { Authorization: 'Bearer ' + token } : {} }), secret, d => Friends.seen(s.db, d, s.clock()))
  expect((await ask(first.token)).device).toBe(first.device)
  expect((await ask()).device).not.toBe(first.device)
  expect((await ask('nonsense')).device).not.toBe(first.device)
  expect((await ask((await issue(secret, Date.now(), 'u_1')).token)).device).not.toBe('u_1')
  expect((await verify(secret, first.token))!.device).toBe(first.device)

  await befriend(s, first.device, 'u_lin')
  expect((await s.friends.list('gone')).code).toBeNull()
  for (const p of [first.device, 'u_lin', 'gone']) await s.friends.relink(p)
  s.step(40 * DAY)
  await ask(first.token)
  s.step(10 * DAY)
  await Friends.cleanup(s.db, s.clock())
  expect((await s.db.all<{ player: string }>('SELECT player FROM profiles ORDER BY player')).map(p => p.player).sort()).toEqual([first.device, 'u_lin'].sort())
  s.step(50 * DAY)
  await Friends.cleanup(s.db, s.clock())
  expect(await s.db.all('SELECT player FROM profiles')).toEqual([{ player: 'u_lin' }])
  expect(await s.db.all('SELECT * FROM friends')).toEqual([])
})

test('routes answer in JSON and refuse what they do not know', async () => {
  const s = setup()
  const call = async (method: string, path: string, body?: unknown) => {
    const res = await routeFriends(new Request('https://x/api/friends' + path, { method, body: typeof body === 'string' ? body : body && JSON.stringify(body) }), 'ada', s.friends)
    return [res.status, await res.json()] as [number, any]
  }
  expect((await call('GET', ''))[1]).toMatchObject({ username: null, friends: [], asking: [], asked: [], blocked: [] })
  expect((await call('GET', '/player?pid=' + await ids.seal('lin')))[1]).toMatchObject({ name: expect.stringMatching(/^Player \d{4}$/), relation: 'none' })
  expect((await call('POST', '', { pid: await ids.seal('lin') }))[1].relation).toBe('asked')
  expect(await call('POST', '', '{')).toEqual([400, { error: 'invalid', message: 'Invalid JSON.' }])
  expect((await call('POST', '/remove', {}))[0]).toBe(404)
  expect((await call('PUT', ''))[0]).toBe(404)
})

test('a profile shows points and best topics, unless that player is hidden or blocked you', async () => {
  const s = setup(), pid = await ids.seal('lin')
  const score = (topic: string, player: string, points: number) => s.rankings.record(topic, [{ player, name: player, avatar: 2, points, country: 'IN' }])
  await score('space', 'lin', 300)
  await score('cricket', 'lin', 500)
  await score('daily', 'lin', 200)
  await score('mixed', 'lin', 50)
  await score('space', 'ada', 2000)
  await score('space', 'me', 120)
  const look = () => s.friends.look('me', { pid, full: '1' }) as Promise<any>
  expect(await look()).toMatchObject({ name: 'lin', relation: 'none', points: 1050, week: 1050, yours: 120, rank: 2, played: 2,
    topics: [{ topic: 'cricket', points: 500 }, { topic: 'space', points: 300 }], place: { country: 'IN' } })
  // Only when asked for: a match looks its opponent up without it.
  expect(await s.friends.look('me', { pid })).not.toHaveProperty('points')

  // Last week's points leave the week and stay in the total.
  s.step(8 * DAY)
  expect(await look()).toMatchObject({ points: 1050, week: 0, yours: 0 })

  await s.rankings.setPlace('lin', pune, { hidden: true })
  const hidden = await look()
  expect(hidden).toMatchObject({ name: 'lin', points: null, rank: null, place: null, topics: [] })
  await s.rankings.setPlace('lin', pune, { hidden: false })
  expect((await look()).points).toBe(1050)
  await s.friends.block('lin', { pid: await ids.seal('me') })
  expect(await look()).toEqual({ ...hidden, name: 'lin' })
})
