import { describe, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { APPLE_ISSUER, mergeProgress, remoteKeys, validateProgress, verifyJwt, type Progress } from "../src/accounts";
import { AuthApi, type AuthConfig } from "../src/auth";
import { doSql, migrate } from "../src/db";
import { bunSqlite } from "../src/db-bun";
import { issue, safeEqual, seal, sha256Hex, verify } from "../src/session";

const secret = "test-secret";
const DAY = 86_400_000;
const b64 = (data: Uint8Array | string) =>
  btoa(typeof data === "string" ? data : String.fromCharCode(...data)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

// A stand-in for Apple and Google: our own RSA key, published as a JWKS.
const pair = await crypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
  true,
  ["sign", "verify"],
);
const jwk = { ...(await crypto.subtle.exportKey("jwk", pair.publicKey)), kid: "test-key" } as any;
async function jwt(claims: object, kid = "test-key", alg = "RS256") {
  const head = b64(JSON.stringify({ alg, kid })), body = b64(JSON.stringify(claims));
  const sig = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, new TextEncoder().encode(`${head}.${body}`)));
  return `${head}.${body}.${b64(sig)}`;
}

const start = 1_800_000_000_000;
const apple = { iss: APPLE_ISSUER, aud: "com.designedbyalok.guesswork", sub: "apple-user-1", exp: start / 1000 + 600 };
const GOOGLE_ID = "client-id.apps.googleusercontent.com";

/** An AuthApi on a fresh in-memory database, with a clock the test moves. */
function setup(extra: Partial<AuthConfig> = {}) {
  const clock = { now: start };
  const sent: { email: string; code: string }[] = [];
  const db = bunSqlite();
  // Every outside call is stubbed: Apple's keys, Google's keys and token endpoint.
  const calls: string[] = [];
  const google = { status: 200, claims: {} as Record<string, unknown> };
  const fetcher = (async (input: any, init?: any) => {
    const url = String(input);
    calls.push(url);
    if (url === "https://appleid.apple.com/auth/keys" || url === "https://www.googleapis.com/oauth2/v3/certs") return Response.json({ keys: [jwk] });
    if (url === "https://oauth2.googleapis.com/token") {
      const form = new URLSearchParams(String(init.body));
      if (google.status !== 200 || form.get("code") !== "google-code" || form.get("client_secret") !== "shh") return new Response("{}", { status: 400 });
      const id_token = await jwt({ iss: "https://accounts.google.com", aud: GOOGLE_ID, sub: "google-1", email: "Maya@Example.com", email_verified: true, given_name: "Maya", exp: clock.now / 1000 + 600, ...google.claims });
      return Response.json({ id_token });
    }
    return new Response("nope", { status: 500 });
  }) as unknown as typeof fetch;
  const auth = new AuthApi(db, { secret, now: () => clock.now, fetch: fetcher, sendCode: async (m) => void sent.push(m), ...extra });
  const call = async (method: string, path: string, body?: unknown, token?: string, ip = "1.1.1.1") => {
    const res = await auth.handle(
      new Request(`http://localhost:3000${path}`, {
        method,
        headers: { ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
      }),
      ip,
    );
    const text = await res.text();
    return { status: res.status, headers: res.headers, json: text ? JSON.parse(text) : null };
  };
  /** Signs in by email and returns the sign-in reply. */
  const emailSignIn = async (email: string, name?: string) => {
    await call("POST", "/api/auth/email/code", { email });
    const reply = await call("POST", "/api/auth/email/verify", { email, code: sent.at(-1)!.code, name });
    expect(reply.status).toBe(200);
    return reply.json as { token: string; exp: number; user: any };
  };
  return { auth, db, call, clock, sent, calls, google, emailSignIn };
}

const fail = (status: number, code: string) => expect.objectContaining({ status, json: expect.objectContaining({ code, error: expect.any(String) }) });

describe("session tokens", () => {
  test("issue, verify, expiry and tampering", async () => {
    const s = await issue(secret, start, "u_abc");
    expect(s.exp).toBe(start + 30 * DAY);
    expect(s.token.split(".")).toHaveLength(2);
    expect(JSON.parse(atob(s.token.split(".")[0].replace(/-/g, "+").replace(/_/g, "/")))).toEqual({ device: "u_abc", exp: s.exp });
    expect(await verify(secret, s.token, start)).toEqual({ device: "u_abc", exp: s.exp });
    expect(await verify(secret, s.token, s.exp - 1)).not.toBeNull();
    expect(await verify(secret, s.token, s.exp)).toBeNull();
    expect(await verify("other-secret", s.token, start)).toBeNull();
    const [body, sig] = s.token.split(".");
    const forged = b64(JSON.stringify({ device: "u_someone-else", exp: s.exp }));
    expect(await verify(secret, `${forged}.${sig}`, start)).toBeNull();
    expect(await verify(secret, `${body}.${sig}.x`, start)).toBeNull();
    expect(await verify(secret, body, start)).toBeNull();
    expect(await verify(secret, "x".repeat(600), start)).toBeNull();
    // A signed Google state is not a session.
    expect(await verify(secret, await seal(secret, { challenge: "a".repeat(64), exp: start + 1000 }), start)).toBeNull();
    expect((await issue(secret, start)).device).toMatch(/^[0-9a-f-]{36}$/);
  });

  test("safeEqual", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
    expect(safeEqual("abc", "")).toBe(false);
  });

  test("POST /api/session gives a guest session, which is not an account", async () => {
    const { call } = setup();
    const res = await call("POST", "/api/session");
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(Object.keys(res.json).sort()).toEqual(["device", "exp", "token"]);
    expect(await verify(secret, res.json.token, start)).toEqual({ device: res.json.device, exp: res.json.exp });
    expect(await call("GET", "/api/me", undefined, res.json.token)).toEqual(fail(401, "SIGNED_OUT"));
  });
});

describe("signed out", () => {
  test("account routes answer SIGNED_OUT without a valid account session", async () => {
    const { call } = setup();
    const expired = (await issue(secret, start - 31 * DAY, "u_x")).token;
    const ghost = (await issue(secret, start, "u_no-such-user")).token;
    const foreign = (await issue("other-secret", start, "u_x")).token;
    for (const token of [undefined, "garbage", expired, ghost, foreign]) {
      for (const [method, path] of [["GET", "/api/me"], ["PUT", "/api/me"], ["DELETE", "/api/me"], ["GET", "/api/account/progress"], ["PUT", "/api/account/progress"], ["POST", "/api/auth/refresh"]]) {
        expect(await call(method, path, method === "PUT" ? { name: "x" } : undefined, token)).toEqual(fail(401, "SIGNED_OUT"));
      }
    }
  });

  test("unknown routes and methods are NOT_FOUND; only account paths are handled", async () => {
    const { auth, call } = setup();
    expect(await call("GET", "/api/auth/nope")).toEqual(fail(404, "NOT_FOUND"));
    expect(await call("GET", "/api/auth/apple")).toEqual(fail(404, "NOT_FOUND"));
    expect(await call("POST", "/api/me")).toEqual(fail(404, "NOT_FOUND"));
    for (const path of ["/api/session", "/api/me", "/api/account/progress", "/api/auth/apple", "/api/auth/callback/google"]) expect(auth.handles(path)).toBe(true);
    for (const path of ["/api/rooms", "/api/health", "/api/keep", "/api/match", "/api/mexico"]) expect(auth.handles(path)).toBe(false);
  });
});

describe("email code", () => {
  test("happy path: code is hashed at rest, single use, and creates the account once", async () => {
    const { call, sent, db, clock } = setup();
    const res = await call("POST", "/api/auth/email/code", { email: "  Alok@Example.COM " });
    expect(res).toMatchObject({ status: 200, json: { ok: true, expiresIn: 600, resendIn: 45 } });
    expect(res.json.devCode).toBeUndefined();
    expect(sent).toHaveLength(1);
    expect(sent[0].email).toBe("alok@example.com");
    expect(sent[0].code).toMatch(/^\d{6}$/);
    const row = await db.first("SELECT * FROM email_codes");
    expect(row.code_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(row)).not.toContain(sent[0].code);

    const reply = await call("POST", "/api/auth/email/verify", { email: "ALOK@example.com", code: sent[0].code, name: "  Alok  " });
    expect(reply.status).toBe(200);
    expect(Object.keys(reply.json).sort()).toEqual(["exp", "token", "user"]);
    expect(reply.json.user).toEqual({ id: expect.stringMatching(/^[0-9a-f-]{36}$/), name: "Alok", email: "alok@example.com", providers: ["email"], createdAt: start });
    expect(reply.json.exp).toBe(start + 30 * DAY);
    expect((await verify(secret, reply.json.token, start))!.device).toBe(`u_${reply.json.user.id}`);
    expect(await db.first("SELECT * FROM email_codes")).toBeNull();
    // Single use.
    expect(await call("POST", "/api/auth/email/verify", { email: "alok@example.com", code: sent[0].code })).toEqual(fail(401, "CODE_INVALID"));

    // Signing in again is the same account, and the name is not replaced.
    clock.now += 60_000;
    await call("POST", "/api/auth/email/code", { email: "alok@example.com" });
    const again = await call("POST", "/api/auth/email/verify", { email: "alok@example.com", code: sent[1].code, name: "Ignored" });
    expect(again.json.user).toEqual(reply.json.user);
  });

  test("bad input", async () => {
    const { call, sent } = setup();
    for (const email of [undefined, 42, "", "nope", "a@b", "a b@c.de", `${"x".repeat(250)}@a.io`]) {
      expect(await call("POST", "/api/auth/email/code", { email })).toEqual(fail(400, "INVALID"));
    }
    expect(await call("POST", "/api/auth/email/code", "{not json")).toEqual(fail(400, "INVALID_JSON"));
    expect(await call("POST", "/api/auth/email/code", "[1]")).toEqual(fail(400, "INVALID"));
    expect(await call("POST", "/api/auth/email/code", { email: "a@b.co", pad: "x".repeat(9000) })).toEqual(fail(413, "TOO_LARGE"));
    expect(sent).toHaveLength(0);
    await call("POST", "/api/auth/email/code", { email: "a@b.co" });
    for (const code of [undefined, 123456, "12345", "1234567", "12345a"]) {
      expect(await call("POST", "/api/auth/email/verify", { email: "a@b.co", code })).toEqual(fail(400, "INVALID"));
    }
    // Malformed codes did not use up attempts.
    expect((await call("POST", "/api/auth/email/verify", { email: "a@b.co", code: sent[0].code })).status).toBe(200);
  });

  test("wrong code, then the attempt limit uses the code up", async () => {
    const { call, sent } = setup();
    await call("POST", "/api/auth/email/code", { email: "a@b.co" });
    const right = sent[0].code;
    const wrong = right === "000000" ? "000001" : "000000";
    expect(await call("POST", "/api/auth/email/verify", { email: "nobody@b.co", code: right })).toEqual(fail(401, "CODE_INVALID"));
    for (let i = 0; i < 4; i++) expect(await call("POST", "/api/auth/email/verify", { email: "a@b.co", code: wrong })).toEqual(fail(401, "CODE_INVALID"));
    // Four wrong tries leave one; a fifth wrong one ends it, even for the right code.
    expect(await call("POST", "/api/auth/email/verify", { email: "a@b.co", code: wrong })).toEqual(fail(401, "CODE_INVALID"));
    expect(await call("POST", "/api/auth/email/verify", { email: "a@b.co", code: right })).toEqual(fail(401, "CODE_INVALID"));
  });

  test("the right code still works on the fifth try", async () => {
    const { call, sent } = setup();
    await call("POST", "/api/auth/email/code", { email: "a@b.co" });
    const right = sent[0].code;
    const wrong = right === "000000" ? "000001" : "000000";
    for (let i = 0; i < 4; i++) await call("POST", "/api/auth/email/verify", { email: "a@b.co", code: wrong });
    expect((await call("POST", "/api/auth/email/verify", { email: "a@b.co", code: right })).status).toBe(200);
  });

  test("expiry", async () => {
    const { call, sent, clock } = setup();
    await call("POST", "/api/auth/email/code", { email: "a@b.co" });
    clock.now += 600_000 - 1;
    const ok = setup();
    await ok.call("POST", "/api/auth/email/code", { email: "a@b.co" });
    ok.clock.now += 600_000 - 1;
    expect((await ok.call("POST", "/api/auth/email/verify", { email: "a@b.co", code: ok.sent[0].code })).status).toBe(200);
    clock.now += 1;
    expect(await call("POST", "/api/auth/email/verify", { email: "a@b.co", code: sent[0].code })).toEqual(fail(401, "CODE_INVALID"));
  });

  test("resend throttle, and a new code replaces the old one", async () => {
    const { call, sent, clock } = setup();
    await call("POST", "/api/auth/email/code", { email: "a@b.co" });
    clock.now += 44_000;
    const early = await call("POST", "/api/auth/email/code", { email: "A@b.co" });
    expect(early).toEqual(fail(429, "RATE_LIMITED"));
    expect(early.json.retryAfter).toBe(1);
    expect(sent).toHaveLength(1);
    clock.now += 1_000;
    expect((await call("POST", "/api/auth/email/code", { email: "a@b.co" })).status).toBe(200);
    expect(sent).toHaveLength(2);
    if (sent[0].code !== sent[1].code) {
      expect(await call("POST", "/api/auth/email/verify", { email: "a@b.co", code: sent[0].code })).toEqual(fail(401, "CODE_INVALID"));
    }
    expect((await call("POST", "/api/auth/email/verify", { email: "a@b.co", code: sent[1].code })).status).toBe(200);
  });

  test("send limits: 3 per address and 5 per IP in 10 minutes", async () => {
    const { call, sent, clock } = setup();
    for (let i = 0; i < 3; i++) {
      expect((await call("POST", "/api/auth/email/code", { email: "a@b.co" })).status).toBe(200);
      clock.now += 46_000;
    }
    const blocked = await call("POST", "/api/auth/email/code", { email: "a@b.co" }, undefined, "2.2.2.2");
    expect(blocked).toEqual(fail(429, "RATE_LIMITED"));
    expect(blocked.json.retryAfter).toBe(600 - 138);
    // Same IP, other addresses: two more, then the IP is out too.
    expect((await call("POST", "/api/auth/email/code", { email: "b@b.co" })).status).toBe(200);
    expect((await call("POST", "/api/auth/email/code", { email: "c@b.co" })).status).toBe(200);
    expect(await call("POST", "/api/auth/email/code", { email: "d@b.co" })).toEqual(fail(429, "RATE_LIMITED"));
    expect((await call("POST", "/api/auth/email/code", { email: "d@b.co" }, undefined, "2.2.2.2")).status).toBe(200);
    expect(sent).toHaveLength(6);
    // The window passes.
    clock.now += 600_000;
    expect((await call("POST", "/api/auth/email/code", { email: "a@b.co" })).status).toBe(200);
  });

  test("the general limit is 60 a minute per IP", async () => {
    const { call, clock } = setup();
    for (let i = 0; i < 60; i++) expect((await call("POST", "/api/session")).status).toBe(200);
    const over = await call("POST", "/api/session");
    expect(over).toEqual(fail(429, "RATE_LIMITED"));
    expect(over.json.retryAfter).toBe(60);
    expect((await call("POST", "/api/session", undefined, undefined, "9.9.9.9")).status).toBe(200);
    clock.now += 60_000;
    expect((await call("POST", "/api/session")).status).toBe(200);
  });

  test("dev codes: returned and logged only with no delivery; without either, EMAIL_UNAVAILABLE", async () => {
    const dev = setup({ sendCode: undefined, devCodes: true });
    const log = console.log;
    const lines: string[] = [];
    console.log = (...args: unknown[]) => void lines.push(args.join(" "));
    let res;
    try {
      res = await dev.call("POST", "/api/auth/email/code", { email: "a@b.co" });
    } finally {
      console.log = log;
    }
    expect(res.json).toEqual({ ok: true, expiresIn: 600, resendIn: 45, devCode: expect.stringMatching(/^\d{6}$/) });
    expect(lines).toEqual([`[auth] sign-in code for a@b.co: ${res.json.devCode}`]);
    expect((await dev.call("POST", "/api/auth/email/verify", { email: "a@b.co", code: res.json.devCode })).status).toBe(200);

    // Production: no dev codes. With no key the route is off; with a key the code is never in the reply.
    const off = setup({ sendCode: undefined, devCodes: false });
    expect(await off.call("POST", "/api/auth/email/code", { email: "a@b.co" })).toEqual(fail(503, "EMAIL_UNAVAILABLE"));
    const keyed = setup({ sendCode: undefined, devCodes: true, resendApiKey: "re_test" });
    expect(await keyed.call("POST", "/api/auth/email/code", { email: "a@b.co" })).toEqual(fail(503, "EMAIL_UNAVAILABLE")); // the stub fetch refuses Resend
    expect(keyed.calls).toEqual(["https://api.resend.com/emails"]);
    expect(await keyed.db.first("SELECT * FROM email_codes")).toBeNull();
    const live = setup({ devCodes: true });
    expect((await live.call("POST", "/api/auth/email/code", { email: "a@b.co" })).json).toEqual({ ok: true, expiresIn: 600, resendIn: 45 });
  });
});

describe("Sign in with Apple", () => {
  const keys = async () => [jwk];
  const expectApple = { iss: [APPLE_ISSUER], aud: ["com.designedbyalok.guesswork"] };

  test("valid tokens pass; tampered, foreign or expired ones fail", async () => {
    expect((await verifyJwt(await jwt(apple), keys, expectApple, start)).sub).toBe("apple-user-1");
    const bad = [
      { ...apple, aud: "com.designedbyalok.quizdash" },
      { ...apple, aud: ["com.designedbyalok.guesswork"] },
      { ...apple, iss: "https://evil.example" },
      { ...apple, exp: start / 1000 - 1 },
      { ...apple, sub: undefined },
    ];
    for (const claims of bad) await expect(verifyJwt(await jwt(claims), keys, expectApple, start)).rejects.toMatchObject({ status: 401, code: "SIGN_IN_FAILED" });
    await expect(verifyJwt(await jwt(apple, "unknown"), keys, expectApple, start)).rejects.toMatchObject({ code: "SIGN_IN_FAILED" });
    await expect(verifyJwt(await jwt(apple, "test-key", "none"), keys, expectApple, start)).rejects.toMatchObject({ code: "SIGN_IN_FAILED" });
    const [h, , s] = (await jwt(apple)).split(".");
    await expect(verifyJwt(`${h}.${b64(JSON.stringify({ ...apple, sub: "someone-else" }))}.${s}`, keys, expectApple, start)).rejects.toMatchObject({ code: "SIGN_IN_FAILED" });
    await expect(verifyJwt("nope", keys, expectApple, start)).rejects.toMatchObject({ code: "SIGN_IN_FAILED" });
  });

  test("route: fetches Apple's keys once, creates one account with no email", async () => {
    const { call, calls } = setup();
    const first = await call("POST", "/api/auth/apple", { identityToken: await jwt(apple), name: "Alok" });
    expect(first.status).toBe(200);
    expect(first.json.user).toMatchObject({ name: "Alok", email: null, providers: ["apple"], createdAt: start });
    const again = await call("POST", "/api/auth/apple", { identityToken: await jwt(apple), name: "Ignored" });
    expect(again.json.user).toEqual(first.json.user);
    expect(calls).toEqual(["https://appleid.apple.com/auth/keys"]);
    expect((await call("GET", "/api/me", undefined, first.json.token)).json).toEqual(first.json.user);

    expect(await call("POST", "/api/auth/apple", { identityToken: "nope" })).toEqual(fail(401, "SIGN_IN_FAILED"));
    expect(await call("POST", "/api/auth/apple", {})).toEqual(fail(401, "SIGN_IN_FAILED"));
    expect(await call("POST", "/api/auth/apple", { identityToken: await jwt({ ...apple, aud: "com.example" }) })).toEqual(fail(401, "SIGN_IN_FAILED"));
    expect(await call("POST", "/api/auth/apple", "{")).toEqual(fail(400, "INVALID_JSON"));
    expect(await call("POST", "/api/auth/apple", { identityToken: "x".repeat(8001) })).toEqual(fail(413, "TOO_LARGE"));
  });

  test("Apple unreachable is PROVIDER_UNREACHABLE", async () => {
    for (const fetcher of [async () => new Response("down", { status: 503 }), async () => { throw new Error("offline"); }]) {
      const { call } = setup({ fetch: fetcher as unknown as typeof fetch });
      expect(await call("POST", "/api/auth/apple", { identityToken: await jwt(apple) })).toEqual(fail(502, "PROVIDER_UNREACHABLE"));
    }
    let n = 0;
    const keys = remoteKeys("https://keys.example", (async () => (n++, Response.json({ keys: [jwk] }))) as unknown as typeof fetch);
    await keys();
    await keys();
    expect(n).toBe(1);
  });
});

describe("Google", () => {
  const google = { googleClientId: GOOGLE_ID, googleClientSecret: "shh" };
  const verifier = "ab".repeat(32);

  /** Runs the browser half and returns where the app is sent. */
  async function browser(t: ReturnType<typeof setup>, challenge: string, callback: Record<string, string> = { code: "google-code" }) {
    const begin = await t.call("GET", `/api/auth/google?challenge=${challenge}`);
    expect(begin.status).toBe(302);
    const target = new URL(begin.headers.get("location")!);
    const back = await t.call("GET", `/api/auth/callback/google?${new URLSearchParams({ state: target.searchParams.get("state")!, ...callback })}`);
    expect(back.status).toBe(302);
    return { target, location: back.headers.get("location")! };
  }

  test("not configured: unavailable, never a crash; a bad challenge is INVALID", async () => {
    const { call } = setup();
    const res = await call("GET", `/api/auth/google?challenge=${"a".repeat(64)}`);
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("guesswork://signin?error=unavailable");
    expect((await call("GET", "/api/auth/callback/google?code=x&state=y")).headers.get("location")).toBe("guesswork://signin?error=unavailable");
    for (const t of [setup(), setup(google)]) {
      expect(await t.call("GET", "/api/auth/google")).toEqual(fail(400, "INVALID"));
      expect(await t.call("GET", `/api/auth/google?challenge=${"A".repeat(64)}`)).toEqual(fail(400, "INVALID"));
      expect(await t.call("GET", "/api/auth/google?challenge=abc")).toEqual(fail(400, "INVALID"));
    }
  });

  test("handoff and exchange: only the app holding the verifier gets a session, once", async () => {
    const t = setup(google);
    const challenge = await sha256Hex(verifier);
    const { target, location } = await browser(t, challenge);
    expect(target.origin + target.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
    expect(Object.fromEntries(target.searchParams)).toMatchObject({
      client_id: GOOGLE_ID,
      redirect_uri: "http://localhost:3000/api/auth/callback/google",
      response_type: "code",
      scope: "openid email profile",
      prompt: "select_account",
    });
    expect(location).toMatch(/^guesswork:\/\/signin\?code=[0-9a-f-]{36}$/);
    const code = location.split("code=")[1];

    expect(await t.call("POST", "/api/auth/exchange", { code, verifier: "cd".repeat(32) })).toEqual(fail(401, "SIGN_IN_FAILED"));
    expect(await t.call("POST", "/api/auth/exchange", { code, verifier: "nope" })).toEqual(fail(400, "INVALID"));
    expect(await t.call("POST", "/api/auth/exchange", { code: "short", verifier })).toEqual(fail(400, "INVALID"));
    expect(await t.call("POST", "/api/auth/exchange", { code: crypto.randomUUID(), verifier })).toEqual(fail(401, "SIGN_IN_FAILED"));

    const reply = await t.call("POST", "/api/auth/exchange", { code, verifier, name: "Maya P" });
    expect(reply.status).toBe(200);
    expect(Object.keys(reply.json).sort()).toEqual(["exp", "token", "user"]);
    expect(reply.json.user).toMatchObject({ name: "Maya P", email: "maya@example.com", providers: ["google"] });
    expect((await t.call("GET", "/api/me", undefined, reply.json.token)).status).toBe(200);
    // Reused.
    expect(await t.call("POST", "/api/auth/exchange", { code, verifier })).toEqual(fail(401, "SIGN_IN_FAILED"));

    // A second sign-in is the same account, and keeps its name.
    const second = await browser(t, challenge);
    const next = await t.call("POST", "/api/auth/exchange", { code: second.location.split("code=")[1], verifier, name: "Ignored" });
    expect(next.json.user).toEqual(reply.json.user);
  });

  test("an expired handoff code fails; Google's name is the default", async () => {
    const t = setup(google);
    const challenge = await sha256Hex(verifier);
    const first = await browser(t, challenge);
    t.clock.now += 60_000;
    expect(await t.call("POST", "/api/auth/exchange", { code: first.location.split("code=")[1], verifier })).toEqual(fail(401, "SIGN_IN_FAILED"));
    const second = await browser(t, challenge);
    t.clock.now += 59_999;
    const reply = await t.call("POST", "/api/auth/exchange", { code: second.location.split("code=")[1], verifier });
    expect(reply.json.user.name).toBe("Maya");
  });

  test("callback failures always return to the app", async () => {
    const t = setup(google);
    const challenge = await sha256Hex(verifier);
    expect((await browser(t, challenge, { error: "access_denied" })).location).toBe("guesswork://signin?error=cancelled");
    expect((await browser(t, challenge, { code: "wrong-code" })).location).toBe("guesswork://signin?error=invalid");
    expect((await browser(t, challenge, {})).location).toBe("guesswork://signin?error=invalid");
    t.google.claims = { email_verified: false };
    expect((await browser(t, challenge)).location).toBe("guesswork://signin?error=invalid");
    t.google.claims = { aud: "someone-else" };
    expect((await browser(t, challenge)).location).toBe("guesswork://signin?error=invalid");
    t.google.claims = {};

    const bad = async (state: string) => (await t.call("GET", `/api/auth/callback/google?${new URLSearchParams({ code: "google-code", state })}`)).headers.get("location");
    expect(await bad("garbage")).toBe("guesswork://signin?error=invalid");
    expect(await bad(await seal("other-secret", { challenge, exp: start + 1000 }))).toBe("guesswork://signin?error=invalid");
    expect(await bad(await seal(secret, { challenge, exp: start }))).toBe("guesswork://signin?error=invalid");
    // A session token is not a state.
    expect(await bad((await issue(secret, start)).token)).toBe("guesswork://signin?error=invalid");
    // The state lasts ten minutes.
    const begin = await t.call("GET", `/api/auth/google?challenge=${challenge}`);
    const state = new URL(begin.headers.get("location")!).searchParams.get("state")!;
    t.clock.now += 600_000;
    expect(await bad(state)).toBe("guesswork://signin?error=invalid");
    expect(await t.db.first("SELECT * FROM auth_handoffs")).toBeNull();
    expect(await t.db.first("SELECT * FROM users")).toBeNull();
  });

  test("Google and email share an account when the address matches; Apple never does", async () => {
    const t = setup(google);
    const viaEmail = await t.emailSignIn("maya@example.com", "Maya E");
    const { location } = await browser(t, await sha256Hex(verifier));
    const viaGoogle = await t.call("POST", "/api/auth/exchange", { code: location.split("code=")[1], verifier, name: "Ignored" });
    expect(viaGoogle.json.user).toEqual({ ...viaEmail.user, providers: ["email", "google"] });
    const viaApple = await t.call("POST", "/api/auth/apple", { identityToken: await jwt({ ...apple, email: "maya@example.com" }) });
    expect(viaApple.json.user.id).not.toBe(viaEmail.user.id);
    expect(viaApple.json.user.email).toBeNull();
  });
});

describe("/api/me", () => {
  test("get, rename, refresh and delete", async () => {
    const { call, clock, db, emailSignIn } = setup();
    const { token, user } = await emailSignIn("a@b.co");
    expect(user.name).toBe("Player");
    expect((await call("GET", "/api/me", undefined, token)).json).toEqual(user);

    expect((await call("PUT", "/api/me", { name: "  Alok Kumar the Extremely Long  " }, token)).json).toEqual({ ...user, name: "Alok Kumar the Extre" });
    expect((await call("PUT", "/api/me", { name: "   " }, token)).json.name).toBe("Player");
    expect((await call("PUT", "/api/me", { name: "🎉".repeat(25) }, token)).json.name).toBe("🎉".repeat(20));
    expect(await call("PUT", "/api/me", { name: 5 }, token)).toEqual(fail(400, "INVALID"));
    expect(await call("PUT", "/api/me", {}, token)).toEqual(fail(400, "INVALID"));
    expect(await call("PUT", "/api/me", "{", token)).toEqual(fail(400, "INVALID_JSON"));

    clock.now += 28 * DAY;
    const fresh = await call("POST", "/api/auth/refresh", undefined, token);
    expect(fresh.status).toBe(200);
    expect(fresh.json.exp).toBe(clock.now + 30 * DAY);
    expect(fresh.json.user.id).toBe(user.id);
    clock.now += 3 * DAY;
    expect(await call("GET", "/api/me", undefined, token)).toEqual(fail(401, "SIGNED_OUT"));
    expect((await call("GET", "/api/me", undefined, fresh.json.token)).status).toBe(200);

    // Deleting removes every row; every token for the account stops working.
    await call("POST", "/api/auth/email/code", { email: "a@b.co" });
    const gone = await call("DELETE", "/api/me", undefined, fresh.json.token);
    expect(gone.status).toBe(204);
    expect(gone.json).toBeNull();
    for (const table of ["users", "identities", "email_codes", "auth_handoffs"]) expect(await db.all(`SELECT * FROM ${table}`)).toEqual([]);
    expect(await db.all("SELECT * FROM auth_rate WHERE key LIKE '%a@b.co'")).toEqual([]);
    expect(await call("GET", "/api/me", undefined, fresh.json.token)).toEqual(fail(401, "SIGNED_OUT"));
    expect(await call("POST", "/api/auth/refresh", undefined, fresh.json.token)).toEqual(fail(401, "SIGNED_OUT"));
    expect(await call("GET", "/api/account/progress", undefined, fresh.json.token)).toEqual(fail(401, "SIGNED_OUT"));
  });

  test("deleting one account leaves the others", async () => {
    const { call, db, emailSignIn } = setup();
    const a = await emailSignIn("a@b.co");
    const b = await emailSignIn("b@b.co");
    expect((await call("DELETE", "/api/me", undefined, a.token)).status).toBe(204);
    expect((await call("GET", "/api/me", undefined, b.token)).json).toEqual(b.user);
    expect(await db.all("SELECT subject FROM identities")).toEqual([{ subject: "b@b.co" }]);
  });

  test("a session issued before the account's reset time is signed out", async () => {
    const { call, db, clock, emailSignIn } = setup();
    const { token, user } = await emailSignIn("a@b.co");
    clock.now += 1000;
    await db.run("UPDATE users SET reset_at = ? WHERE id = ?", clock.now, user.id);
    expect(await call("GET", "/api/me", undefined, token)).toEqual(fail(401, "SIGNED_OUT"));
  });
});

describe("/api/account/progress", () => {
  const day = (n: number, theme = "Kitchen") => ({ number: n, slots: ["won", "won", "revealed", "won", "won"], guesses: [3, 4, 6, 2, 5], themeCorrect: true, theme });
  const stats = (played: number, won: number) => ({ played, won, cur: 1, best: 2, dist: [0, 1, 3, 2, 2, 1, 0], last: 2 });

  test("a new account is empty; saves merge and the reply is the merged copy", async () => {
    const { call, clock, emailSignIn } = setup();
    const { token } = await emailSignIn("a@b.co");
    expect((await call("GET", "/api/account/progress", undefined, token)).json).toEqual({ progress: { v: 1, stats: null, days: {} }, updatedAt: start });

    clock.now += 5000;
    const first = await call("PUT", "/api/account/progress", { progress: { v: 1, stats: stats(12, 9), days: { "2027-01-10": day(41) }, junk: 1 } }, token);
    expect(first.json).toEqual({ progress: { v: 1, stats: stats(12, 9), days: { "2027-01-10": day(41) } }, updatedAt: clock.now });

    // A second device: fewer rounds played, one new day, and a different copy of a stored day.
    clock.now += 5000;
    const second = await call("PUT", "/api/account/progress", { progress: { v: 1, stats: stats(10, 10), days: { "2027-01-10": day(41, "Changed"), "2027-01-09": day(40) } } }, token);
    expect(second.json).toEqual({ progress: { v: 1, stats: stats(12, 9), days: { "2027-01-09": day(40), "2027-01-10": day(41) } }, updatedAt: clock.now });
    expect((await call("GET", "/api/account/progress", undefined, token)).json).toEqual(second.json);

    // More played wins; on a tie, more won; null never erases.
    expect((await call("PUT", "/api/account/progress", { progress: { v: 1, stats: stats(13, 1), days: {} } }, token)).json.progress.stats).toEqual(stats(13, 1));
    expect((await call("PUT", "/api/account/progress", { progress: { v: 1, stats: stats(13, 2), days: {} } }, token)).json.progress.stats).toEqual(stats(13, 2));
    expect((await call("PUT", "/api/account/progress", { progress: { v: 1, stats: stats(13, 1), days: {} } }, token)).json.progress.stats).toEqual(stats(13, 2));
    const kept = await call("PUT", "/api/account/progress", { progress: { v: 1, stats: null, days: {} } }, token);
    expect(kept.json.progress.stats).toEqual(stats(13, 2));
    expect(Object.keys(kept.json.progress.days)).toHaveLength(2);

    // Renaming does not move the progress time.
    clock.now += 5000;
    await call("PUT", "/api/me", { name: "Alok" }, token);
    expect((await call("GET", "/api/account/progress", undefined, token)).json.updatedAt).toBe(clock.now - 5000);
  });

  test("validation", async () => {
    const { call, emailSignIn } = setup();
    const { token } = await emailSignIn("a@b.co");
    const put = (progress: unknown) => call("PUT", "/api/account/progress", { progress }, token);
    const today = new Date(start).toISOString().slice(0, 10);
    const tomorrow = new Date(start + DAY).toISOString().slice(0, 10);
    const later = new Date(start + 2 * DAY).toISOString().slice(0, 10);
    expect((await put({ v: 1, stats: null, days: { [today]: day(1), [tomorrow]: day(2) } })).status).toBe(200);
    expect((await put({ v: 1, stats: null, days: { [today]: { ...day(1), guesses: [], slots: ["won"], theme: "" } } })).status).toBe(200);
    const bad: unknown[] = [
      undefined, null, "x", [], { v: 2, days: {} }, { v: 1, days: [] },
      { v: 1, days: { [later]: day(3) } },
      { v: 1, days: { "2027-1-9": day(1) } },
      { v: 1, days: { "2026-02-31": day(1) } },
      { v: 1, days: { [today]: { ...day(1), slots: [] } } },
      { v: 1, days: { [today]: { ...day(1), slots: Array(9).fill("won") } } },
      { v: 1, days: { [today]: { ...day(1), slots: ["lost"] } } },
      { v: 1, days: { [today]: { ...day(1), guesses: Array(9).fill(1) } } },
      { v: 1, days: { [today]: { ...day(1), guesses: [1000] } } },
      { v: 1, days: { [today]: { ...day(1), guesses: [1.5] } } },
      { v: 1, days: { [today]: { ...day(1), number: -1 } } },
      { v: 1, days: { [today]: { ...day(1), themeCorrect: "yes" } } },
      { v: 1, days: { [today]: { ...day(1), theme: "x".repeat(41) } } },
      { v: 1, days: { [today]: null } },
      { v: 1, stats: { ...stats(1, 1), dist: [0, 0, 0, 0, 0, 0] } },
      { v: 1, stats: { ...stats(1, 1), dist: [0, 0, 0, 0, 0, 0, -1] } },
      { v: 1, stats: { ...stats(1, 1), last: 7 } },
      { v: 1, stats: { ...stats(1, 1), last: -2 } },
      { v: 1, stats: { ...stats(1, 1), played: -1 } },
      { v: 1, stats: { ...stats(1, 1), won: 2 ** 53 } },
      { v: 1, stats: "x" },
    ];
    for (const progress of bad) expect(await put(progress)).toEqual(fail(400, "INVALID"));
    expect(await call("PUT", "/api/account/progress", `{"progress":{"v":1,"pad":"${"x".repeat(96_000)}"}}`, token)).toEqual(fail(413, "TOO_LARGE"));
    expect(await call("PUT", "/api/account/progress", "nope", token)).toEqual(fail(400, "INVALID_JSON"));
    // Nothing invalid was saved.
    expect(Object.keys((await call("GET", "/api/account/progress", undefined, token)).json.progress.days)).toEqual([today, tomorrow]);
  });

  test("merge keeps the newest 400 days, and drops unknown keys", () => {
    const empty: Progress = { v: 1, stats: null, days: {} };
    const days: Record<string, unknown> = {};
    for (let i = 0; i < 450; i++) days[new Date(start - i * DAY).toISOString().slice(0, 10)] = { ...day(i), extra: true };
    const merged = mergeProgress(empty, validateProgress({ v: 1, days, other: 1 }, start));
    const kept = Object.keys(merged.days);
    expect(kept).toHaveLength(400);
    expect(kept.at(-1)).toBe(new Date(start).toISOString().slice(0, 10));
    expect(kept[0]).toBe(new Date(start - 399 * DAY).toISOString().slice(0, 10));
    expect(merged.days[kept[0]]).toEqual(day(399));
    expect(Object.keys(merged)).toEqual(["v", "stats", "days"]);
  });
});

describe("storage", () => {
  // The Durable Object's sql.exec, imitated on bun:sqlite: synchronous, `?`
  // bindings as extra arguments, and a cursor read with toArray(). (The real
  // one runs only on Cloudflare's runtime.)
  test("the whole flow works through the Durable Object adapter", async () => {
    const raw = new Database(":memory:");
    const db = doSql({
      exec: (query: string, ...bindings: any[]) => {
        const rows = raw.query(query).all(...bindings);
        return { toArray: () => rows };
      },
    });
    await migrate(db);
    await migrate(db); // safe to repeat on every wake
    const clock = { now: start };
    const sent: { code: string }[] = [];
    const auth = new AuthApi(db, { secret, now: () => clock.now, sendCode: async (m) => void sent.push(m) });
    const post = (path: string, body: unknown, token?: string, method = "POST") =>
      auth.handle(new Request(`http://localhost${path}`, { method, body: body === undefined ? undefined : JSON.stringify(body), headers: token ? { Authorization: `Bearer ${token}` } : {} }), "ip");
    await post("/api/auth/email/code", { email: "a@b.co" });
    const { token } = (await (await post("/api/auth/email/verify", { email: "a@b.co", code: sent[0].code })).json()) as any;
    expect((await post("/api/me", undefined, token, "GET")).status).toBe(200);
    expect((await post("/api/account/progress", { progress: { v: 1, stats: null, days: {} } }, token, "PUT")).status).toBe(200);
    await auth.sweep();
    expect((await post("/api/me", undefined, token, "DELETE")).status).toBe(204);
    expect(raw.query("SELECT count(*) AS n FROM users").get()).toEqual({ n: 0 });
  });

  test("sweep clears only what has expired", async () => {
    const { auth, call, db, clock } = setup();
    await call("POST", "/api/auth/email/code", { email: "a@b.co" });
    await auth.sweep();
    expect(await db.all("SELECT email FROM email_codes")).toHaveLength(1);
    expect(await db.all("SELECT key FROM auth_rate")).toHaveLength(2);
    clock.now += 600_000;
    await auth.sweep();
    expect(await db.all("SELECT email FROM email_codes")).toEqual([]);
    expect(await db.all("SELECT key FROM auth_rate")).toEqual([]);
  });
});

describe("the Bun server", () => {
  test("account routes and game routes live side by side", async () => {
    const { createServer } = await import("../server");
    const app = createServer({ port: 0 });
    const base = `http://localhost:${app.server.port}`;
    try {
      expect(await (await fetch(`${base}/api/me`)).json()).toMatchObject({ code: "SIGNED_OUT" });
      const sent = await (await fetch(`${base}/api/auth/email/code`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "a@b.co" }) })).json() as any;
      expect(sent.devCode).toMatch(/^\d{6}$/);
      const google = await fetch(`${base}/api/auth/google?challenge=${"a".repeat(64)}`, { redirect: "manual" });
      expect(google.headers.get("location")).toMatch(process.env.GOOGLE_CLIENT_ID ? /^https:\/\/accounts\.google\.com\// : /^guesswork:\/\/signin\?error=unavailable$/);
      expect(await (await fetch(`${base}/api/health`)).json()).toMatchObject({ ok: true });
    } finally {
      app.server.stop(true);
    }
  });
});
