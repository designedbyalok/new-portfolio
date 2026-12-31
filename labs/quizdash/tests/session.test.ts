import {showsTopic} from '../src/logo-pictures'
import {bank} from './bank'
import { expect, test } from 'bun:test'
import { issue, verify, authorize, limiter, deviceSockets } from '../src/session'
import { Arena, type Client } from '../src/arena'
import { PROTOCOL, RATE } from '../src/protocol'
import { library, appCatalog } from '../scripts/library'

const secret = 'test-secret'

test('session tokens verify, expire and reject tampering', async()=>{
  const s = await issue(secret, 1000)
  expect(await verify(secret, s.token, 2000)).toEqual({device:s.device, exp:s.exp})
  expect(await verify(secret, s.token, s.exp)).toBeNull()
  expect(await verify('other', s.token, 2000)).toBeNull()
  const [body, sig] = s.token.split('.')
  const forged = btoa(JSON.stringify({device:'someone-else', exp:s.exp})).replace(/=+$/,'')
  expect(await verify(secret, forged+'.'+sig, 2000)).toBeNull()
  expect(await verify(secret, body+'.'+sig+'.x', 2000)).toBeNull()
  expect(await verify(secret, 'garbage', 2000)).toBeNull()
})

test('WebSocket access: same origin, bearer token, or local tools only', async()=>{
  const url = 'https://quizdash.example/ws'
  const req = (headers: Record<string,string>) => new Request(url, {headers})
  const {token, device} = await issue(secret)
  expect(await authorize(req({Origin:'https://quizdash.example'}), secret)).toEqual({ok:true})
  expect(await authorize(req({Origin:'https://evil.example'}), secret)).toEqual({ok:false, status:403})
  expect(await authorize(req({Authorization:'Bearer '+token}), secret)).toEqual({ok:true, device})
  expect(await authorize(req({Authorization:'Bearer nope'}), secret)).toEqual({ok:false, status:401})
  expect(await authorize(req({Authorization:'Bearer '+token}), undefined)).toEqual({ok:false, status:401})
  expect(await authorize(req({}), secret)).toEqual({ok:false, status:403})
  expect(await authorize(req({}), secret, true)).toEqual({ok:true})
})

test('device socket cap', ()=>{
  const d = deviceSockets(2)
  expect([d.open('a'), d.open('a'), d.open('a'), d.open(undefined)]).toEqual([true,true,false,true])
  d.close('a')
  expect(d.open('a')).toBe(true)
})

function client(now: () => number) {
  const sent: any[] = []
  let closed = false
  const c: Client = {send: m => sent.push(m), close: () => { closed = true }, limit: limiter(now)}
  return {c, sent, get closed(){ return closed }}
}

test('old app versions are asked to update; current and web clients play', async ()=>{
  const arena = new Arena(bank)
  const old = client(Date.now)
  arena.receive(old.c, JSON.stringify({v:0, action:'create', mode:'bot', topic:'flags', size:5}))
  expect(old.sent[0]).toMatchObject({type:'exit', kind:'update'})
  const app = client(Date.now)
  arena.receive(app.c, JSON.stringify({v:PROTOCOL, action:'create', mode:'bot', topic:'flags', size:5}))
  await arena.settled()
  expect(app.sent[0]).toMatchObject({type:'state', v:PROTOCOL, phase:'ready'})
  const web = client(Date.now)
  arena.receive(web.c, JSON.stringify({action:'create', mode:'bot', topic:'flags', size:5}))
  await arena.settled()
  expect(web.sent[0].type).toBe('state')
})

test('exit messages carry a stable kind', ()=>{
  const arena = new Arena(bank)
  const a = client(Date.now)
  arena.receive(a.c, JSON.stringify({action:'join', code:'ZZZZZ'}))
  arena.receive(a.c, JSON.stringify({action:'create', mode:'random', topic:'nope', size:5}))
  expect(a.sent.map(m=>m.kind)).toEqual(['unavailable','invalid'])
})

test('flooding sockets are throttled, then closed', ()=>{
  let now = 0
  const arena = new Arena(bank, ()=>now)
  const spam = client(()=>now)
  arena.receive(spam.c, JSON.stringify({action:'create', mode:'private', topic:'flags', size:5}))
  const room = spam.c.player!.room
  for (let i=0; i<RATE.burst+RATE.strikes+5; i++) arena.receive(spam.c, '{"action":"ping"}')
  expect(spam.closed).toBe(true)
  expect(spam.sent.at(-1)).toMatchObject({type:'exit', kind:'rate'})
  expect(arena.rooms.has(room.code)).toBe(false)
  // A normal pace never trips the limit.
  const calm = client(()=>now)
  for (let i=0; i<200; i++) { now += 300; arena.receive(calm.c, '{"action":"ping"}') }
  expect(calm.closed).toBe(false)
})

test('app catalog has no answers and a content-based version', async()=>{
  const packs = await library()
  const a = appCatalog(packs), b = appCatalog(await library())
  expect(a.version).toBe(b.version)
  expect(a.protocol).toBe(PROTOCOL)
  expect(a.quizzes.map(q=>q.id)).toEqual(packs.filter(p=>showsTopic('ios',p.id)).map(p=>p.id))
  expect(JSON.stringify(a)).not.toContain('"questions"')
  for (const q of a.quizzes) expect(q.count).toBeGreaterThanOrEqual(20)
  const file = await Bun.file(import.meta.dir+'/../public/content/v1/catalog.json').json()
  expect(file).toEqual(a)
})

test('apple-app-site-association opens only invite links and names the clip', async()=>{
  const { aasaResponse, APP_ID, CLIP_ID } = await import('../src/applinks')
  const res = aasaResponse()
  expect(res.headers.get('Content-Type')).toBe('application/json')
  const body = await res.json()
  expect(body.applinks.details[0].appIDs).toEqual([APP_ID])
  expect(body.applinks.details[0].components.every((c:any)=>c['?'])).toBe(true)
  expect(body.appclips.apps).toEqual([CLIP_ID])
})
