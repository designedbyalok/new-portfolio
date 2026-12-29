// Signed device sessions for native apps, which cannot pass the same-origin check.
// Stateless HMAC tokens: verifying one costs no storage reads and almost no CPU,
// which keeps the Worker inside the free plan's 10 ms limit.
import { RATE } from './protocol'

const encoder = new TextEncoder()
const DAY = 86400000
export const SESSION_DAYS = 30

function base64url(bytes: Uint8Array) {
  let text = ''
  for (const b of bytes) text += String.fromCharCode(b)
  return btoa(text).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
}
function unbase64url(text: string) {
  const raw = atob(text.replace(/-/g,'+').replace(/_/g,'/'))
  return Uint8Array.from(raw, c => c.charCodeAt(0))
}
const keys = new Map<string, Promise<CryptoKey>>()
function key(secret: string) {
  let k = keys.get(secret)
  if (!k) {
    k = crypto.subtle.importKey('raw', encoder.encode(secret), {name:'HMAC', hash:'SHA-256'}, false, ['sign','verify'])
    keys.set(secret, k)
  }
  return k
}

export interface Session { device: string, exp: number }

// A signed-in session uses "u_<user id>" as its device, so challenges and socket
// limits follow the account across devices with no other changes.
export async function issue(secret: string, now = Date.now(), device: string = crypto.randomUUID()) {
  const session: Session = { device, exp: now + SESSION_DAYS * DAY }
  const body = base64url(encoder.encode(JSON.stringify(session)))
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', await key(secret), encoder.encode(body)))
  return { token: body + '.' + base64url(sig), ...session }
}

export async function verify(secret: string, token: string, now = Date.now()): Promise<Session | null> {
  if (token.length > 512) return null
  const [body, sig, extra] = token.split('.')
  if (!body || !sig || extra !== undefined) return null
  try {
    const ok = await crypto.subtle.verify('HMAC', await key(secret), unbase64url(sig), encoder.encode(body))
    if (!ok) return null
    const session = JSON.parse(new TextDecoder().decode(unbase64url(body)))
    if (typeof session?.device !== 'string' || typeof session.exp !== 'number' || session.exp <= now) return null
    return { device: session.device, exp: session.exp }
  } catch { return null }
}

/** POST /api/session: a new guest, or more time for the guest whose token comes with it. */
export async function guestSession(req: Request, secret: string, seen: (device: string) => Promise<unknown>) {
  const token = req.headers.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1]
  const known = token ? await verify(secret, token) : null
  if (!known || known.device.startsWith('u_')) return issue(secret)
  await seen(known.device).catch(error => console.error('Guest renewal:', error))
  return issue(secret, Date.now(), known.device)
}

// Decide whether a WebSocket upgrade may reach the arena.
// Browsers: same origin only, with an optional token as a second subprotocol, since a page cannot
// set headers on a WebSocket. Apps: a valid Bearer token. Local tools with neither
// header are allowed only when allowAnonymous is set (the local Bun server).
export async function authorize(req: Request, secret: string | undefined, allowAnonymous = false, accounts?: {active(s:Session|null):Promise<Session|null>}):
  Promise<{ ok: true, device?: string } | { ok: false, status: number }> {
  const auth = req.headers.get('Authorization')
  if (auth) {
    const token = auth.match(/^Bearer (\S+)$/)?.[1]
    const raw = token && secret ? await verify(secret, token) : null
    const session = accounts ? await accounts.active(raw) : raw
    return session ? { ok: true, device: session.device } : { ok: false, status: 401 }
  }
  const origin = req.headers.get('Origin')
  if (origin) {
    if (origin !== new URL(req.url).origin) return { ok: false, status: 403 }
    const token = req.headers.get('Sec-WebSocket-Protocol')?.split(',')[1]?.trim()
    const raw = token && secret ? await verify(secret, token) : null
    // An old token only means the match is not ranked. The game still opens.
    const session = accounts && raw ? await accounts.active(raw) : raw
    return session ? { ok: true, device: session.device } : { ok: true }
  }
  return allowAnonymous ? { ok: true } : { ok: false, status: 403 }
}

// Token bucket for one socket. Returns false when a message should be dropped.
export function limiter(now = Date.now) {
  let tokens = RATE.burst, at = now(), strikes = 0
  return {
    take() {
      const t = now()
      tokens = Math.min(RATE.burst, tokens + (t - at) / 1000 * RATE.perSecond)
      at = t
      if (tokens >= 1) { tokens--; return true }
      strikes++
      return false
    },
    get abusive() { return strikes >= RATE.strikes }
  }
}

// Counts open sockets per device so one device cannot hold the arena's sockets.
export function deviceSockets(max: number) {
  const open = new Map<string, number>()
  return {
    open(device?: string) {
      if (!device) return true
      const n = open.get(device) ?? 0
      if (n >= max) return false
      open.set(device, n + 1)
      return true
    },
    close(device?: string) {
      if (!device) return
      const n = (open.get(device) ?? 1) - 1
      if (n > 0) open.set(device, n)
      else open.delete(device)
    }
  }
}

/** The subprotocol to accept, when the browser offered one. */
export const SUBPROTOCOL = 'quizdash'
export function subprotocol(req: Request) {
  const offered = req.headers.get('Sec-WebSocket-Protocol')?.split(',')[0].trim()
  return new Headers(offered === SUBPROTOCOL ? [['Sec-WebSocket-Protocol', SUBPROTOCOL]] : [])
}
