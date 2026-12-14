import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { ServerWebSocket } from "bun";
import { GameError, GameManager, loadWordBank, type WordBank } from "./src/engine";

const presence = new Map<string, number>();
const PRESENCE_TTL_MS = 70_000;
const PRESENCE_MAX = 50_000;

// Random matches: a first-come queue of people waiting for an opponent.
// A waiting ticket polls every ~1.5s; one that stops polling is dropped.
type MatchResult = { code: string; playerToken: string; playerId: string; opponent: string };
type MatchTicket = { id: string; name: string; seen: number; result?: MatchResult };
const matchQueue = new Map<string, MatchTicket>();
const MATCH_STALE_MS = 8_000;
const MATCH_RESULT_TTL_MS = 60_000;
const MATCH_MAX = 1_000;

// Abuse limits. Generous for real play (a whole Thread is about 40 requests),
// tight enough that one script can't fill the server's memory.
const MAX_ROOMS = 3_000;
const LIMITS: Record<string, { max: number; windowMs: number }> = {
  create: { max: 30, windowMs: 10 * 60_000 }, // new rooms
  api: { max: 600, windowMs: 60_000 }, // everything else under /api
};
const hits = new Map<string, { count: number; reset: number }>();

/** True if this client is over its limit for the bucket. */
function overLimit(ip: string, bucket: keyof typeof LIMITS): boolean {
  const { max, windowMs } = LIMITS[bucket];
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now > entry.reset) {
    if (hits.size > 50_000) for (const [k, v] of hits) if (now > v.reset) hits.delete(k);
    hits.set(key, { count: 1, reset: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > max;
}

interface WsData {
  roomCode: string;
  playerToken: string;
  playerId: string;
}

function getLanIps(): string[] {
  const ips: string[] = [];
  const nets = os.networkInterfaces();
  for (const entries of Object.values(nets)) {
    if (!entries) continue;
    for (const net of entries) {
      if (net.family === "IPv4" && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  return ips;
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function errorResponse(err: unknown): Response {
  if (err instanceof GameError) {
    return jsonResponse({ error: err.message, code: err.code }, err.status);
  }
  console.error("[server error]", err);
  return jsonResponse({ error: "Internal server error", code: "INTERNAL_ERROR" }, 500);
}

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
};

const IS_PROD = process.env.NODE_ENV === "production";
// Paths are resolved from this file, not the working directory, so the server
// and its tests work whether they are started here or from the repo root.
const APP_DIR = import.meta.dir;
const DIALKIT_DIR = path.join(APP_DIR, "node_modules", "dialkit", "dist", "vanilla");
const ROOM_IDLE_MS = 6 * 60 * 60 * 1000;

const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

const ALLOWED_REACTIONS = new Set(["👏", "🔥", "🤔", "💡", "🎉", "😅"]);

export function createServer(opts?: { port?: number; bank?: WordBank; publicDir?: string }) {
  const bank = opts?.bank ?? loadWordBank();
  const manager = new GameManager(bank);
  const publicDir = opts?.publicDir ?? path.join(APP_DIR, "public");

  // Track active WebSocket connections per room & token so refreshes don't flicker offline
  const tokenSockets = new Map<string, Set<ServerWebSocket<WsData>>>();

  // Rooms live in memory; sweep idle ones so a long-running deploy doesn't grow forever.
  const sweeper = setInterval(() => manager.sweepStaleRooms(ROOM_IDLE_MS), 15 * 60 * 1000);

  // Rooms live in memory. With DATA_DIR set (a Fly volume in production),
  // they're saved to disk every few seconds and on shutdown, and loaded back
  // on start, so a restart or a deploy doesn't end games in progress.
  const dataDir = process.env.DATA_DIR;
  let saveRooms = () => {};
  if (dataDir && !opts?.bank) {
    const file = path.join(dataDir, "rooms.json");
    try {
      const restored = manager.importRooms(JSON.parse(fs.readFileSync(file, "utf8")));
      manager.sweepStaleRooms(ROOM_IDLE_MS);
      console.log(`Restored ${restored} room(s) from ${file}`);
    } catch { /* first start, or nothing saved yet */ }
    let last = "";
    saveRooms = () => {
      try {
        const json = JSON.stringify(manager.exportRooms());
        if (json === last) return;
        fs.mkdirSync(dataDir, { recursive: true });
        fs.writeFileSync(`${file}.tmp`, json);
        fs.renameSync(`${file}.tmp`, file);
        last = json;
      } catch (err) {
        console.error("Couldn't save rooms:", err);
      }
    };
    setInterval(saveRooms, 5_000);
    for (const sig of ["SIGTERM", "SIGINT"] as const) {
      process.on(sig, () => { saveRooms(); process.exit(0); });
    }
  }
  sweeper.unref?.();

  let server: ReturnType<typeof Bun.serve<WsData>>;

  function broadcastRoom(code: string, extraEvent?: Record<string, unknown>) {
    const room = manager.getRoom(code);
    if (!room.insiderMode) {
      const payload = JSON.stringify({ type: "room_state", room: manager.toPublicState(room), ...(extraEvent ?? {}) });
      server.publish(`room:${room.code}`, payload);
      return;
    }
    // The Insider: each socket gets its own view, so only the Insider's
    // device ever receives the word.
    for (const [key, sockets] of tokenSockets) {
      if (!key.startsWith(`${room.code}:`)) continue;
      const token = key.slice(room.code.length + 1);
      const payload = JSON.stringify({ type: "room_state", room: manager.toPublicState(room, token), ...(extraEvent ?? {}) });
      for (const ws of sockets) ws.send(payload);
    }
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

  server = Bun.serve<WsData>({
    port: opts?.port ?? Number(process.env.PORT || 3000),
    async fetch(req, srv) {
      const url = new URL(req.url);
      const pathname = url.pathname;

      // WebSocket upgrade for live room updates
      if (pathname === "/ws") {
        const code = (url.searchParams.get("room") ?? "").trim().toUpperCase();
        const token = url.searchParams.get("token") ?? "";
        try {
          const room = manager.getRoom(code);
          const player = room.players.find((p) => p.token === token);
          const playerId = player?.id ?? "spectator";
          const upgraded = srv.upgrade(req, {
            data: {
              roomCode: room.code,
              playerToken: token,
              playerId,
            },
          });
          if (upgraded) return undefined;
          return new Response("WebSocket upgrade failed", { status: 400 });
        } catch (err) {
          return errorResponse(err);
        }
      }

      // API Routes
      if (pathname.startsWith("/api/")) {
        // Fly puts the visitor's address in Fly-Client-IP.
        const ip = req.headers.get("fly-client-ip") || srv.requestIP(req)?.address || "local";
        const creating = req.method === "POST" && pathname === "/api/rooms";
        if (overLimit(ip, "api") || (creating && overLimit(ip, "create"))) {
          return jsonResponse({ error: "Too many requests. Give it a minute and try again.", code: "RATE_LIMITED" }, 429);
        }
        if (creating && manager.roomCount >= MAX_ROOMS) {
          return jsonResponse({ error: "Guesswork is very busy right now. Try again in a few minutes.", code: "BUSY" }, 503);
        }
        try {
          if (req.method === "GET" && pathname === "/api/health") {
            return jsonResponse({ ok: true, runtime: "bun", version: Bun.version });
          }

          if (req.method === "GET" && pathname === "/api/server-info") {
            const puzzleCounts: Record<string, number> = {};
            for (const len of [4, 5, 6, 7, 8]) {
              puzzleCounts[String(len)] = bank.puzzles[String(len)]?.length ?? 0;
            }
            return jsonResponse({
              port: srv.port,
              lanIps: IS_PROD ? [] : getLanIps(),
              puzzleCounts,
            });
          }

          // Live presence: each open tab checks in every 30s with a random id.
          // Only the id and a timestamp are kept, and only for 70 seconds.
          if (req.method === "POST" && pathname === "/api/presence") {
            const body = await readJsonBody<{ id?: string }>(req);
            const id = typeof body?.id === "string" && /^[a-z0-9-]{8,64}$/i.test(body.id) ? body.id : null;
            const now = Date.now();
            for (const [key, seen] of presence) if (now - seen > PRESENCE_TTL_MS) presence.delete(key);
            if (id && (presence.has(id) || presence.size < PRESENCE_MAX)) presence.set(id, now);
            return jsonResponse({ online: Math.max(1, presence.size) });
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
              const cookie = `gw_keep=${encodeURIComponent(data)}; Path=/; Max-Age=34560000; SameSite=Lax; HttpOnly${secure ? "; Secure" : ""}`;
              const res = jsonResponse({ ok: true });
              res.headers.append("Set-Cookie", cookie);
              return res;
            }
          }

          if (req.method === "POST" && (pathname === "/api/match" || pathname === "/api/match/cancel")) {
            const body = await readJsonBody<{ name?: string; ticket?: string }>(req);
            const now = Date.now();
            for (const [key, t] of matchQueue) {
              const ttl = t.result ? MATCH_RESULT_TTL_MS : MATCH_STALE_MS;
              if (now - t.seen > ttl) matchQueue.delete(key);
            }
            for (const [key, seen] of presence) if (now - seen > PRESENCE_TTL_MS) presence.delete(key);
            const online = Math.max(1, presence.size);
            const ticketId = typeof body?.ticket === "string" ? body.ticket : null;

            if (pathname === "/api/match/cancel") {
              if (ticketId) matchQueue.delete(ticketId);
              return jsonResponse({ status: "cancelled" });
            }

            // A waiting player checking back in.
            const mine = ticketId ? matchQueue.get(ticketId) : undefined;
            if (mine) {
              mine.seen = now;
              if (mine.result) {
                matchQueue.delete(mine.id);
                return jsonResponse({ status: "matched", ...mine.result });
              }
              return jsonResponse({ status: "waiting", ticket: mine.id, online });
            }

            const name = typeof body?.name === "string" && body.name.trim() ? body.name.trim().slice(0, 20) : "Player";
            const opponent = [...matchQueue.values()].find((t) => !t.result);
            if (opponent) {
              // Pair them: the one who waited hosts, the newcomer joins.
              const created = manager.createRoom({
                mode: "online", maxPlayers: 2, player1Name: opponent.name, wordLength: 5, progressiveMode: true,
              });
              const joined = manager.joinRoom(created.room.code, { playerName: name });
              opponent.result = {
                code: created.room.code, playerToken: created.playerToken, playerId: created.playerId, opponent: name,
              };
              opponent.seen = now;
              broadcastRoom(created.room.code);
              return jsonResponse({
                status: "matched",
                code: created.room.code,
                playerToken: joined.playerToken,
                playerId: joined.playerId,
                opponent: opponent.name,
              });
            }
            if (matchQueue.size >= MATCH_MAX) throw new GameError("Matchmaking is busy, try again shortly", 503, "MATCH_BUSY");
            const id = crypto.randomUUID();
            matchQueue.set(id, { id, name, seen: now });
            return jsonResponse({ status: "waiting", ticket: id, online });
          }

          if (req.method === "POST" && pathname === "/api/rooms") {
            const body = await readJsonBody<{
              mode?: "online" | "local" | "solo";
              maxPlayers?: number;
              playerNames?: string[];
              player1Name?: string;
              player2Name?: string;
              wordLength?: number;
              progressiveMode?: boolean;
              hardMode?: boolean;
              threadMode?: boolean;
              insiderMode?: boolean;
              dailyDate?: string;
            }>(req);
            const created = manager.createRoom(body);
            return jsonResponse(
              {
                room: manager.toPublicState(created.room, created.playerToken),
                playerToken: created.playerToken,
                playerId: created.playerId,
              },
              201,
            );
          }

          const roomMatch = pathname.match(/^\/api\/rooms\/([A-Za-z0-9]+)(?:\/([a-z]+))?$/);
          if (roomMatch) {
            const code = roomMatch[1].toUpperCase();
            const action = roomMatch[2] ?? "";

            if (req.method === "GET" && action === "") {
              const room = manager.getRoom(code);
              return jsonResponse({ room: manager.toPublicState(room, extractToken(req)) });
            }

            if (req.method === "POST" && action === "join") {
              const body = await readJsonBody<{ playerName?: string; playerToken?: string }>(req);
              const joined = manager.joinRoom(code, {
                playerName: body.playerName,
                playerToken: extractToken(req, body),
              });
              manager.maybeStartInsider(code);
              broadcastRoom(code);
              return jsonResponse({
                room: manager.toPublicState(joined.room, joined.playerToken),
                playerToken: joined.playerToken,
                playerId: joined.playerId,
              });
            }

            if (req.method === "POST" && action === "rename") {
              const body = await readJsonBody<{ name?: string; playerId?: string; playerToken?: string }>(req);
              const token = extractToken(req, body) ?? "";
              const room = manager.renamePlayer(code, token, body.name ?? "", body.playerId);
              broadcastRoom(code);
              return jsonResponse({ room: manager.toPublicState(room, extractToken(req)) });
            }

            if (req.method === "POST" && action === "guess") {
              const body = await readJsonBody<{ word?: string; playerToken?: string }>(req);
              const result = manager.submitGuess(code, {
                word: body.word ?? "",
                playerToken: extractToken(req, body),
              });
              broadcastRoom(code, { lastGuessId: result.guess.id });
              return jsonResponse({
                room: manager.toPublicState(result.room, extractToken(req)),
                guess: result.guess,
              });
            }

            if (req.method === "POST" && action === "hint") {
              const body = await readJsonBody<{ playerToken?: string }>(req).catch(() => ({}));
              const room = manager.revealHint(code, extractToken(req, body));
              broadcastRoom(code);
              return jsonResponse({ room: manager.toPublicState(room, extractToken(req)) });
            }

            if (req.method === "POST" && action === "vote") {
              const body = await readJsonBody<{ suspectId?: string; playerToken?: string }>(req);
              const room = manager.submitInsiderVote(code, {
                suspectId: body.suspectId ?? "",
                playerToken: extractToken(req, body),
              });
              broadcastRoom(code);
              return jsonResponse({ room: manager.toPublicState(room, extractToken(req, body)) });
            }

            if (req.method === "POST" && action === "theme") {
              const body = await readJsonBody<{ theme?: string; playerId?: string; playerToken?: string }>(req);
              const room = manager.submitThemePick(code, {
                theme: body.theme ?? "",
                playerId: body.playerId,
                playerToken: extractToken(req, body),
              });
              broadcastRoom(code);
              return jsonResponse({ room: manager.toPublicState(room, extractToken(req)) });
            }

            if (req.method === "POST" && action === "giveup") {
              const body = await readJsonBody<{ playerToken?: string }>(req).catch(() => ({}));
              const room = manager.giveUpRound(code, extractToken(req, body));
              broadcastRoom(code);
              return jsonResponse({ room: manager.toPublicState(room, extractToken(req)) });
            }

            if (req.method === "POST" && action === "settings") {
              const body = await readJsonBody<{
                wordLength?: number;
                progressiveMode?: boolean;
                hardMode?: boolean;
                playerToken?: string;
              }>(req);
              const room = manager.updateSettings(code, {
                playerToken: extractToken(req, body),
                wordLength: body.wordLength,
                progressiveMode: body.progressiveMode,
                hardMode: body.hardMode,
              });
              broadcastRoom(code);
              return jsonResponse({ room: manager.toPublicState(room, extractToken(req)) });
            }

            if (req.method === "POST" && action === "next") {
              const body = await readJsonBody<{ wordLength?: number; playerToken?: string }>(req).catch(
                () => ({}),
              );
              const room = manager.startNextRound(code, {
                playerToken: extractToken(req, body),
                wordLength: (body as { wordLength?: number }).wordLength,
              });
              broadcastRoom(code);
              return jsonResponse({ room: manager.toPublicState(room, extractToken(req)) });
            }
          }

          return jsonResponse({ error: "API route not found", code: "NOT_FOUND" }, 404);
        } catch (err) {
          return errorResponse(err);
        }
      }

      // glimm (WebGL sweep transitions): the framework-agnostic core is a single
      // self-contained ES module, served straight from the installed package.
      if (pathname === "/vendor/glimm.js") {
        const file = Bun.file(path.join(APP_DIR, "node_modules", "glimm", "dist", "index.js"));
        if (await file.exists()) {
          return new Response(file, {
            headers: {
              ...SECURITY_HEADERS,
              "Content-Type": "application/javascript; charset=utf-8",
              "Cache-Control": IS_PROD ? "public, max-age=86400" : "no-store",
            },
          });
        }
        return new Response("Not Found", { status: 404 });
      }

      // DialKit tuning panel, development only.
      if (pathname.startsWith("/__dialkit/")) {
        if (IS_PROD) return new Response("Not Found", { status: 404 });
        const name = pathname === "/__dialkit/styles.css" ? "styles.css" : pathname === "/__dialkit/browser.global.js" ? "browser.global.js" : "";
        const file = name ? Bun.file(path.join(DIALKIT_DIR, name)) : null;
        if (file && (await file.exists())) {
          return new Response(file, { headers: { "Content-Type": MIME_TYPES[path.extname(name)] ?? "text/plain" } });
        }
        // Installed DialKit not found: serve an empty stub so tune.js no-ops quietly.
        return new Response(name.endsWith(".css") ? "" : "/* dialkit not installed */", {
          headers: { "Content-Type": name.endsWith(".css") ? "text/css" : "application/javascript" },
        });
      }

      // Static frontend serving
      const relPath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
      const safePath = path.normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, "");
      const filePath = path.join(publicDir, safePath);
      const file = Bun.file(filePath);
      if (await file.exists()) {
        const ext = path.extname(filePath);
        const immutable = ext === ".woff2";
        return new Response(file, {
          headers: {
            ...SECURITY_HEADERS,
            "Content-Type": MIME_TYPES[ext] ?? "application/octet-stream",
            "Cache-Control": immutable ? "public, max-age=31536000, immutable" : IS_PROD ? "public, max-age=300" : "no-store",
          },
        });
      }

      // Fallback to index.html for unknown non-asset paths (e.g. /room/ABC123)
      const indexFile = Bun.file(path.join(publicDir, "index.html"));
      if (await indexFile.exists()) {
        return new Response(indexFile, {
          headers: {
            ...SECURITY_HEADERS,
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
          },
        });
      }

      return new Response("Not Found", { status: 404 });
    },
    websocket: {
      open(ws) {
        const { roomCode, playerToken } = ws.data;
        ws.subscribe(`room:${roomCode}`);

        if (playerToken) {
          const key = `${roomCode}:${playerToken}`;
          let set = tokenSockets.get(key);
          if (!set) {
            set = new Set();
            tokenSockets.set(key, set);
          }
          set.add(ws);
          manager.setPlayerConnection(roomCode, playerToken, true);
        }

        try {
          const room = manager.getRoom(roomCode);
          ws.send(
            JSON.stringify({
              type: "room_state",
              room: manager.toPublicState(room, playerToken),
            }),
          );
          broadcastRoom(roomCode);
        } catch {
          ws.close();
        }
      },
      message(ws, rawMessage) {
        try {
          const msg = JSON.parse(String(rawMessage)) as {
            type?: string;
            count?: number;
            emoji?: string;
          };
          const { roomCode, playerToken, playerId } = ws.data;
          const room = manager.getRoom(roomCode);
          const player = room.players.find((p) => p.token === playerToken);
          if (!player) return;

          if (msg.type === "typing" && typeof msg.count === "number") {
            const safeCount = Math.max(0, Math.min(room.wordLength, Math.floor(msg.count)));
            ws.publish(
              `room:${roomCode}`,
              JSON.stringify({
                type: "typing",
                playerId,
                playerName: player.name,
                count: safeCount,
              }),
            );
          } else if (msg.type === "reaction" && typeof msg.emoji === "string") {
            if (!ALLOWED_REACTIONS.has(msg.emoji)) return;
            server.publish(
              `room:${roomCode}`,
              JSON.stringify({
                type: "reaction",
                playerId,
                playerName: player.name,
                emoji: msg.emoji,
                timestamp: Date.now(),
              }),
            );
          }
        } catch {
          // Ignore malformed client WS messages
        }
      },
      close(ws) {
        const { roomCode, playerToken } = ws.data;
        ws.unsubscribe(`room:${roomCode}`);
        if (playerToken) {
          const key = `${roomCode}:${playerToken}`;
          const set = tokenSockets.get(key);
          if (set) {
            set.delete(ws);
            if (set.size === 0) {
              tokenSockets.delete(key);
              manager.setPlayerConnection(roomCode, playerToken, false);
              try {
                broadcastRoom(roomCode);
              } catch {
                // Ignore if room missing
              }
            }
          }
        }
      },
    },
  });

  return { server, manager };
}

if (import.meta.main) {
  const { server } = createServer();
  const ips = getLanIps();
  console.log(`Guesswork (Bun ${Bun.version}) listening on:`);
  console.log(`  Local:   http://localhost:${server.port}`);
  for (const ip of ips) {
    console.log(`  Network: http://${ip}:${server.port}`);
  }
}
