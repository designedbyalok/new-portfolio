import * as buddy from "./buddy.js";
import * as keys from "./keys.js";
import * as fanfare from "./fanfare.js";
import * as nature from "./nature.js";
import * as ambience from "./ambience.js";

const COMPLEXITY_LABELS = {
  4: "4 letters · Warm-up",
  5: "5 letters · Classic",
  6: "6 letters · Tricky",
  7: "7 letters · Expert",
  8: "8 letters · Master",
};

const COMPLEXITY_SHORT = {
  4: "Warm-up",
  5: "Classic",
  6: "Tricky",
  7: "Expert",
  8: "Master",
};

// Player colours: Foldhealth purple and Banyan orange lead, then a set tuned
// to sit next to them without colliding with the tile greens and ambers.
const PLAYER_COLORS = [
  "#8c5ae2",
  "#f97a1f",
  "#3d6ee8",
  "#ff3d8b",
  "#14a38b",
  "#5b4bd6",
  "#c9932a",
  "#e2557b",
];

const THEME_PREFS = ["system", "light", "dark"];

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[ch]);
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const state = {
  activeTab: "duo",
  connStyle: "online",
  multiCount: 3,
  selectedLength: 5,
  nextRoundLength: 5,
  room: null,
  playerToken: null,
  playerId: null,
  currentInput: "",
  ws: null,
  reconnectTimer: null,
  isSubmitting: false,
  isFlipping: false,
  lastAnimatedGuessId: null,
  lastCelebratedRound: 0,
  lastHintCount: 0,
  lastRowCount: 0,
  lastScores: {},
  partnerTyping: null,
  typingClearTimer: null,
  serverInfo: { port: 3000, lanIps: [], puzzleCounts: {} },
  ghostsShown: new Set(),
  prefs: {
    theme: localStorage.getItem("theme") || "system",
    highContrast: localStorage.getItem("wd_hc") === "1",
    sound: localStorage.getItem("wd_sound") !== "0",
    // The background sound. Anyone who had already turned sound off starts with it off.
    ambience: (localStorage.getItem("gw_ambience") ?? localStorage.getItem("wd_sound")) !== "0",
    volume: Math.max(0, Math.min(100, Number(localStorage.getItem("gw_ambience_vol") ?? 50) || 0)),
    startClue: localStorage.getItem("gw_start_clue") !== "0",
  },
};

// DOM Elements
const $ = (id) => document.getElementById(id);

const lobbyView = $("lobby-view");
const gameView = $("game-view");
const inviteJoinPanel = $("invite-join-panel");
const lobbySetupPanel = $("lobby-setup-panel");
const boardGrid = $("board-grid");
const boardViewport = $("board-viewport");
const keyboardEl = $("keyboard");
const toastStack = $("toast-stack");

// Sound synthesizer (zero external audio dependencies)
let audioCtx = null;
function playTone(freq, duration = 0.06, type = "sine", gainVal = 0.04) {
  if (!state.prefs.sound) return;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    // Ignore audio errors
  }
}

/** You won: brass, bells, applause. "other" is gentler, for a friend's win. */
function playWin(kind = "win") {
  fanfare.play(keys.stage(), kind);
  ambience.duck(kind === "other" ? 1.8 : 3.8);
}

function showToast(msg, duration = 2200, isReaction = false) {
  if (!msg) return;
  const el = document.createElement("div");
  el.className = `toast${isReaction ? " reaction-toast" : ""}`;
  el.textContent = msg;
  toastStack.appendChild(el);
  requestAnimationFrame(() => el.classList.add("show"));
  setTimeout(() => {
    el.classList.remove("show");
    setTimeout(() => el.remove(), 220);
  }, duration);
}

async function apiFetch(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  if (state.playerToken) {
    headers["x-player-token"] = state.playerToken;
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // The server forgot the room we're in (it restarted): rebuild the game
    // quietly instead of surfacing an error.
    if (data.code === "ROOM_NOT_FOUND" && state.room && url.includes(`/api/rooms/${state.room.code}`)) {
      recoverLostRoom();
      const err = new Error("");
      err.code = "ROOM_RECOVERING";
      err.handled = true;
      throw err;
    }
    const err = new Error(data.error || "Request failed");
    err.code = data.code;
    err.status = res.status;
    throw err;
  }
  return data;
}

// ---------- Recovering a lost room ----------
// Rooms live in the server's memory, so a restart forgets them. One-device
// games are rebuilt with the same settings; the Daily Thread is rebuilt
// with the same words and the ones already solved are replayed.
let recovering = false;

async function recoverLostRoom(snapshot = null) {
  const room = snapshot || state.room;
  if (!room || recovering) return;
  recovering = true;
  try {
    if (room.mode === "online") {
      showToast("This room closed when the server restarted. Start a new one", 3000);
      showLobbyView();
      return;
    }
    const players = room.players.map((p) => p.name);
    const body = {
      mode: room.mode,
      maxPlayers: room.mode === "solo" ? 1 : players.length,
      player1Name: players[0],
      playerNames: players,
      wordLength: room.wordLength,
      progressiveMode: room.progressiveMode,
      hardMode: room.hardMode,
      threadMode: Boolean(room.thread) && !room.daily,
      startClue: room.startClue !== false,
    };
    if (room.daily) body.dailyDate = room.daily.date;
    const solved = room.daily && room.thread
      ? room.thread.slots.filter(Boolean).map((sl) => sl.word)
      : [];
    const res = await apiFetch("/api/rooms", { method: "POST", body: JSON.stringify(body) });
    let fresh = res.room;
    const token = res.playerToken;
    // Daily: replay the words already found, so progress carries over.
    for (let i = 0; i < solved.length; i++) {
      const g = await fetch(`/api/rooms/${fresh.code}/guess`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-player-token": token },
        body: JSON.stringify({ word: solved[i] }),
      }).then((r) => r.json());
      fresh = g.room || fresh;
      if (i < solved.length - 1 || (fresh.thread && fresh.thread.phase === "words" && fresh.status !== "playing")) {
        const n = await fetch(`/api/rooms/${fresh.code}/next`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-player-token": token },
          body: JSON.stringify({}),
        }).then((r) => r.json());
        fresh = n.room || fresh;
      }
    }
    if (room.daily) localStorage.setItem(`gw_daily_room_${room.daily.date}`, fresh.code);
    closeAllModals();
    await enterRoom(fresh, token, res.playerId);
    showToast(room.daily
      ? "Reconnected. Your solved words are kept"
      : "Reconnected with a fresh word. Your settings are kept", 2800);
  } catch {
    showToast("Lost the connection to the game. Starting over", 2600);
    showLobbyView();
  } finally {
    recovering = false;
  }
}

const THEME_COLORS = { light: "#4db5ff", dark: "#1a1152" }; // the sky; buddy.js keeps it exact
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

function triggerHaptic(pattern = 8) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore on unsupported browsers
  }
}

function resolvedTheme() {
  if (state.prefs.theme === "light" || state.prefs.theme === "dark") return state.prefs.theme;
  return darkQuery.matches ? "dark" : "light";
}

function applyThemePrefs() {
  if (!THEME_PREFS.includes(state.prefs.theme)) state.prefs.theme = "system";
  const theme = resolvedTheme();
  document.documentElement.dataset.theme = theme;
  document.body.classList.toggle("high-contrast", state.prefs.highContrast);
  const metaTheme = $("meta-theme-color");
  if (metaTheme) metaTheme.setAttribute("content", THEME_COLORS[theme]);
  document.querySelectorAll("[data-theme-pick]").forEach((el) => {
    el.setAttribute("aria-checked", String(el.dataset.themePick === state.prefs.theme));
    el.classList.toggle("active", el.dataset.themePick === state.prefs.theme);
  });
  updateGlider(document.querySelector(".appearance-seg"));
  buddy.repaint();
  $("btn-sky").setAttribute("aria-label", theme === "dark" ? "Switch to day" : "Switch to night");
  $("set-highcontrast").checked = state.prefs.highContrast;
  $("set-sound").checked = state.prefs.sound;
  syncAmbience();
}

/** Tapping the sun or the moon: the sky turns, and the interface follows it. */
function flipSky() {
  const dark = resolvedTheme() !== "dark"; const root = document.documentElement;
  if (!buddy.turnSky(dark, nature.TURN_MS)) { setTheme(dark ? "dark" : "light"); return; }
  state.prefs.theme = dark ? "dark" : "light"; localStorage.setItem("theme", state.prefs.theme);
  triggerHaptic([10, 60, 14]); nature.play(keys.stage(), dark); ambience.duck(nature.TURN_MS / 1000 - 0.9);
  setTimeout(() => { root.classList.add("sky-turn"); applyThemePrefs(); setTimeout(() => root.classList.remove("sky-turn"), 1100); }, nature.TURN_MS * (dark ? 0.4 : 0.34));
}

// Theme change with glimm (https://glimm.dev): a WebGL band in the brand
// gradient sweeps across the screen and the new theme is revealed behind it.
// The band canvas gets its own view-transition layer so it stays on top of
// both the old and new snapshots. Fallbacks: no WebGL → a circular ripple from
// the tap; no View Transitions or reduced motion → an instant switch.
const BRAND_SWEEP = ["#8c5ae2", "#ff1597", "#ff892a"];
let glimmModule;
let themeSweeping = false;
async function loadGlimm() {
  if (glimmModule === undefined) {
    glimmModule = await import("/vendor/glimm.js").catch(() => null);
  }
  return glimmModule;
}

/** The background sound's switch and volume, in the header and in the menu. */
function syncAmbience() {
  const { ambience: on, volume } = state.prefs;
  document.querySelectorAll("[data-amb-toggle]").forEach((b) => { b.setAttribute("aria-pressed", String(on)); if (b.classList.contains("chrome-btn")) b.title = on ? "Turn off background sound" : "Turn on background sound"; });
  document.querySelectorAll("[data-amb-state]").forEach((el) => { el.textContent = on ? `${volume}%` : "Off"; });
  document.querySelectorAll(".amb-range").forEach((r) => { r.value = on ? volume : 0; r.style.setProperty("--v", `${on ? volume : 0}%`); });
  ambience.refresh();
}
function setAmbience(on, volume = state.prefs.volume) {
  state.prefs.ambience = on; state.prefs.volume = volume;
  localStorage.setItem("gw_ambience", on ? "1" : "0"); localStorage.setItem("gw_ambience_vol", String(volume));
  syncAmbience();
}

async function setTheme(theme, origin) {
  if (!THEME_PREFS.includes(theme)) return;
  const before = resolvedTheme();
  state.prefs.theme = theme;
  // Same storage key/values as the portfolio; "system" clears the override.
  if (theme === "system") localStorage.removeItem("theme");
  else localStorage.setItem("theme", theme);
  const apply = () => applyThemePrefs();
  const after = theme === "system" ? (darkQuery.matches ? "dark" : "light") : theme;
  // On an iPhone the sweep can't reach behind Safari's bars, so the colours ease across everywhere.
  const root0 = document.documentElement;
  if (root0.classList.contains("under") && after !== before && !reduceMotion.matches) {
    root0.classList.add("theme-ease"); apply(); setTimeout(() => root0.classList.remove("theme-ease"), 600);
    return;
  }
  // One sweep at a time: a second tap mid-sweep just switches instantly, so two
  // canvases never share the view-transition name (the browser would abort).
  if (after === before || !document.startViewTransition || reduceMotion.matches || themeSweeping) {
    apply();
    return;
  }
  themeSweeping = true;
  document.querySelectorAll(".glimm-canvas").forEach((c) => c.remove());
  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const root = document.documentElement;

  const glimm = await loadGlimm();
  const canvas = document.createElement("canvas");
  canvas.className = "glimm-canvas";
  document.body.appendChild(canvas);
  const ctrl = glimm?.createShader({ canvas, curve: 0, waveAmount: 0.8, rippleAmount: 1.6, swellAmount: 0.8 }) ?? null;

  if (!ctrl) {
    canvas.remove();
    themeSweeping = false;
    rippleTheme(apply, x, y);
    return;
  }

  // glimm 0.5's `origin` direction: the band starts at the tap and spreads
  // outward with a rippling edge (`waveAmount`, `rippleAmount`). The new theme
  // is revealed right behind the band's front, so it reads as one motion.
  const sweepMs = 1250;
  const bandTight = 18;
  const curve = 0;
  const easing = glimm.cubicBezier(0.33, 0.1, 0.25, 1);
  const reveal = bandRevealKeyframes(glimm, { x, y, W: window.innerWidth, H: window.innerHeight, bandTight, curve, easing });
  root.classList.add("theme-glimm");
  const vt = document.startViewTransition(apply);
  vt.ready
    .then(() => {
      root.animate(reveal, { duration: sweepMs, easing: "linear", pseudoElement: "::view-transition-new(root)" });
    })
    .catch(() => {});
  vt.finished.finally(() => root.classList.remove("theme-glimm"));
  // Safety net if the sweep never reports completion.
  setTimeout(() => {
    themeSweeping = false;
    canvas.remove();
  }, 4000);

  glimm.playSweep(ctrl, {
    // accentChain keeps the purple → pink → orange order across the band;
    // brandPalette's lightness lift drifted it through olive and yellow.
    palette: glimm.accentChain(BRAND_SWEEP),
    direction: "origin",
    origin: [x / window.innerWidth, y / window.innerHeight],
    sweepMs,
    easing,
    waveAmount: 0.8,
    rippleAmount: 1.6,
    bandTight,
    brightness: after === "dark" ? 0.85 : 1,
    onComplete: () => {
      ctrl.destroy?.();
      canvas.remove();
      themeSweeping = false;
    },
  });
}

// Reveal keyframes that track glimm's band: the band sits at
// axisMin + (start + (end - start) * eased) * L along its travel axis
// (glimm's travelRange for a full-viewport canvas). The new theme is shown
// behind that line, so the band and the reveal move as one.
function bandRevealKeyframes(glimm, { x, y, W, H, bandTight, curve, easing, steps = 48 }) {
  const dir = glimm.travelVector("origin", [x / W, y / H], W, H);
  const frame = glimm.travelFrame(dir, W, H);
  const overscan = Math.max(0.2, Math.sqrt(4.6 / Math.max(0.1, bandTight)));
  const start = -0.2;
  const end = 1 + overscan + Math.max(0, curve);
  // The revealed side is everything behind the band's front: a half-plane
  // drawn as a 4-point polygon (same point count every frame, so it tweens).
  const K = 4 * Math.hypot(W, H);
  const perp = [-dir[1], dir[0]];
  const frames = [];
  for (let i = 0; i <= steps; i++) {
    const e = easing(i / steps);
    const along = frame.axisMin + (start + (end - start) * e) * frame.L;
    const qx = dir[0] * along, qy = dir[1] * along;
    const pts = [
      [qx + perp[0] * K, qy + perp[1] * K],
      [qx - perp[0] * K, qy - perp[1] * K],
      [qx - perp[0] * K - dir[0] * K, qy - perp[1] * K - dir[1] * K],
      [qx + perp[0] * K - dir[0] * K, qy + perp[1] * K - dir[1] * K],
    ];
    frames.push({ clipPath: `polygon(${pts.map(([px, py]) => `${px.toFixed(1)}px ${py.toFixed(1)}px`).join(", ")})` });
  }
  return frames;
}

// Fallback when WebGL isn't available: the new theme grows as a circle from the tap.
function rippleTheme(apply, x, y) {
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const root = document.documentElement;
  root.classList.add("theme-ripple");
  const vt = document.startViewTransition(apply);
  vt.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(0.32, 0.72, 0, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    })
    .catch(() => {});
  vt.finished.finally(() => root.classList.remove("theme-ripple"));
}

// Gliding indicator for segmented controls: measures the active button and
// springs the glider to it (see .glider in styles.css).
function updateGlider(seg, instant = false) {
  if (!seg) return;
  const glider = seg.querySelector(".glider");
  const active = seg.querySelector("button.active");
  if (!glider || !active) return;
  if (instant) seg.classList.add("no-anim");
  seg.style.setProperty("--glider-x", `${active.offsetLeft}px`);
  seg.style.setProperty("--glider-w", `${active.offsetWidth}px`);
  if (instant) requestAnimationFrame(() => seg.classList.remove("no-anim"));
}

function cssNumber(name, fallback) {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isFinite(v) ? v : fallback;
}

function spawnConfetti() {
  const layer = $("confetti-layer");
  if (!layer) return;
  if (reduceMotion.matches) return;
  const colors = ["#8b5cff", "#ff5c8a", "#ff7a3d", "#2fb86e", "#ffc933", "#3b8bff"];
  layer.innerHTML = "";
  for (let i = 0; i < 56; i++) {
    const piece = document.createElement("span");
    piece.className = `confetti-piece${i % 3 === 0 ? " round" : ""}`;
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.top = `${-10 - Math.random() * 20}px`;
    piece.style.background = colors[i % colors.length];
    piece.style.setProperty("--dx", `${(Math.random() - 0.5) * 160}px`);
    piece.style.setProperty("--rot", `${(Math.random() - 0.5) * 900}deg`);
    piece.style.animationDelay = `${Math.random() * 240}ms`;
    layer.appendChild(piece);
  }
  setTimeout(() => {
    layer.innerHTML = "";
  }, 2200);
}

function saveRoomSession(code, token, playerId) {
  localStorage.setItem(`wd_session_${code}`, JSON.stringify({ token, playerId }));
  const url = new URL(window.location.href);
  url.searchParams.set("room", code);
  window.history.replaceState({}, "", url.toString());
}

function getRoomSession(code) {
  try {
    const raw = localStorage.getItem(`wd_session_${code}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const modalTimers = new Map();

function openModal(id) {
  const el = $(id);
  clearTimeout(modalTimers.get(id));
  el.classList.remove("hidden");
  const card = el.querySelector(".modal-card");
  if (card) { card.style.transform = ""; card.style.transition = ""; card.scrollTop = 0; }
  void el.offsetWidth; // commit the closed state so the transition runs
  el.dataset.state = "open";
  requestAnimationFrame(() => el.querySelectorAll(".segmented").forEach((seg) => updateGlider(seg, true)));
  if (id === "modal-round-end" && state.room?.thread) renderThreadStrip();
  if (id === "modal-round-end") syncRoundOverBar();
  buddy.place();
}

function closeModal(id) {
  const el = $(id);
  if (!el || el.classList.contains("hidden")) return;
  el.dataset.state = "closing";
  setTimeout(() => { buddy.place(); if (id === "modal-round-end") buddy.rest(); }, 60);
  if (id === "modal-round-end" && state.room?.thread) renderThreadStrip();
  const ms = reduceMotion.matches ? 0 : cssNumber("--sheet-ms", 420);
  clearTimeout(modalTimers.get(id));
  if (id === "modal-round-end") syncRoundOverBar();
  modalTimers.set(id, setTimeout(() => {
    el.classList.add("hidden");
    const card = el.querySelector(".modal-card");
    if (card) { card.style.transform = ""; card.style.transition = ""; }
  }, ms));
}

/**
 * A round that's over with its sheet closed must still offer a way on: the
 * keyboard (no use until the next word) gives way to a Continue bar, and the
 * Thread strip reopens the sheet when tapped.
 */
// ---------- Turn clock ----------
// The server keeps the clock; this only draws it. serverNow lets each phone
// correct for its own clock being a little off.
const CLOCK_WARN_MS = 15_000;
const CLOCK_DANGER_MS = 5_000;

function clockNow() {
  return Date.now() + (state.clockOffset || 0);
}

function fmtClock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function syncTurnClock() {
  const room = state.room;
  const c = room?.clock;
  if (c?.serverNow) state.clockOffset = c.serverNow - Date.now();
  const running = Boolean(c && room.status === "playing");
  $("turn-clock").classList.toggle("hidden", !running);
  document.body.classList.toggle("timed", running);
  $("turn-clock").disabled = !running || Boolean(c?.paused);

  // Someone ran out of time: say so once.
  if (c?.lastTimeout && c.lastTimeout.at !== state.lastTimeoutAt) {
    const fresh = state.lastTimeoutAt !== undefined && clockNow() - c.lastTimeout.at < 10_000;
    state.lastTimeoutAt = c.lastTimeout.at;
    if (fresh) {
      const me = c.lastTimeout.playerId === state.playerId;
      const next = room.players[room.currentTurnIndex];
      const yourTurn = next?.id === state.playerId;
      showToast(me
        ? "You ran out of time. The turn moved on"
        : `${c.lastTimeout.name} ran out of time.${yourTurn ? " Your turn" : ""}`, 2600);
      if (yourTurn) triggerHaptic([10, 40, 10]);
    }
  } else if (c?.lastTimeout === null && state.lastTimeoutAt === undefined) {
    state.lastTimeoutAt = null;
  }

  // Paused: cover the board for everyone.
  const paused = running ? c.paused : null;
  const cover = $("pause-cover");
  if (paused) {
    const mine = paused.playerId === state.playerId;
    const stalled = paused.reason === "stalled";
    const nobody = room.players.length > 2 ? "None of you" : "Neither of you";
    $("pause-title").textContent = stalled ? "Out of time" : "Paused";
    $("pause-desc").textContent = stalled
      ? `${nobody} entered a word in time. Want a little longer, or shall we reveal it?`
      : paused.reason === "offline"
        ? `${paused.name} lost connection. The clock stopped for everyone.`
        : `${mine ? "You" : paused.name} paused the game. The clock stopped for everyone.`;
    $("btn-resume").querySelector("span").textContent = stalled ? `Give us ${fmtClock(c.left ?? 0)}` : "Resume";
    $("btn-stall-reveal").classList.toggle("hidden", !stalled);
    const current = room.players[room.currentTurnIndex];
    const whose = current?.id === state.playerId ? "your turn" : `${current?.name ?? "this"}'s turn`;
    $("pause-left").textContent = paused.reason === "stalled" ? "" : c.left != null ? `${fmtClock(c.left)} left on ${whose}` : "";
    const canSkip = paused.reason === "offline" && current?.id !== state.playerId;
    $("btn-skip-turn").classList.toggle("hidden", !canSkip);
    $("btn-resume").classList.toggle("hidden", paused.reason === "offline" && current?.id !== state.playerId);
    // When skipping is the only way on, it's the main button.
    $("btn-skip-turn").classList.toggle("btn-primary", canSkip);
    $("btn-skip-turn").classList.toggle("btn-outline", !canSkip);
    if (cover.classList.contains("hidden")) {
      cover.classList.remove("hidden");
      requestAnimationFrame(() => { cover.classList.add("open"); buddy.place(); });
    }
  } else if (!cover.classList.contains("hidden")) {
    cover.classList.remove("open");
    buddy.place();
    setTimeout(() => cover.classList.add("hidden"), 220);
    if (running) startResumeCount();
  }
  state.wasPaused = Boolean(paused);

  // Away: you were skipped; one tap brings you back.
  const away = Boolean(running && c.away?.includes(state.playerId));
  $("away-bar").classList.toggle("hidden", !away);

  clearInterval(state.clockTimer);
  if (running && !paused) {
    drawTurnClock();
    state.clockTimer = setInterval(drawTurnClock, 200);
  } else if (paused && c.left != null) {
    drawTurnClock(c.left);
  }
}

function drawTurnClock(frozenLeft) {
  const room = state.room;
  const c = room?.clock;
  if (!c) return;
  const left = frozenLeft ?? Math.max(0, (c.deadline ?? clockNow()) - clockNow());
  const total = c.turnMs;
  const frac = Math.max(0, Math.min(1, left / total));
  const el = $("turn-clock");
  const current = room.players[room.currentTurnIndex];
  el.style.setProperty("--tc", frac.toFixed(4));
  el.style.setProperty("--tc-color", PLAYER_COLORS[room.currentTurnIndex % PLAYER_COLORS.length]);
  el.dataset.level = left <= CLOCK_DANGER_MS ? "danger" : left <= CLOCK_WARN_MS ? "warn" : "";
  $("tc-time").textContent = fmtClock(Math.min(left, total));
  $("tc-arc").style.strokeDashoffset = String((1 - frac) * 100);
  el.setAttribute("aria-label", `Pause the game. ${current?.name ?? "Current player"} has ${fmtClock(left)} left`);
  // The face-off avatars and group chips drain too.
  document.querySelectorAll(".player-card.active-turn, .roster-chip.active-turn").forEach((n) => n.style.setProperty("--tc", frac.toFixed(4)));
  // Last five seconds of your own turn: a soft tick each second.
  const mine = current?.id === state.playerId && frozenLeft === undefined;
  const sec = Math.ceil(left / 1000);
  if (mine && left > 0 && left <= CLOCK_DANGER_MS && sec !== state.lastTickSec) {
    state.lastTickSec = sec;
    if (sec === 5) buddy.onHurry();
    playTone(880, 0.04, "square", 0.018);
    if (navigator.vibrate) navigator.vibrate(6);
  }
}

function startResumeCount() {
  const box = $("resume-count");
  const num = $("resume-num");
  state.resumeCounting = true;
  let n = 3;
  box.classList.remove("hidden");
  const show = () => {
    num.textContent = String(n);
    num.classList.remove("go");
    void num.offsetWidth;
    num.classList.add("go");
    playTone(n === 0 ? 660 : 440, 0.06, "triangle", 0.03);
  };
  show();
  const timer = setInterval(() => {
    n -= 1;
    if (n <= 0) {
      clearInterval(timer);
      box.classList.add("hidden");
      state.resumeCounting = false;
      return;
    }
    show();
  }, 1000);
}

async function clockAction(action) {
  if (!state.room) return;
  try {
    const res = await apiFetch(`/api/rooms/${state.room.code}/${action}`, {
      method: "POST",
      body: JSON.stringify({ playerToken: state.playerToken }),
    });
    handleIncomingRoomState(res.room);
  } catch (err) {
    if (err.message) showToast(err.message);
  }
}

function syncRoundOverBar() {
  const room = state.room;
  const bar = $("round-over-bar");
  if (!bar) return;
  const sheet = $("modal-round-end");
  const sheetOpen = !sheet.classList.contains("hidden") && sheet.dataset.state !== "closing";
  const over = Boolean(room && room.status !== "playing");
  const show = over && !sheetOpen && !state.celebrating;
  bar.classList.toggle("hidden", !show);
  document.body.classList.toggle("round-over-closed", show);
  $("thread-strip").classList.toggle("reopens", show && Boolean(room?.thread));
  if (!show) return;
  const t = room.thread;
  let title = room.status === "won" ? "Word solved" : "Word revealed";
  let sub = "See the result and play the next word";
  if (t && t.phase === "words") {
    title = `Word ${t.step + 1} of ${t.total} ${room.status === "won" ? "solved" : "revealed"}`;
    sub = "Continue to the next word";
  } else if (t && t.phase === "theme") {
    title = "All five words done";
    sub = "Name the theme for +2";
  } else if (t && t.phase === "done") {
    title = `Theme: ${t.theme || ""}`;
    sub = "See your result or start a new thread";
  } else if (room.insider && room.insider.phase === "vote") {
    title = "Who was the Insider?";
    sub = "Cast your vote to see the result";
  }
  $("rob-title").textContent = title;
  $("rob-sub").textContent = sub;
}

function closeAllModals() {
  document.querySelectorAll(".modal-backdrop").forEach((m) => closeModal(m.id));
}

function isAnyModalOpen() {
  return Array.from(document.querySelectorAll(".modal-backdrop")).some(
    (m) => !m.classList.contains("hidden") && m.dataset.state === "open",
  );
}

function withTransition(update) {
  if (document.startViewTransition && !reduceMotion.matches && !/folding|under/.test(document.documentElement.className)) document.startViewTransition(update);
  else update();
}

function canCurrentUserAct() {
  const room = state.room;
  if (!room || room.status !== "playing") return false;
  if (state.isSubmitting) return false;
  if (room.mode === "local") return true;
  const activePlayer = room.players[room.currentTurnIndex];
  if (!activePlayer) return false;
  return activePlayer.id === state.playerId;
}

/** "Alok invited you to a duo on Guesswork…": the message friends receive. */
function inviteMessage(room, { withLink = true } = {}) {
  const me = room.players.find((p) => p.id === state.playerId)?.name || "A friend";
  const size = (room.maxPlayers || 2) === 2 ? "a duo" : `a ${room.maxPlayers}-player game`;
  const what = room.insiderMode ? `${size} of The Insider` : room.thread ? `${size} of The Thread` : size;
  const pitch = room.insiderMode
    ? "One of us secretly knows the word. Can you spot who?"
    : room.thread
      ? "Five words, one hidden theme. Can you name it first?"
      : "We take turns on one board, no guess limit. Think you can crack it first?";
  const lines = [`${me} invited you to ${what} on Guesswork 🟩🟨⬛`, pitch];
  if (withLink) lines.push(`Join: ${getShareUrl()}`, `Room code: ${room.code}`);
  return lines.join("\n");
}

async function sendInvite(target) {
  const room = state.room;
  if (!room) return;
  const url = getShareUrl();
  const full = inviteMessage(room);
  const short = inviteMessage(room, { withLink: false });
  try {
    if (target === "whatsapp") {
      window.open(`https://wa.me/?text=${encodeURIComponent(full)}`, "_blank", "noopener");
    } else if (target === "messages") {
      // iOS and Android both understand sms: with a body.
      location.href = `sms:?&body=${encodeURIComponent(full)}`;
    } else if (target === "telegram") {
      window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(short)}`, "_blank", "noopener");
    } else if (target === "instagram") {
      // Instagram has no web link for DMs: use the system share sheet
      // (Instagram is in it on phones), or copy the message to paste.
      if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ text: short, url }); return; }
      copyText(full, "Copied. Paste it in an Instagram DM");
    } else if (target === "more") {
      if (navigator.share) { await navigator.share({ title: "Play Guesswork with me", text: short, url }); return; }
      copyText(full, "Invite copied");
    }
  } catch {
    // Share sheet closed: nothing to do.
  }
}

function getShareUrl(hostOverride = null) {
  if (!state.room) return window.location.href;
  const url = new URL(window.location.origin);
  if (hostOverride) {
    url.hostname = hostOverride;
  }
  url.searchParams.set("room", state.room.code);
  return url.toString();
}

async function copyText(text, label = "Copied!") {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label);
  } catch {
    showToast(text, 3500);
  }
}

// WebSocket Connection
function connectWebSocket(code) {
  if (state.reconnectTimer) {
    clearTimeout(state.reconnectTimer);
    state.reconnectTimer = null;
  }
  if (state.ws) {
    state.ws.onclose = null;
    state.ws.close();
    state.ws = null;
  }
  const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
  const wsUrl = `${proto}//${window.location.host}/ws?room=${encodeURIComponent(code)}&token=${encodeURIComponent(state.playerToken || "")}`;
  const ws = new WebSocket(wsUrl);
  state.ws = ws;

  // Say whether the game is on screen, in case that changed while offline.
  ws.onopen = () => sendPresence();

  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (msg.type === "room_state" && msg.room) {
        handleIncomingRoomState(msg.room, msg.lastGuessId);
      } else if (msg.type === "typing" && msg.playerId !== state.playerId) {
        showPartnerTyping(msg.playerName, msg.count);
      } else if (msg.type === "reaction") {
        flyReaction(msg.emoji, state.room?.players.findIndex((p) => p.id === msg.playerId) ?? 0);
        buddy.onReaction(msg.emoji);
      }
    } catch {
      // Ignore malformed message
    }
  };

  ws.onclose = () => {
    if (state.room && state.room.code === code) {
      state.reconnectTimer = setTimeout(() => connectWebSocket(code), 1500);
    }
  };
}

/** Tells the room when this player's game goes off screen, or comes back. */
function sendPresence() {
  if (state.room?.mode !== "online" || state.ws?.readyState !== WebSocket.OPEN) return;
  state.ws.send(JSON.stringify({ type: "presence", away: document.visibilityState === "hidden" }));
}

// A glance at a notification isn't worth telling anyone about.
const AWAY_NOTICE_MS = 3000;

/** Has this player's game been off screen long enough to mention? */
function isSteppedAway(player) {
  if (!player || player.awayMs == null || player.id === state.playerId) return false;
  return player.awayMs + (Date.now() - state.roomAt) >= AWAY_NOTICE_MS;
}

/** Redraws the players once someone crosses the "away" mark. */
function scheduleAwayCheck(room) {
  clearTimeout(state.awayTimer);
  const waits = room.players
    .filter((p) => p.awayMs != null && p.id !== state.playerId)
    .map((p) => AWAY_NOTICE_MS - p.awayMs)
    .filter((ms) => ms > 0);
  if (waits.length) state.awayTimer = setTimeout(renderPlayersStrip, Math.min(...waits) + 30);
}

/** A reaction bursts out of the sender's face and floats up the board. */
function flyReaction(emoji, index) {
  const from = ($(`avatar-p${index + 1}`)?.offsetParent ? $(`avatar-p${index + 1}`) : document.querySelectorAll(".roster-dot")[index])?.getBoundingClientRect();
  const x = from ? from.left + from.width / 2 : innerWidth / 2;
  const y = from ? from.bottom : 80;
  playTone(700, 0.09, "triangle", 0.03);
  for (let i = 0; i < 7; i += 1) {
    const el = document.createElement("span");
    el.className = "fly-emoji"; el.textContent = emoji;
    el.style.cssText = `left:${x}px;top:${y}px;font-size:${i ? 22 + Math.random() * 14 : 52}px`;
    $("hand-layer").append(el);
    const dx = (innerWidth / 2 - x) * (0.4 + Math.random() * 0.6) + (Math.random() - 0.5) * 150;
    el.animate([
      { transform: "translate(-50%,-50%) scale(0)", opacity: 1 },
      { transform: `translate(calc(-50% + ${dx * 0.5}px), 60px) scale(1.15) rotate(${(Math.random() - 0.5) * 40}deg)`, opacity: 1, offset: 0.35 },
      { transform: `translate(calc(-50% + ${dx}px), ${180 + Math.random() * 160}px) scale(.8) rotate(${(Math.random() - 0.5) * 80}deg)`, opacity: 0 },
    ], { duration: 1300 + Math.random() * 500, delay: i * 45, easing: "cubic-bezier(.2,.8,.4,1)", fill: "both" }).finished.then(() => el.remove());
  }
}

/** Shows how many letters the other player has typed, right in the row. */
function renderPeek() {
  const n = state.partnerTyping?.count ?? 0;
  [...($("active-board-row")?.children ?? [])].forEach((t, i) => t.classList.toggle("peek", i < n && !t.textContent));
}

function sendTypingUpdate() {
  if (!state.ws || state.ws.readyState !== WebSocket.OPEN) return;
  if (!state.room || state.room.mode !== "online") return;
  state.ws.send(JSON.stringify({ type: "typing", count: state.currentInput.length }));
}

function showPartnerTyping(name, count) {
  if (state.typingClearTimer) clearTimeout(state.typingClearTimer);
  if (count > 0) {
    state.partnerTyping = { name, count };
    state.typingClearTimer = setTimeout(() => {
      state.partnerTyping = null;
      renderTurnBanner();
      renderPeek();
    }, 3500);
  } else {
    state.partnerTyping = null;
  }
  renderTurnBanner();
  renderPeek();
}

function handleIncomingRoomState(newRoom, lastGuessId) {
  const prevRoom = state.room;
  const prevCount = prevRoom ? prevRoom.guesses.length : 0;
  const prevPlayersCount = prevRoom ? prevRoom.players.length : 0;
  const isNewRound = prevRoom && prevRoom.roundNumber !== newRoom.roundNumber;

  state.room = newRoom;
  state.roomAt = Date.now();
  scheduleAwayCheck(newRoom);
  if (isNewRound) {
    state.currentInput = "";
    state.partnerTyping = null;
    closeModal("modal-round-end");
  }

  // Notify when Partner joins
  if (prevRoom && newRoom.players.length > prevPlayersCount) {
    const joined = newRoom.players[newRoom.players.length - 1];
    if (joined && joined.id !== state.playerId) showToast(`${joined.name} joined the room`, 2600);
  }

  const newestGuess = newRoom.guesses[newRoom.guesses.length - 1];
  const shouldAnimateFlip =
    newestGuess &&
    newRoom.guesses.length > prevCount &&
    newestGuess.id !== state.lastAnimatedGuessId &&
    (lastGuessId ? newestGuess.id === lastGuessId : true);

  if (shouldAnimateFlip) {
    state.lastAnimatedGuessId = newestGuess.id;
    state.currentInput = "";
    state.partnerTyping = null;
    animateNewGuessAndRender(newRoom, newestGuess);
  } else {
    renderGame();
    if (newRoom.status !== "playing" && state.lastCelebratedRound !== newRoom.roundNumber) {
      state.lastCelebratedRound = newRoom.roundNumber;
      setTimeout(() => showRoundEndModal(newRoom), 220);
    }
  }
}

function animateNewGuessAndRender(room, newestGuess) {
  state.isFlipping = true;
  state.celebrating = room.status === "won";
  renderGame({ skipKeyboardColors: true, hideEvalForGuessId: newestGuess.id });

  const rowEl = boardGrid.querySelector(`[data-guess-id="${newestGuess.id}"]`);
  const tiles = rowEl ? Array.from(rowEl.querySelectorAll(".tile")) : [];
  // In the world Hunch does the revealing, at his own pace: a run-up, then a
  // hop per letter. The flat board keeps its flips.
  const world = buddy.live();
  const stepMs = world ? 215 : cssNumber("--flip-step", 230);
  const halfFlip = world ? 280 : cssNumber("--flip-ms", 520) * 0.45;

  tiles.forEach((tile, idx) => {
    const status = newestGuess.evaluation[idx];
    setTimeout(() => {
      tile.classList.add("flip");
      if (!world) playTone({ correct: 660, present: 520, absent: 300 }[status] + idx * 22, 0.09, "triangle", status === "absent" ? 0.02 : 0.035);
      setTimeout(() => {
        tile.classList.add(`t-${status}`);
      }, halfFlip);
    }, idx * stepMs);
  });

    const totalFlipMs = Math.max(1, tiles.length) * stepMs + halfFlip + 120;
  setTimeout(() => {
    state.isFlipping = false;
    buddy.onGuess(room, newestGuess);
    renderKeyboard();
    renderTurnBanner();
    renderPlayersStrip();

    if (room.status === "won" && state.lastCelebratedRound !== room.roundNumber) {
      state.lastCelebratedRound = room.roundNumber;
      const winner = room.players.find((p) => p.id === room.winnerId);
      state.celebrating = true; // Let the party play before offering a way on.
      syncRoundOverBar();
      buddy.onWin(room.mode !== "online" || winner?.id === state.playerId, winner?.name ?? "They");
      const mine = room.mode !== "online" || winner?.id === state.playerId;
      playWin(!mine ? "other" : room.guesses.length <= 4 && !room.hintsRevealed ? "grand" : "win");
      spawnConfetti();
      // The phone drums along: ta-ta, ta, ta, daaa.
      triggerHaptic([0, 280, 14, 146, 14, 166, 22, 238, 24, 246, 90]);
      tiles.forEach((tile, idx) => {
        setTimeout(() => tile.classList.add("bounce", "glimmer"), idx * 75);
      });
      setTimeout(() => showRoundEndModal(room), tiles.length * 75 + 2100);
    } else if (room.status === "revealed" && state.lastCelebratedRound !== room.roundNumber) {
      state.lastCelebratedRound = room.roundNumber;
      showRoundEndModal(room);
    }
  }, totalFlipMs);
}

// Rendering
function showGameView() {
  if (!gameView.classList.contains("hidden")) {
    $("btn-share-modal").classList.toggle("hidden", state.room?.mode !== "online");
    return;
  }
  if (document.activeElement && typeof document.activeElement.blur === "function") {
    document.activeElement.blur();
  }
  document.body.classList.add("in-game");
  lobbyView.classList.add("hidden");
  gameView.classList.remove("hidden");
  $("btn-portfolio").classList.add("hidden");
  $("btn-cover").classList.add("hidden");
  $("btn-home").classList.remove("hidden");
  $("btn-history").classList.remove("hidden");
  requestAnimationFrame(() => { buddy.place(); buddy.wakeIdle(); });
  if (state.room?.mode === "online") {
    $("btn-share-modal").classList.remove("hidden");
  } else {
    $("btn-share-modal").classList.add("hidden");
  }
}

function showLobbyView() {
  document.body.classList.remove("in-game");
  clearInterval(state.clockTimer);
  $("pause-cover").classList.add("hidden");
  $("pause-cover").classList.remove("open");
  $("away-bar").classList.add("hidden");
  pingPresence();
  if (state.ws) {
    state.ws.onclose = null;
    state.ws.close();
    state.ws = null;
  }
  state.room = null;
  state.currentInput = "";
  const url = new URL(window.location.href);
  url.searchParams.delete("room");
  window.history.replaceState({}, "", url.toString());

  state.lastRowCount = 0;
  state.lastHintCount = 0;
  state.lastScores = {};
  withTransition(() => {
    gameView.classList.add("hidden");
    lobbyView.classList.remove("hidden");
    $("btn-portfolio").classList.add("hidden");
    $("btn-cover").classList.remove("hidden");
    $("btn-home").classList.add("hidden");
    $("btn-history").classList.add("hidden");
    $("btn-share-modal").classList.add("hidden");
    $("header-subtitle").textContent = "";
    renderDailyCard();
    requestAnimationFrame(() => { updateGlider(document.querySelector(".mode-tabs"), true); buddy.place(); buddy.lobbyLine(state.activeTab); });
  });
}

function saveRoomSnapshot(room) {
  try {
    localStorage.setItem("gw_room_snap", JSON.stringify({
      code: room.code,
      mode: room.mode,
      players: room.players.map((p) => ({ name: p.name })),
      wordLength: room.wordLength,
      progressiveMode: room.progressiveMode,
      hardMode: room.hardMode,
      startClue: room.startClue,
      daily: room.daily || null,
      thread: room.thread ? { slots: room.thread.slots.map((sl) => (sl ? { word: sl.word } : null)) } : null,
    }));
  } catch { /* storage full: not critical */ }
}

function renderGame(opts = {}) {
  const room = state.room;
  if (!room) return;
  saveRoomSnapshot(room);
  showGameView();

  $("header-subtitle").textContent =
    `${room.mode === "online" ? `Room ${room.code}` : room.mode === "solo" ? "Solo" : "Pass and play"} · ${room.wordLength} letters`;

  // Waiting invite bar
  const waitingBar = $("waiting-invite-bar");
  const maxP = room.maxPlayers || 2;
  if (room.mode === "online" && room.players.length < maxP) {
    waitingBar.classList.remove("hidden");
    $("bar-room-code").textContent = room.code;
    const infoSpan = waitingBar.querySelector(".waiting-invite-info span:last-child");
    if (infoSpan) {
      infoSpan.innerHTML = `${room.players.length}/${maxP} joined · Code <strong id="bar-room-code" class="mono">${escapeHtml(room.code)}</strong>`;
    }
  } else {
    waitingBar.classList.add("hidden");
  }

  renderPlayersStrip();
  renderTurnBanner();
  renderComplexityLadder();
  renderClues();
  buddy.setBase(...stageLine(room));
  renderThreadStrip();
  renderInsiderStrip();
  renderBoard(opts);
  if (!opts.skipKeyboardColors) {
    renderKeyboard();
  }
  syncRoomSettingsToggles();
  syncRoundOverBar();
  syncTurnClock();
  if (!document.querySelector('.modal-backdrop[data-state="open"]')) requestAnimationFrame(() => { if (state.room) buddy.place(); });
  // Keep the theme round in step as players pick (online and pass-and-play).
  if (room.thread && $("modal-round-end").dataset.state === "open") {
    renderThreadPanel(room);
  }
  if (room.insiderMode && $("modal-round-end").dataset.state === "open") {
    renderInsiderPanel(room);
  }
}

// ---------- The Insider ----------

function renderInsiderStrip() {
  const room = state.room;
  const strip = $("insider-strip");
  const on = Boolean(room?.insiderMode);
  strip.classList.toggle("hidden", !on);
  if (!on) return;
  const ins = room.insider;
  if (!ins) {
    strip.className = "insider-strip waiting";
    strip.innerHTML = `<svg class="i i-sm"><use href="#i-eye"/></svg><span>The Insider is picked once all ${room.maxPlayers} players join.</span>`;
    return;
  }
  const used = room.guesses.length;
  const counter = `<span class="is-count">${Math.min(used + (room.status === "playing" ? 1 : 0), ins.limit)}/${ins.limit}</span>`;
  if (ins.phase !== "words") {
    strip.className = "insider-strip";
    strip.innerHTML = `<svg class="i i-sm"><use href="#i-eye"/></svg><span>Who was the Insider? Vote in the round summary.</span>`;
    return;
  }
  if (ins.youAreInsider) {
    strip.className = "insider-strip secret";
    strip.innerHTML = `
      <svg class="i i-sm"><use href="#i-eye"/></svg>
      <span class="is-role">You're the Insider</span>
      <button type="button" class="is-word" data-hold-reveal aria-label="Press and hold to see the word">
        <span class="is-word-text">${escapeHtml(ins.word || "")}</span><span class="is-word-hint">hold to see</span>
      </button>
      ${counter}`;
  } else {
    strip.className = "insider-strip";
    strip.innerHTML = `<svg class="i i-sm"><use href="#i-eye"/></svg><span>Someone here knows the word.</span>${counter}`;
  }
}

function renderInsiderPanel(room) {
  const panel = $("insider-panel");
  const ins = room.insider;
  const on = Boolean(room.insiderMode && ins && ins.phase !== "words");
  panel.classList.toggle("hidden", !on);
  panel.closest(".modal-card").classList.toggle("thread-final", on || Boolean(room.thread && room.thread.phase !== "words"));
  if (!on) return;
  const nextBtn = $("btn-next-round");
  const name = (id) => room.players.find((p) => p.id === id)?.name || "?";
  const color = (id) => PLAYER_COLORS[(room.players.find((p) => p.id === id)?.index ?? 0) % PLAYER_COLORS.length];
  const me = state.playerId;
  const chip = (id) => playerFace(room.players.find((p) => p.id === id)?.index ?? 0, name(id), color(id));

  let body;
  document.querySelector("#modal-round-end .next-complexity-box").classList.toggle("hidden", ins.phase === "vote");
  if (ins.phase === "vote") {
    nextBtn.classList.add("hidden");
    const voted = ins.votedBy.includes(me);
    const waiting = room.players.filter((p) => !ins.votedBy.includes(p.id) && p.connected).map((p) => p.name);
    const lede = ins.youAreInsider
      ? "Blend in: vote for someone else."
      : voted ? `Waiting for ${escapeHtml(waiting.join(", "))}…` : "Who was steering you wrong?";
    body = `
      <p class="tp-lede">${lede}</p>
      <div class="ip-options">
        ${room.players.filter((p) => p.id !== me).map((p) => `
          <button type="button" class="ip-option" data-suspect="${escapeHtml(p.id)}" ${voted ? "disabled" : ""}>
            ${chip(p.id)}<span>${escapeHtml(p.name)}</span>
          </button>`).join("")}
      </div>`;
  } else {
    nextBtn.classList.remove("hidden");
    nextBtn.querySelector("span").textContent = "Next round";
    const o = ins.outcome || { caught: false, solved: false, tally: {} };
    const insiderIsMe = ins.insiderId === me;
    const headline = o.caught
      ? (insiderIsMe ? "You were caught" : "Caught!")
      : (insiderIsMe ? "You got away with it" : "The Insider escaped");
    const tally = room.players
      .slice()
      .sort((a, b) => (o.tally[b.id] || 0) - (o.tally[a.id] || 0))
      .map((p) => `<li class="${p.id === ins.insiderId ? "is-insider" : ""}">${chip(p.id)}<span>${escapeHtml(p.name)}${p.id === ins.insiderId ? ' <em>Insider</em>' : ""}</span><strong>${o.tally[p.id] || 0} ${(o.tally[p.id] || 0) === 1 ? "vote" : "votes"}</strong></li>`)
      .join("");
    const pts = ins.points;
    const lines = [];
    if (o.caught) lines.push(`+${pts.catch} to everyone who named ${escapeHtml(name(ins.insiderId))}`);
    else lines.push(`+${pts.escape} to ${escapeHtml(name(ins.insiderId))} for slipping through`);
    if (!o.solved) lines.push(`+${pts.unsolved} to ${escapeHtml(name(ins.insiderId))}: the word went unsolved`);
    // Celebrate once per round, on every screen that earned it.
    if (state.insiderCelebrated !== room.roundNumber) {
      state.insiderCelebrated = room.roundNumber;
      const iWin = insiderIsMe ? !o.caught : o.caught && ins.votes?.[me] === ins.insiderId;
      if (iWin) {
        playWin("win");
        spawnConfetti();
      }
    }
    body = `
      <div class="tp-theme">${headline}</div>
      <p class="tp-lede">The Insider was <strong>${escapeHtml(name(ins.insiderId))}</strong>.</p>
      <ul class="ip-tally">${tally}</ul>
      <p class="ip-points">${lines.join("<br>")}</p>`;
  }
  panel.innerHTML = `<span class="eyebrow">The Insider</span>${body}`;
  renderRoundScores(room);
}

// ---------- Daily Thread ----------
// One shared thread a day. The puzzle is the player's local date; the server
// builds the same thread for everyone. Results stay on this device.

const DAILY_EPOCH = "2026-12-14";

function localDate() {
  return new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
}

function dailyNumberFor(date) {
  const t = Date.parse(`${date}T00:00:00Z`);
  return Math.round((t - Date.parse(`${DAILY_EPOCH}T00:00:00Z`)) / 86400000) + 1;
}

function dailyResult(date) {
  try {
    return JSON.parse(localStorage.getItem(`gw_daily_result_${date}`) || "null");
  } catch {
    return null;
  }
}

function dailyShareText(r) {
  const squares = r.slots.map((st) => (st === "won" ? "🟩" : "⬛")).join("");
  const guesses = r.guesses.map((g, i) => (r.slots[i] === "won" ? g : "–")).join("·");
  return [
    `Guesswork · Daily Thread #${r.number}`,
    `${squares}  Theme ${r.themeCorrect ? "✓" : "✗"}`,
    `4·5·6·7·8 letters in ${guesses} guesses`,
    "guesswork.designedbyalok.com",
  ].join("\n");
}

// ---------- Streaks and the share card ----------

/** A calendar day in local time, `offset` days from today (noon avoids DST edges). */
function dayKey(offset = 0) {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset, 12).toLocaleDateString("en-CA");
}

/** Streak, best streak, days played, themes named and this week, from results on this device. */
function dailyStats() {
  const results = new Map();
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !key.startsWith("gw_daily_result_")) continue;
    const date = key.slice("gw_daily_result_".length);
    const r = dailyResult(date);
    if (r) results.set(date, r);
  }
  // Current streak: consecutive days up to today (or yesterday, if today's
  // thread isn't done yet, so the streak isn't shown as broken mid-day).
  let streak = 0;
  let offset = results.has(dayKey(0)) ? 0 : -1;
  while (results.has(dayKey(offset))) { streak += 1; offset -= 1; }
  // Best streak: the longest run of consecutive days.
  const dates = [...results.keys()].sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const date of dates) {
    const t = Date.parse(`${date}T12:00:00Z`);
    run = prev !== null && t - prev === 86400000 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = t;
  }
  const letters = ["S", "M", "T", "W", "T", "F", "S"];
  const week = [];
  for (let i = -6; i <= 0; i++) {
    const date = dayKey(i);
    const r = results.get(date);
    const day = new Date(`${date}T12:00:00`).getDay();
    week.push({
      label: letters[day],
      today: i === 0,
      state: r ? (r.themeCorrect ? "named" : "played") : (date < DAILY_EPOCH ? "before" : "missed"),
    });
  }
  return {
    streak,
    best: Math.max(best, streak),
    played: results.size,
    themes: [...results.values()].filter((r) => r.themeCorrect).length,
    week,
  };
}

function inviteUrl() {
  return `${location.origin}/?play=daily`;
}

// ---------- How to play ----------
// Opens by itself the first time someone starts a game, like Wordle's.
// The example tiles flip to their colours each time it opens.
function openHelp() {
  localStorage.setItem("gw_seen_help", "1");
  const tiles = [...document.querySelectorAll("#modal-help .help-tile[data-flip]")];
  tiles.forEach((t) => t.classList.remove("flip", t.dataset.flip));
  openModal("modal-help");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  tiles.forEach((t, i) => {
    setTimeout(() => {
      if (!reduce) t.classList.add("flip");
      setTimeout(() => t.classList.add(t.dataset.flip), reduce ? 0 : 230);
    }, reduce ? 0 : 350 + i * 260);
  });
}

function maybeShowFirstHelp() {
  if (localStorage.getItem("gw_seen_help")) return;
  setTimeout(() => { if (document.body.classList.contains("in-game")) openHelp(); }, 450);
}

// ---------- Stats (Wordle-style) ----------
// Solo rounds only: online and pass-and-play rounds aren't one person's
// result. Stored on this device and in the backup cookie.
const STATS_KEY = "gw_stats";
const DIST_BUCKETS = 7; // 1 to 6 guesses, then 7+ (there's no guess limit)

function loadStats() {
  try {
    const s = JSON.parse(localStorage.getItem(STATS_KEY) || "null");
    if (s && Array.isArray(s.dist)) return s;
  } catch {}
  return { played: 0, won: 0, cur: 0, best: 0, dist: Array(DIST_BUCKETS).fill(0), last: -1, seen: [] };
}

function recordSoloRound(room) {
  if (room.mode !== "solo" || room.status === "playing") return;
  const key = `${room.code}:${room.roundNumber}`;
  const s = loadStats();
  if (s.seen.includes(key)) return;
  s.seen = [...s.seen.slice(-40), key];
  s.played += 1;
  if (room.status === "won") {
    s.won += 1;
    s.cur += 1;
    s.best = Math.max(s.best, s.cur);
    const bucket = Math.min(room.guesses.length, DIST_BUCKETS) - 1;
    s.dist[bucket] += 1;
    s.last = bucket;
  } else {
    s.cur = 0;
    s.last = -1;
  }
  localStorage.setItem(STATS_KEY, JSON.stringify(s));
  scheduleKeep();
}

function countUp(el, to, suffix = "") {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || to === 0) { el.textContent = `${to}${suffix}`; return; }
  const start = performance.now();
  const dur = 600;
  const step = (now) => {
    const t = Math.min(1, (now - start) / dur);
    el.textContent = `${Math.round(to * (1 - Math.pow(1 - t, 3)))}${suffix}`;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function openStats() {
  const s = loadStats();
  const winPct = s.played ? Math.round((s.won / s.played) * 100) : 0;
  const nums = [
    [s.played, "", "Played"],
    [winPct, "%", "Solved"],
    [s.cur, "", "In a row"],
    [buddy.loadProgress().high, "", "Highest climb"],
  ];
  $("stats-nums").innerHTML = nums
    .map(([, , label], i) => `<div class="sn"><b data-i="${i}">0</b><span>${label}</span></div>`)
    .join("");
  $("stats-nums").querySelectorAll("b").forEach((el, i) => countUp(el, nums[i][0], nums[i][1]));

  const max = Math.max(1, ...s.dist);
  $("stats-dist").innerHTML = s.won
    ? `<div class="towers">${s.dist.map((n, i) => {
        // Each column is a little tower of the words you solved in that many guesses.
        const floors = n ? Math.max(1, Math.round((n / max) * 6)) : 0;
        return `<div class="tw${i === s.last ? " last" : ""}"><b>${n || ""}</b>${Array.from({ length: floors }, (_, f) => `<i style="--d:${i * 45 + f * 70}ms"></i>`).join("")}<span>${i === DIST_BUCKETS - 1 ? "7+" : i + 1}</span></div>`;
      }).join("")}</div>`
    : `<p class="stats-empty">Solve a word and your guesses show up here.</p>`;

  const d = dailyStats();
  $("stats-daily").innerHTML = d.played
    ? `<h3 class="stats-sub">Daily Thread</h3><div class="stats-nums small">` +
      `<div class="sn"><b>${d.streak}</b><span>Day streak</span></div>` +
      `<div class="sn"><b>${d.best}</b><span>Best</span></div>` +
      `<div class="sn"><b>${d.themes}/${d.played}</b><span>Themes named</span></div></div>`
    : "";
  openModal("modal-stats");
}

function inviteText(stats, r) {
  const squares = r ? r.slots.map((st) => (st === "won" ? "🟩" : "⬛")).join("") : "";
  const lead = stats.streak > 1
    ? `${stats.streak}-day streak on Guesswork's Daily Thread 🔥`
    : `I cracked today's Daily Thread on Guesswork`;
  return [`${lead}`, r ? `${squares}  Theme ${r.themeCorrect ? "✓" : "✗"}` : "", "Five words, one hidden theme. Can you name today's?"]
    .filter(Boolean).join("\n");
}

const share = { format: "story", blobs: {}, result: null, stats: null };

async function renderShareImage() {
  const fmt = share.format;
  $("modal-streak").querySelector(".share-preview").dataset.format = fmt;
  if (!share.blobs[fmt]) {
    const canvas = await window.GuessworkShareCard.draw({ ...share.card, picture: buddy.postcard, url: "guesswork.designedbyalok.com" }, fmt);
    share.blobs[fmt] = await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.92));
  }
  const img = $("share-image");
  if (img.dataset.url) URL.revokeObjectURL(img.dataset.url);
  img.dataset.url = URL.createObjectURL(share.blobs[fmt]);
  img.src = img.dataset.url;
}

/** A postcard of any round: your tower, without the letters. */
async function shareRound(room) {
  const n = room.guesses.length; const won = room.status === "won";
  const hints = room.hintsRevealed; const who = room.players.find((p) => p.id === room.winnerId);
  const mine = room.mode === "solo" || room.winnerId === state.playerId;
  share.kind = "round";
  share.blobs = {};
  share.text = buildEmojiSummary(room);
  share.url = location.origin;
  share.card = {
    rows: n ? room.guesses.map((g) => g.evaluation) : [Array(room.wordLength).fill("purple")],
    title: won ? (n === 1 ? "First try!" : n >= 12 ? "I reached space!" : `Solved in ${n}!`) : "It beat us!",
    line: won && !mine && who ? `${who.name} cracked it · ${room.wordLength} letters` : `${room.wordLength} letters · ${hints ? `${hints} ${hints === 1 ? "hint" : "hints"}` : "no hints"}`,
    badge: "", dare: won ? "Can you beat that?" : "Think you can?",
  };
  $("share-title").textContent = "Share your climb";
  document.querySelector("#modal-streak .share-note").textContent = "Just the colours, so it won't spoil the word.";
  openModal("modal-streak");
  await renderShareImage();
}

async function shareDaily(r) {
  share.result = r;
  share.stats = dailyStats();
  share.blobs = {};
  share.kind = "daily";
  share.text = inviteText(share.stats, share.result);
  share.url = inviteUrl();
  const got = (r?.slots ?? []).filter((x) => x === "won").length;
  share.card = {
    // Four letters on top of five, on top of six: the daily tower is a pyramid.
    rows: [8, 7, 6, 5, 4].map((len, i) => Array(len).fill(r?.slots?.[4 - i] === "won" ? "correct" : "absent")),
    title: got === 5 ? "All five!" : got ? `${got} of 5 words` : "Tough one!",
    line: `Daily Thread #${r?.number ?? dailyNumberFor(localDate())}${r?.themeCorrect ? " · theme named" : ""}`,
    badge: share.stats.streak > 1 ? `${share.stats.streak} days in a row` : "", dare: "Can you name today's theme?",
  };
  document.querySelector("#modal-streak .share-note").textContent = "Anyone who taps your link lands on today's thread.";
  $("share-title").textContent = share.stats.streak > 1 ? `${share.stats.streak}-day streak` : "Share your thread";
  openModal("modal-streak");
  await renderShareImage();
}

function shareFile() {
  return new File([share.blobs[share.format]], `guesswork-${share.kind}-${share.format}.jpg`, { type: "image/jpeg" });
}

function canShareFiles() {
  try {
    return Boolean(navigator.canShare && navigator.canShare({ files: [shareFile()] }));
  } catch {
    return false;
  }
}

function saveShareImage() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(share.blobs[share.format]);
  a.download = `guesswork-${share.kind}-${share.format}.jpg`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

async function shareTo(target) {
  if (!share.blobs[share.format]) await renderShareImage();
  const { text, url } = share;
  const touch = matchMedia("(pointer: coarse)").matches;
  try {
    if (target === "instagram") {
      // Instagram takes images, not links: hand the card to the share sheet
      // (pick Instagram Stories there), or save it to post from the app.
      if (touch && canShareFiles()) { await navigator.share({ files: [shareFile()] }); return; }
      saveShareImage();
      showToast("Card saved. Add it to your Instagram story", 2600);
    } else if (target === "whatsapp") {
      if (touch && canShareFiles()) { await navigator.share({ files: [shareFile()], text: `${text}\n${url}` }); return; }
      window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, "_blank", "noopener");
    } else if (target === "x") {
      window.open(`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, "_blank", "noopener");
    } else if (target === "save") {
      saveShareImage();
      showToast("Card saved", 1800);
    } else if (target === "more") {
      if (navigator.share) {
        const data = canShareFiles() ? { files: [shareFile()], text: `${text}\n${url}` } : { text, url };
        await navigator.share(data);
      } else {
        copyText(`${text}\n${url}`, "Copied with your invite link");
      }
    }
  } catch {
    // The person closed the system share sheet: nothing to do.
  }
}

/**
 * Solo: the streak card. Your week is a row of tiles, like a guess: green
 * when you named the theme, yellow when you played, grey when you skipped,
 * and today waits with a cursor. Milestones are tiles you unlock.
 */
const STREAK_MILESTONES = [3, 7, 14, 30];
let streakRevealed = false;

function renderSoloWeek() {
  const row = $("st-row");
  if (!row) return;
  const stats = dailyStats();
  const playedToday = Boolean(dailyResult(localDate()));
  const n = stats.streak;
  const best = Math.max(stats.best, n);

  const reveal = !streakRevealed && !reduceMotion.matches;
  streakRevealed = true;
  row.innerHTML = stats.week.map((d, i) => {
    const cls = d.state === "named" ? "c" : d.state === "played" ? "p" : d.today ? "today" : d.state === "missed" ? "a" : "blank";
    const delay = reveal ? ` style="animation-delay:${i * 70}ms"` : "";
    return `<span class="st-tile ${cls}${reveal && (cls === "c" || cls === "p" || cls === "a") ? " flip" : ""}"${delay}>${d.label}</span>`;
  }).join("");

  $("st-num").textContent = String(n);
  $("st-num").classList.toggle("lit", n > 0);
  $("st-label").textContent = n === 1 ? "day streak" : "day streak";
  const todayLetter = stats.week[stats.week.length - 1].label;
  $("st-nudge").textContent = playedToday
    ? (n >= 2 ? "Today's done. See you tomorrow" : "Nice start. Come back tomorrow")
    : n > 0 ? `Play today to light up ${todayLetter}` : best > 0 ? `Your best was ${best}. Start again today` : "Play today's thread to start one";

  // Milestones: unlocked ones are green; the next shows how many days to go.
  const next = STREAK_MILESTONES.find((m) => m > best);
  $("st-badges").innerHTML = STREAK_MILESTONES.map((m) => {
    const state = best >= m ? "won" : m === next ? "next" : "locked";
    const left = m - n;
    const title = state === "won" ? `${m}-day streak reached` : `${left} day${left === 1 ? "" : "s"} to go`;
    return `<span class="st-badge ${state}" title="${title}">${m}</span>`;
  }).join("");
}

function renderDailyCard() {
  renderSoloWeek();
  const card = $("daily-card");
  if (!card) return;
  const date = localDate();
  const number = dailyNumberFor(date);
  // Before launch day in this time zone there's no Daily Thread yet.
  card.classList.toggle("pre-launch", number < 1);
  if (number < 1) { card.innerHTML = ""; return; }
  const done = dailyResult(date);
  const inProgress = !done && localStorage.getItem(`gw_daily_room_${date}`);
  card.classList.toggle("done", Boolean(done));
  if (done) {
    const squares = done.slots.map((st) => `<i class="${st === "won" ? "won" : "lost"}"></i>`).join("");
    card.innerHTML = `
      <img class="i3" src="/icons/3d/calendar.webp" alt="" width="60" height="60" />
      <span class="dc-copy"><strong>Daily Thread #${number}</strong><span class="dc-result">${squares}<em>Theme ${done.themeCorrect ? "✓" : "✗"}</em></span></span>
      <span class="dc-action"><svg class="i i-sm"><use href="#i-share"/></svg>Share</span>`;
  } else {
    card.innerHTML = `
      <img class="i3" src="/icons/3d/calendar.webp" alt="" width="60" height="60" />
      <span class="dc-copy"><strong>Daily Thread #${number}</strong><span>Today's five words, one hidden theme</span></span>
      <span class="dc-action">${inProgress ? "Continue" : "Play"}<svg class="i i-sm"><use href="#i-arrow-right"/></svg></span>`;
  }
}

async function startDaily() {
  const date = localDate();
  const done = dailyResult(date);
  if (done) return shareDaily(done);
  // Resume today's game if it's still around, rather than starting over.
  const savedCode = localStorage.getItem(`gw_daily_room_${date}`);
  const saved = savedCode && getRoomSession(savedCode);
  if (saved?.token) {
    try {
      const joined = await apiFetch(`/api/rooms/${savedCode}/join`, {
        method: "POST",
        body: JSON.stringify({ playerToken: saved.token }),
      });
      await enterRoom(joined.room, joined.playerToken, joined.playerId);
      return;
    } catch {
      // The room has expired: start today's thread again.
    }
  }
  try {
    const name = $("solo-p1-name").value.trim() || localStorage.getItem("wd_player_name") || "You";
    const res = await apiFetch("/api/rooms", {
      method: "POST",
      body: JSON.stringify({ mode: "solo", dailyDate: date, player1Name: name }),
    });
    localStorage.setItem(`gw_daily_room_${date}`, res.room.code);
    await enterRoom(res.room, res.playerToken, res.playerId);
  } catch (err) {
    showToast(err.message, 2500);
  }
}

function saveDailyResult(room) {
  const d = room.daily;
  const t = room.thread;
  if (!d || !t || t.phase !== "done" || dailyResult(d.date)) return;
  const threadRounds = room.history.slice(-t.total);
  localStorage.setItem(
    `gw_daily_result_${d.date}`,
    JSON.stringify({
      number: d.number,
      slots: t.slots.map((sl) => sl?.status || "revealed"),
      guesses: threadRounds.map((h) => h.attempts),
      themeCorrect: t.picks?.[state.playerId] === t.theme,
      theme: t.theme,
    }),
  );
  scheduleKeep();
}

// ---------- The Thread ----------

const THREAD_WORDS = ["first", "second", "third", "fourth", "fifth"];

function renderThreadStrip() {
  const room = state.room;
  const strip = $("thread-strip");
  const t = room?.thread;
  strip.classList.toggle("hidden", !t);
  strip.dataset.phase = t ? t.phase : "";
  // A thread sets each word's length, so the length picker is locked.
  $("btn-complexity").disabled = Boolean(t);
  if (!t) return;
  const current = t.phase === "words" && room.status === "playing" ? t.step : -1;
  const slots = t.lengths.map((len, i) => {
    const slot = t.slots[i];
    const cls = slot ? (slot.status === "won" ? "solved" : "revealed") : i === current ? "current" : "upcoming";
    const body = slot
      ? `<span class="ts-word">${escapeHtml(slot.word)}</span>`
      : `<span class="ts-dots" aria-hidden="true">${"<i></i>".repeat(len)}</span>`;
    return `<div class="ts-slot ${cls}" aria-label="${len}-letter word${slot ? `: ${escapeHtml(slot.word)}` : ""}">${body}<span class="ts-len">${len}</span></div>`;
  }).join("");
  const sheetOpen = $("modal-round-end").dataset.state === "open";
  // During the theme round the strip always offers a way back to the picker
  // (after a refresh, a rejoin, or closing the sheet).
  const label = t.phase === "words"
    ? `<span class="ts-label">${room.daily ? `Daily #${room.daily.number} · ` : ""}Word ${t.step + 1} of ${t.total} · all share a theme</span>`
    : t.phase === "theme"
      ? (sheetOpen ? `<span class="ts-label">Name the theme</span>` : `<button type="button" class="ts-action" data-open-theme>Name the theme →</button>`)
      : `<span class="ts-label">Theme: ${escapeHtml(t.theme || "")}</span>`;
  strip.innerHTML = `<div class="ts-head"><span class="ts-title">The Thread</span>${label}</div><div class="ts-slots">${slots}</div>`;
}

function threadPicker(room) {
  // Pass-and-play: the next player who hasn't picked. Online/solo: you.
  const t = room.thread;
  if (room.mode === "local") return room.players.find((p) => !t.pickedBy.includes(p.id)) || null;
  return room.players.find((p) => p.id === state.playerId) || null;
}

function renderThreadPanel(room) {
  syncRoundEndLayout(room);
  const panel = $("thread-panel");
  const t = room.thread;
  panel.classList.toggle("hidden", !t);
  panel.closest(".modal-card").classList.toggle("thread-final", Boolean(t && t.phase !== "words"));
  document.querySelector("#modal-round-end .next-complexity-box").classList.toggle("hidden", Boolean(t));
  const nextBtn = $("btn-next-round");
  if (!t) {
    nextBtn.classList.remove("hidden");
    nextBtn.querySelector("span").textContent = "Next round";
    return;
  }

  const chips = t.lengths.map((len, i) => {
    const slot = t.slots[i];
    return slot
      ? `<span class="tp-chip ${slot.status}">${escapeHtml(slot.word)}</span>`
      : `<span class="tp-chip empty">${len} letters</span>`;
  }).join("");

  let body = "";
  if (t.phase === "words") {
    const left = t.total - (t.step + 1);
    body = `<p class="tp-lede">${left} more ${left === 1 ? "word" : "words"} on this thread. They all share one hidden theme.</p>`;
    nextBtn.classList.remove("hidden");
    nextBtn.querySelector("span").textContent = `Next word · ${t.lengths[t.step + 1]} letters`;
  } else if (t.phase === "theme") {
    nextBtn.classList.add("hidden");
    const picker = threadPicker(room);
    const mine = picker && !t.pickedBy.includes(picker.id);
    const waiting = room.players.filter((p) => !t.pickedBy.includes(p.id)).map((p) => p.name);
    const prompt = room.mode === "local" && picker
      ? `Pass to <strong>${escapeHtml(picker.name)}</strong>: what ties these five together?`
      : mine
        ? "What ties these five together?"
        : `Waiting for ${escapeHtml(waiting.join(", "))}…`;
    body = `
      <p class="tp-lede">${prompt} <span class="tp-bonus">+${t.bonus}</span></p>
      <div class="tp-options">
        ${t.options.map((o) => `<button type="button" class="tp-option" data-theme-option="${escapeHtml(o)}" ${mine ? "" : "disabled"}>${escapeHtml(o)}</button>`).join("")}
      </div>`;
  } else {
    // Celebrate once per thread on every screen that earned it: yours online,
    // anyone's on a shared screen. Runs however the result arrives.
    if (state.threadCelebrated !== room.roundNumber) {
      state.threadCelebrated = room.roundNumber;
      const picks = t.picks || {};
      const earned = room.mode === "local" ? Object.values(picks).includes(t.theme) : picks[state.playerId] === t.theme;
      if (earned) {
        playWin("win");
        spawnConfetti();
      }
      setTimeout(() => buddy.onTheme(earned, t.theme), 80);
    }
    const named = room.players.some((p) => t.picks?.[p.id] === t.theme);
    $("round-end-title").textContent = named ? "You named it!" : "So that was it!";
    $("round-end-badge").textContent = room.daily ? `Daily Thread #${room.daily.number}` : "The Thread";
    nextBtn.classList.remove("hidden");
    nextBtn.querySelector("span").textContent = "New thread";
    if (room.daily) saveDailyResult(room);
    const results = room.players.map((p) => {
      const pick = t.picks?.[p.id];
      const right = pick === t.theme;
      return `<li class="${right ? "right" : "wrong"}"><span>${escapeHtml(room.mode === "solo" ? "You" : p.name)}</span><span>${pick ? escapeHtml(pick) : "No pick"}</span><strong>${right ? `+${t.bonus}` : "0"}</strong></li>`;
    }).join("");
    const dailyRes = room.daily ? dailyResult(room.daily.date) : null;
    body = `
      <p class="tp-lede">The thread was</p>
      <div class="tp-theme">${escapeHtml(t.theme)}</div>
      <ul class="tp-results">${results}</ul>
`;
  }
  panel.innerHTML = `<span class="eyebrow">${room.daily ? `Daily Thread #${room.daily.number}` : "The Thread"}</span><div class="tp-chips">${chips}</div>${body}`;
  renderRoundScores(room);
}

function computeRoundDuelStats(room) {
  const count = Math.max(2, room.players.length);
  const stats = Array.from({ length: count }, () => ({ greens: 0, yellows: 0, points: 0 }));
  for (const g of room.guesses) {
    const bucket = stats[g.playerIndex];
    if (!bucket) continue;
    for (const st of g.evaluation) {
      if (st === "correct") {
        bucket.greens += 1;
        bucket.points += 2;
      } else if (st === "present") {
        bucket.yellows += 1;
        bucket.points += 1;
      }
    }
  }
  return stats;
}

function renderPlayersStrip() {
  const room = state.room;
  if (!room) return;

  const maxP = room.maxPlayers || room.players.length;
  const isSolo = room.mode === "solo" || maxP === 1;
  const isMulti = !isSolo && maxP >= 3;
  // Shown again below for duos; solo and group use the turn line instead.
  $("game-status").classList.add("hidden");
  const duelHud = document.querySelector(".duel-hud");
  if (duelHud) {
    duelHud.classList.toggle("hidden", isSolo);
    duelHud.classList.toggle("solo-mode", isSolo);
    duelHud.classList.toggle("multi-mode", isMulti);
  }
  if (isSolo) {
    $("complexity-pill-label").textContent = `${room.wordLength} letters`;
    return;
  }

  const p1 = room.players[0];
  const p2 = room.players[1];
  const card1 = $("card-p1");
  const card2 = $("card-p2");
  const duelStats = computeRoundDuelStats(room);
  const multiRoster = $("multi-roster");

  if (isMulti && multiRoster) {
    multiRoster.classList.remove("hidden");
    multiRoster.innerHTML = "";
    for (let i = 0; i < maxP; i++) {
      const p = room.players[i];
      const color = PLAYER_COLORS[i % PLAYER_COLORS.length];
      const chip = document.createElement("div");
      const isActive = p && room.status === "playing" && room.currentTurnIndex === i;
      chip.className = `roster-chip${isActive ? " active-turn" : ""}${!p ? " waiting" : ""}${isSteppedAway(p) ? " is-away" : ""}`;
      chip.style.setProperty("--chip-color", color);
      if (p) {
        const isMe = room.mode === "online" && state.playerId === p.id;
        chip.innerHTML = `
          <span class="roster-chip-left">
            <span class="roster-dot">${buddy.faceFor(i) ? `<img src="${buddy.faceFor(i)}" alt="" />` : escapeHtml(p.name.slice(0, 1).toUpperCase())}</span>
            <span class="roster-name">${escapeHtml(isMe ? `${p.name} (you)` : p.name)}</span>
          </span>
          ${isSteppedAway(p) ? `<span class="roster-away">Away</span>` : ""}
          <span class="roster-score">${p.score}</span>
        `;
        if (room.mode === "local" || isMe) {
          chip.style.cursor = "pointer";
          chip.title = "Tap to rename";
          chip.addEventListener("click", () => promptRename(p.id, p.name));
        }
      } else {
        chip.innerHTML = `
          <span class="roster-chip-left">
            <span class="roster-dot">?</span>
            <span class="roster-name">P${i + 1}</span>
          </span>
          <span class="roster-score">-</span>
        `;
      }
      multiRoster.appendChild(chip);
    }
    const activeChip = multiRoster.querySelector(".roster-chip.active-turn");
    if (activeChip) {
      activeChip.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    }
    return;
  } else if (multiRoster) {
    multiRoster.classList.add("hidden");
  }

  if (p1) {
    const isMe1 = room.mode === "online" && state.playerId === p1.id;
    $("name-p1").textContent = isMe1 ? `${p1.name} (you)` : p1.name;
    paintFace($("avatar-p1"), 0, p1.name.slice(0, 1).toUpperCase());
    setScore("score-p1", p1);
    const s1 = duelStats[0];
    $("status-p1").textContent = turnLabel(room, 0, p1, isMe1);
    $("edit-name-p1").disabled = room.mode === "online" && !isMe1;
  }

  if (!isSolo) {
    if (p2) {
      const isMe2 = room.mode === "online" && state.playerId === p2.id;
      $("name-p2").textContent = isMe2 ? `${p2.name} (you)` : p2.name;
      paintFace($("avatar-p2"), 1, p2.name.slice(0, 1).toUpperCase());
      setScore("score-p2", p2);
      const s2 = duelStats[1];
      $("status-p2").textContent = turnLabel(room, 1, p2, isMe2);
      $("edit-name-p2").disabled = room.mode === "online" && !isMe2;
    } else {
      $("name-p2").textContent = "Partner";
      delete $("avatar-p2").dataset.face;
      $("avatar-p2").textContent = "?";
      $("score-p2").textContent = "0";
      $("status-p2").textContent = "Invite pending";
      $("edit-name-p2").disabled = true;
    }

    const totalPts = duelStats[0].points + duelStats[1].points;
    const p1Pct = totalPts === 0 ? 50 : Math.max(12, Math.min(88, Math.round((duelStats[0].points / totalPts) * 100)));
    $("duel-meter-p1").style.width = `${p1Pct}%`;
    $("duel-meter-p2").style.width = `${100 - p1Pct}%`;
  }

  card1.classList.toggle("active-turn", !isSolo && room.status === "playing" && room.currentTurnIndex === 0);
  card2.classList.toggle("active-turn", !isSolo && room.status === "playing" && room.currentTurnIndex === 1);
  card1.classList.toggle("is-away", isSteppedAway(p1));
  card2.classList.toggle("is-away", isSteppedAway(p2));

  $("badge-round").textContent = `R${room.roundNumber}`;
  const attemptNo = room.status === "playing" ? room.guesses.length + 1 : room.guesses.length;
  $("badge-attempts").textContent = `Guess ${attemptNo}`;
  const status = $("game-status");
  const isDuo = !isSolo && !isMulti;
  status.classList.toggle("hidden", !isDuo);
  if (isDuo) {
    const narrow = matchMedia("(max-width: 440px)").matches;
    status.textContent = room.thread && room.thread.phase === "words"
      ? `${narrow ? "" : "Word "}${room.thread.step + 1}/${room.thread.total} · Guess ${attemptNo}`
      : `${narrow ? "R" : "Round "}${room.roundNumber} · Guess ${attemptNo}`;
  }
  $("complexity-pill-label").textContent = `${room.wordLength} letters`;
}

// The duo face-off shows whose move it is under each name.
/** A player's little Hunch face, or their initial until 3D is ready. */
function playerFace(index, name, color) {
  const pic = buddy.faceFor(index);
  return pic ? `<span class="roster-dot face"><img src="${pic}" alt="" /></span>` : `<span class="roster-dot" style="background:${color}">${escapeHtml(name.slice(0, 1).toUpperCase())}</span>`;
}

function paintFace(el, index, letter) {
  const pic = buddy.faceFor(index);
  if (pic) { if (el.dataset.face !== String(index)) { el.dataset.face = String(index); el.innerHTML = `<img src="${pic}" alt="" />`; } }
  else { delete el.dataset.face; el.textContent = letter; }
}

function turnLabel(room, index, player, isMe) {
  if (isSteppedAway(player)) return "Away";
  if (room.mode === "online" && !player.connected) return "Offline";
  if (room.clock?.away?.includes(player.id)) return "Away";
  if (room.status !== "playing") return room.winnerId === player.id ? "Solved it" : "";
  if (room.currentTurnIndex !== index) return "Waiting";
  if (room.mode === "online" && !isMe) return "Their turn";
  return "Your turn";
}

function statDots(s) {
  return `<span class="stat-dot" style="--sc: var(--t-correct)">${s.greens}</span><span class="stat-dot" style="--sc: var(--t-present)">${s.yellows}</span>`;
}

function setScore(id, player) {
  const el = $(id);
  const prev = state.lastScores[player.id];
  el.textContent = String(player.score);
  if (prev !== undefined && player.score > prev) {
    el.classList.remove("bump");
    void el.offsetWidth;
    el.classList.add("bump");
  }
  state.lastScores[player.id] = player.score;
}

function renderTurnBanner() {
  const room = state.room;
  if (!room) return;
  const banner = $("turn-banner");
  const textEl = $("turn-banner-text");
  const typingEl = $("typing-indicator");

  const prevText = textEl.textContent;
  banner.classList.remove("turn-p1", "turn-p2", "turn-done");
  banner.style.color = "";
  typingEl.classList.add("hidden");

  if (room.status === "won") {
    const winner = room.players.find((p) => p.id === room.winnerId);
    banner.classList.add("turn-done");
    textEl.textContent = room.mode === "solo"
      ? `Solved in ${room.guesses.length}`
      : `${winner ? winner.name : "Solved"} got it in ${room.guesses.length}`;
    animateBannerText(textEl, prevText);
    return;
  }

  if (room.status === "revealed") {
    banner.classList.add("turn-done");
    textEl.textContent = `The word was ${room.targetWord}`;
    animateBannerText(textEl, prevText);
    return;
  }

  if (room.mode === "solo") {
    const solved = room.players[0]?.score ?? 0;
    const attemptNo = room.status === "playing" ? room.guesses.length + 1 : room.guesses.length;
    banner.classList.add("turn-p1");
    // Phones get a shorter line so the hint and give-up pills fit beside it.
    const narrow = matchMedia("(max-width: 440px)").matches;
    textEl.textContent = room.thread && room.thread.phase === "words"
      ? (room.daily
        ? `${narrow ? "#" : "Daily #"}${room.daily.number} · Guess ${attemptNo}`
        : `${narrow ? "" : "Word "}${room.thread.step + 1}/${room.thread.total} · Guess ${attemptNo}`)
      : narrow
        ? `R${room.roundNumber} · Guess ${attemptNo}`
        : `Round ${room.roundNumber} · Guess ${attemptNo} · ${solved} solved`;
    animateBannerText(textEl, prevText);
    return;
  }

  const active = room.players[room.currentTurnIndex];
  const color = PLAYER_COLORS[(room.currentTurnIndex || 0) % PLAYER_COLORS.length];
  banner.style.color = color;

  if (!active) {
    textEl.textContent = "Waiting for players…";
    return;
  }

  const nextPlayer = room.players.length > 2
    ? room.players[(room.currentTurnIndex + 1) % room.players.length]
    : null;
  const isMulti = (room.maxPlayers || 2) >= 3;

  if (isMulti && nextPlayer) {
    const label = room.mode === "online" && active.id === state.playerId ? "You" : active.name;
    textEl.textContent = label === "You" ? `Your turn · ${nextPlayer.name} next` : `${label}'s turn · ${nextPlayer.name} next`;
  } else if (room.mode === "local") {
    textEl.textContent = `${active.name}'s turn`;
  } else if (active.id === state.playerId) {
    textEl.textContent = `Your turn`;
  } else {
    textEl.textContent = `${active.name}'s turn`;
  }
  if (room.mode === "online" && active.id !== state.playerId && state.partnerTyping && state.partnerTyping.count > 0) {
    typingEl.innerHTML = "<i></i>".repeat(Math.min(8, state.partnerTyping.count));
    typingEl.classList.remove("hidden");
  }
  animateBannerText(textEl, prevText);
  $("complexity-pill-label").textContent = `${room.wordLength} letters`;
}

function animateBannerText(el, prevText) {
  if (prevText === el.textContent) return;
  el.classList.remove("swap");
  void el.offsetWidth;
  el.classList.add("swap");
}

function renderComplexityLadder() {
  const room = state.room;
  if (!room) return;
  const canSwitchNow = room.status === "playing" && room.guesses.length === 0;

  document.querySelectorAll(".ladder-step").forEach((btn) => {
    const len = Number(btn.dataset.len);
    btn.classList.toggle("active", len === room.wordLength);
    btn.classList.toggle("locked", !canSwitchNow && len !== room.wordLength);
    btn.title = canSwitchNow
      ? `Switch current round to ${len} letters`
      : len === room.wordLength
        ? `Current complexity: ${len} letters`
        : "Finish or reveal current word to change length";
  });
}

// ---------- Clue cards ----------

// Icons for the categories: Phosphor (MIT), placed by scripts/make-icons.mjs.
const CLUE_ICONS = {
  food: '<path fill="currentColor" stroke="none" d="M216,40V224a8,8,0,0,1-16,0V176H152a8,8,0,0,1-8-8,268.75,268.75,0,0,1,7.22-56.88c9.78-40.49,28.32-67.63,53.63-78.47A8,8,0,0,1,216,40Zm-96.11-1.31a8,8,0,1,0-15.78,2.63L111.89,88H88V40a8,8,0,0,0-16,0V88H48.11l7.78-46.68a8,8,0,1,0-15.78-2.63l-8,48A8.17,8.17,0,0,0,32,88a48.07,48.07,0,0,0,40,47.32V224a8,8,0,0,0,16,0V135.32A48.07,48.07,0,0,0,128,88a8.17,8.17,0,0,0-.11-1.31Z"/>',
  paw: '<path fill="currentColor" stroke="none" d="M240,108a28,28,0,1,1-28-28A28,28,0,0,1,240,108ZM72,108a28,28,0,1,0-28,28A28,28,0,0,0,72,108ZM92,88A28,28,0,1,0,64,60,28,28,0,0,0,92,88Zm72,0a28,28,0,1,0-28-28A28,28,0,0,0,164,88Zm23.12,60.86a35.3,35.3,0,0,1-16.87-21.14,44,44,0,0,0-84.5,0A35.25,35.25,0,0,1,69,148.82,40,40,0,0,0,88,224a39.48,39.48,0,0,0,15.52-3.13,64.09,64.09,0,0,1,48.87,0,40,40,0,0,0,34.73-72Z"/>',
  leaf: '<path fill="currentColor" stroke="none" d="M223.45,40.07a8,8,0,0,0-7.52-7.52C139.8,28.08,78.82,51,52.82,94a87.09,87.09,0,0,0-12.76,49A101.72,101.72,0,0,0,46.7,175.2a4,4,0,0,0,6.61,1.43l85-86.3a8,8,0,0,1,11.32,11.32L56.74,195.94,42.55,210.13a8.2,8.2,0,0,0-.6,11.1,8,8,0,0,0,11.71.43l16.79-16.79c14.14,6.84,28.41,10.57,42.56,11.07q1.67.06,3.33.06A86.93,86.93,0,0,0,162,203.18C205,177.18,227.93,116.21,223.45,40.07Z"/>',
  zap: '<path fill="currentColor" stroke="none" d="M213.85,125.46l-112,120a8,8,0,0,1-13.69-7l14.66-73.33L45.19,143.49a8,8,0,0,1-3-13l112-120a8,8,0,0,1,13.69,7L153.18,90.9l57.63,21.61a8,8,0,0,1,3,12.95Z"/>',
  home: '<path fill="currentColor" stroke="none" d="M224,120v96a8,8,0,0,1-8,8H160a8,8,0,0,1-8-8V164a4,4,0,0,0-4-4H108a4,4,0,0,0-4,4v52a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V120a16,16,0,0,1,4.69-11.31l80-80a16,16,0,0,1,22.62,0l80,80A16,16,0,0,1,224,120Z"/>',
  type: '<path fill="currentColor" stroke="none" d="M200,156c0,6.5-7.33,12-16,12s-16-5.5-16-12,7.33-12,16-12S200,149.5,200,156ZM232,56V200a16,16,0,0,1-16,16H40a16,16,0,0,1-16-16V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56ZM143.37,172.88l-44-104a8,8,0,0,0-14.74,0l-44,104a8,8,0,0,0,14.74,6.24L66.84,152h50.32l11.47,27.12a8,8,0,0,0,14.74-6.24ZM216,124c0-15.44-14.36-28-32-28a34.86,34.86,0,0,0-20.78,6.68,8,8,0,0,0,9.56,12.83A18.84,18.84,0,0,1,184,112c8.56,0,15.8,5.36,16,11.76v8A35.24,35.24,0,0,0,184,128c-17.64,0-32,12.56-32,28s14.36,28,32,28a35.13,35.13,0,0,0,16.93-4.26A8,8,0,0,0,216,176ZM73.61,136h36.78L92,92.53Z"/>',
  pin: '<path fill="currentColor" stroke="none" d="M128,16a88.1,88.1,0,0,0-88,88c0,75.3,80,132.17,83.41,134.55a8,8,0,0,0,9.18,0C136,236.17,216,179.3,216,104A88.1,88.1,0,0,0,128,16Zm0,56a32,32,0,1,1-32,32A32,32,0,0,1,128,72Z"/>',
  compass: '<path fill="currentColor" stroke="none" d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm51.58,57.79-32,64a4.08,4.08,0,0,1-1.79,1.79l-64,32a4,4,0,0,1-5.37-5.37l32-64a4.08,4.08,0,0,1,1.79-1.79l64-32A4,4,0,0,1,179.58,81.79Z"/>',
  cup: '<path fill="currentColor" stroke="none" d="M208,80H32a8,8,0,0,0-8,8v48a96.3,96.3,0,0,0,32.54,72H32a8,8,0,0,0,0,16H208a8,8,0,0,0,0-16H183.46a96.59,96.59,0,0,0,27-40.09A40,40,0,0,0,248,128v-8A40,40,0,0,0,208,80Zm24,48a24,24,0,0,1-17.2,23,95.78,95.78,0,0,0,1.2-15V97.38A24,24,0,0,1,232,120ZM112,56V24a8,8,0,0,1,16,0V56a8,8,0,0,1-16,0Zm32,0V24a8,8,0,0,1,16,0V56a8,8,0,0,1-16,0ZM80,56V24a8,8,0,0,1,16,0V56a8,8,0,0,1-16,0Z"/>',
  sun: '<path fill="currentColor" stroke="none" d="M120,40V16a8,8,0,0,1,16,0V40a8,8,0,0,1-16,0Zm8,24a64,64,0,1,0,64,64A64.07,64.07,0,0,0,128,64ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-16-16A8,8,0,0,0,42.34,53.66Zm0,116.68-16,16a8,8,0,0,0,11.32,11.32l16-16a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l16-16a8,8,0,0,0-11.32-11.32l-16,16A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32-11.32ZM48,128a8,8,0,0,0-8-8H16a8,8,0,0,0,0,16H40A8,8,0,0,0,48,128Zm80,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V216A8,8,0,0,0,128,208Zm112-88H216a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Z"/>',
  chip: '<path fill="currentColor" stroke="none" d="M104,104h48v48H104Zm136,48a8,8,0,0,1-8,8H216v40a16,16,0,0,1-16,16H160v16a8,8,0,0,1-16,0V216H112v16a8,8,0,0,1-16,0V216H56a16,16,0,0,1-16-16V160H24a8,8,0,0,1,0-16H40V112H24a8,8,0,0,1,0-16H40V56A16,16,0,0,1,56,40H96V24a8,8,0,0,1,16,0V40h32V24a8,8,0,0,1,16,0V40h40a16,16,0,0,1,16,16V96h16a8,8,0,0,1,0,16H216v32h16A8,8,0,0,1,240,152ZM168,96a8,8,0,0,0-8-8H96a8,8,0,0,0-8,8v64a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8Z"/>',
  flask: '<path fill="currentColor" stroke="none" d="M221.69,199.77,160,96.92V40h8a8,8,0,0,0,0-16H88a8,8,0,0,0,0,16h8V96.92L34.31,199.77A16,16,0,0,0,48,224H208a16,16,0,0,0,13.72-24.23Zm-90.08-42.91c-15.91-8.05-31.05-12.32-45.22-12.81l24.47-40.8A7.93,7.93,0,0,0,112,99.14V40h32V99.14a7.93,7.93,0,0,0,1.14,4.11L183.36,167C171.4,169.34,154.29,168.34,131.61,156.86Z"/>',
  music: '<path fill="currentColor" stroke="none" d="M212.92,17.71a7.89,7.89,0,0,0-6.86-1.46l-128,32A8,8,0,0,0,72,56V166.1A36,36,0,1,0,88,196V102.25l112-28V134.1A36,36,0,1,0,216,164V24A8,8,0,0,0,212.92,17.71Z"/>',
  dice: '<path fill="currentColor" stroke="none" d="M247.44,173.75a.68.68,0,0,0,0-.14L231.05,89.44c0-.06,0-.12,0-.18A60.08,60.08,0,0,0,172,40H83.89a59.88,59.88,0,0,0-59,49.52L8.58,173.61a.68.68,0,0,0,0,.14,36,36,0,0,0,60.9,31.71l.35-.37L109.52,160h37l39.71,45.09c.11.13.23.25.35.37A36.08,36.08,0,0,0,212,216a36,36,0,0,0,35.43-42.25ZM104,112H96v8a8,8,0,0,1-16,0v-8H72a8,8,0,0,1,0-16h8V88a8,8,0,0,1,16,0v8h8a8,8,0,0,1,0,16Zm40-8a8,8,0,0,1,8-8h24a8,8,0,0,1,0,16H152A8,8,0,0,1,144,104Zm84.37,87.47a19.84,19.84,0,0,1-12.9,8.23A20.09,20.09,0,0,1,198,194.31L167.8,160H172a60,60,0,0,0,51-28.38l8.74,45A19.82,19.82,0,0,1,228.37,191.47Z"/>',
  people: '<path fill="currentColor" stroke="none" d="M64.12,147.8a4,4,0,0,1-4,4.2H16a8,8,0,0,1-7.8-6.17,8.35,8.35,0,0,1,1.62-6.93A67.79,67.79,0,0,1,37,117.51a40,40,0,1,1,66.46-35.8,3.94,3.94,0,0,1-2.27,4.18A64.08,64.08,0,0,0,64,144C64,145.28,64,146.54,64.12,147.8Zm182-8.91A67.76,67.76,0,0,0,219,117.51a40,40,0,1,0-66.46-35.8,3.94,3.94,0,0,0,2.27,4.18A64.08,64.08,0,0,1,192,144c0,1.28,0,2.54-.12,3.8a4,4,0,0,0,4,4.2H240a8,8,0,0,0,7.8-6.17A8.33,8.33,0,0,0,246.17,138.89Zm-89,43.18a48,48,0,1,0-58.37,0A72.13,72.13,0,0,0,65.07,212,8,8,0,0,0,72,224H184a8,8,0,0,0,6.93-12A72.15,72.15,0,0,0,157.19,182.07Z"/>',
  shirt: '<path fill="currentColor" stroke="none" d="M247.59,61.22,195.83,33A8,8,0,0,0,192,32H160a8,8,0,0,0-8,8,24,24,0,0,1-48,0,8,8,0,0,0-8-8H64a8,8,0,0,0-3.84,1L8.41,61.22A15.76,15.76,0,0,0,1.82,82.48l19.27,36.81A16.37,16.37,0,0,0,35.67,128H56v80a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V128h20.34a16.37,16.37,0,0,0,14.58-8.71l19.27-36.81A15.76,15.76,0,0,0,247.59,61.22ZM35.67,112a.62.62,0,0,1-.41-.13L16.09,75.26,56,53.48V112Zm185.07-.14a.55.55,0,0,1-.41.14H200V53.48l39.92,21.78Z"/>',
  medal: '<path fill="currentColor" stroke="none" d="M232,64H208V48a8,8,0,0,0-8-8H56a8,8,0,0,0-8,8V64H24A16,16,0,0,0,8,80V96a40,40,0,0,0,40,40h3.65A80.13,80.13,0,0,0,120,191.61V216H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16H136V191.58c31.94-3.23,58.44-25.64,68.08-55.58H208a40,40,0,0,0,40-40V80A16,16,0,0,0,232,64ZM48,120A24,24,0,0,1,24,96V80H48v32q0,4,.39,8ZM232,96a24,24,0,0,1-24,24h-.5a81.81,81.81,0,0,0,.5-8.9V80h24Z"/>',
  book: '<path fill="currentColor" stroke="none" d="M240,56V200a8,8,0,0,1-8,8H160a24,24,0,0,0-24,23.94,7.9,7.9,0,0,1-5.12,7.55A8,8,0,0,1,120,232a24,24,0,0,0-24-24H24a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8H88a32,32,0,0,1,32,32v87.73a8.17,8.17,0,0,0,7.47,8.25,8,8,0,0,0,8.53-8V80a32,32,0,0,1,32-32h64A8,8,0,0,1,240,56Z"/>',
  quill: '<path fill="currentColor" stroke="none" d="M232,32a8,8,0,0,0-8-8c-44.08,0-89.31,49.71-114.43,82.63A60,60,0,0,0,32,164c0,30.88-19.54,44.73-20.47,45.37A8,8,0,0,0,16,224H92a60,60,0,0,0,57.37-77.57C182.3,121.31,232,76.08,232,32ZM124.42,113.55q5.14-6.66,10.09-12.55A76.23,76.23,0,0,1,155,121.49q-5.9,4.94-12.55,10.09A60.54,60.54,0,0,0,124.42,113.55Zm42.7-2.68a92.57,92.57,0,0,0-22-22c31.78-34.53,55.75-45,69.9-47.91C212.17,55.12,201.65,79.09,167.12,110.87Z"/>',
  cloud: '<path fill="currentColor" stroke="none" d="M160.06,40A88.1,88.1,0,0,0,81.29,88.67h0A87.48,87.48,0,0,0,72,127.73,8.18,8.18,0,0,1,64.57,136,8,8,0,0,1,56,128a103.66,103.66,0,0,1,5.34-32.92,4,4,0,0,0-4.75-5.18A64.09,64.09,0,0,0,8,152c0,35.19,29.75,64,65,64H160a88.09,88.09,0,0,0,87.93-91.48C246.11,77.54,207.07,40,160.06,40Z"/>',
  box: '<path fill="currentColor" stroke="none" d="M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,120,47.65,76,128,32l80.35,44Zm8,99.64V133.83l80-43.78v85.76Z"/>',
  heart: '<path fill="currentColor" stroke="none" d="M240,102c0,70-103.79,126.66-108.21,129a8,8,0,0,1-7.58,0C119.79,228.66,16,172,16,102A62.07,62.07,0,0,1,78,40c20.65,0,38.73,8.88,50,23.89C139.27,48.88,157.35,40,178,40A62.07,62.07,0,0,1,240,102Z"/>',
  star: '<path fill="currentColor" stroke="none" d="M234.29,114.85l-45,38.83L203,211.75a16.4,16.4,0,0,1-24.5,17.82L128,198.49,77.47,229.57A16.4,16.4,0,0,1,53,211.75l13.76-58.07-45-38.83A16.46,16.46,0,0,1,31.08,86l59-4.76,22.76-55.08a16.36,16.36,0,0,1,30.27,0l22.75,55.08,59,4.76a16.46,16.46,0,0,1,9.37,28.86Z"/>',
  waves: '<path fill="currentColor" stroke="none" d="M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM197.2,176.87c-13.07,11.18-24.9,15.1-35.64,15.1-14.26,0-26.62-6.92-37.47-13-18.41-10.31-32.95-18.45-54.89.31a8,8,0,1,1-10.4-12.16c30.42-26,54.09-12.76,73.11-2.11,18.41,10.31,33,18.45,54.89-.31a8,8,0,0,1,10.4,12.16Zm0-44c-13.07,11.18-24.9,15.1-35.64,15.1-14.26,0-26.62-6.92-37.47-13-18.41-10.31-32.95-18.45-54.89.31a8,8,0,0,1-10.4-12.16c30.42-26,54.09-12.76,73.11-2.11,18.41,10.31,33,18.45,54.89-.31a8,8,0,1,1,10.4,12.16Zm0-44c-13.07,11.18-24.9,15.1-35.64,15.1-14.26,0-26.62-6.92-37.47-13-18.41-10.31-32.95-18.45-54.89.31A8,8,0,0,1,58.8,79.13c30.42-26,54.09-12.76,73.11-2.11,18.41,10.31,33,18.45,54.89-.31a8,8,0,1,1,10.4,12.16Z"/>',
  clock: '<path fill="currentColor" stroke="none" d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm56,112H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48a8,8,0,0,1,0,16Z"/>',
  quote: '<path fill="currentColor" stroke="none" d="M132,24A100.11,100.11,0,0,0,32,124v84a16,16,0,0,0,16,16h84a100,100,0,0,0,0-200Zm32,128H96a8,8,0,0,1,0-16h68a8,8,0,0,1,0,16Zm0-32H96a8,8,0,0,1,0-16h68a8,8,0,0,1,0,16Z"/>',
};
const CATEGORY_ICON = {
  Food: "food", Kitchen: "cup", Drink: "cup", Animals: "paw", Nature: "leaf", Action: "zap", Adventure: "compass",
  Home: "home", Safety: "home", Adjective: "type", Adverb: "type", Words: "type", Places: "pin", Travel: "compass",
  Everyday: "sun", Light: "sun", Tech: "chip", Science: "flask", Numbers: "flask", Music: "music", Sound: "music",
  Audio: "music", Games: "dice", People: "people", Character: "people", Social: "people", Clothing: "shirt",
  Sports: "medal", Sport: "medal", Culture: "book", Books: "book", History: "book", School: "book", Film: "book",
  Arts: "quill", Art: "quill", Design: "quill", Writing: "quill", Colors: "quill", Color: "quill",
  Weather: "cloud", Winter: "cloud", Material: "box", Geology: "box", Shapes: "box", Tools: "box",
  Emotion: "heart", Mind: "heart", Body: "heart", Health: "heart", Space: "star", Fantasy: "star",
  Abstract: "star", Ocean: "waves", Time: "clock",
};
const clueIcon = (name) => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${CLUE_ICONS[name] ?? CLUE_ICONS.compass}</svg>`;

/** What Hunch says when nothing else is happening. Often, nothing. */
function stageLine(room) {
  if (room.status !== "playing") return ["", "idle"];
  if (room.insiderMode && !room.insider) return ["Waiting for everyone…", "think"];
  const active = room.players[room.currentTurnIndex];
  if (room.mode === "solo" || !active) return [room.guesses.length ? "" : "I'm thinking of a word…", "idle"];
  if (room.mode === "online" && room.players.length < 2) return ["Nobody here yet. <b>Send the link!</b>", "think"];
  if (room.mode === "online") return active.id === state.playerId ? ["<b>Your turn!</b>", "happy"] : ["Hmm…", "think"];
  return [`<b>${escapeHtml(active.name)},</b> you're up!`, "happy"];
}

/** The clue tag over the world, and how many hints are left. */
function renderClues() {
  const room = state.room;
  if (!room) return;
  const playing = room.status === "playing";
  const shown = room.hints?.length ?? 0;
  const round = `${room.code}:${room.roundNumber}:${room.wordLength}`;
  const isNew = state.clueRound === round && shown > state.clueShown;
  state.clueRound = round; state.clueShown = shown;

  // Category (or, in a thread, the first letter), then the description.
  const c = room.clue; const tier1 = room.hints?.[0];
  const blankCategory = !c && tier1 && !tier1.letter ? tier1.text.split(" · ")[0] : null;
  const category = c?.category ?? blankCategory;
  const plain = category === "Adjective" || category === "Adverb";
  const main = category ? (plain ? "A describing word" : category) : c?.letter ? `Starts with ${c.letter}` : tier1?.letter ? `Starts with ${tier1.letter}` : "";
  const more = room.hints?.[1]?.text ?? "";
  $("clue-tag").classList.toggle("hidden", !main && !more);
  $("clue-icon").innerHTML = category ? clueIcon(CATEGORY_ICON[category]) : more && !main ? clueIcon("quote") : escapeHtml(c?.letter ?? tier1?.letter ?? "");
  $("clue-main").textContent = main;
  $("clue-more").textContent = more;

  const left = 3 - room.hintsRevealed;
  const btn = $("btn-hint");
  btn.classList.toggle("hidden", !playing);
  btn.classList.toggle("spent", left <= 0);
  $("hint-icon").src = `/icons/3d/${left > 0 ? "hint" : "giveup"}.webp`;
  $("hint-left").textContent = left > 0 ? String(left) : "";
  btn.setAttribute("aria-label", left > 0 ? `Get a hint: ${hintTier(room, room.hintsRevealed).label}. ${left} left` : "Give up and see the word");
  btn.title = btn.getAttribute("aria-label");
  if (isNew) {
    const h = room.hints[shown - 1];
    $("clue-live").textContent = h.text;
    buddy.onHint(h.text.replace(/"/g, ""), Boolean(h.letter));
    $("clue-tag").classList.remove("pop"); void $("clue-tag").offsetWidth; $("clue-tag").classList.add("pop");
  }
}

// What each hint gives, in order. Used by the cards and the give-up sheet.
const HINT_TIERS = [
  { label: "Category", sub: "The kind of thing it is" },
  { label: "Clue", sub: "A short definition of the word" },
  { label: "A letter", sub: "One letter placed on the board for you" },
];

/** The first hint builds on whatever the round started with. */
function hintTier(room, i) {
  if (i !== 0) return HINT_TIERS[i];
  if (room.clue) {
    return room.thread
      ? { label: "Last letter", sub: "The letter it ends with" }
      : { label: "First letter", sub: "The letter it starts with" };
  }
  return room.thread ? { label: "Word type", sub: "What sort of word, and its first letter" } : HINT_TIERS[0];
}

async function useHint() {
  if (!state.room) return false;
  try {
    const res = await apiFetch(`/api/rooms/${state.room.code}/hint`, {
      method: "POST",
      body: JSON.stringify({ playerToken: state.playerToken }),
    });
    handleIncomingRoomState(res.room);
    keys.keySound("pull");
    setTimeout(() => playTone(880, 0.1, "triangle", 0.035), 90);
    if (navigator.vibrate) navigator.vibrate(12);
    return true;
  } catch (err) {
    showToast(err.message);
    return false;
  }
}

function openGiveUpSheet() {
  const room = state.room;
  if (!room || room.status !== "playing") return;
  const used = room.hintsRevealed;
  const left = 3 - used;
  const shared = room.mode === "online" && room.players.length > 1;
  const nextTier = left > 0 ? hintTier(room, used) : null;
  // The tiles spell "?" across the word's length: what you'd be giving up.
  $("giveup-tiles").innerHTML = Array.from({ length: room.wordLength }, (_, i) => `<i style="--d:${i * 50}ms"></i>`).join("");
  $("giveup-next").classList.toggle("hidden", left <= 0);
  $("btn-giveup-hint").classList.toggle("hidden", left <= 0);
  const confirmBtn = $("btn-giveup-confirm");
  confirmBtn.classList.toggle("btn-primary", left <= 0);
  confirmBtn.classList.toggle("btn-outline", left > 0);
  confirmBtn.querySelector("span").textContent = left > 0 ? "Give up and reveal" : "Reveal the word";
  const after = shared ? " This ends the round for everyone in the room." : "";
  if (left > 0) {
    $("giveup-desc").textContent = `You still have ${left} ${left === 1 ? "hint" : "hints"}. One might be all it takes.${after}`;
    $("giveup-next-num").textContent = String(used + 1);
    $("giveup-next-label").textContent = `Next: ${nextTier.label}`;
    $("giveup-next-sub").textContent = nextTier.sub;
    $("btn-giveup-hint").querySelector("span").textContent = left === 1 ? "Use my last hint" : "Use a hint instead";
  } else {
    $("giveup-desc").textContent = `You've used all three hints. Revealing the word ends this round.${after}`;
  }
  openModal("modal-giveup");
}

/** Letters the hints have placed, by position: shown faintly on the active row. */
function ghostLetters(room) {
  const out = {};
  for (const h of room.hints ?? []) if (h.letter && h.letterIndex != null) out[h.letterIndex] = h.letter;
  return out;
}

/** Tells the 3D world what's on the board. The flat one stays for fallback. */
function syncWorld(revealing = false) {
  const room = state.room; const world = buddy.live();
  if (!room || !world) return;
  if (!revealing && buddy.sheetOpen()) return; // A sheet has the stage; we'll catch up when it closes.
  world.board({
    key: `${room.code}:${room.roundNumber}:${room.wordLength}`, cols: room.wordLength, rows: room.guesses,
    live: room.status === "playing", revealing, input: state.currentInput, ghosts: ghostLetters(room),
    players: room.mode === "solo" ? 1 : room.players.length, turn: room.currentTurnIndex,
  });
}

function renderBoard(opts = {}) {
  const room = state.room;
  if (!room) return;
  syncWorld(Boolean(opts.hideEvalForGuessId));

  const cols = room.wordLength;
  const showRowTags = room.mode !== "solo" && (room.maxPlayers || room.players.length) > 1;
  boardGrid.style.setProperty("--cols", String(cols));
  boardGrid.dataset.cols = String(cols);
  boardGrid.classList.toggle("solo-board", !showRowTags);

  const activeRowIndex = room.guesses.length;
  // Classic 6 rows upfront, seamlessly expanding forever for unlimited attempts
  let totalRows = Math.max(6, room.guesses.length + (room.status === "playing" ? 1 : 0));
  if (room.insider) totalRows = Math.min(room.insider.limit, totalRows);

  const ghosts = ghostLetters(room);

  const prevRows = state.lastRowCount;
  state.lastRowCount = totalRows;
  boardGrid.innerHTML = "";
  for (let r = 0; r < totalRows; r++) {
    const rowWrap = document.createElement("div");
    rowWrap.className = `board-row-wrap${prevRows && r >= prevRows ? " enter" : ""}`;

    const rowEl = document.createElement("div");
    rowEl.className = "board-row";
    const guess = room.guesses[r];

    if (guess) {
      rowEl.dataset.guessId = guess.id;
      if (showRowTags) {
        const tag = document.createElement("span");
        tag.className = "row-player-tag";
        tag.style.background = PLAYER_COLORS[guess.playerIndex % PLAYER_COLORS.length];
        tag.textContent = guess.playerName.slice(0, 1).toUpperCase();
        tag.title = `${guess.playerName} (Attempt #${guess.attemptNumber})`;
        rowWrap.appendChild(tag);
      }
    } else if (r === activeRowIndex && room.status === "playing") {
      rowEl.id = "active-board-row";
      const activePlayer = room.players[room.currentTurnIndex];
      if (activePlayer && showRowTags) {
        const tag = document.createElement("span");
        tag.className = "row-player-tag active-row";
        tag.style.background = PLAYER_COLORS[activePlayer.index % PLAYER_COLORS.length];
        tag.textContent = activePlayer.name.slice(0, 1).toUpperCase();
        tag.title = `${activePlayer.name}'s turn`;
        rowWrap.appendChild(tag);
      }
    }

    for (let c = 0; c < cols; c++) {
      const tile = document.createElement("div");
      tile.className = "tile";

      if (guess) {
        tile.textContent = guess.word[c];
        tile.classList.add("filled");
        if (opts.hideEvalForGuessId !== guess.id) {
          tile.classList.add(`t-${guess.evaluation[c]}`);
        }
      } else if (r === activeRowIndex && room.status === "playing") {
        const ch = state.currentInput[c];
        if (ch) {
          tile.textContent = ch;
          tile.classList.add("filled");
        } else if (ghosts[c]) {
          tile.textContent = ghosts[c];
          tile.classList.add("hint-ghost");
          const key = `${room.code}:${room.roundNumber}:${c}`;
          if (!state.ghostsShown.has(key)) { state.ghostsShown.add(key); tile.classList.add("ghost-in"); }
        }
      }
      rowEl.appendChild(tile);
    }

    rowWrap.appendChild(rowEl);
    boardGrid.appendChild(rowWrap);
  }

  // Smoothly keep the active row in view when attempts exceed 6
  const activeEl = $("active-board-row");
  if (activeEl && activeRowIndex >= 5) {
    activeEl.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
}

function updateActiveRowUI(popIndex = -1) {
  const room = state.room;
  const activeRow = $("active-board-row");
  if (!room || !activeRow) {
    renderBoard();
    return;
  }
  const ghosts = ghostLetters(room);
  buddy.live()?.letters(state.currentInput, ghosts);
  const tiles = activeRow.children;
  for (let c = 0; c < room.wordLength; c++) {
    const tile = tiles[c];
    if (!tile) continue;
    const ch = state.currentInput[c];
    tile.classList.remove("filled", "hint-ghost", "pop");
    if (ch) {
      tile.textContent = ch;
      tile.classList.add("filled");
      if (c === popIndex) {
        void tile.offsetWidth;
        tile.classList.add("pop");
      }
    } else if (ghosts[c]) {
      tile.textContent = ghosts[c];
      tile.classList.add("hint-ghost");
    } else {
      tile.textContent = "";
    }
  }
  const enterBtn = $("kb-enter");
  if (enterBtn) {
    enterBtn.classList.toggle("ready", state.currentInput.length === room.wordLength);
  }
}

function renderKeyboard() {
  const room = state.room;
  if (!room) return;
  const kbMap = room.keyboardState || {};
  const canType = canCurrentUserAct();
  keyboardEl.classList.toggle("disabled", !canType);

  // A letter found this round gets a new keycap, fitted by hand. A fresh
  // round or a page load just shows the keys as they are.
  const round = `${room.code}:${room.roundNumber}`;
  keys.colourKeys(keyboardEl, kbMap, { swap: state.kbRound === round && room.status === "playing" && !document.documentElement.classList.contains("folding") });
  state.kbRound = round;
  const enterBtn = $("kb-enter");
  if (enterBtn) {
    enterBtn.classList.toggle("ready", canType && state.currentInput.length === room.wordLength);
  }
}

function syncRoomSettingsToggles() {
  const room = state.room;
  const progRow = $("set-room-progressive-row");
  const hardRow = $("set-room-hardmode-row");
  // Your own preference outside a game; the room's setting inside one.
  $("set-clue").checked = room ? room.startClue !== false : state.prefs.startClue;
  $("set-clue-row").classList.toggle("hidden", Boolean(room?.daily));
  $("btn-complexity").classList.toggle("hidden", !room || Boolean(room.thread));
  $("btn-giveup").classList.toggle("hidden", room?.status !== "playing");
  $("btn-emote").classList.toggle("hidden", room?.mode !== "online" || room.players.length < 2);
  if (!room) {
    progRow.classList.add("hidden");
    hardRow.classList.add("hidden");
    return;
  }
  progRow.classList.remove("hidden");
  hardRow.classList.remove("hidden");
  $("set-room-timer-row").classList.toggle("hidden", room.mode !== "online");
  $("set-timer").checked = Boolean(room.turnTimer);
  $("set-progressive").checked = room.progressiveMode;
  $("set-hardmode").checked = room.hardMode;
}

function renderRoundScores(room) {
  const scoreboard = $("round-scoreboard");
  const multiBoard = $("multi-round-board");
  const isMulti = (room.maxPlayers || room.players.length) >= 3;

  if (isMulti && multiBoard) {
    scoreboard.classList.add("hidden");
    multiBoard.classList.remove("hidden");
    const sorted = [...room.players].sort((a, b) => b.score - a.score || a.index - b.index);
    multiBoard.innerHTML = sorted
      .map((p, rank) => {
        const color = PLAYER_COLORS[p.index % PLAYER_COLORS.length];
        return `
          <div class="mrb-row${rank === 0 && p.score > 0 ? " first" : ""}" style="animation-delay:${0.1 + rank * 0.05}s">
            <span class="mrb-left">
              <span class="mrb-rank">${rank + 1}</span>
              ${playerFace(p.index, p.name, color)}
              <span>${escapeHtml(p.name)}</span>
            </span>
            <strong>${p.score}</strong>
          </div>
        `;
      })
      .join("");
  } else {
    if (multiBoard) multiBoard.classList.add("hidden");
    scoreboard.classList.remove("hidden");
    scoreboard.classList.toggle("solo-mode", room.mode === "solo");
    const p1 = room.players[0];
    const p2 = room.players[1];
    $("rs-p1-name").textContent = room.mode === "solo" ? "Words solved" : (p1 ? p1.name : "Player 1");
    $("rs-p1-score").textContent = p1 ? String(p1.score) : "0";
    $("rs-p2-name").textContent = p2 ? p2.name : "Player 2";
    $("rs-p2-score").textContent = p2 ? String(p2.score) : "0";
    const s1 = p1?.score ?? 0;
    const s2 = p2?.score ?? 0;
    document.querySelector(".rs-player.p1").classList.toggle("leader", room.mode !== "solo" && s1 > s2);
    $("rs-p2-box").classList.toggle("leader", s2 > s1);
  }
}

function showRoundEndModal(room) {
  state.celebrating = false;
  recordSoloRound(room);
  $("btn-round-stats").classList.toggle("hidden", room.mode !== "solo");
  const isWon = room.status === "won";
  const winner = room.players.find((p) => p.id === room.winnerId);

  const badge = $("round-end-badge");
  const roundLabel = room.thread ? `Word ${room.thread.step + 1} of ${room.thread.total}` : `Round ${room.roundNumber}`;
  const timedOut = room.roundEndReason === "timeout";
  badge.textContent = isWon
    ? `${roundLabel} · Solved in ${room.guesses.length}`
    : `${roundLabel} · ${timedOut ? "Out of time" : "Revealed"}`;
  badge.classList.toggle("won", isWon);

  const isMe = winner && (room.mode === "solo" || (room.mode === "online" && winner.id === state.playerId));
  $("round-end-title").textContent = isWon
    ? (isMe ? "You cracked it" : `${winner ? winner.name : "Team"} cracked it`)
    : timedOut ? "Out of time" : "This one got away";

  const wordEl = $("round-end-word");
  wordEl.classList.toggle("lost", !isWon);
  wordEl.innerHTML = Array.from(room.targetWord || "")
    .map((ch, i) => `<span class="rw-tile${isWon ? " glimmer" : ""}" style="animation-delay:${0.12 + i * 0.07}s">${escapeHtml(ch)}</span>`)
    .join("");

  // Stat tiles (Quizlet / Runbuds result pattern)
  let stats = $("round-stats");
  if (!stats) {
    stats = document.createElement("div");
    stats.id = "round-stats";
    stats.className = "round-stats";
    document.querySelector("#modal-round-end .word-reveal-box").after(stats);
  }
  // One quiet line of facts instead of a row of stat boxes.
  const facts = [
    isWon ? `Solved in ${room.guesses.length}` : `${room.guesses.length} ${room.guesses.length === 1 ? "guess" : "guesses"}`,
    `${room.hintsRevealed} ${room.hintsRevealed === 1 ? "hint" : "hints"}`,
  ];
  if (room.mode === "solo" && !room.thread) facts.push(`${room.players[0]?.score ?? 0} solved so far`);
  stats.innerHTML = facts.map((f) => `<span class="round-stat">${escapeHtml(f)}</span>`).join("");
  renderStepAways(room);
  if (room.puzzleMeta) {
    // In a thread the category is withheld until the theme round is over.
    $("round-end-meta").textContent = room.puzzleMeta.category
      ? `${room.puzzleMeta.category} · ${room.puzzleMeta.pos}`
      : room.puzzleMeta.pos;
    $("round-end-hint").textContent = room.puzzleMeta.hint;
  }

  renderRoundScores(room);

  // Pre-select next complexity (auto +1L if progressiveMode enabled)
  state.nextRoundLength = room.progressiveMode
    ? Math.min(8, room.wordLength + 1)
    : room.wordLength;

  renderNextLengthPills();
  renderThreadPanel(room);
  renderInsiderPanel(room);
  syncRoundEndLayout(room);
  // Everyone ran out of turns: the word is shown, and the room is still
  // open, so the main button asks whether to go again.
  if (timedOut && !room.thread && !room.insider) {
    $("btn-next-round").querySelector("span").textContent = "Play again";
  }
  openModal("modal-round-end");
  buddy.celebrate(room);
  scheduleKeep();
}

/** One neutral line about who stepped away on their own turn, if anyone did. */
function renderStepAways(room) {
  let el = $("round-away");
  if (!el) {
    el = document.createElement("p");
    el.id = "round-away";
    el.className = "round-away";
    $("round-stats").after(el);
  }
  const times = (n) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
  const lines = room.mode === "online"
    ? room.players.filter((p) => p.stepAways > 0).map((p) =>
      p.id === state.playerId
        ? `You stepped away ${times(p.stepAways)} on your turn`
        : `${p.name} stepped away ${times(p.stepAways)} on their turn`)
    : [];
  el.textContent = lines.join(" · ");
  el.classList.toggle("hidden", lines.length === 0);
}

/** Classes that let the sheet drop what a given moment doesn't need. */
function syncRoundEndLayout(room) {
  const card = document.querySelector("#modal-round-end .modal-card");
  if (!card || !room) return;
  card.classList.toggle("solo-round", room.mode === "solo");
  card.classList.toggle("theme-pending", Boolean(room.thread && room.thread.phase === "theme"));
  card.classList.toggle("voting", Boolean(room.insider?.phase === "vote" || room.thread?.phase === "theme"));
}

function renderNextLengthPills() {
  document.querySelectorAll(".next-len-btn").forEach((btn) => {
    const len = Number(btn.dataset.len);
    btn.classList.toggle("active", len === state.nextRoundLength);
  });
}

function buildEmojiSummary(room) {
  const emojiMap = { correct: "🟩", present: "🟨", absent: "⬛" };
  const roster = room.players.map((p) => p.name).join(room.players.length === 2 ? " vs " : " · ");
  const winner = room.players.find((p) => p.id === room.winnerId);
  const header =
    `Guesswork · Round ${room.roundNumber} (${room.wordLength} letters)\n` +
    `${roster} · ${winner ? `Solved by ${winner.name} in ${room.guesses.length} attempts` : "Revealed"}`;

  const rows = room.guesses.map((g, idx) => {
    const grid = g.evaluation.map((st) => emojiMap[st]).join("");
    const init = g.playerName.slice(0, 1).toUpperCase();
    return `${idx + 1}. [${init}] ${grid}`;
  });
  return `${header}\n\n${rows.join("\n")}`;
}

// Input & Submission
function handleKeyInput(key) {
  if (state.room?.clock?.paused || state.resumeCounting) return;
  const room = state.room;
  if (!room || room.status !== "playing") return;
  if (state.isSubmitting) return;

  if (!canCurrentUserAct()) {
    const active = room.players[room.currentTurnIndex];
    buddy.say(active ? `Hang on, it's <b>${escapeHtml(active.name)}</b>'s turn.` : "Waiting for someone to join…", { mood: "smug", ms: 1800 });
    return;
  }

  if (key === "BACKSPACE") {
    if (state.currentInput.length > 0) {
      state.currentInput = state.currentInput.slice(0, -1);
      updateActiveRowUI();
      buddy.onType($("active-board-row")?.children[Math.max(0, state.currentInput.length - 1)], state.currentInput.length, 99);
      sendTypingUpdate();
    }
    return;
  }

  if (key === "ENTER") {
    submitCurrentGuess();
    return;
  }

  if (/^[A-Z]$/.test(key) && state.currentInput.length < room.wordLength) {
    const idx = state.currentInput.length;
    state.currentInput += key;
    updateActiveRowUI(idx);
    buddy.onType($("active-board-row")?.children[idx], state.currentInput.length, room.wordLength);
    sendTypingUpdate();
  }
}

function triggerRowShake(msg) {
  const activeRow = $("active-board-row");
  if (activeRow) {
    activeRow.classList.remove("shake");
    void activeRow.offsetWidth;
    activeRow.classList.add("shake");
  }
  playTone(150, 0.11, "sawtooth", 0.03);
  buddy.onInvalid(msg);
}

async function submitCurrentGuess() {
  const room = state.room;
  if (!room) return;
  if (room.clock?.paused || state.resumeCounting) return;
  if (state.currentInput.length < room.wordLength) {
    triggerRowShake(`Need ${room.wordLength} letters`);
    return;
  }

  state.isSubmitting = true;
  try {
    const res = await apiFetch(`/api/rooms/${room.code}/guess`, {
      method: "POST",
      body: JSON.stringify({
        word: state.currentInput,
        playerToken: state.playerToken,
      }),
    });
    // If WebSocket isn't active (e.g. instant local), handle directly if not yet animated
    if (res.guess && res.guess.id !== state.lastAnimatedGuessId) {
      handleIncomingRoomState(res.room, res.guess.id);
    }
  } catch (err) {
    triggerRowShake(err.message);
  } finally {
    state.isSubmitting = false;
  }
}

// Lobby & Room Actions
// ---------- Live presence ----------
// A random id per tab, never tied to a name; the server only counts them.
const presenceId = (() => {
  let id = sessionStorage.getItem("gw_presence_id");
  if (!id) {
    id = (crypto.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`);
    sessionStorage.setItem("gw_presence_id", id);
  }
  return id;
})();
let presenceTimer = null;

// The live count only shows outside a game, so tabs mid-game don't check in.
// A minute between check-ins keeps the free request quota for actual play.
async function pingPresence() {
  if (document.visibilityState === "hidden" || document.body.classList.contains("in-game")) return;
  try {
    const res = await fetch("/api/presence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: presenceId }),
    });
    const { online } = await res.json();
    showOnline(online);
  } catch {
    // Non-fatal: the pill just stays hidden.
  }
}

function onlineText(online) {
  const others = Math.max(0, Number(online) - 1);
  if (others === 0) return "Just you right now";
  return `${others.toLocaleString()} other${others === 1 ? "" : "s"} online`;
}

function showOnline(online) {
  document.querySelectorAll(".live-count > span").forEach((el) => { el.textContent = onlineText(online); });
  // The cover only mentions it when someone besides you is here.
  const n = Number(online) || 0;
  $("cover-live").classList.toggle("hidden", n < 2);
  if (n >= 2) $("cover-live-text").textContent = `${n.toLocaleString()} playing now`;
}

// ---------- Add to Home Screen ----------
// Chrome and Edge on Android offer an install prompt we can trigger; iOS has
// none, so it gets a short sheet with the steps. Hidden once installed.
let installPrompt = null;
const isInstalled = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

function syncInstallRow() {
  const show = !isInstalled() && (Boolean(installPrompt) || isIOS());
  $("btn-install-row")?.classList.toggle("hidden", !show);
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e;
  syncInstallRow();
});
window.addEventListener("appinstalled", () => {
  installPrompt = null;
  syncInstallRow();
  showToast("Added. Open Guesswork from your home screen", 2400);
});

async function startInstall() {
  closeModal("modal-settings");
  if (installPrompt) {
    installPrompt.prompt();
    try { await installPrompt.userChoice; } catch {}
    installPrompt = null;
    syncInstallRow();
    return;
  }
  // Chrome on iOS keeps Share in its address bar rather than a menu.
  if (/CriOS/.test(navigator.userAgent)) {
    $("install-step-1").innerHTML = 'Tap the <b>Share</b> button <svg class="i i-sm"><use href="#i-share"/></svg> in the address bar.';
  }
  setTimeout(() => openModal("modal-install"), 200);
}

// ---------- Random match ----------
const match = { ticket: null, timer: null, started: 0, active: false };

function matchName() {
  const typed = [$("online-p1-name"), $("solo-p1-name")].map((el) => el?.value.trim()).find(Boolean);
  return typed || localStorage.getItem("wd_player_name") || "Player";
}

async function startRandomMatch() {
  if (match.active) return;
  match.active = true;
  match.ticket = null;
  match.started = Date.now();
  $("match-title").textContent = "Finding a player";
  $("match-desc").textContent = "You'll be paired with the next person who's looking. A duo, turn by turn.";
  $("match-idle").classList.add("hidden");
  $("modal-match").querySelector(".match-card").classList.remove("idle");
  openModal("modal-match");
  pollMatch();
}

async function pollMatch() {
  if (!match.active) return;
  try {
    const res = await apiFetch("/api/match", {
      method: "POST",
      body: JSON.stringify({ name: matchName(), ticket: match.ticket }),
    });
    if (!match.active) return;
    if (res.status === "matched") {
      await finishMatch(res);
      return;
    }
    match.ticket = res.ticket;
    showOnline(res.online);
    // Nobody yet: after a while, offer other ways to play (and keep looking).
    if (Date.now() - match.started > 25_000) {
      $("match-title").textContent = "No one's free just yet";
      $("match-desc").textContent = "Still looking. Or invite a friend, or play solo while you wait.";
      $("match-idle").classList.remove("hidden");
      $("modal-match").querySelector(".match-card").classList.add("idle");
    }
  } catch (err) {
    showToast(err?.message || "Couldn't reach matchmaking", 2200);
    cancelRandomMatch();
    return;
  }
  match.timer = setTimeout(pollMatch, 2000);
}

async function finishMatch(res) {
  match.active = false;
  clearTimeout(match.timer);
  try {
    const joined = await apiFetch(`/api/rooms/${res.code}/join`, {
      method: "POST",
      body: JSON.stringify({ playerToken: res.playerToken }),
    });
    closeModal("modal-match");
    localStorage.setItem("wd_player_name", matchName());
    sessionStorage.setItem("gw_entered", "1");
    await enterRoom(joined.room, joined.playerToken, joined.playerId);
    showToast(`Matched with ${res.opponent}`, 2200);
    triggerHaptic([12, 40, 12]);
  } catch (err) {
    showToast(err?.message || "The match fell through, try again", 2200);
    closeModal("modal-match");
  }
}

function cancelRandomMatch() {
  const ticket = match.ticket;
  match.active = false;
  match.ticket = null;
  clearTimeout(match.timer);
  if (ticket) {
    fetch("/api/match/cancel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticket }),
      keepalive: true,
    }).catch(() => {});
  }
  closeModal("modal-match");
}

/** Marks when the setup is taller than the screen (its start button pinned). */
function syncLobbyOverflow() {
  const lobbyOn = !lobbyView.classList.contains("hidden") && !document.body.classList.contains("on-cover");
  const over = lobbyOn && !document.documentElement.classList.contains("under") && document.documentElement.scrollHeight > window.innerHeight + 2;
  document.body.classList.toggle("lobby-overflow", over);
}

function startPresence() {
  pingPresence();
  clearInterval(presenceTimer);
  presenceTimer = setInterval(pingPresence, 60_000);
  document.addEventListener("visibilitychange", () => {
    sendPresence();
    if (document.visibilityState === "visible") pingPresence();
  });
}

async function loadServerInfo() {
  try {
    const info = await apiFetch("/api/server-info");
    state.serverInfo = info;
  } catch {
    // Non-fatal
  }
}

async function enterRoom(room, token, playerId) {
  state.room = room;
  state.playerToken = token;
  state.playerId = playerId;
  state.currentInput = "";
  state.lastAnimatedGuessId = room.guesses[room.guesses.length - 1]?.id ?? null;
  state.lastCelebratedRound = room.status !== "playing" ? room.roundNumber : 0;

  saveRoomSession(room.code, token, playerId);
  connectWebSocket(room.code);
  renderGame();
  if (room.status === "playing") maybeShowFirstHelp();
  // Results decided before this visit don't celebrate again.
  if (room.thread?.phase === "done") state.threadCelebrated = room.roundNumber;
  if (room.insider?.phase === "done") state.insiderCelebrated = room.roundNumber;
  // Rejoining a finished round (or a thread's theme round) brings back the
  // sheet, which is where the next round is started from.
  if (room.status !== "playing") {
    setTimeout(() => showRoundEndModal(state.room), 250);
  }
}

async function checkInitialRoomQuery() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("room")?.trim().toUpperCase();
  if (!code) return;

  const saved = getRoomSession(code);
  try {
    const info = await apiFetch(`/api/rooms/${code}`);
    const room = info.room;

    // Auto-rejoin if we already belong to this room (refresh or local mode)
    if (saved?.token) {
      try {
        const joined = await apiFetch(`/api/rooms/${code}/join`, {
          method: "POST",
          body: JSON.stringify({ playerToken: saved.token }),
        });
        await enterRoom(joined.room, joined.playerToken, joined.playerId);
        return;
      } catch {
        // Fall through to join prompt if token invalid
      }
    }

    if (room.mode === "local" || room.mode === "solo") {
      showToast(
        room.mode === "solo" ? "That code is for a solo game" : "That code is for a local Pass & Play match",
        3000,
      );
      return;
    }

    if (room.players.length >= (room.maxPlayers || 2)) {
      showToast(`Room ${code} is full (${room.maxPlayers || 2} players)`, 3000);
      return;
    }

    // Show friendly Invite Join Card
    inviteJoinPanel.classList.remove("hidden");
    lobbySetupPanel.classList.add("hidden");
    $("invite-room-code").textContent = room.code;
    const hostName = room.players[0]?.name || "Player 1";
    const kind = room.insiderMode ? "The Insider" : room.thread ? "The Thread" : (room.maxPlayers || 2) === 2 ? "a duo" : `a ${room.maxPlayers}-player game`;
    $("invite-eyebrow").textContent = `${hostName} invited you`;
    $("invite-room-meta").textContent =
      `${kind[0].toUpperCase()}${kind.slice(1)} on Guesswork · ${room.players.length}/${room.maxPlayers || 2} joined · ${room.wordLength} letters`;

    const savedName = localStorage.getItem("wd_player_name") || "";
    $("invite-player-name").value = savedName;
    $("invite-player-name").focus();
  } catch (err) {
    let snap = null;
    try { snap = JSON.parse(localStorage.getItem("gw_room_snap") || "null"); } catch {}
    if (err.code === "ROOM_NOT_FOUND" && snap && snap.code === code && snap.mode !== "online") {
      recoverLostRoom(snap);
      return;
    }
    const clean = new URL(location.href);
    clean.searchParams.delete("room");
    history.replaceState({}, "", clean.toString());
    showToast(err.code === "ROOM_NOT_FOUND" ? "That room has closed. Start a new game" : (err.message || "Couldn't open that room"), 3000);
  }
}

function renderLocalNamesInputs() {
  const container = $("group-local-names");
  if (!container) return;
  const count = state.activeTab === "multi" ? state.multiCount : 2;
  const existing = Array.from(container.querySelectorAll("input")).map((el) => el.value);
  container.innerHTML = "";
  for (let i = 0; i < count; i++) {
    const color = PLAYER_COLORS[i % PLAYER_COLORS.length];
    const wrap = document.createElement("div");
    wrap.className = "field-group";
    wrap.style.animationDelay = `${i * 0.04}s`;
    wrap.innerHTML = `
      <label for="local-p${i + 1}-name">
        ${playerFace(i, `P${i + 1}`, color)}<span class="sr-only">Player ${i + 1}</span>
      </label>
      <input id="local-p${i + 1}-name" type="text" maxlength="20" placeholder="Player ${i + 1}" />
    `;
    const input = wrap.querySelector("input");
    if (existing[i]) input.value = existing[i];
    else if (i === 0) input.value = localStorage.getItem("wd_player_name") || "";
    container.appendChild(wrap);
  }
}

const TWIST_NOTES = {
  classic: "One word a round, with no guess limit.",
  thread: "5 words, 4 to 8 letters, one hidden theme. Name it for +2.",
  insider: "One player secretly knows the word. Spot them for points.",
};

function syncTwist(insiderAvailable) {
  const twist = $("opt-insider").checked ? "insider" : $("opt-thread").checked ? "thread" : "classic";
  document.querySelector('[data-twist="insider"]').classList.toggle("hidden", !insiderAvailable);
  document.querySelectorAll("[data-twist]").forEach((b) => {
    b.classList.toggle("active", b.dataset.twist === twist);
    b.setAttribute("aria-checked", String(b.dataset.twist === twist));
  });
  $("twist-note").textContent = TWIST_NOTES[twist];
  $("rules-icon").src = `/icons/3d/${twist}.webp`;
  $("rules-name").textContent = { classic: "Classic", thread: "Thread", insider: "Insider" }[twist];
}

function updateLobbyUIState() {
  const tab = state.activeTab;
  document.querySelectorAll(".mode-tab").forEach((t) => {
    const active = t.dataset.tab === tab;
    t.classList.toggle("active", active);
    t.setAttribute("aria-selected", String(active));
  });

  $("tab-solo").classList.toggle("active", tab === "solo");
  $("tab-group").classList.toggle("active", tab === "duo" || tab === "multi");
  $("tab-join").classList.toggle("active", tab === "join");

  $("multi-count-wrap").classList.toggle("hidden", tab !== "multi");
  $("multi-count-badge").textContent = `${state.multiCount} players`;
  updateGlider(document.querySelector(".mode-tabs"));

  const isLocal = state.connStyle === "local";
  $("group-online-names").classList.toggle("hidden", isLocal);
  $("group-local-names").classList.toggle("hidden", !isLocal);
  if (isLocal && (tab === "duo" || tab === "multi")) {
    renderLocalNamesInputs();
  }

  $("shared-create-options").classList.toggle("hidden", tab === "join");
  // Show only what this mode needs: the Daily Thread is a solo puzzle, and
  // matching with a random player is a one-on-one game.
  $("daily-card").classList.toggle("hidden", tab !== "solo");
  // Random opponents are one-on-one: the option lives in Duo only.
  const randomPill = document.querySelector('[data-conn="random"]');
  randomPill.classList.toggle("hidden", tab !== "duo");
  if (tab !== "duo" && state.connStyle === "random") {
    state.connStyle = "online";
    document.querySelectorAll(".conn-pill").forEach((p) => p.classList.toggle("active", p.dataset.conn === "online"));
  }
  const isRandom = tab === "duo" && state.connStyle === "random";
  $("random-note").classList.toggle("hidden", !isRandom);
  // A random match uses fixed settings, so its word options are hidden.
  if (isRandom) $("shared-create-options").classList.add("hidden");

  // The Insider is for online groups only (each player needs their own screen).
  const insiderAvailable = tab === "multi" && !isLocal;
  $("insider-option").classList.toggle("hidden", !insiderAvailable);
  if (!insiderAvailable) $("opt-insider").checked = false;

  syncTwist(insiderAvailable);
  $("more-options").classList.toggle("hidden", $("opt-thread").checked);
  $("more-summary").textContent = $("opt-thread").checked ? "5 words" : `${state.selectedLength} letters${$("opt-hardmode").checked ? ", hard" : ""}`;
  // Your name matters once someone else is playing.
  document.querySelector(".name-tag").classList.toggle("hidden", tab === "solo" || (isLocal && tab !== "join"));
  $("btn-fewer").disabled = state.multiCount <= 3; $("btn-more").disabled = state.multiCount >= 8;

  const label = $("btn-start-label");
  if (isRandom) {
    label.textContent = "Find a player";
  } else if (insiderAvailable && $("opt-insider").checked) {
    label.textContent = `Create a ${state.multiCount}-player Insider room`;
  } else if (tab !== "join" && $("opt-thread").checked) {
    label.textContent = tab !== "solo" && !isLocal ? "Create a thread room" : "Start a thread";
  } else if (tab === "solo") {
    label.textContent = "Start playing";
  } else if (tab === "join") {
    label.textContent = "Join room";
  } else if (tab === "duo") {
    label.textContent = state.connStyle === "random" ? "Find a player" : isLocal ? "Start a duo" : "Create a duo room";
  } else {
    label.textContent = isLocal
      ? `Start a ${state.multiCount}-player game`
      : `Create a ${state.multiCount}-player room`;
  }
}

// Inline Rename (needed by multi-roster chips too)
async function promptRename(playerId, currentName) {
  if (!state.room) return;
  const next = window.prompt("Enter new display name:", currentName);
  if (!next || !next.trim()) return;
  try {
    const res = await apiFetch(`/api/rooms/${state.room.code}/rename`, {
      method: "POST",
      body: JSON.stringify({
        name: next.trim(),
        playerId,
        playerToken: state.playerToken,
      }),
    });
    handleIncomingRoomState(res.room);
  } catch (err) {
    showToast(err.message);
  }
}

function setupEventListeners() {
  // Lobby Tabs (Solo | Duo | Multi | Join)
  document.querySelectorAll(".mode-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      if (state.activeTab === tab.dataset.tab) return;
      state.activeTab = tab.dataset.tab;
      if (!document.body.classList.contains("on-cover") && !state.room) buddy.lobbyLine(state.activeTab);
      updateLobbyUIState();
    });
  });

  // Multi Player Count Pills (3..8)
  const people = (by) => { state.multiCount = Math.max(3, Math.min(8, state.multiCount + by)); updateLobbyUIState(); buddy.place(); buddy.say(by > 0 ? "Room for one more!" : "Cosy!", { mood: "happy", ms: 1400 }); };
  $("btn-fewer").addEventListener("click", () => people(-1));
  $("btn-more").addEventListener("click", () => people(1));
  $("shared-create-options").addEventListener("click", () => openModal("modal-rules"));
  for (const id of ["opt-progressive", "opt-hardmode"]) $(id).addEventListener("change", updateLobbyUIState);

  // Connection Style Pills (Share Link vs Same Device)
  document.querySelectorAll(".conn-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      state.connStyle = pill.dataset.conn;
      document.querySelectorAll(".conn-pill").forEach((p) => p.classList.toggle("active", p === pill));
      updateLobbyUIState();
    });
  });

  // Lobby Length Pills
  document.querySelectorAll("#lobby-length-pills .length-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      state.selectedLength = Number(pill.dataset.len);
      document.querySelectorAll("#lobby-length-pills .length-pill").forEach((p) => p.classList.toggle("active", p === pill));
      $("complexity-desc").textContent = COMPLEXITY_LABELS[state.selectedLength];
    });
  });

  // Main Lobby CTA
  $("btn-start-game").addEventListener("click", async () => {
    const startBtn = $("btn-start-game");
    if (startBtn.classList.contains("is-loading")) return;
    if (state.activeTab === "duo" && state.connStyle === "random") {
      startRandomMatch();
      return;
    }
    startBtn.classList.add("is-loading");
    try {
      if (state.activeTab === "join") {
        const code = $("join-code-input").value.trim().toUpperCase();
        const name = $("join-p2-name").value.trim() || "Player 2";
        if (!code) return showToast("Enter the 6-character room code");
        localStorage.setItem("wd_player_name", name);
        const res = await apiFetch(`/api/rooms/${code}/join`, {
          method: "POST",
          body: JSON.stringify({ playerName: name }),
        });
        await enterRoom(res.room, res.playerToken, res.playerId);
      } else if (state.activeTab === "solo") {
        const p1Name = $("solo-p1-name").value.trim() || "You";
        if ($("solo-p1-name").value.trim()) localStorage.setItem("wd_player_name", p1Name);
        const res = await apiFetch("/api/rooms", {
          method: "POST",
          body: JSON.stringify({
            mode: "solo",
            maxPlayers: 1,
            player1Name: p1Name,
            wordLength: state.selectedLength,
            progressiveMode: $("opt-progressive").checked,
            hardMode: $("opt-hardmode").checked,
            threadMode: $("opt-thread").checked,
            startClue: state.prefs.startClue,
          }),
        });
        await enterRoom(res.room, res.playerToken, res.playerId);
      } else {
        const maxPlayers = state.activeTab === "multi" ? state.multiCount : 2;
        if (state.connStyle === "online") {
          const p1Name = $("online-p1-name").value.trim() || "Player 1";
          localStorage.setItem("wd_player_name", p1Name);
          const res = await apiFetch("/api/rooms", {
            method: "POST",
            body: JSON.stringify({
              mode: "online",
              insiderMode: state.activeTab === "multi" && $("opt-insider").checked,
              maxPlayers,
              player1Name: p1Name,
              wordLength: state.selectedLength,
              progressiveMode: $("opt-progressive").checked,
              hardMode: $("opt-hardmode").checked,
              threadMode: $("opt-thread").checked,
            startClue: state.prefs.startClue,
            }),
          });
          await enterRoom(res.room, res.playerToken, res.playerId);
          // A link room is only fun once friends are in: lead with the invite.
          setTimeout(() => window.__openInvite?.(), 450);
        } else {
          const inputs = Array.from($("group-local-names").querySelectorAll("input"));
          const playerNames = inputs.map((el, idx) => el.value.trim() || `Player ${idx + 1}`);
          const res = await apiFetch("/api/rooms", {
            method: "POST",
            body: JSON.stringify({
              mode: "local",
              maxPlayers,
              playerNames,
              wordLength: state.selectedLength,
              progressiveMode: $("opt-progressive").checked,
              hardMode: $("opt-hardmode").checked,
              threadMode: $("opt-thread").checked,
            startClue: state.prefs.startClue,
            }),
          });
          await enterRoom(res.room, res.playerToken, res.playerId);
        }
      }
    } catch (err) {
      showToast(err.message, 2500);
    } finally {
      startBtn.classList.remove("is-loading");
    }
  });

  // Invite Join Panel Buttons
  $("btn-join-invited").addEventListener("click", async () => {
    const code = $("invite-room-code").textContent.trim();
    const name = $("invite-player-name").value.trim() || "Player 2";
    localStorage.setItem("wd_player_name", name);
    try {
      const res = await apiFetch(`/api/rooms/${code}/join`, {
        method: "POST",
        body: JSON.stringify({ playerName: name }),
      });
      await enterRoom(res.room, res.playerToken, res.playerId);
    } catch (err) {
      showToast(err.message, 2500);
    }
  });

  $("btn-cancel-invite").addEventListener("click", () => {
    inviteJoinPanel.classList.add("hidden");
    lobbySetupPanel.classList.remove("hidden");
    const url = new URL(window.location.href);
    url.searchParams.delete("room");
    window.history.replaceState({}, "", url.toString());
  });

  // Header & Toolbar Actions
  $("btn-home").addEventListener("click", showLobbyView);
  $("btn-help").addEventListener("click", () => openHelp());
  $("btn-settings").addEventListener("click", () => {
    $("btn-history-row").classList.toggle("hidden", !state.room);
    $("btn-invite-row").classList.toggle("hidden", state.room?.mode !== "online");
    syncRoomSettingsToggles();
    openModal("modal-settings");
  });

  $("btn-theme").addEventListener("click", (e) => {
    e.currentTarget.blur();
    setTheme(resolvedTheme() === "dark" ? "light" : "dark");
  });

  document.querySelectorAll("[data-theme-pick]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      // Ripple from the tap point (or the button's centre for keyboard use).
      const origin = e.clientX || e.clientY
        ? { x: e.clientX, y: e.clientY }
        : { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      e.currentTarget.blur();
      setTheme(btn.dataset.themePick, origin);
    });
  });

  $("btn-share-modal").addEventListener("click", openInvite);
  document.querySelectorAll("[data-invite]").forEach((btn) => btn.addEventListener("click", () => sendInvite(btn.dataset.invite)));
  function openInvite() {
    if (!state.room) return;
    $("modal-room-code").innerHTML = [...state.room.code]
      .map((ch, i) => `<i class="${["c", "p", "a"][i % 3]}" style="animation-delay:${i * 70}ms">${escapeHtml(ch)}</i>`)
      .join("");
    $("modal-share-url").value = getShareUrl();
    $("invite-message-text").textContent = inviteMessage(state.room);

    const isLocalhost = ["localhost", "127.0.0.1"].includes(window.location.hostname);
    const lanIp = state.serverInfo.lanIps?.[0];
    if (isLocalhost && lanIp) {
      $("lan-share-wrap").classList.remove("hidden");
      $("lan-share-note").classList.remove("hidden");
      $("modal-lan-url").value = getShareUrl(lanIp);
    } else {
      $("lan-share-wrap").classList.add("hidden");
      $("lan-share-note").classList.add("hidden");
    }
    openModal("modal-share");
  }
  window.__openInvite = openInvite;

  $("btn-copy-link-bar").addEventListener("click", () =>
    copyText(getShareUrl(), "Invite link copied"),
  );
  $("btn-copy-code-bar").addEventListener("click", () =>
    copyText(state.room?.code || "", "Room code copied"),
  );
  $("btn-copy-modal-url").addEventListener("click", () =>
    copyText(state.room ? inviteMessage(state.room) : getShareUrl(), "Invite copied"),
  );
  $("btn-copy-lan-url").addEventListener("click", () =>
    copyText($("modal-lan-url").value, "Wi-Fi link copied"),
  );

  // The header only carries back + Settings; these rows open the other sheets.
  const fromSettings = (btnId) => () => {
    closeModal("modal-settings");
    setTimeout(() => $(btnId).click(), 180);
  };
  $("btn-history-row").addEventListener("click", fromSettings("btn-history"));
  $("btn-help-row").addEventListener("click", fromSettings("btn-help"));
  $("btn-invite-row").addEventListener("click", fromSettings("btn-share-modal"));

  // History Modal
  $("btn-history").addEventListener("click", () => {
    const list = $("history-list");
    const items = state.room?.history || [];
    if (items.length === 0) {
      list.innerHTML = `<p class="modal-desc">No finished rounds yet. Crack your first word and it shows up here.</p>`;
    } else {
      list.innerHTML = items
        .slice()
        .reverse()
        .map(
          (item, idx) => `
          <div class="history-item" style="animation-delay:${idx * 0.04}s">
            <div class="history-item-top">
              <span>R${item.roundNumber} · <span class="history-word">${escapeHtml(item.targetWord)}</span></span>
              <span class="history-winner">${item.winnerName ? `<svg class="i i-sm"><use href="#i-award"/></svg>${escapeHtml(item.winnerName)}` : "Revealed"}</span>
            </div>
            <div class="history-item-sub">
              ${item.attempts} guesses · ${item.hintsUsed} hints · ${item.category ? `${escapeHtml(item.category)}: ` : ""}${escapeHtml(item.hint)}
            </div>
          </div>`,
        )
        .join("");
    }
    openModal("modal-history");
  });

  // Hints & Give Up
  $("btn-hint").addEventListener("click", async (e) => {
    const b = e.currentTarget; b.blur();
    if (state.room?.hintsRevealed >= 3) { openGiveUpSheet(); return; }
    b.disabled = true; await useHint(); b.disabled = false; // One tap, one hint.
  });

  $("turn-clock").addEventListener("click", (e) => { e.currentTarget.blur(); clockAction("pause"); });
  $("btn-resume").addEventListener("click", () => clockAction("resume"));
  $("btn-skip-turn").addEventListener("click", () => clockAction("skip"));
  $("btn-stall-reveal").addEventListener("click", () => clockAction("giveup"));
  $("btn-im-back").addEventListener("click", () => clockAction("back"));
  $("set-clue").addEventListener("change", async (e) => {
    const on = e.target.checked;
    if (state.room) {
      try {
        const res = await apiFetch(`/api/rooms/${state.room.code}/settings`, {
          method: "POST",
          body: JSON.stringify({ startClue: on, playerToken: state.playerToken }),
        });
        const waits = res.room.status === "playing" && Boolean(res.room.clue) !== on;
        handleIncomingRoomState(res.room);
        if (waits) showToast("This starts from the next round");
      } catch (err) {
        showToast(err.message);
        e.target.checked = !on;
        return;
      }
    }
    state.prefs.startClue = on;
    localStorage.setItem("gw_start_clue", on ? "1" : "0");
  });
  $("set-timer").addEventListener("change", async (e) => {
    if (!state.room) return;
    try {
      const res = await apiFetch(`/api/rooms/${state.room.code}/settings`, {
        method: "POST",
        body: JSON.stringify({ turnTimer: e.target.checked, playerToken: state.playerToken }),
      });
      handleIncomingRoomState(res.room);
    } catch (err) {
      showToast(err.message);
      e.target.checked = !e.target.checked;
    }
  });

  $("btn-giveup").addEventListener("click", (e) => {
    e.currentTarget.blur();
    closeModal("modal-settings");
    openGiveUpSheet();
  });

  $("btn-giveup-hint").addEventListener("click", async () => {
    closeModal("modal-giveup");
    await useHint();
  });

  $("btn-giveup-confirm").addEventListener("click", async () => {
    if (!state.room || state.room.status !== "playing") return closeModal("modal-giveup");
    closeModal("modal-giveup");
    try {
      const res = await apiFetch(`/api/rooms/${state.room.code}/giveup`, {
        method: "POST",
        body: JSON.stringify({ playerToken: state.playerToken }),
      });
      handleIncomingRoomState(res.room);
    } catch (err) {
      showToast(err.message);
    }
  });

  // Complexity Sheet Trigger & Switch
  $("btn-complexity").addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (!state.room) return;
    const canSwitchNow = state.room.status === "playing" && state.room.guesses.length === 0;
    $("complexity-modal-desc").textContent = canSwitchNow
      ? "Pick a length for this round."
      : "Locked after the first guess. You can pick the next length when the round ends.";
    openModal("modal-complexity");
  });

  document.querySelectorAll(".ladder-step").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!state.room) return;
      const len = Number(btn.dataset.len);
      if (len === state.room.wordLength) {
        closeModal("modal-complexity");
        return;
      }
      try {
        const res = await apiFetch(`/api/rooms/${state.room.code}/settings`, {
          method: "POST",
          body: JSON.stringify({ wordLength: len, playerToken: state.playerToken }),
        });
        state.currentInput = "";
        closeModal("modal-complexity");
        handleIncomingRoomState(res.room);
        showToast(`${len} letters · ${COMPLEXITY_SHORT[len]}`);
      } catch (err) {
        showToast(err.message);
      }
    });
  });

  $("edit-name-p1").addEventListener("click", () =>
    promptRename("p1", state.room?.players[0]?.name || "Player 1"),
  );
  $("edit-name-p2").addEventListener("click", () =>
    promptRename("p2", state.room?.players[1]?.name || "Player 2"),
  );

  // Next Round Complexity & Button
  document.querySelectorAll(".next-len-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.nextRoundLength = Number(btn.dataset.len);
      renderNextLengthPills();
    });
  });

  $("insider-panel").addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-suspect]");
    if (!btn || !state.room) return;
    btn.closest(".ip-options")?.querySelectorAll("button").forEach((b) => (b.disabled = true));
    btn.classList.add("chosen");
    try {
      const res = await apiFetch(`/api/rooms/${state.room.code}/vote`, {
        method: "POST",
        body: JSON.stringify({ suspectId: btn.dataset.suspect, playerToken: state.playerToken }),
      });
      handleIncomingRoomState(res.room);
    } catch (err) {
      showToast(err.message);
      renderInsiderPanel(state.room);
    }
  });

  // Press and hold to peek at the secret word (released = hidden again).
  const strip = $("insider-strip");
  const peek = (on) => strip.querySelector("[data-hold-reveal]")?.classList.toggle("peek", on);
  strip.addEventListener("pointerdown", (e) => { if (e.target.closest("[data-hold-reveal]")) peek(true); });
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => strip.addEventListener(ev, () => peek(false)));

  $("daily-card").addEventListener("click", startDaily);
  $("thread-panel").addEventListener("click", (e) => {
    if (!e.target.closest("[data-share-daily]") || !state.room?.daily) return;
    const r = dailyResult(state.room.daily.date);
    if (r) shareDaily(r);
  });


  $("thread-strip").addEventListener("click", (e) => {
    if (e.target.closest("[data-open-theme]") && state.room) showRoundEndModal(state.room);
    else if (e.target.closest("#thread-strip.reopens") && state.room && state.room.status !== "playing") showRoundEndModal(state.room);
  });

  $("thread-panel").addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-theme-option]");
    if (!btn || !state.room?.thread) return;
    const picker = threadPicker(state.room);
    btn.closest(".tp-options")?.querySelectorAll("button").forEach((b) => (b.disabled = true));
    btn.classList.add("chosen");
    try {
      const res = await apiFetch(`/api/rooms/${state.room.code}/theme`, {
        method: "POST",
        body: JSON.stringify({
          theme: btn.dataset.themeOption,
          playerId: state.room.mode === "local" ? picker?.id : undefined,
          playerToken: state.playerToken,
        }),
      });
      handleIncomingRoomState(res.room);
    } catch (err) {
      showToast(err.message);
      renderThreadPanel(state.room);
    }
  });

  const syncThreadOption = () => {
    const on = $("opt-thread").checked;
    $("shared-create-options").classList.toggle("thread-on", on);
    updateLobbyUIState();
  };
  $("opt-thread").addEventListener("change", () => {
    if ($("opt-thread").checked) $("opt-insider").checked = false;
    syncThreadOption();
  });
  $("opt-insider").addEventListener("change", () => {
    // One special mode at a time.
    if ($("opt-insider").checked && $("opt-thread").checked) {
      $("opt-thread").checked = false;
      $("shared-create-options").classList.remove("thread-on");
    }
    updateLobbyUIState();
  });
  syncThreadOption();

  // Twist: one row for Classic, The Thread and The Insider (only one at a
  // time), backed by the same two switches.
  document.querySelectorAll("[data-twist]").forEach((btn) => btn.addEventListener("click", () => {
    const twist = btn.dataset.twist;
    $("opt-thread").checked = twist === "thread";
    $("opt-insider").checked = twist === "insider";
    syncThreadOption();
  }));

  $("btn-next-round").addEventListener("click", async () => {
    if (!state.room) return;
    try {
      const res = await apiFetch(`/api/rooms/${state.room.code}/next`, {
        method: "POST",
        body: JSON.stringify({
          wordLength: state.nextRoundLength,
          playerToken: state.playerToken,
        }),
      });
      closeModal("modal-round-end");
      handleIncomingRoomState(res.room);
    } catch (err) {
      showToast(err.message);
    }
  });

  $("btn-round-continue").addEventListener("click", () => { if (state.room) showRoundEndModal(state.room); });
  $("btn-install-row").addEventListener("click", startInstall);
  $("btn-round-stats").addEventListener("click", () => openStats());
  $("streak-card").addEventListener("click", () => openStats());
  $("streak-card").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openStats(); } });
  $("btn-stats-row").addEventListener("click", () => { closeModal("modal-settings"); setTimeout(openStats, 180); });
  $("btn-join-random").addEventListener("click", () => {
    document.querySelector('[data-tab="duo"]')?.click();
    document.querySelector('[data-conn="random"]')?.click();
  });
  syncInstallRow();
  document.querySelectorAll(".share-format [data-format]").forEach((btn) => btn.addEventListener("click", () => {
    share.format = btn.dataset.format;
    document.querySelectorAll(".share-format [data-format]").forEach((b) => b.classList.toggle("active", b === btn));
    updateGlider(btn.closest(".segmented"));
    renderShareImage();
  }));
  document.querySelectorAll(".share-target").forEach((btn) => btn.addEventListener("click", () => shareTo(btn.dataset.target)));
  $("btn-match-cancel").addEventListener("click", cancelRandomMatch);
  $("btn-match-invite").addEventListener("click", () => {
    cancelRandomMatch();
    document.querySelector('[data-conn="online"]')?.click();
    $("online-p1-name")?.focus();
  });
  $("btn-match-solo").addEventListener("click", () => {
    cancelRandomMatch();
    document.querySelector('[data-tab="solo"]')?.click();
  });
  window.addEventListener("pagehide", () => { if (match.active) cancelRandomMatch(); });

  // Share: the round as coloured squares (no letters, so no spoilers).
  $("btn-copy-summary").addEventListener("click", async () => {
    if (!state.room) return;
    const daily = state.room.daily && state.room.thread?.phase === "done" ? dailyResult(state.room.daily.date) : null;
    if (daily) { shareDaily(daily); return; }
    shareRound(state.room);
  });

  // Settings Toggles
  $("set-highcontrast").addEventListener("change", (e) => {
    state.prefs.highContrast = e.target.checked;
    localStorage.setItem("wd_hc", state.prefs.highContrast ? "1" : "0");
    applyThemePrefs();
  });
  $("set-sound").addEventListener("change", (e) => {
    state.prefs.sound = e.target.checked;
    localStorage.setItem("wd_sound", state.prefs.sound ? "1" : "0");
  });
  document.querySelectorAll("[data-amb-toggle]").forEach((b) => b.addEventListener("click", (e) => {
    setAmbience(!state.prefs.ambience); triggerHaptic(8);
    if (e.detail) b.blur(); // so Enter still sends your guess
  }));
  document.querySelectorAll(".amb-range").forEach((r) => {
    // All the way down is off, and remembers where you were.
    r.addEventListener("input", () => { const v = Number(r.value); setAmbience(v > 0, v || state.prefs.volume); });
    r.addEventListener("pointerup", () => r.blur());
  });

  $("set-progressive").addEventListener("change", async (e) => {
    if (!state.room) return;
    try {
      const res = await apiFetch(`/api/rooms/${state.room.code}/settings`, {
        method: "POST",
        body: JSON.stringify({ progressiveMode: e.target.checked, playerToken: state.playerToken }),
      });
      handleIncomingRoomState(res.room);
    } catch (err) {
      showToast(err.message);
      e.target.checked = !e.target.checked;
    }
  });

  $("set-hardmode").addEventListener("change", async (e) => {
    if (!state.room) return;
    try {
      const res = await apiFetch(`/api/rooms/${state.room.code}/settings`, {
        method: "POST",
        body: JSON.stringify({ hardMode: e.target.checked, playerToken: state.playerToken }),
      });
      handleIncomingRoomState(res.room);
    } catch (err) {
      showToast(err.message);
      e.target.checked = !e.target.checked;
    }
  });

  // Modal Close Buttons, Backdrop Click & Swipe-to-Dismiss Bottom Sheets
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal(backdrop.id);
    });
    const card = backdrop.querySelector(".modal-card");
    if (card) {
      let startY = 0;
      let startTime = 0;
      let dragging = false;
      card.addEventListener("touchstart", (e) => {
        if (window.innerWidth > 639 || card.scrollTop > 2) return;
        startY = e.touches[0].clientY;
        startTime = Date.now();
        dragging = true;
      }, { passive: true });
      card.addEventListener("touchmove", (e) => {
        if (!dragging) return;
        const delta = e.touches[0].clientY - startY;
        if (delta > 0) {
          card.style.transition = "none";
          card.style.transform = `translateY(${delta}px)`;
          backdrop.style.opacity = String(Math.max(0.3, 1 - delta / 500));
        }
      }, { passive: true });
      card.addEventListener("touchend", (e) => {
        if (!dragging) return;
        dragging = false;
        backdrop.style.opacity = "";
        const delta = e.changedTouches[0].clientY - startY;
        const elapsed = Math.max(1, Date.now() - startTime);
        const velocity = delta / elapsed;
        card.style.transition = "transform 280ms cubic-bezier(0.32, 0.72, 0, 1)";
        if (delta >= 90 || velocity > 0.35) {
          card.style.transform = "translateY(100%)";
          closeModal(backdrop.id);
        } else {
          card.style.transform = "";
          setTimeout(() => {
            card.style.transition = "";
          }, 200);
        }
      }, { passive: true });
    }
  });

  // On-Screen Keyboard (zero-delay touch + native key preview bubble + mouse click)
  let lastTouchKeyAt = 0;
  let previewTimer = null;
  const keyBubble = $("key-preview-bubble");

  function showKeyBubble(keyBtn) {
    const key = keyBtn.dataset.key;
    if (!keyBubble || !key || key.length !== 1) return;
    const rect = keyBtn.getBoundingClientRect();
    keyBubble.textContent = key;
    keyBubble.style.left = `${rect.left + rect.width / 2}px`;
    keyBubble.style.top = `${rect.top - 6}px`;
    keyBubble.classList.remove("hidden");
    if (previewTimer) clearTimeout(previewTimer);
    previewTimer = setTimeout(() => keyBubble.classList.add("hidden"), 130);
  }

  keyboardEl.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch") return;
    const keyBtn = e.target.closest(".kb-key");
    if (!keyBtn) return;
    e.preventDefault();
    lastTouchKeyAt = Date.now();
    keys.pressKey(keyBtn);
    showKeyBubble(keyBtn);
    triggerHaptic(8);
    handleKeyInput(keyBtn.dataset.key);
  });

  keyboardEl.addEventListener("click", (e) => {
    if (Date.now() - lastTouchKeyAt < 450) return;
    const keyBtn = e.target.closest(".kb-key");
    if (!keyBtn) return;
    keyBtn.blur();
    keys.pressKey(keyBtn);
    triggerHaptic(6);
    handleKeyInput(keyBtn.dataset.key);
  });

  // Physical Keyboard
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape") {
      closeAllModals();
      return;
    }
    if (!state.room || lobbyView.classList.contains("hidden") === false) return;
    if (isAnyModalOpen()) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    // Typing on a real keyboard presses the one on screen too.
    const name = e.key === "Backspace" ? "BACKSPACE" : e.key === "Enter" ? "ENTER" : e.key.toUpperCase();
    if (!e.repeat) { const el = keyboardEl.querySelector(`[data-key="${CSS.escape(name)}"]`); if (el) keys.pressKey(el); }
    if (e.key === "Backspace") {
      e.preventDefault();
      handleKeyInput("BACKSPACE");
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (document.activeElement && typeof document.activeElement.blur === "function") {
        document.activeElement.blur();
      }
      handleKeyInput("ENTER");
    } else if (/^[a-zA-Z]$/.test(e.key)) {
      e.preventDefault();
      handleKeyInput(e.key.toUpperCase());
    }
  });
}

// Init

// ---------- Cover ----------
// Visitors who came from the portfolio get a way back to it on the cover;
// anyone who opened the game directly (or installed it) doesn't.
const cameFromPortfolio = (() => {
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    const fromSite = ref && (/(^|\.)designedbyalok\.com$/.test(ref.hostname) || (ref.hostname === "localhost" && ref.port === "4321"));
    if (fromSite) sessionStorage.setItem("gw_from_portfolio", "1");
    return sessionStorage.getItem("gw_from_portfolio") === "1";
  } catch {
    return false;
  }
})();


function showCover() {
  document.body.classList.add("on-cover");
  $("cover-view").classList.remove("hidden");
  lobbyView.classList.add("hidden");
  gameView.classList.add("hidden");
  $("btn-cover").classList.add("hidden");
  $("btn-home").classList.add("hidden");
  $("btn-portfolio").classList.toggle("hidden", !cameFromPortfolio);
  const number = dailyNumberFor(localDate());
  $("btn-cover-daily").classList.toggle("hidden", number < 1);
  const done = dailyResult(localDate());
  const inProgress = !done && localStorage.getItem(`gw_daily_room_${localDate()}`);
  $("cover-daily-label").textContent = done
    ? "Share daily"
    : inProgress ? "Continue" : "Daily";
  $("btn-cover-daily").setAttribute("aria-label", `Daily Thread #${number}`);
  requestAnimationFrame(() => { buddy.place(); buddy.coverLine(); });
}

function leaveCover(then) {
  sessionStorage.setItem("gw_entered", "1");
  const toLobby = () => {
    document.body.classList.remove("on-cover");
    $("cover-view").classList.add("hidden");
    lobbyView.classList.remove("hidden");
    $("btn-portfolio").classList.add("hidden");
    $("btn-cover").classList.remove("hidden");
    renderDailyCard();
    updateGlider(document.querySelector(".mode-tabs"), true);
    requestAnimationFrame(() => { buddy.place(); if (!state.room) buddy.lobbyLine(state.activeTab); });
  };
  // Going straight into a game (the Daily shortcut): swap screens now, so
  // the game's own transition isn't undone by a late cover-to-lobby swap.
  if (then) {
    toLobby();
    then();
  } else {
    withTransition(toLobby);
  }
}

const PLAYER_NAME_FIELDS = "#solo-p1-name, #online-p1-name, #join-p2-name, #invite-player-name, #local-p1-name";

function fillPlayerName(name, except = null) {
  document.querySelectorAll(PLAYER_NAME_FIELDS).forEach((el) => {
    if (el !== except) el.value = name;
  });
}

// ---------- Remembering progress without an account ----------
// Streaks and results live in localStorage. Browsers can clear that (Safari
// does after a week without a visit), so a compact copy is also kept in a
// long-lived cookie that only the server sets and reads back. No account,
// no database: the copy lives in your own browser.
const KEEP_DAYS = 120;
let keepTimer = null;

function packKeep() {
  const days = {};
  const cutoff = dayKey(-KEEP_DAYS);
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith("gw_daily_result_")) continue;
    const date = key.slice("gw_daily_result_".length);
    if (date < cutoff) continue;
    const r = dailyResult(date);
    if (!r) continue;
    days[date] = [
      r.number,
      r.slots.map((st) => (st === "won" ? "w" : "l")).join(""),
      (r.guesses || []).join("."),
      r.themeCorrect ? 1 : 0,
      r.theme || "",
    ].join("|");
  }
  const st = loadStats();
  const packedStats = st.played ? [st.played, st.won, st.cur, st.best, st.dist.join("."), st.last].join("|") : "";
  return JSON.stringify({ v: 1, n: localStorage.getItem("wd_player_name") || "", d: days, s: packedStats, l: "playground", h: [buddy.loadProgress().xp, buddy.loadProgress().hat] });
}

function scheduleKeep() {
  clearTimeout(keepTimer);
  keepTimer = setTimeout(sendKeep, 600);
}
function sendKeep() {
  clearTimeout(keepTimer);
  fetch("/api/keep", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: packKeep() }),
    keepalive: true,
  }).catch(() => {});
}

async function restoreKeep() {
  try {
    const res = await fetch("/api/keep");
    const { data } = await res.json();
    if (!data) return false;
    const kept = JSON.parse(data);
    let changed = false;
    // A cleared browser forgets which look you chose; the cookie remembers.
    if (window.gwFirstLook && (kept.l === "paper" || kept.l === "playground")) localStorage.setItem("gw_look", kept.l);
    if (kept.n && !localStorage.getItem("wd_player_name")) {
      localStorage.setItem("wd_player_name", kept.n);
      fillPlayerName(kept.n);
      changed = true;
    }
    if (kept.s && !localStorage.getItem(STATS_KEY)) {
      const [played, won, cur, best, dist, last] = String(kept.s).split("|");
      const d = (dist || "").split(".").map(Number);
      if (d.length === DIST_BUCKETS) {
        localStorage.setItem(STATS_KEY, JSON.stringify({
          played: +played, won: +won, cur: +cur, best: +best, dist: d, last: +last, seen: [],
        }));
        changed = true;
      }
    }
    if (Array.isArray(kept.h) && kept.h[0] > buddy.loadProgress().xp) {
      buddy.saveProgress({ ...buddy.loadProgress(), xp: Number(kept.h[0]) || 0, hat: kept.h[1] || "none" });
      buddy.renderLevel();
      changed = true;
    }
    for (const [date, packed] of Object.entries(kept.d || {})) {
      if (localStorage.getItem(`gw_daily_result_${date}`)) continue;
      const [number, slots, guesses, theme, themeName] = String(packed).split("|");
      localStorage.setItem(`gw_daily_result_${date}`, JSON.stringify({
        number: Number(number),
        slots: [...slots].map((c) => (c === "w" ? "won" : "revealed")),
        guesses: guesses ? guesses.split(".").map(Number) : [],
        themeCorrect: theme === "1",
        theme: themeName,
      }));
      changed = true;
    }
    return changed;
  } catch {
    return false;
  }
}

async function init() {
  applyThemePrefs();
  // One player name across every section: typed anywhere, it fills the
  // others and is remembered on this device.
  fillPlayerName(localStorage.getItem("wd_player_name") || "");
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (!(el instanceof HTMLInputElement) || !el.matches(PLAYER_NAME_FIELDS)) return;
    const name = el.value.trim();
    if (name) localStorage.setItem("wd_player_name", name);
    else localStorage.removeItem("wd_player_name");
    fillPlayerName(el.value, el);
    scheduleKeep();
  });
  // About lives on the portfolio; point at the local dev server when developing.
  if (["localhost", "127.0.0.1"].includes(location.hostname)) {
    $("about-link").href = "http://localhost:4321/ideas/guesswork";
  }
  keys.initKeys(keyboardEl, { soundOn: () => state.prefs.sound });
  ambience.init(() => ({
    on: state.prefs.ambience,
    volume: state.prefs.volume,
    dark: document.documentElement.dataset.theme === "dark",
    // Fewer notes and half as loud while there's a word to think about.
    hush: state.room?.status === "playing" && document.body.classList.contains("in-game"),
    low: $("pause-cover").classList.contains("open"),
  }), keys.context);
  keys.onHaptic(triggerHaptic);
  keys.makeTactile();
  // Rendered while the page is quiet, so the first win is instant.
  addEventListener("pointerdown", () => setTimeout(() => { fanfare.prepare("win"); fanfare.prepare("grand"); fanfare.prepare("other"); nature.prepare(true); nature.prepare(false); }, 2500), { once: true, passive: true });
  setupEventListeners();
  buddy.init({
    state, flipSky, tone: playTone, haptic: triggerHaptic, sync: () => syncWorld(), snap: () => keys.keySound("snap"),
    keyPoint(ch) { const r = keyboardEl.querySelector(`[data-key="${ch}"]`)?.getBoundingClientRect(); return r?.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; },
    onLand(i, status) {
      playTone(status === "correct" ? fanfare.CLIMB[i] : status === "present" ? fanfare.CLIMB[i] / 2 : 196, status === "absent" ? 0.07 : 0.2, "triangle", status === "absent" ? 0.03 : 0.05);
      keys.keySound("down", null, 0.5);
      triggerHaptic(status === "correct" ? 16 : 7);
    },
    onReady() {
      keys.setHandPictures(buddy.handPictures());
      if (state.room) renderPlayersStrip();
    },
  });
  updateLobbyUIState();
  renderDailyCard();
  updateGlider(document.querySelector(".mode-tabs"), true);
  document.fonts?.ready.then(() => updateGlider(document.querySelector(".mode-tabs"), true));
  window.addEventListener("resize", () => document.querySelectorAll(".segmented").forEach((seg) => updateGlider(seg, true)));
  darkQuery.addEventListener("change", () => { if (state.prefs.theme === "system") applyThemePrefs(); });
  const openTab = (name) => document.querySelector(`.mode-tab[data-tab="${name}"]`)?.click();
  $("btn-enter").addEventListener("click", () => { openTab("duo"); leaveCover(); });
  // Solo is one tap: straight into a word.
  $("btn-cover-solo").addEventListener("click", () => leaveCover(() => { openTab("solo"); $("btn-start-game").click(); }));
  for (const id of ["btn-level", "btn-cover-level", "btn-den-row"]) {
    $(id).addEventListener("click", () => {
      buddy.renderDen(); closeModal("modal-settings"); openModal("modal-den");
    });
  }
  $("btn-emote").addEventListener("click", () => {
    const open = $("emote-tray").classList.toggle("hidden");
    $("btn-emote").setAttribute("aria-expanded", String(!open));
  });
  $("emote-tray").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (state.ws?.readyState === WebSocket.OPEN) state.ws.send(JSON.stringify({ type: "reaction", emoji: b.textContent }));
    $("emote-tray").classList.add("hidden"); $("btn-emote").setAttribute("aria-expanded", "false");
  });
  $("btn-cover-daily").addEventListener("click", () => leaveCover(() => {
    const done = dailyResult(localDate());
    if (done) shareDaily(done); else startDaily();
  }));
  $("btn-cover").addEventListener("click", () => withTransition(showCover));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && document.body.classList.contains("on-cover") && !isAnyModalOpen()) {
      e.preventDefault();
      leaveCover();
    }
  });
  window.addEventListener("resize", () => {  });
  // Watch the setup's height: switching modes or toggles can make it overflow.
  new ResizeObserver(syncLobbyOverflow).observe(lobbyView);
  window.addEventListener("resize", syncLobbyOverflow);

  // An invite (?play=daily) goes straight into today's thread.
  const params = new URLSearchParams(location.search);
  if (params.get("play") === "daily" && !params.has("room")) {
    sessionStorage.setItem("gw_entered", "1");
    const clean = new URL(location.href);
    clean.searchParams.delete("play");
    history.replaceState({}, "", clean.toString());
    $("btn-portfolio").classList.add("hidden");
    $("btn-cover").classList.remove("hidden");
    startPresence();
    await loadServerInfo();
    startDaily();
    return;
  }
  // A room link goes straight in; otherwise a fresh visit starts on the cover.
  const hasRoom = new URLSearchParams(location.search).has("room");
  if (!hasRoom && sessionStorage.getItem("gw_entered") !== "1") showCover();
  else if (!hasRoom) { $("btn-portfolio").classList.add("hidden"); $("btn-cover").classList.remove("hidden"); }

  startPresence();
  navigator.storage?.persist?.().catch(() => {});
  restoreKeep().then((changed) => {
    if (changed) { renderDailyCard(); if (document.body.classList.contains("on-cover")) showCover(); }
    scheduleKeep();
  });
  await loadServerInfo();
  await checkInitialRoomQuery();
  await landLook();
}

// ---------- Paper and Playground ----------
// One game with two looks, and a fold between them: see /look.js.
Object.assign(window.Look.page, {
  async settle() { if (!$("modal-settings").classList.contains("hidden")) { closeModal("modal-settings"); await new Promise((r) => setTimeout(r, 420)); } },
  tiles: () => buddy.live()?.tiles() ?? [],
  fold: () => buddy.live()?.fold(),
  unfold: () => buddy.live()?.unfold(),
  audio: () => keys.stage(),
  carry: () => ({ input: state.currentInput, tab: state.activeTab, cover: document.body.classList.contains("on-cover") }),
  keep: () => sendKeep(),
});
/** Coming from the other look: pick up where you were, then uncover the page. */
async function landLook() {
  const { arriving, carried } = window.Look;
  if (!arriving) {  return; }
  if (carried?.cover && !state.room) showCover();
  else if (!state.room && carried?.tab) document.querySelector(`.mode-tab[data-tab="${carried.tab}"]`)?.click();
  if (state.room?.status === "playing" && carried?.input && canCurrentUserAct()) { state.currentInput = carried.input.slice(0, state.room.wordLength); renderBoard(); updateActiveRowUI(); }
  const world = await buddy.ready; buddy.place();
  if (!world) { window.Look.land([]); return; }
  world.flat(); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  window.Look.land(world.tiles(), () => world.unfold());
}

init();
