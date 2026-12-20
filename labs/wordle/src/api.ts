// The game's server logic, shared by the Bun server (server.ts, local
// development) and the Cloudflare Durable Object (worker.ts, production).
// It handles every /api route and every live-connection message. Each host
// only supplies how to reach the open WebSockets for a room.
import { GameError, GameManager, type WordBank } from "./engine";

/** What a host gives the API: a way to message the sockets in a room. */
export interface SocketHub {
  /** Calls `send` once for every open socket in the room, with its player token. */
  eachSocket(code: string, fn: (token: string, send: (payload: string) => void) => void): void;
}

export interface ApiOptions {
  runtime: string;
  /** Extra fields for /api/server-info (port, LAN addresses in development). */
  serverInfo?: () => Record<string, unknown>;
}

// Live presence: each open tab checks in every minute with a random id.
// Only the id and a timestamp are kept, for a little over two minutes.
const PRESENCE_TTL_MS = 130_000;
const PRESENCE_MAX = 50_000;

// Random matches: a first-come queue of people waiting for an opponent.
type MatchResult = { code: string; playerToken: string; playerId: string; opponent: string };
type MatchTicket = { id: string; name: string; seen: number; result?: MatchResult };
const MATCH_STALE_MS = 10_000;
const MATCH_RESULT_TTL_MS = 60_000;
const MATCH_MAX = 1_000;

// Abuse limits. Generous for real play (a whole Thread is about 40 requests),
// tight enough that one script can't exhaust memory or the free quota.
const MAX_ROOMS = 3_000;
const LIMITS = {
  create: { max: 30, windowMs: 10 * 60_000 }, // new rooms
  api: { max: 600, windowMs: 60_000 }, // everything else under /api
} as const;

const ALLOWED_REACTIONS = new Set(["👏", "🔥", "🤔", "💡", "🎉", "😅"]);

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export function errorResponse(err: unknown): Response {
  if (err instanceof GameError) {
    return jsonResponse({ error: err.message, code: err.code }, err.status);
  }
  console.error(err);
  return jsonResponse({ error: "Something went wrong", code: "INTERNAL" }, 500);
}

async function readJsonBody<T = Record<string, unknown>>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new GameError("Invalid JSON request body", 400, "INVALID_JSON");
  }
}

function extractToken(req: Request, body?: Record<string, unknown>): string | undefined {
  const headerToken = req.headers.get("x-player-token");
  if (headerToken) return headerToken;
  if (body && typeof body.playerToken === "string") return body.playerToken;
  return undefined;
}

export class GameApi {
  readonly manager: GameManager;
  /** Room codes changed since the host last saved; the host clears it. */
  readonly dirty = new Set<string>();
  private presence = new Map<string, number>();
  private matchQueue = new Map<string, MatchTicket>();
  private hits = new Map<string, { count: number; reset: number }>();

  constructor(
    readonly bank: WordBank,
    private hub: SocketHub,
    private opts: ApiOptions,
  ) {
    this.manager = new GameManager(bank);
  }

  /** Sends every socket in the room its view of the room. */
  broadcastRoom(code: string, extra?: Record<string, unknown>) {
    const room = this.manager.getRoom(code);
    this.dirty.add(room.code);
    if (!room.insiderMode) {
      const payload = JSON.stringify({ type: "room_state", room: this.manager.toPublicState(room), ...(extra ?? {}) });
      this.hub.eachSocket(room.code, (_token, send) => send(payload));
      return;
    }
    // The Insider: each socket gets its own view, so only the Insider's
    // device ever receives the word.
    this.hub.eachSocket(room.code, (token, send) =>
      send(JSON.stringify({ type: "room_state", room: this.manager.toPublicState(room, token), ...(extra ?? {}) })),
    );
  }

  /** Runs every room's turn clock forward and tells the players. */
  tickClocks(now = Date.now()): number {
    const changed = this.manager.tickClocks(now);
    for (const code of changed) {
      try { this.broadcastRoom(code); } catch { /* room gone */ }
    }
    return changed.length;
  }

  private overLimit(ip: string, bucket: keyof typeof LIMITS): boolean {
    const { max, windowMs } = LIMITS[bucket];
    const key = `${bucket}:${ip}`;
    const now = Date.now();
    const entry = this.hits.get(key);
    if (!entry || now > entry.reset) {
      if (this.hits.size > 50_000) for (const [k, v] of this.hits) if (now > v.reset) this.hits.delete(k);
      this.hits.set(key, { count: 1, reset: now + windowMs });
      return false;
    }
    entry.count += 1;
    return entry.count > max;
  }

  private onlineCount(now = Date.now()): number {
    for (const [key, seen] of this.presence) if (now - seen > PRESENCE_TTL_MS) this.presence.delete(key);
    return Math.max(1, this.presence.size);
  }

  /** Handles one /api request. `ip` is the visitor's address, for limits. */
  async handle(req: Request, ip: string): Promise<Response> {
    const url = new URL(req.url);
    const pathname = url.pathname;
    const creating = req.method === "POST" && pathname === "/api/rooms";
    if (this.overLimit(ip, "api") || (creating && this.overLimit(ip, "create"))) {
      return jsonResponse({ error: "Too many requests. Give it a minute and try again.", code: "RATE_LIMITED" }, 429);
    }
    if (creating && this.manager.roomCount >= MAX_ROOMS) {
      return jsonResponse({ error: "Guesswork is very busy right now. Try again in a few minutes.", code: "BUSY" }, 503);
    }
    const manager = this.manager;
    // Clocks move on every request too, so nothing waits on a timer firing.
    this.tickClocks();
    try {
      if (req.method === "GET" && pathname === "/api/health") {
        return jsonResponse({ ok: true, runtime: this.opts.runtime });
      }

      if (req.method === "GET" && pathname === "/api/server-info") {
        const puzzleCounts: Record<string, number> = {};
        for (const len of [4, 5, 6, 7, 8]) puzzleCounts[String(len)] = this.bank.puzzles[String(len)]?.length ?? 0;
        return jsonResponse({ lanIps: [], ...(this.opts.serverInfo?.() ?? {}), puzzleCounts });
      }

      if (req.method === "POST" && pathname === "/api/presence") {
        const body = await readJsonBody<{ id?: string }>(req);
        const id = typeof body?.id === "string" && /^[a-z0-9-]{8,64}$/i.test(body.id) ? body.id : null;
        const now = Date.now();
        const online = this.onlineCount(now);
        if (id && (this.presence.has(id) || this.presence.size < PRESENCE_MAX)) this.presence.set(id, now);
        return jsonResponse({ online: Math.max(online, this.presence.size) });
      }

      // Progress backup without accounts: the client's own streak data is
      // echoed back as a long-lived, server-set cookie. Browsers keep these
      // far longer than script storage, and the server stores nothing.
      if (pathname === "/api/keep") {
        if (req.method === "GET") {
          const raw = (req.headers.get("cookie") || "").split(/;\s*/).find((c) => c.startsWith("gw_keep="));
          let data: string | null = null;
          try { data = raw ? decodeURIComponent(raw.slice("gw_keep=".length)) : null; } catch { data = null; }
          return jsonResponse({ data });
        }
        if (req.method === "POST") {
          const body = await readJsonBody<{ data?: string }>(req);
          const data = typeof body?.data === "string" ? body.data : "";
          if (data.length > 3600) throw new GameError("Too much to keep", 413, "KEEP_TOO_LARGE");
          try { JSON.parse(data); } catch { throw new GameError("Invalid data", 400, "KEEP_INVALID"); }
          const secure = url.protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
          const res = jsonResponse({ ok: true });
          res.headers.append("Set-Cookie", `gw_keep=${encodeURIComponent(data)}; Path=/; Max-Age=34560000; SameSite=Lax; HttpOnly${secure ? "; Secure" : ""}`);
          return res;
        }
      }

      if (req.method === "POST" && (pathname === "/api/match" || pathname === "/api/match/cancel")) {
        const body = await readJsonBody<{ name?: string; ticket?: string }>(req);
        const now = Date.now();
        for (const [key, t] of this.matchQueue) {
          if (now - t.seen > (t.result ? MATCH_RESULT_TTL_MS : MATCH_STALE_MS)) this.matchQueue.delete(key);
        }
        const online = this.onlineCount(now);
        const ticketId = typeof body?.ticket === "string" ? body.ticket : null;

        if (pathname === "/api/match/cancel") {
          if (ticketId) this.matchQueue.delete(ticketId);
          return jsonResponse({ status: "cancelled" });
        }

        const mine = ticketId ? this.matchQueue.get(ticketId) : undefined;
        if (mine) {
          mine.seen = now;
          if (mine.result) {
            this.matchQueue.delete(mine.id);
            return jsonResponse({ status: "matched", ...mine.result });
          }
          return jsonResponse({ status: "waiting", ticket: mine.id, online });
        }

        const name = typeof body?.name === "string" && body.name.trim() ? body.name.trim().slice(0, 20) : "Player";
        const opponent = [...this.matchQueue.values()].find((t) => !t.result);
        if (opponent) {
          // Pair them: the one who waited hosts, the newcomer joins.
          const created = manager.createRoom({
            mode: "online", maxPlayers: 2, player1Name: opponent.name, wordLength: 5, progressiveMode: true,
          });
          const joined = manager.joinRoom(created.room.code, { playerName: name });
          opponent.result = { code: created.room.code, playerToken: created.playerToken, playerId: created.playerId, opponent: name };
          opponent.seen = now;
          this.broadcastRoom(created.room.code);
          return jsonResponse({
            status: "matched",
            code: created.room.code,
            playerToken: joined.playerToken,
            playerId: joined.playerId,
            opponent: opponent.name,
          });
        }
        if (this.matchQueue.size >= MATCH_MAX) throw new GameError("Matchmaking is busy, try again shortly", 503, "MATCH_BUSY");
        const id = crypto.randomUUID();
        this.matchQueue.set(id, { id, name, seen: now });
        return jsonResponse({ status: "waiting", ticket: id, online });
      }

      if (req.method === "POST" && pathname === "/api/rooms") {
        const body = await readJsonBody<Parameters<GameManager["createRoom"]>[0]>(req);
        const created = manager.createRoom(body);
        this.dirty.add(created.room.code);
        return jsonResponse(
          { room: manager.toPublicState(created.room, created.playerToken), playerToken: created.playerToken, playerId: created.playerId },
          201,
        );
      }

      const roomMatch = pathname.match(/^\/api\/rooms\/([A-Za-z0-9]+)(?:\/([a-z]+))?$/);
      if (roomMatch) {
        const code = roomMatch[1].toUpperCase();
        const action = roomMatch[2] ?? "";

        if (req.method === "GET" && action === "") {
          return jsonResponse({ room: manager.toPublicState(manager.getRoom(code), extractToken(req)) });
        }
        if (req.method === "POST" && action === "join") {
          const body = await readJsonBody<{ playerName?: string; playerToken?: string }>(req);
          const joined = manager.joinRoom(code, { playerName: body.playerName, playerToken: extractToken(req, body) });
          manager.maybeStartInsider(code);
          this.broadcastRoom(code);
          return jsonResponse({ room: manager.toPublicState(joined.room, joined.playerToken), playerToken: joined.playerToken, playerId: joined.playerId });
        }
        if (req.method === "POST" && action === "rename") {
          const body = await readJsonBody<{ name?: string; playerId?: string; playerToken?: string }>(req);
          const room = manager.renamePlayer(code, extractToken(req, body) ?? "", body.name ?? "", body.playerId);
          this.broadcastRoom(code);
          return jsonResponse({ room: manager.toPublicState(room, extractToken(req)) });
        }
        if (req.method === "POST" && action === "guess") {
          const body = await readJsonBody<{ word?: string; playerToken?: string }>(req);
          const result = manager.submitGuess(code, { word: body.word ?? "", playerToken: extractToken(req, body) });
          this.broadcastRoom(code, { lastGuessId: result.guess.id });
          return jsonResponse({ room: manager.toPublicState(result.room, extractToken(req)), guess: result.guess });
        }
        if (req.method === "POST" && action === "hint") {
          const body = await readJsonBody<{ playerToken?: string }>(req).catch(() => ({}));
          const room = manager.revealHint(code, extractToken(req, body));
          this.broadcastRoom(code);
          return jsonResponse({ room: manager.toPublicState(room, extractToken(req)) });
        }
        if (req.method === "POST" && action === "vote") {
          const body = await readJsonBody<{ suspectId?: string; playerToken?: string }>(req);
          const room = manager.submitInsiderVote(code, { suspectId: body.suspectId ?? "", playerToken: extractToken(req, body) });
          this.broadcastRoom(code);
          return jsonResponse({ room: manager.toPublicState(room, extractToken(req, body)) });
        }
        if (req.method === "POST" && action === "theme") {
          const body = await readJsonBody<{ theme?: string; playerId?: string; playerToken?: string }>(req);
          const room = manager.submitThemePick(code, { theme: body.theme ?? "", playerId: body.playerId, playerToken: extractToken(req, body) });
          this.broadcastRoom(code);
          return jsonResponse({ room: manager.toPublicState(room, extractToken(req)) });
        }
        if (req.method === "POST" && action === "giveup") {
          const body = await readJsonBody<{ playerToken?: string }>(req).catch(() => ({}));
          const room = manager.giveUpRound(code, extractToken(req, body));
          this.broadcastRoom(code);
          return jsonResponse({ room: manager.toPublicState(room, extractToken(req)) });
        }
        if (req.method === "POST" && action === "settings") {
          const body = await readJsonBody<{ wordLength?: number; progressiveMode?: boolean; hardMode?: boolean; turnTimer?: boolean; startClue?: boolean; playerToken?: string }>(req);
          const room = manager.updateSettings(code, {
            playerToken: extractToken(req, body),
            wordLength: body.wordLength,
            progressiveMode: body.progressiveMode,
            hardMode: body.hardMode,
            turnTimer: body.turnTimer,
            startClue: body.startClue,
          });
          this.broadcastRoom(code);
          return jsonResponse({ room: manager.toPublicState(room, extractToken(req)) });
        }
        if (req.method === "POST" && (action === "pause" || action === "resume" || action === "skip" || action === "back")) {
          const body = await readJsonBody<{ playerToken?: string }>(req).catch(() => ({}));
          const token = extractToken(req, body as Record<string, unknown>);
          const room = action === "pause" ? manager.pauseGame(code, token)
            : action === "resume" ? manager.resumeGame(code, token)
            : action === "skip" ? manager.skipTurn(code, token)
            : manager.markBack(code, token);
          this.broadcastRoom(code);
          return jsonResponse({ room: manager.toPublicState(room, token) });
        }
        if (req.method === "POST" && action === "next") {
          const body = await readJsonBody<{ wordLength?: number; playerToken?: string }>(req).catch(() => ({}));
          const room = manager.startNextRound(code, {
            playerToken: extractToken(req, body),
            wordLength: (body as { wordLength?: number }).wordLength,
          });
          this.broadcastRoom(code);
          return jsonResponse({ room: manager.toPublicState(room, extractToken(req)) });
        }
      }

      return jsonResponse({ error: "API route not found", code: "NOT_FOUND" }, 404);
    } catch (err) {
      return errorResponse(err);
    }
  }

  // ---------- Live connections ----------

  /** Checks a WebSocket request. Returns the room code and player id, or an error. */
  checkSocket(code: string, token: string): { code: string; playerId: string } | Response {
    try {
      const room = this.manager.getRoom(code.trim().toUpperCase());
      const player = room.players.find((p) => p.token === token);
      return { code: room.code, playerId: player?.id ?? "spectator" };
    } catch (err) {
      return errorResponse(err);
    }
  }

  /** A socket connected: returns the payload to send it, then updates everyone. */
  socketOpened(code: string, token: string): string | null {
    try {
      if (token) this.manager.setPlayerConnection(code, token, true);
      const room = this.manager.getRoom(code);
      const first = JSON.stringify({ type: "room_state", room: this.manager.toPublicState(room, token) });
      this.broadcastRoom(code);
      return first;
    } catch {
      return null;
    }
  }

  /**
   * A message from a socket. Returns what to send and whether the sender is
   * left out (typing dots go to the others only).
   */
  socketMessage(code: string, token: string, playerId: string, raw: string): { payload: string; skipSender: boolean } | null {
    try {
      const msg = JSON.parse(raw) as { type?: string; count?: number; emoji?: string; away?: boolean };
      const room = this.manager.getRoom(code);
      const player = room.players.find((p) => p.token === token);
      if (!player) return null;
      if (msg.type === "presence" && typeof msg.away === "boolean") {
        // Everyone gets the new state, and only when something changed.
        if (this.manager.setPlayerAway(code, token, msg.away)) this.broadcastRoom(code);
        return null;
      }
      if (msg.type === "typing" && typeof msg.count === "number") {
        const count = Math.max(0, Math.min(room.wordLength, Math.floor(msg.count)));
        return { payload: JSON.stringify({ type: "typing", playerId, playerName: player.name, count }), skipSender: true };
      }
      if (msg.type === "reaction" && typeof msg.emoji === "string" && ALLOWED_REACTIONS.has(msg.emoji)) {
        return {
          payload: JSON.stringify({ type: "reaction", playerId, playerName: player.name, emoji: msg.emoji, timestamp: Date.now() }),
          skipSender: false,
        };
      }
    } catch {
      // Ignore malformed messages.
    }
    return null;
  }

  /** A socket closed. `stillOpen` says whether this player has another open socket. */
  socketClosed(code: string, token: string, stillOpen: boolean) {
    if (!token || stillOpen) return;
    try {
      this.manager.setPlayerConnection(code, token, false);
      this.broadcastRoom(code);
    } catch {
      // The room is gone; nothing to update.
    }
  }
}
