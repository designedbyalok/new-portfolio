import { pack } from '../public/looks.js'
import { expect, test } from 'bun:test'
import { Accounts, verifyApple, APPLE_ISSUER, routeAccounts } from '../src/accounts'
import { Challenges } from '../src/challenges'
import { bank } from './bank'
import { issue, verify } from '../src/session'
import { sqlite } from '../src/sqlite'

const secret = 'test-secret'
const b64 = (data: Uint8Array | string) =>
  btoa(typeof data === 'string' ? data : String.fromCharCode(...data)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

// A stand-in for Apple: our own RSA key, published as a JWKS, signing identity tokens.
const pair = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify'])
const jwk = { ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: 'test-key' } as any
const keys = async () => [jwk]
async function appleToken(claims: object, kid = 'test-key') {
  const head = b64(JSON.stringify({ alg: 'RS256', kid })), body = b64(JSON.stringify(claims))
  const sig = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', pair.privateKey, new TextEncoder().encode(head + '.' + body)))
  return head + '.' + body + '.' + b64(sig)
}
const now = 1_800_000_000_000
const good = { iss: APPLE_ISSUER, aud: 'com.designedbyalok.quizdash', sub: 'apple-user-1', exp: now / 1000 + 600 }

test('Apple identity tokens: valid ones pass, tampered or foreign ones fail', async () => {
  expect(await verifyApple(await appleToken(good), keys, now)).toEqual({ sub: 'apple-user-1' })
  expect(await verifyApple(await appleToken({ ...good, aud: 'com.designedbyalok.quizdash.Clip' }), keys, now)).toEqual({ sub: 'apple-user-1' })
  for (const bad of [{ ...good, aud: 'com.example.other' }, { ...good, iss: 'https://evil.example' }, { ...good, exp: now / 1000 - 1 }])
    await expect(verifyApple(await appleToken(bad), keys, now)).rejects.toThrow('Sign-in failed')
  await expect(verifyApple(await appleToken(good, 'unknown'), keys, now)).rejects.toThrow('Sign-in failed')
  const [h, , s] = (await appleToken(good)).split('.')
  await expect(verifyApple(h + '.' + b64(JSON.stringify({ ...good, sub: 'someone-else' })) + '.' + s, keys, now)).rejects.toThrow('Sign-in failed')
})

test('sign in creates one account, moves guest challenges, syncs profile, deletes cleanly', async () => {
  const db = sqlite()
  const accounts = new Accounts(db, secret, keys, () => now)
  const challenges = new Challenges(db, bank, () => now)
  const guest = await issue(secret, now)
  const { id } = await challenges.create(guest.device, { mode: 'friend', topic: 'flags', size: 5 })

  const first = await accounts.signInWithApple({ identityToken: await appleToken(good), name: 'Alok', avatar: 7 }, { device: guest.device, exp: guest.exp })
  expect(first.user).toMatchObject({ name: 'Alok', avatar: 7, profile: {} })
  const session = (await verify(secret, first.token, now))!
  expect(session.device).toBe('u_' + first.user.id)
  // The guest's challenge now belongs to the account.
  expect((await challenges.list(session.device)).map((c: any) => c.id)).toEqual([id])

  const again = await accounts.signInWithApple({ identityToken: await appleToken(good), name: 'Ignored' })
  expect(again.user.id).toBe(first.user.id)
  expect(again.user.name).toBe('Alok')

  // An account saved without a name takes the next one it is given, and keeps it.
  const other = { ...good, sub: 'apple-user-2' }
  expect((await accounts.signInWithApple({ identityToken: await appleToken(other), name: 'Player' })).user.name).toBe('Player')
  expect((await accounts.signInWithApple({ identityToken: await appleToken(other), name: 'Mina' })).user.name).toBe('Mina')
  expect((await accounts.signInWithApple({ identityToken: await appleToken(other), name: 'Player' })).user.name).toBe('Mina')

  const updated = await accounts.update(session.device, { name: 'Alok K', avatar: 3, profile: { stats: { flags: { xp: 40 } } } })
  expect(updated).toMatchObject({ name: 'Alok K', avatar: 3, profile: { stats: { flags: { xp: 40 } } } })
  // A dressed Dash is kept, and an invalid one changes nothing.
  const dressed = pack({ mascot: 7, head: 9, back: 9, title: 4 })
  expect(await accounts.update(session.device, { avatar: dressed })).toMatchObject({ avatar: dressed })
  expect(await accounts.update(session.device, { avatar: -5 })).toMatchObject({ avatar: dressed })
  // The daily run survives an older app that does not send it, and ignores a day in the far future.
  await accounts.update(session.device, { profile: { daily: { day: '2026-01-02', count: 2 } } })
  await accounts.update(session.device, { profile: { daily: { day: '2999-01-01', count: 9 } } })
  expect((await accounts.update(session.device, { profile: { stats: {} } })).profile.daily).toEqual({ day: '2026-01-02', count: 2 })
  await expect(accounts.me(guest.device)).rejects.toThrow('Sign in first')

  await accounts.remove(session.device)
  await expect(accounts.me(session.device)).rejects.toThrow('no longer exists')
  expect(await challenges.list(session.device)).toEqual([])
})

test('deleting an account clears its recent questions first, and can be retried', async () => {
  const forgotten: string[] = []
  let down = true
  const accounts = new Accounts(sqlite(), secret, keys, () => now, async device => {
    if (down) throw Error('unreachable')
    forgotten.push(device)
  })
  const { token } = await accounts.signInWithApple({ identityToken: await appleToken(good) })
  const session = await verify(secret, token, now)
  const remove = () => routeAccounts(new Request('http://x/api/me', { method: 'DELETE' }), '/api/me', session, accounts)
  const error = console.error
  console.error = () => {}
  try { expect((await remove()).status).toBe(503) } finally { console.error = error }
  // Nothing was deleted, so the player can try again.
  expect((await accounts.me(session!.device)).id).toBeTruthy()
  down = false
  expect((await remove()).status).toBe(204)
  expect(forgotten).toEqual([session!.device])
  await expect(accounts.me(session!.device)).rejects.toThrow('no longer exists')
})

test('account routes', async () => {
  const accounts = new Accounts(sqlite(), secret, keys, () => now)
  const call = (method: string, path: string, body?: object, session: any = null) =>
    routeAccounts(new Request('http://x' + path, { method, body: body && JSON.stringify(body) }), path, session, accounts)
  const res = await call('POST', '/api/auth/apple', { identityToken: await appleToken(good) })
  expect(res.status).toBe(200)
  const { token } = await res.json()
  const session = await verify(secret, token, now)
  expect((await call('GET', '/api/me', undefined, session)).status).toBe(200)
  expect((await call('GET', '/api/me')).status).toBe(401)
  const refreshed = await (await call('POST', '/api/auth/refresh', undefined, session)).json()
  expect((await verify(secret, refreshed.token, now))!.device).toBe(session!.device)
  expect((await call('POST', '/api/auth/refresh')).status).toBe(401)
  expect((await call('POST', '/api/auth/apple', { identityToken: 'nope' })).status).toBe(401)
  expect((await call('DELETE', '/api/me', undefined, session)).status).toBe(204)
})
