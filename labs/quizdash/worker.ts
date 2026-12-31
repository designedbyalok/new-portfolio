import { DurableObject } from 'cloudflare:workers'
import { recordAnswers } from './src/question-stats'
import { Arena, type Client } from './src/arena'
import { authorize, guestSession, limiter, deviceSockets, subprotocol } from './src/session'
import { DEVICE_SOCKETS } from './src/protocol'
import { AASA_PATH, aasaResponse } from './src/applinks'
import { Challenges, d1, route } from './src/challenges'
import type { LearnUnit } from './scripts/learn'
import {identity,identityRoute} from './src/identity'
import { Accounts, routeAccounts } from './src/accounts'
import { verify } from './src/session'
import { QuestionBank } from './src/question-bank'
import { Recall } from './src/recall'
import { platformOf } from './src/logo-pictures'
import { Rankings, routeRankings, placesResponse, type Place } from './src/rankings'
import { DailyQuiz, routeDaily } from './src/daily-quiz'
import { Friends, routeFriends } from './src/friends'
import { LearnSync, routeLearn } from './src/learn-sync'
import { seal, unseal } from './src/ids'
import { tidyPlace } from './public/places.js'

import type {AuthConfig} from './src/auth-email'
interface Env extends AuthConfig {
  ARENA: DurableObjectNamespace<QuizArena>
  ASSETS: Fetcher
  SESSION_SECRET?: string
  DB?: unknown
}

// Free plan: one arena object for every match. A single object can be awake at most
// 24 hours a day, about 10,800 GB-s, so it stays under the 13,000 GB-s daily limit
// however many matches run. Do not split it into one object per match.
const DEVICE_HEADER = 'X-Quizdash-Device', COUNTRY_HEADER = 'X-Quizdash-Country',
  PID_HEADER = 'X-Quizdash-Pid', BARRED_HEADER = 'X-Quizdash-Barred'
/** Where the connection appears to be. Only the country is stored without asking. */
const near = (req: Request) => tidyPlace((req as any).cf ?? {}) as Place

const questionDb = (env: Env) => env.DB ? d1(env.DB) : {
  all: async () => { throw new Error('No database binding') }
}
// For challenges: one per isolate, so topic counts are read once a minute rather than on every
// request. Requests must not wait on each other's queries, so nothing in flight is shared.
let shared: QuestionBank | undefined
const challengeBank = (env: Env) => shared ??= new QuestionBank(questionDb(env), Date.now, undefined, false)

/** The Daily Quiz's questions, kept while this copy of the Worker runs. */
const dailyDecks = new Map()

/** A Learn unit, from the site's own files. */
const readUnit = (env: Env, site: URL) => async (id: string) => {
  const response = await env.ASSETS.fetch(new URL(`/content/learn/v1/${id}.json`, site))
  if (!response.ok) throw new Error('Could not load ' + id)
  return response.json<LearnUnit>()
}

export default {
  async fetch(req: Request, env: Env) {
    const url = new URL(req.url)
    const ids = { seal: (player: string) => seal(env.SESSION_SECRET!, player), unseal: (pid: unknown) => unseal(env.SESSION_SECRET!, pid) }
    const accounts=env.DB && env.SESSION_SECRET ? new Accounts(d1(env.DB),env.SESSION_SECRET,undefined,undefined,
      device => env.ARENA.get(env.ARENA.idFromName('quizdash')).forget(device)) : undefined
    if (identityRoute(url.pathname)) {
      if (!env.DB || !env.SESSION_SECRET) return Response.json({message:'Accounts unavailable.'},{status:503})
      return identity(req,env.DB,env.SESSION_SECRET,accounts!,env)
    } 
    if (url.pathname === AASA_PATH) return aasaResponse()
    if (url.pathname === '/api/session') {
      if (req.method !== 'POST') return new Response(null, {status:405, headers:{Allow:'POST'}})
      if (!env.SESSION_SECRET) return Response.json({error:'Sessions are not configured.'}, {status:503})
      return Response.json(await guestSession(req, env.SESSION_SECRET, async device => env.DB && Friends.seen(d1(env.DB), device)), {headers:{'Cache-Control':'no-store'}})
    }
    if (url.pathname === '/api/auth/apple' || url.pathname === '/api/auth/refresh' || url.pathname === '/api/me') {
      if (!env.SESSION_SECRET || !env.DB) return Response.json({error:'unavailable', message:'Accounts are not configured.'}, {status:503})
      const token = req.headers.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1]
      const session = token ? await accounts!.active(await verify(env.SESSION_SECRET, token)) : null
      return routeAccounts(req, url.pathname, session, accounts!)
    }
    if (url.pathname === '/api/challenges' || url.pathname.startsWith('/api/challenges/')) {
      // Challenges need a device. The app and the web game both get one from /api/session.
      const access = await authorize(req, env.SESSION_SECRET,false,accounts)
      if (!access.ok || !access.device) return new Response(null, {status: access.ok ? 401 : access.status})
      if (!env.DB) return Response.json({error:'unavailable', message:'Challenges are not configured.'}, {status:503})
      return route(req, url.pathname, access.device, new Challenges(d1(env.DB), challengeBank(env), undefined, new Rankings(d1(env.DB)), ids, readUnit(env, url)), near(req).country)
    }
    if (url.pathname === '/api/learn' || url.pathname.startsWith('/api/learn/')) {
      const access = await authorize(req, env.SESSION_SECRET,false,accounts)
      if (!access.ok) return new Response(null, {status: access.status})
      if (!env.DB) return Response.json({error:'unavailable', message:'Accounts are not configured.'}, {status:503})
      return routeLearn(req, url.pathname, access.device, new LearnSync(d1(env.DB)))
    }
    if (url.pathname === '/api/places') return placesResponse()
    if (/^\/api\/(rankings|daily|friends)(\/|$)/.test(url.pathname)) {
      const access = await authorize(req, env.SESSION_SECRET,false,accounts)
      if (!access.ok || !access.device) return new Response(null, {status: access.ok ? 401 : access.status})
      if (!env.DB) return Response.json({error:'unavailable', message:'Rankings are not configured.'}, {status:503})
      if (url.pathname.startsWith('/api/friends')) return routeFriends(req, access.device, new Friends(d1(env.DB), ids.seal, ids.unseal))
      const rankings = new Rankings(d1(env.DB), undefined, ids.seal)
      return url.pathname.startsWith('/api/daily')
        ? routeDaily(req, access.device, near(req).country, new DailyQuiz(d1(env.DB), challengeBank(env), rankings, undefined, dailyDecks))
        : routeRankings(req, access.device, near(req), rankings)
    }
    if (url.pathname !== '/ws') return env.ASSETS.fetch(req)
    if (req.headers.get('Upgrade') !== 'websocket') return new Response(null, {status:426})
    // Checked here, before the arena, so rejected sockets cost no Durable Object request.
    // Blocks are read here so the arena never waits on the database, and at the same time as the account, so the match opens
    // sooner. A failure only means blocks are not applied to this match.
    let blocks: Promise<string[]> | undefined
    const access = await authorize(req, env.SESSION_SECRET,false,accounts && {active: session => {
      if (session) blocks = Friends.barred(d1(env.DB), session.device).catch(error => { console.error('Blocks:', error); return [] })
      return accounts.active(session)
    }})
    if (!access.ok) return new Response(null, {status:access.status})
    const forward = new Request(req)
    for (const name of [DEVICE_HEADER, PID_HEADER, BARRED_HEADER]) forward.headers.delete(name)
    if (access.device) {
      forward.headers.set(DEVICE_HEADER, access.device)
      forward.headers.set(PID_HEADER, await ids.seal(access.device))
      const barred = await blocks ?? []
      if (barred.length) forward.headers.set(BARRED_HEADER, barred.join(','))
    }
    forward.headers.set(COUNTRY_HEADER, near(req).country ?? '')
    return env.ARENA.get(env.ARENA.idFromName('quizdash')).fetch(forward)
  },
  // Daily cron: delete challenges older than a week so D1 stays small.
  async scheduled(_event: unknown, env: Env) {
    if(env.DB) {
      const db=d1(env.DB)
      await new Challenges(db).cleanup()
      await new Rankings(db).cleanup()
      await Friends.cleanup(db)
      await db.run('DELETE FROM auth_handoffs WHERE expires_at<?',Date.now())
      await db.run('DELETE FROM rateLimit WHERE lastRequest<?',Date.now()-86400000)
    }
  }
}

export class QuizArena extends DurableObject<Env> {
  recall = new Recall(this.ctx.storage.sql)
  arena = new Arena(new QuestionBank(questionDb(this.env)), Date.now, this.recall, (topic, results) => {
    if (!this.env.DB) return
    // A ranking that cannot be saved, such as after a spent daily limit, never affects the match.
    this.ctx.waitUntil(new Rankings(d1(this.env.DB)).record(topic, results).catch(error => console.error('Match ranking:', error)))
  }, players => {
    if (this.env.DB) this.ctx.waitUntil(Friends.played(d1(this.env.DB), players).catch(error => console.error('Friend streaks:', error)))
  }, answers => {
    if (this.env.DB) this.ctx.waitUntil(recordAnswers(d1(this.env.DB), answers).catch(error => console.error('Question stats:', error)))
  })
  devices = deviceSockets(DEVICE_SOCKETS)
  clock?: ReturnType<typeof setInterval>
  /** Called by the Worker when an account is deleted. */
  forget(device: string) { this.recall.forget(device) }
  fetch(req: Request) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response(null,{status:426})
    const device = req.headers.get(DEVICE_HEADER) ?? undefined
    if (!this.devices.open(device)) return new Response(null,{status:429})
    const [browser, socket] = Object.values(new WebSocketPair())
    const client: Client = {
      device,
      country: req.headers.get(COUNTRY_HEADER) || undefined,
      platform: platformOf(req),
      pid: req.headers.get(PID_HEADER) ?? undefined,
      barred: req.headers.get(BARRED_HEADER)?.split(','),
      send: msg => { if (socket.readyState === 1) socket.send(JSON.stringify(msg)) },
      close: () => socket.close(1008, 'rate'),
      limit: limiter()
    }
    socket.accept()
    socket.addEventListener('message', e => {
      if (typeof e.data === 'string') this.arena.receive(client,e.data)
      // A room can also appear after a create finishes loading topics.
      if (!this.clock && (this.arena.rooms.size || this.arena.pending.size)) {
        this.clock = setInterval(() => {
          this.arena.tick()
          if (!this.arena.rooms.size && !this.arena.pending.size) {
            clearInterval(this.clock)
            this.clock = undefined
          }
        }, 50)
      }
    })
    let closed = false
    const close = () => {
      if (closed) return
      closed = true
      this.devices.close(device)
      this.arena.disconnect(client)
    }
    socket.addEventListener('close', close)
    socket.addEventListener('error', close)
    return new Response(null, {status:101,webSocket:browser,headers:subprotocol(req)})
  }
}
