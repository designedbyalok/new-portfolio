// Sign in with Apple and account profiles, on the Worker and D1.
// The identity token is verified with Apple's public keys (RS256), so the server never
// sees a password. Accounts store only a name, an avatar and synced progress.
import { tidy } from '../public/looks.js'
import { mergeDaily } from '../public/daily.js'
import { issue, SESSION_DAYS, type Session } from './session'
import type { Db } from './challenges'
import { boardName } from './names'
import { Rankings } from './rankings'
import { Friends } from './friends'
import { LearnSync } from './learn-sync'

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
  constructor(private db: Db, private secret: string, private keys: KeySource = appleKeys, private now = Date.now,
    /** Erases what the match server keeps about a player. */
    private forget: (device: string) => unknown = () => {}) {}

  async resetSessions(identity:string) {
    await this.db.run('DELETE FROM "session" WHERE userId = ?',identity)
    await this.db.run('DELETE FROM auth_handoffs WHERE identity_id = ?',identity)
    await this.db.run('INSERT OR REPLACE INTO auth_resets(player,reset_at) SELECT id,? FROM users WHERE apple_sub = ?',Date.now(),'email:'+identity)
  }

  async active(session:Session|null) {
    if(!session?.device.startsWith('u_')) return session
    // Runs on every signed-in request. Taking the id out of apple_sub finds the one "user" row by its key; joining on 'email:'||b.id would read them all.
    const row=await this.db.first(`SELECT u.apple_sub, r.reset_at, b.emailVerified FROM users u
      LEFT JOIN auth_resets r ON r.player=u.id LEFT JOIN "user" b ON b.id=CASE WHEN u.apple_sub LIKE 'email:%' THEN substr(u.apple_sub,7) END WHERE u.id=?`,session.device.slice(2))
    if(!row || (row.apple_sub.startsWith('email:') && !row.emailVerified)) return null
    return session.exp - SESSION_DAYS*86400000 <= (row.reset_at??0) ? null : session
  }

  async handoff(challenge:string, identity:string) {
    const code=crypto.randomUUID()
    await this.db.run('INSERT INTO auth_handoffs(code,challenge,identity_id,expires_at) VALUES (?, ?, ?, ?)',code,challenge,identity,Date.now()+60000)
    return code
  }

  async redeem(code:string, challenge:string,guest:Session) {
    const claim=await this.db.first('DELETE FROM auth_handoffs WHERE code=? AND challenge=? AND expires_at>? RETURNING identity_id',code,challenge,Date.now())
    if(!claim) return null
    const user=await this.db.first('SELECT id,name FROM "user" WHERE id=? AND emailVerified=1',claim.identity_id)
    return user ? this.identify('email:'+user.id,user,guest) : null
  }

  /** Signs in or creates the account. A guest's challenges, ranking points and friends move to the account. */
  async signInWithApple(body: any, guest?: Session) {
    const { sub } = await verifyApple(String(body?.identityToken ?? ''), this.keys, this.now())
    return this.identify(sub,body,guest)
  }

  // Only enter here with a provider-verified subject.
  async identify(sub:string, body:any, guest?:Session) {
    const now = this.now()
    let user = await this.db.first<UserRow>('SELECT * FROM users WHERE apple_sub = ?', sub)
    if (!user) {
      const name = String(body?.name ?? '').trim().slice(0, 18) || 'Player'
      const avatar = tidy(body?.avatar)
      const id = crypto.randomUUID()
      await this.db.run('INSERT OR IGNORE INTO users (id, apple_sub, name, avatar, profile, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        id, sub, name, avatar, '{}', now, now)
      user = (await this.db.first<UserRow>('SELECT * FROM users WHERE apple_sub = ?', sub))!
    }
    // An account made without a name takes the one Google, Apple or the phone knows now.
    const known = String(body?.name ?? '').trim().slice(0, 18)
    if (user.name === 'Player' && known && known !== 'Player') {
      await this.db.run("UPDATE users SET name = ? WHERE id = ? AND name = 'Player'", known, user.id)
      user = { ...user, name: known }
      await this.introduce(user.id, known, user.avatar)
    }
    if (guest && !guest.device.startsWith('u_')) {
      await this.db.run('UPDATE attempts SET device = ? WHERE device = ?', userDevice(user.id), guest.device)
      await new Rankings(this.db, this.now).merge(guest.device, userDevice(user.id))
      await Friends.merge(this.db, guest.device, userDevice(user.id))
      if (user.name !== 'Player') await this.introduce(user.id, user.name, user.avatar)
    }
    const session = await issue(this.secret, now, userDevice(user.id))
    return { token: session.token, exp: session.exp, user: publicUser(user) }
  }

  /** A fresh session for a signed-in user whose token is close to expiring. */
  async refresh(device: string) {
    const user = await this.user(device)
    const session = await issue(this.secret, this.now(), userDevice(user.id))
    return { token: session.token, exp: session.exp, user: publicUser(user) }
  }

  /** Shows a new name or bird on the rankings and to friends at once, not after the next game. Writes only what changed. */
  private introduce(id: string, name: string, avatar: number) {
    const shown = boardName(name)
    return this.db.run('UPDATE players SET name = ?1, avatar = ?2 WHERE player = ?3 AND (name != ?1 OR avatar != ?2)', shown, avatar, userDevice(id))
  }

  async me(device: string) {
    return publicUser(await this.user(device))
  }

  async update(device: string, body: any) {
    // Another device can save between the read and the write. Then read again and merge with that, so neither loses progress.
    for (let tries = 0; tries < 4; tries++) {
      const user = await this.user(device)
      const name = body?.name === undefined ? user.name : String(body.name).trim().slice(0, 18) || 'Player'
      const avatar = tidy(body?.avatar, user.avatar)
      const profile = body?.profile === undefined ? user.profile : JSON.stringify(mergeProgress(JSON.parse(user.profile),body.profile))
      if (profile.length > 32_000) throw new AccountError(413, 'invalid', 'Profile too large.')
      const { changes } = await this.db.run('UPDATE users SET name = ?, avatar = ?, profile = ?, updated_at = ? WHERE id = ? AND profile = ?',
        name, avatar, profile, this.now(), user.id, user.profile)
      if (changes) {
        if (body?.name !== undefined) await this.introduce(user.id, name, avatar)
        return publicUser({ ...user, name, avatar, profile })
      }
    }
    throw new AccountError(409, 'busy', 'Could not save your progress. Try again.')
  }

  /** Deletes the account, its challenge history, rankings, friends, Learn progress and recent questions. */
  async remove(device: string) {
    const user = await this.user(device)
    // First, so a failure leaves the account in place and the player can try again.
    try { await this.forget(userDevice(user.id)) } catch (error) {
      console.error('Account deletion:', error)
      throw new AccountError(503, 'unavailable', 'Could not delete your account. Try again.')
    }
    await this.db.run('DELETE FROM attempts WHERE device = ?', userDevice(user.id))
    await this.db.batch([...Rankings.remove(userDevice(user.id)), ...Friends.erase(userDevice(user.id))])
    if (user.apple_sub.startsWith('email:')) {
      const identity=user.apple_sub.slice(6)
      for(const table of ['account','session']) await this.db.run('DELETE FROM "'+table+'" WHERE userId = ?',identity)
      await this.db.run('DELETE FROM "user" WHERE id = ?',identity)
    }
    // Together, so a device syncing at this moment can't leave Learn progress behind.
    await this.db.batch([LearnSync.erase(user.id), ['DELETE FROM users WHERE id = ?', user.id]])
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

function mergeProgress(old:any,next:any) {
  const stats={...old.stats}
  for (const [id,row] of Object.entries(next?.stats??{}) as [string,any][]) {
    if(!/^[a-z][a-z0-9-]*$/.test(id) || !Number.isSafeInteger(row?.xp) || row.xp<0 ||
       ![row.correct??0,row.total??0].every(n=>Number.isSafeInteger(n)&&n>=0))
      throw new AccountError(400,'invalid','Invalid topic progress.')
    if (!stats[id] || row.xp>stats[id].xp || (row.xp===stats[id].xp && (row.total??0)>=(stats[id].total??0)))
      stats[id]={xp:row.xp,total:row.total??0,correct:row.correct??0}
  }
  const earned={...old.earned}
  for(const [key,date] of Object.entries(next?.earned??{}) as [string,number][])
    if (/^[a-z][a-z0-9-]*\.[0-9]+$/.test(key) && Number.isSafeInteger(date) && date>0 && date<=Date.now()+86400000)
      earned[key]=Math.min(earned[key]??date,date)
  const saved=Array.isArray(next?.saved)?next.saved.filter((s:unknown)=>typeof s==='string'&&/^[a-z][a-z0-9-]*$/.test(s)):old.saved??[]
  // Older apps send no daily run, so theirs keeps the one on the account.
  const tomorrow=new Date(Date.now()+86400000).toISOString().slice(0,10)
  const daily=mergeDaily(old.daily,next?.daily?.day<=tomorrow?next.daily:undefined)
  return {stats,earned,saved,...(daily&&{daily})}
}
