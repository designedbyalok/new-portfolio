import type { AuthConfig } from './src/auth-email'
import { Arena, type Client } from './src/arena'
import { recordAnswers } from './src/question-stats'
import { authorize, guestSession, limiter, deviceSockets, subprotocol } from './src/session'
import { Rankings, routeRankings, placesResponse, type Place } from './src/rankings'
import { DailyQuiz, routeDaily } from './src/daily-quiz'
import { Friends, routeFriends } from './src/friends'
import { LearnSync, routeLearn } from './src/learn-sync'
import { seal, unseal } from './src/ids'
import { tidyPlace } from './public/places.js'
import { DEVICE_SOCKETS } from './src/protocol'
import { AASA_PATH, aasaResponse } from './src/applinks'
import { Challenges, route } from './src/challenges'
import {identity,identityRoute} from './src/identity'
import { Accounts, routeAccounts } from './src/accounts'
import { Recall } from './src/recall'
import { platformOf } from './src/logo-pictures'
import { verify } from './src/session'
import { sqlite, sqliteTarget } from './src/sqlite'
import { QuestionBank, setSpecialsForTesting } from './src/question-bank'
import { library } from './scripts/library'
import { sync } from './scripts/question-sync'
import { networkInterfaces } from 'node:os'

type Socket = Client & { device?: string }

// Local only. Without SESSION_SECRET a random one is used, so app tokens last until restart.
export function serve(port = Number(process.env.PORT || 3220), secret = process.env.SESSION_SECRET || crypto.randomUUID()) {
  const devices = deviceSockets(DEVICE_SOCKETS)
  // In memory unless CHALLENGES_DB names a file, so local challenges reset on restart.
  // Local testing: QD_SPECIALS=10 makes every question a slider, order or true/false one.
  if (process.env.QD_SPECIALS) setSpecialsForTesting(Number(process.env.QD_SPECIALS))
  const db = sqlite(process.env.CHALLENGES_DB || ':memory:')
  // The local database is filled from content/live on start, through the same importer as D1.
  const seeded = library().then(packs => sync(sqliteTarget(db.raw), packs, { allowMassRemoval: true }))
  seeded.catch(error => console.error('Could not load questions:', error))
  const bank = new QuestionBank({ all: async (sql, ...args) => { await seeded; return db.all(sql, ...args) } }, Date.now, 60000)
  const recall = new Recall()
  // Cloudflare tells the live server where a connection is. Locally QD_PLACE stands in for it.
  const [country, region, city] = (process.env.QD_PLACE ?? 'IN/Maharashtra/Pune').split('/')
  const near = tidyPlace({ country, region, city }) as Place
  const ids = { seal: (player: string) => seal(secret, player), unseal: (pid: unknown) => unseal(secret, pid) }
  const rankings = new Rankings(db, Date.now, ids.seal)
  const friends = new Friends(db, ids.seal, ids.unseal)
  const arena = new Arena(bank, Date.now, recall, (topic, results) => {
    rankings.record(topic, results).catch(error => console.error('Match ranking:', error))
  }, players => {
    Friends.played(db, players).catch(error => console.error('Friend streaks:', error))
  }, answers => {
    recordAnswers(db, answers).catch(error => console.error('Question stats:', error))
  })
  const challenges = new Challenges(db, bank, Date.now, rankings, ids,
    id => Bun.file(new URL(`./public/content/learn/v1/${id}.json`, import.meta.url)).json())
  const daily = new DailyQuiz(db, bank, rankings)
  const learn = new LearnSync(db)
  const accounts = new Accounts(db, secret, undefined, undefined, device => recall.forget(device))
  // QD_SHOW_CODES=1 prints sign-in codes here instead of emailing them, to try signing up on this computer.
  const config: AuthConfig = process.env.QD_SHOW_CODES
    ? { ...process.env, sendCode: async ({ otp }) => console.log('Sign-in code:', otp) } : process.env
  const clock = setInterval(() => arena.tick(), 50)
  clock.unref()
  const server = Bun.serve<Socket>({
    port,
    async fetch(req, srv) {
      const url = new URL(req.url)
      if (identityRoute(url.pathname)) return identity(req,db.raw,secret,accounts,config)
    if (url.pathname === AASA_PATH) return aasaResponse()
      // QD_LEARN_PREVIEW=1 also shows the courses still being written (content/learn/drafts.json). Built on each request, so an edit shows on reload.
      if (process.env.QD_LEARN_PREVIEW && url.pathname.startsWith('/content/learn/v1/')) {
        const { preview } = await import('./scripts/learn')
        const file = (await preview())[url.pathname.split('/').at(-1)!]
        return file ? new Response(file, { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } }) : new Response('Not found', { status: 404 })
      }
      if (url.pathname === '/lan' && ['localhost','127.0.0.1','[::1]'].includes(url.hostname)) {
        const local = Object.values(networkInterfaces()).flat().find(ip =>
          ip?.family === 'IPv4' && !ip.internal && /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip.address))
        return Response.json({address:local?.address})
      }
      if (url.pathname === '/api/session') {
        if (req.method !== 'POST') return new Response(null, {status:405, headers:{Allow:'POST'}})
        return Response.json(await guestSession(req, secret, device => Friends.seen(db, device)), {headers:{'Cache-Control':'no-store'}})
      }
      if (url.pathname === '/api/auth/apple' || url.pathname === '/api/auth/refresh' || url.pathname === '/api/me') {
        const token = req.headers.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1]
        return routeAccounts(req, url.pathname, token ? await accounts.active(await verify(secret, token)) : null, accounts)
      }
      if (url.pathname === '/api/challenges' || url.pathname.startsWith('/api/challenges/')) {
        const access = await authorize(req, secret,false,accounts)
        if (!access.ok || !access.device) return new Response(null, {status: access.ok ? 401 : access.status})
        return route(req, url.pathname, access.device, challenges, near.country)
      }
      if (url.pathname === '/api/learn' || url.pathname.startsWith('/api/learn/')) {
        const access = await authorize(req, secret,false,accounts)
        return access.ok ? routeLearn(req, url.pathname, access.device, learn) : new Response(null, {status: access.status})
      }
      if (url.pathname === '/api/places') return placesResponse()
      if (/^\/api\/(rankings|daily|friends)(\/|$)/.test(url.pathname)) {
        const access = await authorize(req, secret,false,accounts)
        if (!access.ok || !access.device) return new Response(null, {status: access.ok ? 401 : access.status})
        if (url.pathname.startsWith('/api/friends')) return routeFriends(req, access.device, friends)
        return url.pathname.startsWith('/api/daily') ? routeDaily(req, access.device, near.country, daily) : routeRankings(req, access.device, near, rankings)
      }
      if (url.pathname === '/ws') {
        const access = await authorize(req, secret,true,accounts)
        if (!access.ok) return new Response(null, {status:access.status})
        if (!devices.open(access.device)) return new Response(null, {status:429})
        const social = access.device ? { pid: await ids.seal(access.device), barred: await Friends.barred(db, access.device) } : {}
        if (srv.upgrade(req, {data:{send: () => {}, device:access.device, country:near.country ?? undefined, platform:platformOf(req), limit:limiter(), ...social}, headers:subprotocol(req)})) return
        devices.close(access.device)
        return new Response('WebSocket required',{status:426})
      }
      const path = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname
      if (!/^\/[\w.\/-]+$/.test(path) || path.includes('..')) return new Response(null,{status:404})
      // Scanned shoes for local testing. They live outside public/ so a deploy can't include them.
      const file = Bun.file(import.meta.dir + (path === '/local/shoes.glb' ? '/prototypes/blender-bird/site/shoes-test2.glb' : '/public' + path))
      if (!await file.exists()) return new Response(null,{status:404})
      return new Response(file,{headers:{'Cache-Control':path.startsWith('/art/') || path.startsWith('/sounds/')?'public, max-age=604800':path==='/client.js'&&url.searchParams.has('v')?'public, max-age=31536000, immutable':'no-cache','X-Content-Type-Options':'nosniff'}})
    },
    websocket: {
      idleTimeout: 120, maxPayloadLength: 2048,
      open(ws) {
        ws.data.send = msg => { ws.send(JSON.stringify(msg)) }
        ws.data.close = () => ws.close(1008, 'rate')
      },
      message(ws, msg) { arena.receive(ws.data,String(msg)) },
      close(ws) {
        devices.close(ws.data.device)
        arena.disconnect(ws.data)
      }
    }
  })
  return { server, clock }
}
if (import.meta.main) {
  const {server} = serve()
  console.log('Quizdash http://localhost:' + server.port)
  for (const ip of Object.values(networkInterfaces()).flat())
    if (ip?.family === 'IPv4' && !ip.internal) console.log('LAN http://' + ip.address + ':' + server.port)
}
