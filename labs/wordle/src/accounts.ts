// Accounts: who a person is (Apple, Google or an emailed code), their display
// name and their synced progress. Identity tokens are checked against the
// provider's public keys (RS256), so the server never sees a password.
import type { Db } from "./db";
import { issue, SESSION_MS, unbase64url, type Session } from "./session";

export const APPLE_ISSUER = "https://appleid.apple.com";
// The app's bundle id. Apple puts it in `aud` for a native sign-in.
export const APPLE_AUDIENCES = ["com.designedbyalok.guesswork"];
export const APPLE_KEYS_URL = "https://appleid.apple.com/auth/keys";
export const GOOGLE_ISSUERS = ["https://accounts.google.com", "accounts.google.com"];
export const GOOGLE_KEYS_URL = "https://www.googleapis.com/oauth2/v3/certs";

const HANDOFF_MS = 60_000;
const MAX_DAYS = 400;
const DAY = 86_400_000;

export type Provider = "apple" | "google" | "email";

/** An error the client should see, in the game API's `{error, code}` shape. */
export class AuthError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public extra: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

const signedOut = (message = "Sign in first.") => new AuthError(401, "SIGNED_OUT", message);
const signInFailed = () => new AuthError(401, "SIGN_IN_FAILED", "Sign-in failed. Try again.");
const invalid = (message: string) => new AuthError(400, "INVALID", message);

type Jwk = JsonWebKey & { kid?: string };
export type KeySource = () => Promise<Jwk[]>;

/** A provider's public keys. They rotate rarely, so they are kept for an hour. */
export function remoteKeys(url: string, fetcher: typeof fetch = fetch): KeySource {
  let cached: { keys: Jwk[]; at: number } | undefined;
  return async () => {
    if (cached && Date.now() - cached.at < 3_600_000) return cached.keys;
    const unreachable = new AuthError(502, "PROVIDER_UNREACHABLE", "Couldn't reach the sign-in provider. Try again.");
    let res: Response;
    try {
      res = await fetcher(url, { signal: AbortSignal.timeout(8000) });
    } catch {
      throw unreachable;
    }
    if (!res.ok) throw unreachable;
    const body = (await res.json().catch(() => null)) as { keys?: Jwk[] } | null;
    if (!Array.isArray(body?.keys)) throw unreachable;
    cached = { keys: body.keys, at: Date.now() };
    return cached.keys;
  };
}

/** Checks an RS256 identity token and returns its claims. Any fault is one 401. */
export async function verifyJwt(
  token: string,
  keys: KeySource,
  expect: { iss: string[]; aud: string[] },
  now = Date.now(),
): Promise<Record<string, any>> {
  const parts = token.split(".");
  if (parts.length !== 3 || token.length > 4096) throw signInFailed();
  let header: any, claims: any, signature: Uint8Array;
  try {
    const decoder = new TextDecoder();
    header = JSON.parse(decoder.decode(unbase64url(parts[0])));
    claims = JSON.parse(decoder.decode(unbase64url(parts[1])));
    signature = unbase64url(parts[2]);
  } catch {
    throw signInFailed();
  }
  // Only RS256: never let the token choose "none" or a symmetric algorithm.
  if (header?.alg !== "RS256" || typeof header.kid !== "string" || !claims || typeof claims !== "object") throw signInFailed();
  const jwk = (await keys()).find((k) => k.kid === header.kid);
  if (!jwk) throw signInFailed();
  let ok = false;
  try {
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, signature, new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
  } catch {
    ok = false;
  }
  if (
    !ok ||
    !expect.iss.includes(claims.iss) ||
    typeof claims.aud !== "string" ||
    !expect.aud.includes(claims.aud) ||
    typeof claims.sub !== "string" ||
    !claims.sub ||
    typeof claims.exp !== "number" ||
    claims.exp * 1000 <= now
  ) {
    throw signInFailed();
  }
  return claims;
}

export interface User {
  id: string;
  name: string;
  email: string | null;
  providers: Provider[];
  createdAt: number;
}

export interface Progress {
  v: 1;
  stats: { played: number; won: number; cur: number; best: number; dist: number[]; last: number } | null;
  days: Record<string, { number: number; slots: string[]; guesses: number[]; themeCorrect: boolean; theme: string }>;
}

interface UserRow {
  id: string;
  name: string;
  progress: string;
  reset_at: number;
  created_at: number;
  updated_at: number;
}

const userDevice = (id: string) => `u_${id}`;

/** Trimmed, at most 20 characters, and "Player" when nothing is left. */
export function cleanName(value: unknown): string {
  const text = typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]/g, " ").trim() : "";
  // Cut by code point so an emoji is never split in half.
  return Array.from(text).slice(0, 20).join("").trim() || "Player";
}

export class Accounts {
  constructor(
    private db: Db,
    private secret: string,
    private now: () => number = Date.now,
  ) {}

  /**
   * The session if it is a live account session, else null: the account must
   * still exist, and the token must have been issued after its last reset.
   */
  async active(session: Session | null): Promise<Session | null> {
    if (!session?.device.startsWith("u_")) return null;
    const row = await this.db.first<{ reset_at: number }>("SELECT reset_at FROM users WHERE id = ?", session.device.slice(2));
    if (!row) return null;
    return session.exp - SESSION_MS <= row.reset_at ? null : session;
  }

  /**
   * Signs in or creates the account. Only call with a subject the provider has
   * verified. Google and email share an account when the address matches;
   * Apple is always its own account.
   */
  async identify(provider: Provider, subject: string, email: string | null, name?: unknown) {
    const now = this.now();
    let userId = (await this.db.first<{ user_id: string }>("SELECT user_id FROM identities WHERE provider = ? AND subject = ?", provider, subject))?.user_id;
    let created = false;
    if (!userId) {
      if (provider !== "apple" && email) {
        userId = (
          await this.db.first<{ user_id: string }>(
            "SELECT user_id FROM identities WHERE email = ? AND provider IN ('google', 'email') ORDER BY created_at LIMIT 1",
            email,
          )
        )?.user_id;
      }
      if (!userId) {
        userId = crypto.randomUUID();
        created = true;
        await this.db.run(
          "INSERT INTO users (id, name, progress, reset_at, created_at, updated_at) VALUES (?, ?, '{}', 0, ?, ?)",
          userId, cleanName(name), now, now,
        );
      }
      await this.db.run(
        "INSERT OR IGNORE INTO identities (provider, subject, user_id, email, created_at) VALUES (?, ?, ?, ?, ?)",
        provider, subject, userId, provider === "apple" ? null : email, now,
      );
    }
    return { ...(await this.signIn(userId)), created };
  }

  /** The sign-in reply: a fresh 30-day session and the user. */
  async signIn(userId: string) {
    const user = await this.user(userDevice(userId));
    const session = await issue(this.secret, this.now(), userDevice(userId));
    return { token: session.token, exp: session.exp, user };
  }

  /** A one-minute, single-use code that lets the app (and only the app holding the verifier) finish a Google sign-in. */
  async handoff(challenge: string, userId: string, created: boolean): Promise<string> {
    const code = crypto.randomUUID();
    await this.db.run(
      "INSERT INTO auth_handoffs (code, challenge, user_id, expires_at, created) VALUES (?, ?, ?, ?, ?)",
      code, challenge, userId, this.now() + HANDOFF_MS, created ? 1 : 0,
    );
    return code;
  }

  /** Redeems a handoff code. Deleting and reading in one statement makes it single use. */
  async redeem(code: string, challenge: string, name?: unknown) {
    const claim = await this.db.first<{ user_id: string; created: number }>(
      "DELETE FROM auth_handoffs WHERE code = ? AND challenge = ? AND expires_at > ? RETURNING user_id, created",
      code, challenge, this.now(),
    );
    if (!claim) return null;
    if (!(await this.db.first("SELECT id FROM users WHERE id = ?", claim.user_id))) return null;
    // The app's name applies only to an account this very sign-in created.
    if (claim.created && typeof name === "string" && name.trim()) {
      await this.db.run("UPDATE users SET name = ? WHERE id = ?", cleanName(name), claim.user_id);
    }
    return this.signIn(claim.user_id);
  }

  async user(device: string): Promise<User> {
    const row = await this.row(device);
    const identities = await this.db.all<{ provider: Provider; email: string | null }>(
      "SELECT provider, email FROM identities WHERE user_id = ? ORDER BY created_at, provider",
      row.id,
    );
    return {
      id: row.id,
      name: row.name,
      email: identities.find((i) => i.email)?.email ?? null,
      providers: identities.map((i) => i.provider),
      createdAt: row.created_at,
    };
  }

  async rename(device: string, name: unknown): Promise<User> {
    const row = await this.row(device);
    if (typeof name !== "string") throw invalid("Send a name.");
    // updated_at is left alone: it is the time the progress last changed.
    await this.db.run("UPDATE users SET name = ? WHERE id = ?", cleanName(name), row.id);
    return this.user(device);
  }

  /** Deletes the account and every row that belongs to it. */
  async remove(device: string): Promise<void> {
    const row = await this.row(device);
    const emails = await this.db.all<{ email: string }>("SELECT DISTINCT email FROM identities WHERE user_id = ? AND email IS NOT NULL", row.id);
    for (const { email } of emails) {
      await this.db.run("DELETE FROM email_codes WHERE email = ?", email);
      await this.db.run("DELETE FROM auth_rate WHERE key = ?", `send:email:${email}`);
    }
    await this.db.run("DELETE FROM auth_handoffs WHERE user_id = ?", row.id);
    await this.db.run("DELETE FROM identities WHERE user_id = ?", row.id);
    await this.db.run("DELETE FROM users WHERE id = ?", row.id);
  }

  async progress(device: string): Promise<{ progress: Progress; updatedAt: number }> {
    const row = await this.row(device);
    return { progress: stored(row.progress), updatedAt: row.updated_at };
  }

  async saveProgress(device: string, incoming: unknown): Promise<{ progress: Progress; updatedAt: number }> {
    const row = await this.row(device);
    const now = this.now();
    const progress = mergeProgress(stored(row.progress), validateProgress(incoming, now));
    await this.db.run("UPDATE users SET progress = ?, updated_at = ? WHERE id = ?", JSON.stringify(progress), now, row.id);
    return { progress, updatedAt: now };
  }

  private async row(device: string): Promise<UserRow> {
    if (!device.startsWith("u_")) throw signedOut();
    const row = await this.db.first<UserRow>("SELECT * FROM users WHERE id = ?", device.slice(2));
    if (!row) throw signedOut("This account no longer exists.");
    return row;
  }
}

function stored(json: string): Progress {
  let data: any = {};
  try { data = JSON.parse(json) ?? {}; } catch { /* treated as empty */ }
  return { v: 1, stats: data.stats ?? null, days: data.days ?? {} };
}

const count = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0;
const isObject = (v: unknown): v is Record<string, any> => !!v && typeof v === "object" && !Array.isArray(v);

/** Checks a client's progress and copies only the known fields. */
export function validateProgress(input: unknown, now = Date.now()): Progress {
  if (!isObject(input) || (input.v !== undefined && input.v !== 1)) throw invalid("Invalid progress.");
  let stats: Progress["stats"] = null;
  if (input.stats !== undefined && input.stats !== null) {
    const s = input.stats;
    if (
      !isObject(s) ||
      ![s.played, s.won, s.cur, s.best].every(count) ||
      !Array.isArray(s.dist) || s.dist.length !== 7 || !s.dist.every(count) ||
      !Number.isInteger(s.last) || s.last < -1 || s.last > 6
    ) {
      throw invalid("Invalid stats.");
    }
    stats = { played: s.played, won: s.won, cur: s.cur, best: s.best, dist: [...s.dist], last: s.last };
  }
  const days: Progress["days"] = {};
  if (input.days !== undefined && !isObject(input.days)) throw invalid("Invalid days.");
  for (const [date, d] of Object.entries(input.days ?? {})) {
    // Dates are the player's local date, so allow a day ahead of the server's clock.
    const at = /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(`${date}T00:00:00Z`) : NaN;
    if (
      Number.isNaN(at) || new Date(at).toISOString().slice(0, 10) !== date || at > now + DAY ||
      !isObject(d) ||
      !count(d.number) ||
      !Array.isArray(d.slots) || d.slots.length < 1 || d.slots.length > 8 || !d.slots.every((s) => s === "won" || s === "revealed") ||
      !Array.isArray(d.guesses) || d.guesses.length > 8 || !d.guesses.every((g) => count(g) && g <= 999) ||
      typeof d.themeCorrect !== "boolean" ||
      typeof d.theme !== "string" || d.theme.length > 40
    ) {
      throw invalid("Invalid daily result.");
    }
    days[date] = { number: d.number, slots: [...d.slots], guesses: [...d.guesses], themeCorrect: d.themeCorrect, theme: d.theme };
  }
  return { v: 1, stats, days };
}

/**
 * Merges so two devices never lose data. A daily result never changes, so a
 * stored date wins. Stats are not added together, because both devices may
 * already hold the same rounds: the copy that has played more is kept.
 */
export function mergeProgress(old: Progress, next: Progress): Progress {
  const all = { ...next.days, ...old.days };
  const days: Progress["days"] = {};
  for (const date of Object.keys(all).sort().slice(-MAX_DAYS)) days[date] = all[date];
  const a = old.stats, b = next.stats;
  const stats = !a ? b : !b ? a : b.played > a.played || (b.played === a.played && b.won > a.won) ? b : a;
  return { v: 1, stats, days };
}
