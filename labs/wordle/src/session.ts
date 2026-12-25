// Signed session tokens for accounts. Stateless HMAC tokens: checking one
// reads no storage and costs almost no CPU, which keeps the Worker well inside
// the free plan. The same signing also covers the short-lived Google `state`.

const encoder = new TextEncoder();
const DAY = 86_400_000;
export const SESSION_DAYS = 30;
export const SESSION_MS = SESSION_DAYS * DAY;

function base64url(bytes: Uint8Array): string {
  let text = "";
  for (const b of bytes) text += String.fromCharCode(b);
  return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function unbase64url(text: string): Uint8Array {
  const raw = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

function hex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

// Importing a key is the slow part, so each secret is imported once.
const keys = new Map<string, Promise<CryptoKey>>();
function key(secret: string): Promise<CryptoKey> {
  let k = keys.get(secret);
  if (!k) {
    k = crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
    keys.set(secret, k);
  }
  return k;
}

/** `<base64url JSON>.<base64url HMAC-SHA-256 of the first part>`. */
export async function seal(secret: string, data: object): Promise<string> {
  const body = base64url(encoder.encode(JSON.stringify(data)));
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", await key(secret), encoder.encode(body)));
  return `${body}.${base64url(sig)}`;
}

/** The signed data, or null. WebCrypto's verify compares in constant time. */
export async function unseal(secret: string, token: string): Promise<Record<string, unknown> | null> {
  if (token.length > 512) return null;
  const [body, sig, extra] = token.split(".");
  if (!body || !sig || extra !== undefined) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await key(secret), unbase64url(sig), encoder.encode(body));
    if (!ok) return null;
    const data = JSON.parse(new TextDecoder().decode(unbase64url(body)));
    return data && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

export interface Session {
  device: string;
  exp: number;
}

// A signed-in session uses "u_<user id>" as its device; a guest gets a random id.
export async function issue(secret: string, now = Date.now(), device: string = crypto.randomUUID()) {
  const session: Session = { device, exp: now + SESSION_MS };
  return { token: await seal(secret, session), ...session };
}

export async function verify(secret: string, token: string, now = Date.now()): Promise<Session | null> {
  const data = await unseal(secret, token);
  if (!data || typeof data.device !== "string" || typeof data.exp !== "number" || data.exp <= now) return null;
  return { device: data.device, exp: data.exp };
}

export async function hmacHex(secret: string, text: string): Promise<string> {
  return hex(await crypto.subtle.sign("HMAC", await key(secret), encoder.encode(text)));
}

export async function sha256Hex(text: string): Promise<string> {
  return hex(await crypto.subtle.digest("SHA-256", encoder.encode(text)));
}

/** Compares two strings without stopping at the first difference. */
export function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1));
  return diff === 0;
}

/** A new random secret, for hosts with no SESSION_SECRET set. */
export function randomSecret(): string {
  return hex(crypto.getRandomValues(new Uint8Array(32)).buffer as ArrayBuffer);
}
