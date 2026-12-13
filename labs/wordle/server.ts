import os from "node:os";
import path from "node:path";
import type { ServerWebSocket } from "bun";
import { GameError, GameManager, loadWordBank, type WordBank } from "./src/engine";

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

      // glimm (WebGL sweep transitions) — the framework-agnostic core is a single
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

      // DialKit tuning panel — development only.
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
