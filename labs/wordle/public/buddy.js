// Hunch's brain: where he stands, what he says, how he reacts, and the
// levels and hats you earn. The 3D world loads afterwards from
// /vendor/play.js; until then (or without WebGL) the flat board is used.

import { CHIME, CLIMB } from "./fanfare.js";

const $ = (id) => document.getElementById(id);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const pick = (list) => list[Math.floor(Math.random() * list.length)];

let app = null; // { state, tone, haptic }
let world = null;
let lib = null;
let sayTimer = 0;
let base = { html: "", mood: "idle" };
let idleTimer = 0;
const portraits = new Map();
const hero = () => world?.hero();
export const live = () => world;
/** The world, once it's up, or null if this device can't draw it. */
let settled; export const ready = new Promise((r) => { settled = r; });

// ---------- Levels ----------
export const HATS = [
  { id: "none", name: "Just me", level: 1 },
  { id: "party", name: "Party hat", level: 2 },
  { id: "beanie", name: "Beanie", level: 3 },
  { id: "propeller", name: "Propeller cap", level: 4 },
  { id: "shades", name: "Shades", level: 5 },
  { id: "wizard", name: "Wizard hat", level: 6 },
  { id: "crown", name: "Crown", level: 8 },
];
const needed = (level) => 15 * level * (level - 1); // XP to reach a level: 0, 30, 90, 180, 300…
export function levelFor(xp) {
  let level = 1;
  while (xp >= needed(level + 1)) level += 1;
  return { level, into: xp - needed(level), span: needed(level + 1) - needed(level) };
}
export function loadProgress() {
  let p = {};
  try { p = JSON.parse(localStorage.getItem("gw_hunch")) || {}; } catch { /* start fresh */ }
  return { xp: Math.max(0, Number(p.xp) || 0), hat: HATS.some((h) => h.id === p.hat) ? p.hat : "none", seen: Array.isArray(p.seen) ? p.seen : [], high: Number(p.high) || 0 };
}
export function saveProgress(p) { localStorage.setItem("gw_hunch", JSON.stringify(p)); }

/** Stars for a solved word: fewer guesses and fewer hints shine brighter. */
function starsFor(room) {
  const tries = room.guesses.length;
  const cost = Math.max(0, tries - 3) + room.hintsRevealed;
  return cost <= 1 ? 3 : cost <= 3 ? 2 : 1;
}

/** Adds this round's XP once, and says what changed. */
export function award(room) {
  const p = loadProgress();
  p.high = Math.max(p.high, room.guesses.length);
  const key = room.daily ? `d:${room.daily.date}:${room.thread?.step}` : `${room.code}:${room.roundNumber}`;
  const before = levelFor(p.xp);
  const mine = room.status === "won" && (room.mode !== "online" || room.winnerId === app.state.playerId);
  const stars = mine ? starsFor(room) : 0;
  const gain = mine ? 10 + (room.wordLength - 4) * 2 + stars * 5 : room.status === "won" ? 6 : 3;
  if (p.seen.includes(key)) return { gain: 0, stars, before, after: before, mine, unlocked: null, repeat: true };
  p.xp += gain;
  p.seen = [...p.seen, key].slice(-40);
  const after = levelFor(p.xp);
  const unlocked = after.level > before.level ? HATS.find((h) => h.level > before.level && h.level <= after.level) ?? null : null;
  if (unlocked) p.hat = unlocked.id;
  saveProgress(p);
  return { gain, stars, before, after, mine, unlocked, repeat: false };
}

// ---------- Which part of the world is on screen ----------
const isOpen = (id) => { const m = $(id); return Boolean(m && !m.classList.contains("hidden") && m.dataset.state !== "closing"); };
const spell = (word, kinds) => [...word].map((ch, i) => [ch, kinds[i % kinds.length]]);
const LOGO = [[["W", "purple"], ["O", "correct"], ["R", "present"], ["K", "correct"]], [["G", "correct"], ["U", "purple"], ["E", "present"], ["S", "correct"], ["S", "purple"]]];
const INVITED = "Your friend's <b>waiting!</b>";
const SETUP = { solo: ["SOLO", 1], duo: ["DUO", 2], multi: ["PARTY", 3], join: ["JOIN", 2] };

/** The world's window on this screen: the part the interface leaves open. */
function frameTo(el) {
  const r = el?.getBoundingClientRect(); if (!r?.height) return; let { top, bottom } = r;
  // Typing on an iPad, Safari slides the page up to make room for the keyboard: the scene keeps to the part still in view.
  const vv = window.visualViewport;
  if (window.Look?.tablet && vv && document.documentElement.classList.contains("typing")) { top = Math.max(top, vv.offsetTop + 24); bottom = Math.min(bottom, vv.offsetTop + vv.height - 24); if (bottom - top < 140) top = bottom - 140; }
  world.focus(top, bottom, r.left, r.right);
}
/** The scene keeps what an open card leaves: above it, or, on a tablet held sideways, beside it. */
function aboveSheet(card) {
  const H = window.gwHeight || innerHeight; const top = isOpen("modal-round-end") ? 84 : 40;
  // Room around the card (its margin, and the padding of what holds it) is room it doesn't leave; a negative margin (an iPhone, behind the toolbar) is room it does.
  const around = (side) => card ? (parseFloat(getComputedStyle(card)[`margin${side}`]) || 0) + (parseFloat(getComputedStyle(card.parentElement)[`padding${side}`]) || 0) : 0;
  if (card && window.Look?.side()) { world.focus(top, H - Math.max(120, H * 0.22), 0, innerWidth - card.offsetWidth - around("Right") - 24); return; }
  world.focus(top, H - (card ? card.offsetHeight + around("Bottom") + (window.Look?.tablet ? 16 : 0) : 300));
}

// What Hunch acts out above each sheet: [blocks, mood, line].
const SCENES = {
  "modal-settings": () => ["MENU", "idle", ""],
  "modal-rules": () => ["RULES", "think", "House rules?"],
  "modal-den": () => [`LV${levelFor(loadProgress().xp).level}`, "smug", "How do I look?"],
  "modal-stats": () => ["STATS", "smug", pick(["Look how far we've come!", "Not bad at all."])],
  "modal-help": () => ["HOW?", "happy", "It's easy. <b>Watch!</b>"],
  "modal-share": () => ["COME!", "happy", "The more, the merrier!"],
  "modal-giveup": () => ["HMM?", "worried", "Already? <b>Really?</b>"],
  "modal-match": () => ["WHO?", "think", "Who's out there…"],
  "modal-history": () => ["PAST", "think", "Ah, memories."],
  "modal-install": () => ["HOME", "happy", "Take me with you!"],
  "modal-streak": () => ["WOW!", "joy", "Show them!"],
  "modal-complexity": () => ["ABCDEFGH".slice(0, app.state.room?.wordLength ?? 5), "idle", "How long can you go?"],
  "pause-cover": () => ["ZZZ", "sleep", ""],
};
let scene = "";
const openSheet = () => (document.querySelector("#pause-cover.open") ? "pause-cover" : Object.keys(SCENES).find((id) => id !== "pause-cover" && isOpen(id)) ?? "");
/** Is something other than the result covering the game? */
export const sheetOpen = () => Boolean(openSheet());

export function place() {
  if (!world) return;
  const sheet = openSheet();
  document.body.classList.toggle("sheet-open", Boolean(sheet));
  if (sheet) {
    const [word, mood, line] = SCENES[sheet]();
    const kinds = sheet === "pause-cover" ? ["absent"] : sheet === "modal-den" ? ["purple", "purple", "gold"] : ["purple", "correct", "present"];
    world.stage(sheet, [spell(word, kinds)], 1);
    aboveSheet(document.querySelector(sheet === "pause-cover" ? "#pause-cover .pause-card" : `#${sheet} .modal-card`));
    if (scene !== sheet) { scene = sheet; clearTimeout(sayTimer); sayTimer = -1; setBubble(line); hero()?.mood(mood); if (line) chatter(line.replace(/<[^>]+>/g, "")); }
    return;
  }
  if (scene) { scene = ""; sayTimer = 0; if (!isOpen("modal-round-end")) rest(); }
  if (isOpen("modal-round-end")) { aboveSheet(document.querySelector("#modal-round-end .modal-card")); return; }
  if (document.body.classList.contains("on-cover")) { world.stage("cover", LOGO, 1); frameTo($("cover-stage")); return; }
  if (document.body.classList.contains("in-game")) {
    app.sync(); frameTo($("board-viewport"));
    const room = app.state.room; world.dress(room.mode === "online" ? room.players.findIndex((p) => p.id === app.state.playerId) : 0, loadProgress().hat);
    return;
  }
  const invited = !$("invite-join-panel").classList.contains("hidden");
  const [word, people] = invited ? ["HEY!", 2] : SETUP[app.state.activeTab] ?? SETUP.duo;
  const crowd = app.state.activeTab === "multi" && !invited ? Math.min(app.state.multiCount, 8) : people;
  if (invited && base.html !== INVITED) { base = { html: INVITED, mood: "happy" }; rest(); }
  world.stage("lobby", [spell(word, ["correct", "present", "purple"])], crowd); frameTo($("lobby-stage"));
}

// ---------- Talking ----------
function chatter(text) {
  hero()?.talk(Math.min(1.4, text.length * 0.035));
  if (!app?.state.prefs.sound) return;
  const n = Math.min(7, Math.ceil(text.length / 6));
  for (let i = 0; i < n; i += 1) setTimeout(() => app.tone(420 + Math.random() * 240, 0.035, "triangle", 0.014), i * 62);
}
function setBubble(html, quick = false) {
  const el = $("say"); const body = el.querySelector(".bubble-text");
  if (body.innerHTML === html) return;
  body.innerHTML = html; el.classList.toggle("empty", !html);
  if (quick) return;
  el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
}
// ---------- The sky, and the toys on the cards ----------
let table = null; let lastFrame = 0; let lastLook = 0;
const CHOSEN = "#lobby-setup-panel .conn-pill.active .i3, #modal-rules .kind.active .i3";
function eachFrame() {
  follow();
  const now = performance.now(); const dt = Math.min(0.05, (now - lastFrame) / 1000); lastFrame = now;
  if (now - lastLook > 90) {
    lastLook = now; tintBars(); const s = openSheet() || isOpen("modal-round-end") || document.body.classList.contains("in-game") ? null : world.sky(); const b = $("btn-sky");
    b.classList.toggle("hidden", !s); if (s) { b.style.cssText = `left:${s.x}px;top:${s.y}px;width:${s.r * 2.7}px;height:${s.r * 2.7}px`; }
    if (table) table.show([...document.querySelectorAll(CHOSEN)].filter((i) => (i.closest("#modal-rules") ? isOpen("modal-rules") : !openSheet()) && i.parentNode.offsetParent).at(-1) ?? null);
  }
  table?.step(dt);
}
/** Browsers that colour their own bars take the sky's colour, or the page's while it folds. */
let barsAre = "";
function tintBars() {
  const fold = document.querySelector(".fold-bg"); const c = fold && getComputedStyle(fold).opacity > 0.5 ? (document.documentElement.dataset.theme === "dark" ? "#1b1917" : "#f5f5f0") : world.heaven();
  if (c === barsAre) return; barsAre = c; document.documentElement.style.backgroundColor = c; $("meta-theme-color")?.setAttribute("content", c);
}
/** The sun goes down or comes up. False without 3D, or when motion is off. */
export function turnSky(dark, ms) {
  if (!world || reduceMotion.matches) return false;
  $("btn-sky").classList.add("hidden"); world.turnTo(dark, ms); world.hover(false);
  say(dark ? pick(["Night night, <b>sun!</b>", "Ooh, <b>stars!</b>", "Listen… <b>crickets.</b>"]) : pick(["Morning, <b>sunshine!</b>", "Rise and <b>shine!</b>", "Five more minutes…"]), { mood: dark ? "happy" : "joy", ms: ms + 500, quiet: true });
  return true;
}

/** Keeps the bubble over Hunch's head, and inside the screen. */
function follow() {
  const el = $("say"); if (el.classList.contains("empty")) return;
  const h = world.head(); if (!h) { el.style.opacity = "0"; return; }
  const w = el.offsetWidth; const tall = el.offsetHeight;
  const y = Math.max(8, h.y - tall - 14);
  const edge = y < 62 && !openSheet() ? Math.max(10, Math.min(60, (innerWidth - w) / 2)) : 10; // clear of the corner buttons
  const x = Math.max(edge, Math.min(innerWidth - w - edge, h.x - w / 2));
  el.style.opacity = "1"; el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  el.style.setProperty("--tail", `${Math.max(18, Math.min(w - 18, h.x - x)).toFixed(0)}px`);
}

/** Say something for a moment, then go back to the resting line. */
export function say(html, { mood = "happy", ms = 2800, quiet = false } = {}) {
  clearTimeout(sayTimer);
  setBubble(html);
  hero()?.mood(mood);
  if (!quiet) chatter(html.replace(/<[^>]+>/g, ""));
  if (ms) sayTimer = setTimeout(rest, ms);
}
export function rest() {
  clearTimeout(sayTimer); sayTimer = 0;
  setBubble(base.html);
  hero()?.mood(base.mood);
}
/** The line Hunch falls back to. Doesn't interrupt what he's saying. */
export function setBase(html, mood = "idle") {
  if (scene) { base = { html, mood }; return; }
  if (base.html === html && base.mood === mood) { if (!sayTimer) setBubble(html, true); return; }
  base = { html, mood };
  if (!sayTimer) rest();
}

// ---------- Reactions ----------
const heatOf = (g) => g.evaluation.reduce((n, e) => n + (e === "correct" ? 2 : e === "present" ? 1 : 0), 0) / (g.evaluation.length * 2);

// Milestones on the way up, by number of guesses.
const HEIGHTS = { 5: "Ooh, <b>clouds!</b>", 8: "Don't look <b>down!</b>", 12: "Is that… <b>space?</b>", 18: "Hello, <b>planet!</b>", 22: "We've reached the <b>moon!</b>" };

const LINES = {
  ice: ["Brrr. <b>Ice cold.</b>", "Nothing! But now we know.", "Not one letter. Impressive!", "<b>Freezing.</b> Try new letters."],
  cool: ["Mmm, <b>a little warm.</b>", "Something's in there…", "It's a start!"],
  warm: ["Ooh, <b>getting warm!</b>", "Now we're talking!", "I like where this is going."],
  hot: ["<b>Hot!</b> You're so close!", "Ooh ooh ooh! <b>Nearly!</b>", "I can't look. <b>So close!</b>"],
  warmer: ["<b>Warmer!</b>", "Yes! That way!", "<b>Warmer.</b> Keep going!"],
  colder: ["Hmm, <b>colder.</b>", "Other way, other way!", "You were warmer before."],
  typing: ["Ooh, interesting…", "Go on…", "Is that a real word?"],
  nudge: ["Psst. <b>Flip a card</b> if you're stuck.", "Take your time. I'm a block.", "Want a hint? <b>Tap a card.</b>"],
  poke: ["Hehe, that tickles!", "Nice try. I'm not telling!", "Boop!", "I know the word. You don't!", "Again! Again!"],
};

/** After a guess has finished flipping: hot or cold? */
export function onGuess(room, guess) {
  if (room.status !== "playing") return;
  const now = heatOf(guess);
  const best = Math.max(0, ...room.guesses.slice(0, -1).map(heatOf));
  const mine = room.mode === "solo" || guess.playerId === app.state.playerId;
  if (room.mode === "solo") hero()?.heat(now);
  const kind = now === 0 ? "ice" : now >= 0.65 ? "hot" : room.guesses.length > 1 && now > best ? "warmer"
    : room.guesses.length > 1 && now < best - 0.15 ? "colder" : now >= 0.35 ? "warm" : "cool";
  const mood = { ice: "oops", colder: "oops", cool: "think", warm: "happy", warmer: "happy", hot: "wow" }[kind];
  if (kind === "hot" || kind === "warmer") hero()?.hop(kind === "hot" ? 1.2 : 0.9);
  if (kind === "ice") hero()?.shake();
  const height = HEIGHTS[room.guesses.length];
  const who = mine || room.mode === "local" ? "" : `${esc(guess.playerName)}: `;
  say(height && kind !== "hot" ? height : who + pick(LINES[kind]), { mood: height ? "wow" : mood, ms: 3000 });
  wakeIdle();
}
const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** Each letter typed: Hunch bobs and looks down at his feet. */
export function onType(_, count, length) {
  hero()?.tick(); hero()?.look((count / Math.max(1, length) - 0.5) * 1.4, -0.9);
  if (count === length) hero()?.mood("wow"); else if (!sayTimer && count === 1) hero()?.mood("think");
  wakeIdle();
}
export function onInvalid(msg) {
  if (world) world.shake(); else hero()?.shake();
  say(/word list/i.test(msg) ? pick(["I don't know <b>that</b> word.", "Is that… a word?", "Not in my dictionary!"]) : esc(msg), { mood: "oops", ms: 2200 });
}
export function onHint(text, letter) { hero()?.spin(1); say(letter ? esc(text) : pick(["Here, <b>a clue!</b>", "I wrote it <b>up there.</b>"]), { mood: "happy", ms: 3200 }); }
export function onWin(mine, name) {
  if (app.state.room?.mode === "solo") hero()?.heat(1);
  world?.win();
  say(mine ? pick(["<b>YES!</b> You got it!", "<b>THAT'S IT!</b>", "<b>Genius!</b>"]) : `<b>${esc(name)}</b> got it!`, { mood: mine ? "joy" : "smug", ms: 0, quiet: true });
}
export function onHurry() { say(pick(["<b>Quick, quick!</b>", "Tick tock!", "Any word! <b>Go!</b>"]), { mood: "worried", ms: 2500 }); hero()?.hop(0.6); }
export function onReaction(emoji) { hero()?.hop(1); hero()?.mood({ "🔥": "wow", "👏": "happy", "🎉": "joy", "💡": "wow", "😅": "worried", "🤔": "think" }[emoji] ?? "happy", 1500); }

// Left alone, Hunch nudges you, then nods off.
function wakeIdle() {
  clearTimeout(idleTimer);
  if (!document.body.classList.contains("in-game")) return;
  idleTimer = setTimeout(() => {
    if (app.state.room?.status !== "playing") return;
    if (!document.querySelector(".modal-backdrop:not(.hidden)")) {
      const stuck = app.state.room.hintsRevealed < 3;
      say(stuck ? pick(LINES.nudge) : "You've got this.", { mood: "think", ms: 4500 });
    }
    idleTimer = setTimeout(() => { if (!sayTimer) hero()?.mood("sleep"); }, 40_000);
  }, 28_000);
}
export { wakeIdle };

// ---------- Faces for the players ----------
/** A little Hunch in this player's colour, or null until 3D is ready. */
export function faceFor(index) {
  if (!world) return null;
  if (!portraits.has(index)) portraits.set(index, world.portrait({ tint: lib.HUNCH_COLORS[index % lib.HUNCH_COLORS.length], mood: "happy", size: 132, close: true }));
  return portraits.get(index);
}
function hatPicture(id) {
  const key = `hat:${id}`;
  if (world && !portraits.has(key)) portraits.set(key, world.portrait({ hat: id, mood: "happy", size: 200 }));
  return portraits.get(key) ?? "";
}

// ---------- Level pill and Hunch's den ----------
export function renderLevel() {
  const { level, into, span } = levelFor(loadProgress().xp);
  document.querySelectorAll("[data-level]").forEach((el) => { el.textContent = String(level); });
  document.querySelectorAll("[data-level-bar]").forEach((el) => { el.style.setProperty("--fill", String(Math.max(0.04, into / span))); });
  document.querySelectorAll("[data-level-text]").forEach((el) => { el.textContent = `${into} / ${span} XP`; });
}
export function renderDen() {
  const p = loadProgress();
  const { level } = levelFor(p.xp);
  renderLevel();
  $("den-hats").innerHTML = HATS.map((h) => {
    const open = level >= h.level;
    const pic = hatPicture(h.id);
    return `<button type="button" class="hat${p.hat === h.id ? " on" : ""}${open ? "" : " locked"}" data-hat="${h.id}" ${open ? "" : "disabled"} aria-pressed="${p.hat === h.id}">
      ${pic ? `<img src="${pic}" alt="" width="76" height="76" />` : ""}
      <span>${open ? h.name : `Level ${h.level}`}</span></button>`;
  }).join("");
}

// ---------- The end of a round ----------
export function celebrate(room) {
  const r = award(room);
  const p = loadProgress();
  const box = $("xp-panel");
  const winner = room.players.find((x) => x.id === room.winnerId);
  $("end-stars").classList.toggle("hidden", !r.mine);
  $("end-stars").innerHTML = r.mine ? [0, 1, 2].map((i) => `<i class="${i < r.stars ? "on" : ""}" style="--i:${i}"><svg viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.4 7 .9-5.1 4.9 1.3 7L12 17.6 5.7 21l1.3-7L1.9 9.1l7-.9z"/></svg></i>`).join("") : "";
  for (let i = 0; i < r.stars; i += 1) setTimeout(() => { app.snap(); app.haptic(10); app.tone(CHIME[i], 0.3, "triangle", 0.04); }, 430 + i * 160);
  const coming = HATS.find((h) => h.level > r.after.level);
  const pic = coming && hatPicture(coming.id); $("xp-next").hidden = !pic; if (pic) { $("xp-next").src = pic; $("xp-next").title = `${coming.name} at level ${coming.level}`; }
  box.classList.toggle("hidden", r.repeat);
  if (!r.repeat) {
    $("xp-gain").textContent = `+${r.gain} XP`;
    const bar = $("xp-bar");
    const from = r.before.into / r.before.span;
    const to = r.after.level > r.before.level ? 1 : r.after.into / r.after.span;
    $("xp-level").textContent = `Level ${r.before.level}`;
    bar.style.transition = "none"; bar.style.setProperty("--fill", String(from)); void bar.offsetWidth; bar.style.transition = "";
    setTimeout(() => {
      bar.style.setProperty("--fill", String(Math.max(0.04, to)));
      for (let i = 0; i < 6; i += 1) setTimeout(() => app.tone(CLIMB[i], 0.06, "triangle", 0.022), i * 70);
    }, 650);
    if (r.after.level > r.before.level) {
      setTimeout(() => {
        $("xp-level").textContent = `Level ${r.after.level}!`;
        bar.style.transition = "none"; bar.style.setProperty("--fill", "0"); void bar.offsetWidth; bar.style.transition = "";
        bar.style.setProperty("--fill", String(Math.max(0.04, r.after.into / r.after.span)));
        app.haptic([20, 40, 30]);
        if (r.unlocked) { world?.gift(r.unlocked.id); setTimeout(() => app.snap(), 540); say(`New hat! <b>${r.unlocked.name}</b>, all mine.`, { mood: "joy", ms: 0 }); }
      }, 1650);
    }
  }
  renderLevel();
  if (world && room.status === "revealed" && room.targetWord && world.floors() === room.guesses.length) world.lose(room.targetWord);
  requestAnimationFrame(place);
  if (room.mode === "solo") hero()?.wear(r.unlocked && r.after.level > r.before.level ? HATS.filter((h) => h.level <= r.before.level).at(-1).id : p.hat);
  if (room.status === "won" && r.mine) {
    say(r.stars === 3 ? pick(["<b>Three stars!</b> Show-off.", "<b>Perfect!</b> How did you do that?"]) : r.stars === 2 ? pick(["<b>Nailed it!</b>", "Lovely work!"]) : pick(["<b>Phew!</b> Got there.", "Never in doubt!"]), { mood: "joy", ms: 0 });
  } else if (room.status === "won") {
    say(`<b>${esc(winner?.name ?? "They")}</b> got this one. Rematch?`, { mood: "smug", ms: 0 }); hero()?.heat(null);
  } else {
    say(pick(["I hid that one <b>too well.</b>", "Ahh, that was a tricky one.", "We'll get the next one!"]), { mood: "sad", ms: 0 }); hero()?.heat(null);
  }
}

// ---------- Setup ----------
const COVER_LINES = ["I know a word. <b>Guess it!</b>", "Psst. Tap me!", "Bring a friend. I dare you.", "Four letters? Eight? <b>You pick.</b>"];
export function coverLine() { base = { html: pick(COVER_LINES), mood: "idle" }; rest(); }
export function lobbyLine(tab) {
  base = { html: { solo: "Just you and me, then.", duo: "Two brains, <b>one board.</b>", multi: "Ooh, a <b>party!</b>", join: "Got a code? Pop it in!" }[tab] ?? "", mood: tab === "multi" ? "happy" : "idle" };
  place(); rest();
  if (tab === "multi") hero()?.wave(1.4);
}
/** The picture behind a share card, or null without 3D. */
export const postcard = (w, h, rows) => world?.postcard(w, h, rows, { hat: loadProgress().hat }) ?? null;
/** The thread's theme is out: did we get it? */
export function onTheme(right, theme) {
  hero()?.heat(null);
  if (right) { world?.win(); say(`<b>${esc(theme)}!</b> You saw right through me.`, { mood: "joy", ms: 0 }); } else say(`<b>${esc(theme)}!</b> Sneaky, wasn't it?`, { mood: "smug", ms: 0 });
}
export const handPictures = () => (world ? { open: world.hand("open"), pinch: world.hand("pinch") } : null);
/** The theme, or the colours in high contrast, changed. */
export function repaint() {
  const css = getComputedStyle(document.body);
  world?.theme(document.documentElement.dataset.theme === "dark" ? "dark" : "light", { correct: css.getPropertyValue("--t-correct").trim(), present: css.getPropertyValue("--t-present").trim() });
}

export function init(ctx) {
  app = ctx;
  renderLevel();
  $("den-hats").addEventListener("click", (e) => {
    const b = e.target.closest("[data-hat]"); if (!b) return;
    const p = loadProgress(); p.hat = b.dataset.hat; saveProgress(p);
    hero()?.wear(p.hat); hero()?.spin(1); hero()?.mood("joy", 1400); app.tone(620, 0.07, "triangle", 0.03);
    renderDen();
  });
  // Drag the world to look down the tower; tap Hunch to bother him.
  document.querySelectorAll(".world-window, #board-viewport").forEach((el) => {
    let x0 = 0; let y0 = 0; let moved = 0; let down = false;
    el.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; down = true; x0 = e.clientX; y0 = e.clientY; moved = 0; el.setPointerCapture?.(e.pointerId); });
    el.addEventListener("pointermove", (e) => {
      if (!down) return; const dx = e.clientX - x0; const dy = e.clientY - y0; x0 = e.clientX; y0 = e.clientY; moved += Math.abs(dx) + Math.abs(dy); world?.drag(dx, -dy);
    });
    const end = (e) => {
      if (down && moved < 9 && world?.tap(e.clientX, e.clientY)) { say(pick(LINES.poke), { mood: "happy", ms: 1900 }); hero()?.poke(); app.haptic(8); }
      down = false; world?.release();
    };
    el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
  });
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || !world) return;
    world.tilt(e.clientX / innerWidth * 2 - 1);
    if (!document.body.classList.contains("in-game")) world.look(e.clientX, e.clientY);
  }, { passive: true });
  const sky = $("btn-sky"); sky.addEventListener("click", () => app.flipSky());
  sky.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") world?.hover(true); }); sky.addEventListener("pointerleave", () => world?.hover(false));
  sky.addEventListener("focus", () => world?.hover(sky.matches(":focus-visible"))); sky.addEventListener("blur", () => world?.hover(false));
  addEventListener("resize", () => requestAnimationFrame(place));
  addEventListener("gwfit", () => requestAnimationFrame(place));
  // He takes an interest while you type your name.
  const named = (e) => e.target.matches?.("#online-p1-name, #invite-player-name");
  addEventListener("gwtyping", () => { const f = document.activeElement; if (named({ target: f })) say(f.value ? `Still <b>${esc(f.value)}</b>?` : "What do I <b>call you?</b>", { mood: "happy", ms: 0 }); });
  document.addEventListener("input", (e) => { if (named(e)) { hero()?.tick(); hero()?.look(0, -0.9); } });
  document.addEventListener("focusout", (e) => { if (named(e)) { const n = e.target.value.trim(); if (n) { say(`Hi, <b>${esc(n)}!</b>`, { mood: "joy", ms: 2600 }); hero()?.wave(1); } else rest(); } });
  // Opening options or a longer clue changes how much of the world shows.
  const reframe = () => requestAnimationFrame(() => { if (world && !openSheet() && !isOpen("modal-round-end")) frameTo(document.body.classList.contains("on-cover") ? $("cover-stage") : document.body.classList.contains("in-game") ? $("board-viewport") : $("lobby-stage")); });
  const watcher = new ResizeObserver(reframe);
  ["cover-stage", "lobby-stage", "board-viewport"].forEach((id) => watcher.observe($(id)));
  // The iPad keyboard coming and going, and Safari sliding the page for it.
  addEventListener("gwfit", reframe); window.visualViewport?.addEventListener("scroll", reframe);
  const cards = new ResizeObserver((list) => requestAnimationFrame(() => {
    if (!world) return;
    const card = list.map((x) => x.target).find((c) => c.offsetHeight && c.closest('[data-state="open"], .pause-cover.open')); if (card) aboveSheet(card);
  }));
  document.querySelectorAll(".modal-card, .pause-card").forEach((c) => cards.observe(c));
  // The world arrives once the page has settled, so it never delays first paint.
  const load = async () => {
    try {
      lib = await import("/vendor/play.js");
      world = lib.createWorld({ onLand: (i, status) => app.onLand(i, status) });
      world.from = (ch) => app.keyPoint(ch);
      world.calm(reduceMotion.matches);
      repaint();
      $("world-host").append(world.canvas);
      document.body.classList.add("has-world");
      world.host().wear(loadProgress().hat);
      app.onReady?.();
      place(); world.start(); rest(); world.onFrame = eachFrame; hero()?.wave(2);
      if (!reduceMotion.matches) table = lib.turntable();
      settled(world);
    } catch (err) { console.warn("No 3D here, using the flat board:", err); world = null; settled(null); }
  };
  if (window.Look?.arriving) load(); else if ("requestIdleCallback" in window) requestIdleCallback(load, { timeout: 900 }); else setTimeout(load, 200);
}
