// Every account route, shared by the Bun server and the Cloudflare Durable
// Object like GameApi is. Three ways in: Sign in with Apple, Google, and a
// 6-digit code sent by email (no passwords). All of them end in the same
// signed session token. Rooms don't use any of this; accounts only add a name
// and progress that follow a person between devices.
import { jsonResponse } from "./api";
import {
  Accounts,
  APPLE_AUDIENCES,
  APPLE_ISSUER,
  APPLE_KEYS_URL,
  AuthError,
  GOOGLE_ISSUERS,
  GOOGLE_KEYS_URL,
  remoteKeys,
  verifyJwt,
  type KeySource,
} from "./accounts";
import { resendSender, type SendCode } from "./auth-email";
import type { Db } from "./db";
import { hmacHex, issue, safeEqual, seal, sha256Hex, unseal, verify, type Session } from "./session";

export interface AuthConfig {
  /** Signs sessions, the Google state and the stored code hashes. */
  secret: string;
  googleClientId?: string;
  googleClientSecret?: string;
  resendApiKey?: string;
  /** Development only: with no email key, log the code and return it as `devCode`. */
  devCodes?: boolean;
  // The rest are for tests.
  now?: () => number;
  fetch?: typeof fetch;
  appleKeys?: KeySource;
  googleKeys?: KeySource;
  sendCode?: SendCode;
}

const APP_URL = "guesswork://signin";
const CODE_MS = 10 * 60_000;
const RESEND_MS = 45_000;
const CODE_ATTEMPTS = 5;
const STATE_MS = 10 * 60_000;
const HEX64 = /^[0-9a-f]{64}$/;

// Abuse limits. Sending is counted in storage, because it costs real email
// and must survive the object sleeping. The general limit lives in memory, so
// ordinary signed-in traffic writes no rows.
const SEND_WINDOW_MS = 10 * 60_000;
const SEND_PER_IP = 5;
const SEND_PER_EMAIL = 3;
const GENERAL = { max: 60, windowMs: 60_000 };

const BODY_MAX = 8_000;
const PROGRESS_BODY_MAX = 96_000;

const invalid = (message: string) => new AuthError(400, "INVALID", message);
const rateLimited = (seconds: number, message = "Too many requests. Give it a minute and try again.") =>
  new AuthError(429, "RATE_LIMITED", message, { retryAfter: Math.max(1, Math.ceil(seconds)) });
const codeInvalid = () => new AuthError(401, "CODE_INVALID", "That code didn't work. Check it, or send a new one.");
const signInFailed = () => new AuthError(401, "SIGN_IN_FAILED", "Sign-in failed. Try again.");

function redirect(location: string): Response {
  return new Response(null, { status: 302, headers: { Location: location, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}

function cleanEmail(value: unknown): string {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw invalid("Enter a valid email address.");
  return email;
}

/** Six random digits, each value equally likely. */
function randomCode(): string {
  const box = new Uint32Array(1);
  // Reject the top sliver of the range so the remainder isn't biased.
  do crypto.getRandomValues(box); while (box[0] >= 4_294_000_000);
  return String(box[0] % 1_000_000).padStart(6, "0");
}

export class AuthApi {
  readonly accounts: Accounts;
  private now: () => number;
  private fetcher: typeof fetch;
  private appleKeys: KeySource;
  private googleKeys: KeySource;
  private hits = new Map<string, { count: number; reset: number }>();

  constructor(
    private db: Db,
    private config: AuthConfig,
  ) {
    this.now = config.now ?? Date.now;
    // Looked up on each call, so a host (or a test) can swap the global fetch.
    this.fetcher = config.fetch ?? (((input: any, init?: any) => fetch(input, init)) as typeof fetch);
    this.appleKeys = config.appleKeys ?? remoteKeys(APPLE_KEYS_URL, this.fetcher);
    this.googleKeys = config.googleKeys ?? remoteKeys(GOOGLE_KEYS_URL, this.fetcher);
    this.accounts = new Accounts(db, config.secret, this.now);
  }

  /** True for the paths this class answers; everything else is the game's. */
  handles(pathname: string): boolean {
    return pathname === "/api/session" || pathname === "/api/me" || pathname === "/api/account/progress" || pathname.startsWith("/api/auth/");
  }

  /** Handles one account request. `ip` is the visitor's address, for limits. */
  async handle(req: Request, ip: string): Promise<Response> {
    try {
      return await this.route(req, ip);
    } catch (err) {
      if (err instanceof AuthError) return jsonResponse({ error: err.message, code: err.code, ...err.extra }, err.status);
      throw err;
    }
  }

  /** Clears expired codes, handoffs and limit rows. Hosts call it now and then. */
  async sweep(): Promise<void> {
    const now = this.now();
    await this.db.run("DELETE FROM auth_handoffs WHERE expires_at <= ?", now);
    await this.db.run("DELETE FROM email_codes WHERE expires_at <= ?", now);
    await this.db.run("DELETE FROM auth_rate WHERE reset_at <= ?", now);
  }

  private async route(req: Request, ip: string): Promise<Response> {
    const url = new URL(req.url);
    const route = `${req.method} ${url.pathname}`;
    const wait = this.overLimit(ip);

    // Google sends the browser here; the only useful answer is a way back to the app.
    if (route === "GET /api/auth/callback/google") {
      return redirect(wait ? `${APP_URL}?error=invalid` : await this.googleCallback(url));
    }
    if (wait) throw rateLimited(wait);

    switch (route) {
      case "POST /api/session": {
        const { token, device, exp } = await issue(this.config.secret, this.now());
        return jsonResponse({ token, device, exp });
      }
      case "POST /api/auth/apple": {
        const body = await this.body(req);
        const claims = await verifyJwt(String(body.identityToken ?? ""), this.appleKeys, { iss: [APPLE_ISSUER], aud: APPLE_AUDIENCES }, this.now());
        return this.signedIn(await this.accounts.identify("apple", claims.sub, null, body.name));
      }
      case "POST /api/auth/email/code":
        return this.sendEmailCode(await this.body(req), ip);
      case "POST /api/auth/email/verify":
        return this.verifyEmailCode(await this.body(req));
      case "GET /api/auth/google":
        return this.googleStart(url);
      case "POST /api/auth/exchange": {
        const { code, verifier, name } = await this.body(req);
        if (typeof code !== "string" || code.length !== 36 || typeof verifier !== "string" || !HEX64.test(verifier)) {
          throw invalid("Invalid sign-in code.");
        }
        const reply = await this.accounts.redeem(code, await sha256Hex(verifier), name);
        if (!reply) throw signInFailed();
        return jsonResponse(reply);
      }
      case "POST /api/auth/refresh": {
        const session = await this.session(req);
        return jsonResponse(await this.accounts.signIn(session.device.slice(2)));
      }
      case "GET /api/me":
        return jsonResponse(await this.accounts.user((await this.session(req)).device));
      case "PUT /api/me": {
        const session = await this.session(req);
        return jsonResponse(await this.accounts.rename(session.device, (await this.body(req)).name));
      }
      case "DELETE /api/me":
        await this.accounts.remove((await this.session(req)).device);
        return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
      case "GET /api/account/progress":
        return jsonResponse(await this.accounts.progress((await this.session(req)).device));
      case "PUT /api/account/progress": {
        const session = await this.session(req);
        const body = await this.body(req, PROGRESS_BODY_MAX);
        return jsonResponse(await this.accounts.saveProgress(session.device, body.progress));
      }
    }
    return jsonResponse({ error: "API route not found", code: "NOT_FOUND" }, 404);
  }

  private signedIn(reply: { token: string; exp: number; user: unknown }): Response {
    return jsonResponse({ token: reply.token, exp: reply.exp, user: reply.user });
  }

  /** The caller's account session, or a SIGNED_OUT error. */
  private async session(req: Request): Promise<Session> {
    const token = req.headers.get("Authorization")?.match(/^Bearer (\S+)$/)?.[1];
    const session = token ? await this.accounts.active(await verify(this.config.secret, token, this.now())) : null;
    if (!session) throw new AuthError(401, "SIGNED_OUT", "Sign in first.");
    return session;
  }

  private async body(req: Request, max = BODY_MAX): Promise<Record<string, unknown>> {
    const tooLarge = new AuthError(413, "TOO_LARGE", "Request too large.");
    // A UTF-8 character is at most four bytes, so this is safely over the limit without reading it.
    if (Number(req.headers.get("content-length") ?? 0) > max * 4) throw tooLarge;
    const text = await req.text();
    if (text.length > max) throw tooLarge;
    if (!text.trim()) return {};
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      throw new AuthError(400, "INVALID_JSON", "Invalid JSON request body");
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) throw invalid("Send a JSON object.");
    return data as Record<string, unknown>;
  }

  /** Seconds to wait when this address is over the general limit, else 0. */
  private overLimit(ip: string): number {
    const now = this.now();
    if (this.hits.size > 5_000) {
      for (const [key, hit] of this.hits) if (hit.reset <= now) this.hits.delete(key);
    }
    const hit = this.hits.get(ip);
    if (!hit || hit.reset <= now) {
      this.hits.set(ip, { count: 1, reset: now + GENERAL.windowMs });
      return 0;
    }
    return ++hit.count > GENERAL.max ? Math.ceil((hit.reset - now) / 1000) : 0;
  }

  /** Seconds until a stored counter allows another hit, else 0. */
  private async sendWait(key: string, max: number, now: number): Promise<number> {
    const row = await this.db.first<{ count: number; reset_at: number }>("SELECT count, reset_at FROM auth_rate WHERE key = ?", key);
    return row && row.reset_at > now && row.count >= max ? (row.reset_at - now) / 1000 : 0;
  }

  private async countSend(key: string, now: number): Promise<void> {
    await this.db.run(
      `INSERT INTO auth_rate (key, count, reset_at) VALUES (?, 1, ?)
       ON CONFLICT(key) DO UPDATE SET
         count = CASE WHEN reset_at <= ? THEN 1 ELSE count + 1 END,
         reset_at = CASE WHEN reset_at <= ? THEN excluded.reset_at ELSE reset_at END`,
      key, now + SEND_WINDOW_MS, now, now,
    );
  }

  private async sendEmailCode(body: Record<string, unknown>, ip: string): Promise<Response> {
    const email = cleanEmail(body.email);
    const { config } = this;
    const send = config.sendCode ?? (config.resendApiKey ? resendSender(config.resendApiKey, this.fetcher) : null);
    const dev = !send && config.devCodes === true;
    if (!send && !dev) throw new AuthError(503, "EMAIL_UNAVAILABLE", "Email sign-in isn't available yet.");

    // Hash before touching storage, so the checks and writes below run
    // together with no pause another request could slip into.
    const code = randomCode();
    const hash = await hmacHex(config.secret, `${email}:${code}`);
    const now = this.now();

    const last = await this.db.first<{ sent_at: number }>("SELECT sent_at FROM email_codes WHERE email = ?", email);
    if (last && now - last.sent_at < RESEND_MS) {
      throw rateLimited((RESEND_MS - (now - last.sent_at)) / 1000, "Wait a minute before requesting another code.");
    }
    const ipKey = `send:ip:${ip}`, emailKey = `send:email:${email}`;
    const wait = Math.max(await this.sendWait(ipKey, SEND_PER_IP, now), await this.sendWait(emailKey, SEND_PER_EMAIL, now));
    if (wait) throw rateLimited(wait, "Too many codes requested. Try again later.");
    await this.countSend(ipKey, now);
    await this.countSend(emailKey, now);

    // One live code per address: a new one replaces the old.
    await this.db.run(
      "INSERT OR REPLACE INTO email_codes (email, code_hash, expires_at, attempts, sent_at) VALUES (?, ?, ?, 0, ?)",
      email, hash, now + CODE_MS, now,
    );
    if (send) {
      try {
        await send({ email, code });
      } catch (err) {
        console.error("[auth] couldn't send a sign-in code:", err instanceof Error ? err.message : err);
        await this.db.run("DELETE FROM email_codes WHERE email = ?", email);
        throw new AuthError(503, "EMAIL_UNAVAILABLE", "Couldn't send the code. Try again shortly.");
      }
    } else {
      console.log(`[auth] sign-in code for ${email}: ${code}`);
    }
    return jsonResponse({ ok: true, expiresIn: CODE_MS / 1000, resendIn: RESEND_MS / 1000, ...(dev ? { devCode: code } : {}) });
  }

  private async verifyEmailCode(body: Record<string, unknown>): Promise<Response> {
    const email = cleanEmail(body.email);
    if (typeof body.code !== "string" || !/^\d{6}$/.test(body.code)) throw invalid("Enter the 6-digit code.");
    const hash = await hmacHex(this.config.secret, `${email}:${body.code}`);
    const now = this.now();

    const row = await this.db.first<{ code_hash: string; expires_at: number; attempts: number }>(
      "SELECT code_hash, expires_at, attempts FROM email_codes WHERE email = ?",
      email,
    );
    if (!row) throw codeInvalid();
    if (row.expires_at <= now || row.attempts >= CODE_ATTEMPTS) {
      await this.db.run("DELETE FROM email_codes WHERE email = ?", email);
      throw codeInvalid();
    }
    if (!safeEqual(hash, row.code_hash)) {
      // The fifth wrong try uses the code up; the person asks for a new one.
      if (row.attempts + 1 >= CODE_ATTEMPTS) await this.db.run("DELETE FROM email_codes WHERE email = ?", email);
      else await this.db.run("UPDATE email_codes SET attempts = attempts + 1 WHERE email = ?", email);
      throw codeInvalid();
    }
    await this.db.run("DELETE FROM email_codes WHERE email = ?", email);
    return this.signedIn(await this.accounts.identify("email", email, email, body.name));
  }

  private async googleStart(url: URL): Promise<Response> {
    const challenge = url.searchParams.get("challenge") ?? "";
    if (!HEX64.test(challenge)) throw invalid("Invalid challenge.");
    const { googleClientId, googleClientSecret, secret } = this.config;
    if (!googleClientId || !googleClientSecret) return redirect(`${APP_URL}?error=unavailable`);
    // The state is signed and expires, so nothing is stored (and no cookie is
    // set) until Google sends the person back.
    const state = await seal(secret, { challenge, exp: this.now() + STATE_MS });
    const target = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    target.search = new URLSearchParams({
      client_id: googleClientId,
      redirect_uri: `${url.origin}/api/auth/callback/google`,
      response_type: "code",
      scope: "openid email profile",
      prompt: "select_account",
      state,
    }).toString();
    return redirect(target.toString());
  }

  /** Where to send the browser after Google: always back into the app. */
  private async googleCallback(url: URL): Promise<string> {
    const fail = `${APP_URL}?error=invalid`;
    const { googleClientId, googleClientSecret, secret } = this.config;
    if (!googleClientId || !googleClientSecret) return `${APP_URL}?error=unavailable`;
    if (url.searchParams.get("error") === "access_denied") return `${APP_URL}?error=cancelled`;

    const state = await unseal(secret, url.searchParams.get("state") ?? "");
    const code = url.searchParams.get("code");
    const challenge = state?.challenge;
    if (!code || typeof challenge !== "string" || !HEX64.test(challenge) || typeof state?.exp !== "number" || state.exp <= this.now()) return fail;

    try {
      const res = await this.fetcher("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: googleClientId,
          client_secret: googleClientSecret,
          redirect_uri: `${url.origin}/api/auth/callback/google`,
          grant_type: "authorization_code",
        }).toString(),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) return fail;
      const { id_token } = (await res.json()) as { id_token?: unknown };
      const claims = await verifyJwt(String(id_token ?? ""), this.googleKeys, { iss: GOOGLE_ISSUERS, aud: [googleClientId] }, this.now());
      if (claims.email_verified !== true || typeof claims.email !== "string" || !claims.email) return fail;
      const { user, created } = await this.accounts.identify("google", claims.sub, claims.email.trim().toLowerCase(), claims.given_name ?? claims.name);
      return `${APP_URL}?code=${await this.accounts.handoff(challenge, user.id, created)}`;
    } catch (err) {
      if (!(err instanceof AuthError)) console.error("[auth] Google sign-in failed:", err instanceof Error ? err.message : err);
      return fail;
    }
  }
}
