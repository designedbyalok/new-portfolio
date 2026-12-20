// Sign in with Apple and account profiles, on the Worker and D1.
// The identity token is verified with Apple's public keys (RS256), so the server never
// sees a password. Accounts store only a name, an avatar and synced progress.
import { issue, type Session } from './session'
import { AVATARS } from './protocol'
import type { Db } from './challenges'

export const APPLE_ISSUER = 'https://appleid.apple.com'
export const APPLE_AUDIENCES = ['com.designedbyalok.quizdash', 'com.designedbyalok.quizdash.Clip']
const KEYS_URL = 'https://appleid.apple.com/auth/keys'

type Jwk = JsonWebKey & { kid: string }
export type KeySource = () => Promise<Jwk[]>

// Apple rotates keys rarely; cache them per Worker isolate for an hour.
let cached: { keys: Jwk[], at: number } | undefined
export const appleKeys: KeySource = async () => {
  if (cached && Date.now() - cached.at < 3600_000) return cached.keys
  const res = await fetch(KEYS_URL)
  if (!res.ok) throw new AccountError(502, 'apple', 'Could not reach Apple to check your sign-in.')
  const { keys } = await res.json() as { keys: Jwk[] }
  cached = { keys, at: Date.now() }
  return keys
}

export class AccountError extends Error {
  constructor(public status: number, public kind: string, message: string) { super(message) }
}

function decode(part: string) {
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(part.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))))
}
function bytes(part: string) {
  return Uint8Array.from(atob(part.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
}

/** Verifies an Apple identity token and returns its subject. */
export async function verifyApple(token: string, keys: KeySource, now = Date.now()) {
  const parts = token.split('.')
  if (parts.length !== 3 || token.length > 4096) throw new AccountError(401, 'token', 'Sign-in failed. Try again.')
  let header: any, claims: any
  try { header = decode(parts[0]); claims = decode(parts[1]) } catch { throw new AccountError(401, 'token', 'Sign-in failed. Try again.') }
  if (header.alg !== 'RS256') throw new AccountError(401, 'token', 'Sign-in failed. Try again.')
  const jwk = (await keys()).find(k => k.kid === header.kid)
  if (!jwk) throw new AccountError(401, 'token', 'Sign-in failed. Try again.')
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify'])
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, bytes(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]))
  if (!ok || claims.iss !== APPLE_ISSUER || !APPLE_AUDIENCES.includes(claims.aud) ||
      typeof claims.sub !== 'string' || typeof claims.exp !== 'number' || claims.exp * 1000 <= now)
    throw new AccountError(401, 'token', 'Sign-in failed. Try again.')
  return { sub: claims.sub as string }
}

type UserRow = { id: string, apple_sub: string, name: string, avatar: number, profile: string, created_at: number, updated_at: number }
const publicUser = (u: UserRow) => ({ id: u.id, name: u.name, avatar: u.avatar, profile: JSON.parse(u.profile) })
const userDevice = (id: string) => 'u_' + id

export class Accounts {
  constructor(private db: Db, private secret: string, private keys: KeySource = appleKeys, private now = Date.now) {}

  /** Signs in or creates the account. A guest's challenges move to the account. */
  async signInWithApple(body: any, guest?: Session) {
    const { sub } = await verifyApple(String(body?.identityToken ?? ''), this.keys, this.now())
    const now = this.now()
    let user = await this.db.first<UserRow>('SELECT * FROM users WHERE apple_sub = ?', sub)
    if (!user) {
      const name = String(body?.name ?? '').trim().slice(0, 18) || 'Player'
      const avatar = Number.isInteger(body?.avatar) && body.avatar >= 0 && body.avatar < AVATARS ? body.avatar : 0
      const id = crypto.randomUUID()
      await this.db.run('INSERT INTO users (id, apple_sub, name, avatar, profile, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        id, sub, name, avatar, '{}', now, now)
      user = (await this.db.first<UserRow>('SELECT * FROM users WHERE id = ?', id))!
    }
    if (guest && !guest.device.startsWith('u_'))
      await this.db.run('UPDATE attempts SET device = ? WHERE device = ?', userDevice(user.id), guest.device)
    const session = await issue(this.secret, now, userDevice(user.id))
    return { token: session.token, exp: session.exp, user: publicUser(user) }
  }

  /** A fresh session for a signed-in user whose token is close to expiring. */
  async refresh(device: string) {
    const user = await this.user(device)
    const session = await issue(this.secret, this.now(), userDevice(user.id))
    return { token: session.token, exp: session.exp, user: publicUser(user) }
  }

  async me(device: string) {
    return publicUser(await this.user(device))
  }

  async update(device: string, body: any) {
    const user = await this.user(device)
    const name = body?.name === undefined ? user.name : String(body.name).trim().slice(0, 18) || 'Player'
    const avatar = Number.isInteger(body?.avatar) && body.avatar >= 0 && body.avatar < AVATARS ? body.avatar : user.avatar
    const profile = body?.profile === undefined ? user.profile : JSON.stringify(body.profile)
    if (profile.length > 32_000) throw new AccountError(413, 'invalid', 'Profile too large.')
    await this.db.run('UPDATE users SET name = ?, avatar = ?, profile = ?, updated_at = ? WHERE id = ?', name, avatar, profile, this.now(), user.id)
    return this.me(device)
  }

  /** Deletes the account and its challenge history. */
  async remove(device: string) {
    const user = await this.user(device)
    await this.db.run('DELETE FROM attempts WHERE device = ?', userDevice(user.id))
    await this.db.run('DELETE FROM users WHERE id = ?', user.id)
  }

  private async user(device: string) {
    if (!device.startsWith('u_')) throw new AccountError(401, 'signed-out', 'Sign in first.')
    const user = await this.db.first<UserRow>('SELECT * FROM users WHERE id = ?', device.slice(2))
    if (!user) throw new AccountError(401, 'signed-out', 'This account no longer exists.')
    return user
  }
}

/** Routes /api/auth/apple and /api/me. `session` is the caller's verified session, if any. */
export async function routeAccounts(req: Request, path: string, session: Session | null, accounts: Accounts): Promise<Response> {
  const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
  try {
    const text = req.method === 'POST' || req.method === 'PUT' ? await req.text() : ''
    if (text.length > 40_000) throw new AccountError(413, 'invalid', 'Request too large.')
    const body = text ? JSON.parse(text) : {}
    if (path === '/api/auth/apple' && req.method === 'POST') return json(await accounts.signInWithApple(body, session ?? undefined))
    if (path === '/api/auth/refresh' && req.method === 'POST') {
      if (!session?.device.startsWith('u_')) throw new AccountError(401, 'signed-out', 'Sign in first.')
      return json(await accounts.refresh(session.device))
    }
    if (path === '/api/me') {
      if (!session) throw new AccountError(401, 'signed-out', 'Sign in first.')
      if (req.method === 'GET') return json(await accounts.me(session.device))
      if (req.method === 'PUT') return json(await accounts.update(session.device, body))
      if (req.method === 'DELETE') { await accounts.remove(session.device); return new Response(null, { status: 204 }) }
    }
    return json({ error: 'missing', message: 'Not found.' }, 404)
  } catch (e) {
    if (e instanceof AccountError) return json({ error: e.kind, message: e.message }, e.status)
    if (e instanceof SyntaxError) return json({ error: 'invalid', message: 'Invalid JSON.' }, 400)
    throw e
  }
}
