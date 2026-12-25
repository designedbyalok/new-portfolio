// Guesswork on Cloudflare (free plan). Static files are served straight from
// Workers static assets; only /api/* and /ws reach code. All game traffic goes
// to one Durable Object, which runs the same GameApi as the Bun server and
// saves every changed room to its SQLite storage before replying, so a
// restart, a deploy, or the object sleeping never loses a game.
import { DurableObject } from "cloudflare:workers";
import { GameApi, errorResponse } from "./src/api";
import { AuthApi } from "./src/auth";
import { doSql, migrate } from "./src/db";
import { randomSecret } from "./src/session";
import { buildWordBank, type PuzzleEntry } from "./src/engine";
import puzzles from "./data/puzzles.json";
import dictionary from "./data/dictionary.json";

interface Env {
  GAME: DurableObjectNamespace<GameServer>;
  ASSETS: Fetcher;
  // Accounts. All optional secrets (`wrangler secret put`); see the README.
  SESSION_SECRET?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  RESEND_API_KEY?: string;
  /** "1" in .dev.vars only: return sign-in codes instead of emailing them. */
  AUTH_DEV_CODES?: string;
}

interface SocketInfo {
  code: string;
  token: string;
  playerId: string;
}

const ROOM_IDLE_MS = 6 * 60 * 60 * 1000;
const SWEEP_EVERY_MS = 30 * 60 * 1000;

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(req.url);
    if (pathname === "/ws" || pathname.startsWith("/api/")) {
      return env.GAME.get(env.GAME.idFromName("guesswork")).fetch(req);
    }
    return env.ASSETS.fetch(req);
  },
} satisfies ExportedHandler<Env>;

export class GameServer extends DurableObject<Env> {
  private api: GameApi;
  // Accounts live in this object's SQLite tables, beside the room:* keys.
  private auth!: AuthApi;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const bank = buildWordBank(puzzles as Record<string, PuzzleEntry[]>, dictionary as Record<string, string[]>);
    this.api = new GameApi(
      bank,
      {
        eachSocket: (code, fn) => {
          for (const ws of this.ctx.getWebSockets(code)) {
            const info = ws.deserializeAttachment() as SocketInfo | null;
            if (!info) continue;
            fn(info.token, (payload) => {
              try { ws.send(payload); } catch { /* closing */ }
            });
          }
        },
      },
      { runtime: "cloudflare" },
    );

    // Load saved rooms before handling anything. This also runs when the
    // object wakes from hibernation, so state always comes from storage.
    ctx.blockConcurrencyWhile(async () => {
      const stored = await ctx.storage.list<string>({ prefix: "room:" });
      const rooms = [...stored.values()].map((v) => {
        try { return JSON.parse(v); } catch { return null; }
      }).filter(Boolean);
      this.api.manager.importRooms(rooms);
      for (const ws of ctx.getWebSockets()) {
        const info = ws.deserializeAttachment() as SocketInfo | null;
        if (!info?.token) continue;
        try { this.api.manager.setPlayerConnection(info.code, info.token, true); } catch { /* room gone */ }
      }
      // Accounts: make the tables, then use the configured session secret or
      // one made here once and kept, so sign-in works with no setup.
      const db = doSql(ctx.storage.sql);
      await migrate(db);
      let secret = env.SESSION_SECRET || (await ctx.storage.get<string>("auth:secret"));
      if (!secret) {
        secret = randomSecret();
        await ctx.storage.put("auth:secret", secret);
      }
      this.auth = new AuthApi(db, {
        secret,
        googleClientId: env.GOOGLE_CLIENT_ID,
        googleClientSecret: env.GOOGLE_CLIENT_SECRET,
        resendApiKey: env.RESEND_API_KEY,
        devCodes: env.AUTH_DEV_CODES === "1",
      });
      this.nextSweep = ((await ctx.storage.get<number>("nextSweep")) ?? 0) || Date.now() + SWEEP_EVERY_MS;
      await this.scheduleAlarm();
    });
  }

  private nextSweep = 0;

  /**
   * One alarm covers both jobs: the soonest turn that runs out (or offline
   * pause) and the half-hourly sweep. An alarm only fires when it's needed,
   * so idle rooms cost nothing.
   */
  private async scheduleAlarm() {
    const clock = this.api.manager.nextClockEvent();
    const at = Math.min(this.nextSweep, clock ?? Infinity);
    const current = await this.ctx.storage.getAlarm();
    if (current === null || Math.abs(current - at) > 250) await this.ctx.storage.setAlarm(at);
  }

  /** Saves every room changed by the last request, and re-arms the alarm. */
  private async flush() {
    await this.scheduleAlarm();
    if (this.api.dirty.size === 0) return;
    const codes = [...this.api.dirty];
    this.api.dirty.clear();
    for (const code of codes) {
      const data = this.api.manager.exportRoom(code);
      if (data) await this.ctx.storage.put(`room:${code}`, JSON.stringify(data));
      else await this.ctx.storage.delete(`room:${code}`);
    }
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    try {
      if (url.pathname === "/ws") {
        if (req.headers.get("Upgrade") !== "websocket") return new Response("Expected a WebSocket", { status: 426 });
        const token = url.searchParams.get("token") ?? "";
        const checked = this.api.checkSocket(url.searchParams.get("room") ?? "", token);
        if (checked instanceof Response) return checked;
        const { 0: client, 1: server } = new WebSocketPair();
        // Hibernatable: idle sockets cost nothing and survive the object sleeping.
        this.ctx.acceptWebSocket(server, [checked.code]);
        server.serializeAttachment({ code: checked.code, token, playerId: checked.playerId } satisfies SocketInfo);
        const first = this.api.socketOpened(checked.code, token);
        if (first) server.send(first);
        await this.flush();
        return new Response(null, { status: 101, webSocket: client });
      }
      const ip = req.headers.get("cf-connecting-ip") || "unknown";
      // Account routes change no rooms, so there is nothing to flush.
      if (this.auth.handles(url.pathname)) return await this.auth.handle(req, ip);
      const res = await this.api.handle(req, ip);
      await this.flush();
      return res;
    } catch (err) {
      return errorResponse(err);
    }
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    const info = ws.deserializeAttachment() as SocketInfo | null;
    if (!info) return;
    const raw = typeof message === "string" ? message : new TextDecoder().decode(message);
    const out = this.api.socketMessage(info.code, info.token, info.playerId, raw);
    if (!out) {
      // Presence changes are saved, and can move the next clock event.
      if (this.api.dirty.size > 0) await this.flush();
      return;
    }
    for (const other of this.ctx.getWebSockets(info.code)) {
      if (out.skipSender && other === ws) continue;
      try { other.send(out.payload); } catch { /* closing */ }
    }
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string) {
    await this.closed(ws);
    try { ws.close(code, reason); } catch { /* already closed */ }
  }

  async webSocketError(ws: WebSocket) {
    await this.closed(ws);
  }

  private async closed(ws: WebSocket) {
    const info = ws.deserializeAttachment() as SocketInfo | null;
    if (!info) return;
    const stillOpen = this.ctx.getWebSockets(info.code).some((other) => {
      if (other === ws) return false;
      return (other.deserializeAttachment() as SocketInfo | null)?.token === info.token;
    });
    this.api.socketClosed(info.code, info.token, stillOpen);
    await this.flush();
  }

  /** Turn clocks, and every 30 minutes a sweep of rooms idle for six hours. */
  async alarm() {
    this.api.tickClocks();
    if (Date.now() >= this.nextSweep) {
      this.api.manager.sweepStaleRooms(ROOM_IDLE_MS);
      const live = new Set(this.api.manager.roomCodes());
      const stored = await this.ctx.storage.list({ prefix: "room:" });
      for (const key of stored.keys()) {
        if (!live.has(key.slice("room:".length))) await this.ctx.storage.delete(key);
      }
      await this.auth.sweep();
      this.nextSweep = Date.now() + SWEEP_EVERY_MS;
      await this.ctx.storage.put("nextSweep", this.nextSweep);
    }
    await this.flush();
  }
}
