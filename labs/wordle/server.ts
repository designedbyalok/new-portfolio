// Guesswork on Bun: local development (and the old Fly deployment). The game
// logic and every /api route live in src/api.ts, shared with the Cloudflare
// Worker (worker.ts). This file serves the static files and the WebSockets.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { ServerWebSocket } from "bun";
import { GameApi, errorResponse } from "./src/api";
import { AuthApi } from "./src/auth";
import { bunSqlite } from "./src/db-bun";
import { randomSecret } from "./src/session";
import { loadWordBank } from "./src/bank-node";
import type { WordBank } from "./src/engine";

interface WsData {
  roomCode: string;
  playerToken: string;
  playerId: string;
}

function getLanIps(): string[] {
  const ips: string[] = [];
  for (const entries of Object.values(os.networkInterfaces())) {
    for (const net of entries ?? []) {
      if (net.family === "IPv4" && !net.internal) ips.push(net.address);
    }
  }
  return ips;
}

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
  ".wav": "audio/wav",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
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

/** The session secret kept beside the data, made on first start. */
function storedSecret(file: string): string {
  try {
    const saved = fs.readFileSync(file, "utf8").trim();
    if (saved) return saved;
  } catch { /* first start */ }
  const secret = randomSecret();
  fs.writeFileSync(file, secret, { mode: 0o600 });
  return secret;
}

export function createServer(opts?: { port?: number; bank?: WordBank; publicDir?: string }) {
  const bank = opts?.bank ?? loadWordBank();
  const publicDir = opts?.publicDir ?? path.join(APP_DIR, "public");

  // Open sockets per room, so the shared API can reach them.
  const roomSockets = new Map<string, Set<ServerWebSocket<WsData>>>();
  let server: ReturnType<typeof Bun.serve<WsData>>;
  const api = new GameApi(
    bank,
    {
      eachSocket(code, fn) {
        for (const ws of roomSockets.get(code) ?? []) fn(ws.data.playerToken, (p) => ws.send(p));
      },
    },
    { runtime: "bun", serverInfo: () => ({ port: server?.port, lanIps: IS_PROD ? [] : getLanIps() }) },
  );
  const manager = api.manager;

  // Turn clocks: pass turns that ran out, once a second.
  setInterval(() => api.tickClocks(), 1_000).unref?.();

  // Rooms live in memory; sweep idle ones so a long-running server doesn't grow forever.
  const sweeper = setInterval(() => manager.sweepStaleRooms(ROOM_IDLE_MS), 15 * 60 * 1000);
  sweeper.unref?.();

  // With DATA_DIR set, rooms are saved to disk every few seconds and on
  // shutdown, and loaded back on start, so a restart doesn't end games.
  const dataDir = process.env.DATA_DIR;

  // Accounts. They need no setup: with DATA_DIR they are kept in a SQLite file
  // beside the rooms, otherwise in memory until the server stops. Outside
  // production, with no email key, sign-in codes are printed here instead.
  const keepAccounts = !!dataDir && !opts?.bank;
  if (keepAccounts) fs.mkdirSync(dataDir, { recursive: true });
  const auth = new AuthApi(bunSqlite(keepAccounts ? path.join(dataDir, "accounts.sqlite") : ":memory:"), {
    secret: process.env.SESSION_SECRET || (keepAccounts ? storedSecret(path.join(dataDir, "auth-secret")) : randomSecret()),
    googleClientId: process.env.GOOGLE_CLIENT_ID,
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
    resendApiKey: process.env.RESEND_API_KEY,
    devCodes: !IS_PROD,
  });
  setInterval(() => auth.sweep().catch(() => {}), 15 * 60 * 1000).unref?.();

  if (dataDir && !opts?.bank) {
    const file = path.join(dataDir, "rooms.json");
    try {
      const restored = manager.importRooms(JSON.parse(fs.readFileSync(file, "utf8")));
      manager.sweepStaleRooms(ROOM_IDLE_MS);
      console.log(`Restored ${restored} room(s) from ${file}`);
    } catch { /* first start, or nothing saved yet */ }
    let last = "";
    const saveRooms = () => {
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
    setInterval(saveRooms, 5_000).unref?.();
    for (const sig of ["SIGTERM", "SIGINT"] as const) {
      process.on(sig, () => { saveRooms(); process.exit(0); });
    }
  }

  server = Bun.serve<WsData>({
    port: opts?.port ?? Number(process.env.PORT || 3000),
    async fetch(req, srv) {
      const url = new URL(req.url);
      const pathname = url.pathname;

      if (pathname === "/ws") {
        const token = url.searchParams.get("token") ?? "";
        const checked = api.checkSocket(url.searchParams.get("room") ?? "", token);
        if (checked instanceof Response) return checked;
        if (srv.upgrade(req, { data: { roomCode: checked.code, playerToken: token, playerId: checked.playerId } })) return undefined;
        return new Response("WebSocket upgrade failed", { status: 400 });
      }

      if (pathname.startsWith("/api/")) {
        const ip = req.headers.get("fly-client-ip") || srv.requestIP(req)?.address || "local";
        try {
          if (auth.handles(pathname)) return await auth.handle(req, ip);
          return await api.handle(req, ip);
        } catch (err) {
          return errorResponse(err);
        }
      }

      // glimm (WebGL sweep transitions), served straight from the installed package.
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
        return new Response(name.endsWith(".css") ? "" : "/* dialkit not installed */", {
          headers: { "Content-Type": name.endsWith(".css") ? "text/css" : "application/javascript" },
        });
      }

      // Static files.
      const relPath = pathname === "/" ? "index.html" : pathname === "/paper" || pathname === "/paper/" ? "paper/index.html" : pathname.replace(/^\/+/, "");
      const safePath = path.normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, "");
      const file = Bun.file(path.join(publicDir, safePath));
      if (await file.exists()) {
        const ext = path.extname(safePath);
        return new Response(file, {
          headers: {
            ...SECURITY_HEADERS,
            "Content-Type": MIME_TYPES[ext] ?? "application/octet-stream",
            "Cache-Control": ext === ".woff2" ? "public, max-age=31536000, immutable" : IS_PROD ? "public, max-age=300" : "no-store",
          },
        });
      }

      // Anything else is the app (e.g. /?room=ABC123).
      const indexFile = Bun.file(path.join(publicDir, "index.html"));
      if (await indexFile.exists()) {
        return new Response(indexFile, { headers: { ...SECURITY_HEADERS, "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
      }
      return new Response("Not Found", { status: 404 });
    },
    websocket: {
      open(ws) {
        const { roomCode, playerToken } = ws.data;
        let set = roomSockets.get(roomCode);
        if (!set) roomSockets.set(roomCode, (set = new Set()));
        set.add(ws);
        const first = api.socketOpened(roomCode, playerToken);
        if (first) ws.send(first);
        else ws.close();
      },
      message(ws, raw) {
        const { roomCode, playerToken, playerId } = ws.data;
        const out = api.socketMessage(roomCode, playerToken, playerId, String(raw));
        if (!out) return;
        for (const other of roomSockets.get(roomCode) ?? []) {
          if (out.skipSender && other === ws) continue;
          other.send(out.payload);
        }
      },
      close(ws) {
        const { roomCode, playerToken } = ws.data;
        const set = roomSockets.get(roomCode);
        set?.delete(ws);
        if (set && set.size === 0) roomSockets.delete(roomCode);
        const stillOpen = [...(set ?? [])].some((s) => s.data.playerToken === playerToken);
        api.socketClosed(roomCode, playerToken, stillOpen);
      },
    },
  });

  return { server, manager };
}

if (import.meta.main) {
  const { server } = createServer();
  console.log(`Guesswork (Bun ${Bun.version}) listening on:`);
  console.log(`  Local:   http://localhost:${server.port}`);
  for (const ip of getLanIps()) console.log(`  Network: http://${ip}:${server.port}`);
}
