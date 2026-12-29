// How clients refer to other players. The server's own id for a player is private: it names a session.
// Clients get it sealed, so they can hand it back without being able to read or make one, and
// nothing has to be stored to look it up. The same player always seals to the same text.
const encoder = new TextEncoder()
const keys = new Map<string, Promise<{ seal: CryptoKey, mark: CryptoKey }>>()

function keysFor(secret: string) {
  let made = keys.get(secret)
  if (!made) {
    made = (async () => {
      const raw = (use: string) => crypto.subtle.digest('SHA-256', encoder.encode(`quizdash ${use}:${secret}`))
      return {
        seal: await crypto.subtle.importKey('raw', await raw('player seal'), 'AES-GCM', false, ['encrypt', 'decrypt']),
        mark: await crypto.subtle.importKey('raw', await raw('player mark'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
      }
    })()
    keys.set(secret, made)
  }
  return made
}

export type Seal = (player: string) => Promise<string>
export type Unseal = (pid: unknown) => Promise<string | null>

export async function seal(secret: string, player: string) {
  const { seal, mark } = await keysFor(secret), data = encoder.encode(player)
  // Derived from the player, so an iv is only ever reused for the same text.
  const iv = new Uint8Array(await crypto.subtle.sign('HMAC', mark, data)).slice(0, 12)
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, seal, data))
  return btoa(String.fromCharCode(...iv, ...sealed)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export async function unseal(secret: string, pid: unknown): Promise<string | null> {
  if (typeof pid !== 'string' || !/^[\w-]{40,160}$/.test(pid)) return null
  try {
    const bytes = Uint8Array.from(atob(pid.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
    const { seal } = await keysFor(secret)
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, seal, bytes.slice(12)))
  } catch { return null }
}
