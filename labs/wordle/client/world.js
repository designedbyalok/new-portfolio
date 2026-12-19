// The world of Guesswork: one 3D scene behind everything. Each guess is a
// floor of letter blocks; Hunch hops across to light them up, and the tower
// climbs from the meadow, through the clouds, into space.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, Object3D, Color, CanvasTexture, SRGBColorSpace, Vector3,
  MeshStandardMaterial, MeshBasicMaterial, HemisphereLight, DirectionalLight, SphereGeometry, ConeGeometry, CylinderGeometry,
  PlaneGeometry, BoxGeometry, TorusGeometry, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { buildHunch, HUNCH_COLORS } from "./hunch.js";
import { drawHand } from "./hand.js";
import { buildScenery } from "./scenery.js";

const P = 1.07;            // block pitch
const FEET = 1.2;          // Hunch's origin to his soles, before scaling
const std = (color, extra) => new MeshStandardMaterial({ color, roughness: 0.5, ...extra });
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const ease = { out: (t) => 1 - (1 - t) ** 3, back: (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, inOut: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2) };

const COLORS = {
  light: { glass: "#ffffff", glassO: 0.62, typed: "#ffffff", absent: "#9d92b8", },
  dark: { glass: "#cbb8ff", glassO: 0.3, typed: "#f4eeff", absent: "#5d4d8c", },
};

export function createWorld({ onLand } = {}) {
  const canvas = document.createElement("canvas");
  canvas.id = "world"; canvas.setAttribute("aria-hidden", "true");
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.5, 160);
  const hemi = new HemisphereLight("#ffffff", "#cdb8ff", 2.1); scene.add(hemi);
  const sun = new DirectionalLight("#fff4df", 2.2); sun.position.set(-4, 7, 9); scene.add(sun);
  const rim = new DirectionalLight("#ff9ad0", 1.1); rim.position.set(6, 3, -5); scene.add(rim);

  let time = 0; let theme = "light"; let calm = false; let quality = 2;
  let marks = { correct: "#2fb86e", present: "#ffb71f" };

  // ---------- The world around the tower ----------
  const add = (geo, mat, x, y, z, parent = scene) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const ball = new SphereGeometry(1, 28, 20); const cA = new Color(); const cB = new Color();
  const land = buildScenery(scene, camera); const { sky } = land;
  let quiet = 0; let quietTo = 0;
  // Night runs from 0 (day) to 1. A turn takes its time: sunset, then stars.
  let night = 0; let turn = null; let hover = false;
  function tint() {
    const L = COLORS.light; const D = COLORS.dark; const mix = (k, m) => m.color.copy(cA.set(L[k])).lerp(cB.set(D[k]), night);
    mix("glass", mats.glass); mix("typed", mats.typed); mix("absent", mats.absent); mats.glass.opacity = lerp(L.glassO, D.glassO, night);
    const dusk = Math.sin(Math.PI * night); hemi.intensity = lerp(2.1, 1.75, night); sun.intensity = lerp(2.2, 1.7, night); sun.color.set("#fff4df").lerp(cB.set("#ff9a62"), dusk * 0.8).lerp(cB.set("#cdbcff"), night * 0.5);
  }

  // ---------- Letter blocks ----------
  const blockGeo = new RoundedBoxGeometry(1, 1, 0.86, 4, 0.17);
  const faceGeo = new PlaneGeometry(0.82, 0.82);
  const mats = { glass: std("#ffffff", { transparent: true, opacity: 0.4, roughness: 0.2, depthWrite: false }), typed: std("#ffffff", { roughness: 0.35 }), correct: std("#2fb86e", { roughness: 0.38 }), present: std("#ffb71f", { roughness: 0.38 }), absent: std("#9d92b8", { roughness: 0.6 }), purple: std("#8b5cff", { roughness: 0.38 }), gold: std("#ffc21a", { roughness: 0.22, metalness: 0.3 }) };
  const inks = { glass: "#8b5cff", typed: "#2b1a4d", correct: "#ffffff", present: "#4a2c00", absent: "#ffffff", purple: "#ffffff", gold: "#5a3500" };
  const letterMats = new Map();
  function letterMat(ch, ink, opacity = 1) {
    const key = ch + ink + opacity;
    if (!letterMats.has(key)) {
      const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
      g.font = "700 106px Fredoka, 'Arial Rounded MT Bold', system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = ink; g.fillText(ch, 64, 71);
      const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
      letterMats.set(key, new MeshBasicMaterial({ map: t, transparent: true, opacity, depthWrite: false }));
    }
    return letterMats.get(key);
  }
  document.fonts?.load?.("700 40px Fredoka").then(() => { letterMats.forEach((m) => { m.map.dispose(); m.dispose(); }); letterMats.clear(); blocks().forEach((b) => b.paint(b.kind, b.ch)); }).catch(() => {});

  function makeBlock(kind = "glass", ch = "") {
    const g = new Group(); const box = new Mesh(blockGeo, mats[kind]); g.add(box);
    const face = new Mesh(faceGeo, letterMat(" ", "#fff")); face.position.z = 0.437; face.visible = false; g.add(face);
    const b = {
      g, box, face, kind, ch, home: new Vector3(), vel: null, spin: null, bump: 0, bv: 0,
      paint(k, letter = b.ch) {
        b.kind = k; b.ch = letter; box.material = mats[k];
        face.visible = Boolean(letter);
        if (letter) face.material = letterMat(letter, inks[k], k === "glass" ? 0.62 : 1);
      },
      /** A knock: the block dips and springs back. */
      knock(v) { b.bv += v; },
    };
    b.paint(kind, ch); tower.add(g); return b;
  }
  const tower = new Group(); scene.add(tower);
  let floors = [];          // settled rows, bottom first: [[block…], …]
  let live = null;          // the row being typed
  let debris = [];
  const blocks = () => [...floors.flat(), ...(live ?? []), ...debris];
  const slotX = (i, n) => (i - (n - 1) / 2) * P;
  let base = 0; let stash = null; // A sheet's scene floats where the tower was.
  const floorY = (r) => base + r * P + 0.5;

  // ---------- Sparkles ----------
  const N = 160; const bits = new InstancedMesh(new BoxGeometry(0.13, 0.13, 0.05), new MeshBasicMaterial(), N); bits.frustumCulled = false; scene.add(bits);
  const spark = Array.from({ length: N }, () => ({ life: 0 })); const dummy = new Object3D(); let nextBit = 0;
  for (let i = 0; i < N; i += 1) bits.setColorAt(i, new Color("#fff"));
  function burst(x, y, z, colors, n = 10, power = 3.2, up = 2.4) {
    if (calm) return;
    for (let i = 0; i < n; i += 1) {
      const s = spark[nextBit]; const a = rnd(0, Math.PI * 2); const v = rnd(0.4, 1) * power;
      Object.assign(s, { x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 + up, vz: rnd(-0.5, 1) * power * 0.5, r: rnd(0, 6), vr: rnd(-9, 9), life: rnd(0.6, 1.15), k: rnd(0.7, 1.5) });
      bits.setColorAt(nextBit, cA.set(colors[i % colors.length])); nextBit = (nextBit + 1) % N;
    }
    bits.instanceColor.needsUpdate = true;
  }

  // ---------- The cast ----------
  const cast = [];
  function actor(i) {
    if (!cast[i]) {
      const h = buildHunch(HUNCH_COLORS[i % HUNCH_COLORS.length]); h.still(calm);
      const holder = new Group(); holder.add(h.group); scene.add(holder); h.group.position.y = FEET;
      // A balloon for waiting your turn, and for floating back down.
      const lift = new Group(); lift.visible = false; holder.add(lift);
      const skin = add(ball, std(HUNCH_COLORS[(i + 3) % HUNCH_COLORS.length], { roughness: 0.25 }), 0, 4.15, 0, lift); skin.scale.set(1, 1.18, 1);
      add(new ConeGeometry(0.16, 0.2, 10), skin.material, 0, 2.95, 0, lift); add(new CylinderGeometry(0.018, 0.018, 1.1, 5), std("#ffffff"), 0, 2.4, 0, lift);
      cast[i] = { h, holder, lift, pos: new Vector3(0, 12, 0), to: new Vector3(), scale: 0.6, scaleTo: 0.6, jump: null, float: false, phase: rnd(0, 6), on: false };
      holder.visible = false;
    }
    return cast[i];
  }
  /** Sends someone in an arc to a spot. */
  function leap(a, to, ms, height, done) { a.jump = { from: a.pos.clone(), to: to.clone(), t: 0, ms, height, done }; a.to.copy(to); a.h.fly(true); a.h.squash(2.2); }

  // ---------- What's on ----------
  let party = false; let mode = "cover"; let key = ""; let cols = 5; let focus = { top: 80, bottom: 500, left: 0, right: 0 }; let lead = 0; let peek = 0; let peekV = 0; let held = false;
  let busy = false; let zoom = 1; let zoomTo = 1; let queue = Promise.resolve();
  const cam = { x: 0, y: 4, u: 0.02, sx: 0 }; let first = true; let tilt = 0; let tiltTo = 0;
  const topY = () => (live ? floorY(floors.length) : floorY(floors.length - 1)) + 0.5;
  const wait = (ms) => new Promise((r) => setTimeout(r, calm ? Math.min(ms, 60) : ms));
  const bodyScale = () => clamp(0.62 * (cols / 5) ** 0.55, 0.52, 0.8);

  function standing(i) {
    // Where each player waits: the lead on the tower, the rest in the air.
    const n = cast.filter((c) => c?.on).length; const y = topY(); const s = bodyScale();
    if (mode !== "game") {
      // A crowd stands in two rows, like a team photo.
      const front = n > 4 ? Math.ceil(n / 2) : n; const back = i >= front; const many = back ? n - front : front; const s1 = n > 4 ? 0.46 : n > 3 ? 0.48 : n > 1 ? 0.58 : mode === "cover" ? 0.82 : 0.7;
      const gap = n > 4 ? 1.28 : 1.55; const x = (back ? i - front : i) - (many - 1) / 2;
      return { p: new Vector3((x + (back && many === front ? 0.5 : 0)) * P * gap - (n > 4 && n % 2 === 0 ? 0.25 * P * gap : 0), y + (back ? 0.98 : 0), back ? -0.75 : 0.1), float: false, s: s1 };
    }
    if (i === lead) return { p: new Vector3(n > 1 ? -0.55 * s : 0, y, 0.05), float: false, s };
    const order = (i - lead + n) % n; const side = order % 2 ? 1 : -1; const w = (cols / 2) * P;
    return { p: new Vector3(side * (w - 0.6 - Math.floor(order / 3) * 0.5), y + 0.75 + Math.floor((order - 1) / 2) * 1.5, -0.9 - order * 0.5), float: true, s: s * 0.74 };
  }
  // The pop-up book: 1 is open, 0 lies flat (see /look.js).
  let open = 1; let openTo = 1; let away = false;
  function arrange(ms = 620) {
    cast.forEach((a, i) => {
      if (!a) return; if (a.on && away) return; if (!a.on) { a.holder.visible = false; return; }
      const t = standing(i); a.scaleTo = t.s;
      if (!a.holder.visible) { a.holder.visible = true; a.pos.copy(t.p); a.pos.y += 7; a.scale = t.s; }
      const far = (a.jump ? a.jump.to : a.pos).distanceTo(t.p) > 0.08;
      a.float = t.float; if (t.float) a.lift.visible = true;
      if (far) { a.lift.visible = t.float || a.pos.y - t.p.y > 3; leap(a, t.p, calm ? 1 : a.pos.y - t.p.y > 3 ? 1100 : ms, a.pos.y - t.p.y > 3 ? 0 : 1.1, () => { if (!t.float) a.lift.visible = false; }); }
    });
  }

  function clearTower(blow) {
    const all = [...floors.flat(), ...(live ?? [])]; floors = []; live = null;
    for (const b of all) {
      if (!blow || calm) { tower.remove(b.g); continue; }
      b.vel = new Vector3(b.g.position.x * 1.5 + rnd(-2.5, 2.5), rnd(1, 7), rnd(1, 6)); b.spin = new Vector3(rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)); b.life = 1.5; debris.push(b);
    }
  }
  function placeFloor(letters, kinds, r, drop = 0) {
    return letters.map((ch, i) => { const b = makeBlock(kinds[i], ch); b.home.set(slotX(i, letters.length), floorY(r), 0); b.g.position.copy(b.home); if (drop && !calm) { b.g.position.y += drop + i * 0.5; b.fall = { v: 0, wait: i * 0.05 + r * 0.12 }; } return b; });
  }
  function newLive(n) {
    live = placeFloor(Array(n).fill(""), Array(n).fill("glass"), floors.length);
    if (!calm) live.forEach((b, i) => { b.grow = -Math.abs(i - (n - 1) / 2) * 0.06; b.g.scale.setScalar(0.01); });
  }

  // ---------- The outside world talks to us here ----------
  const api = {
    canvas,
    /** A set piece: the cover's logo, the setup's mode name, or a close-up. */
    stage(name, rows, people = 1) {
      const place = name === "cover" || name === "lobby";
      if (mode === "game" && !place) {
        // Set the tower aside, exactly as it is.
        stash = { key, cols, floors, live, lead, on: cast.map((a) => Boolean(a?.on)) };
        [...floors.flat(), ...(live ?? [])].forEach((b) => { b.g.visible = false; });
        base = Math.max(0, (floors.length - 1) * P); floors = []; live = null; key = "";
      } else if (place) { if (stash) [...stash.floors.flat(), ...(stash.live ?? [])].forEach((b) => tower.remove(b.g)); stash = null; base = 0; }
      const k = `${name}:${rows.map((r) => r.map((c) => c[0]).join("")).join("/")}`;
      mode = name; peek = 0; zoomTo = 1; party = false;
      cast.forEach((a) => { if (a) a.on = false; }); for (let i = 0; i < people; i += 1) actor(i).on = true; lead = 0;
      if (k !== key) {
        clearTower(key !== ""); key = k; cols = Math.max(...rows.map((r) => r.length));
        floors = rows.map((r, i) => placeFloor(r.map((c) => c[0]), r.map((c) => c[1]), i, place ? 6 + i * 1.5 : 4));
      }
      cast.forEach((a, i) => { if (a?.on) { a.h.heat(null); if (i && a.h.hat !== "none") a.h.wear("none"); } });
      arrange();
    },
    /** The game's board, every time it changes. */
    board(b) {
      if (stash && mode !== "game") {
        clearTower(false); base = 0;
        if (stash.key === b.key && (stash.floors.length === b.rows.length || !b.live)) {
          ({ key, cols, floors, live, lead } = stash); mode = "game"; busy = false; peek = 0; zoomTo = 1;
          [...floors.flat(), ...(live ?? [])].forEach((x) => { x.g.visible = true; x.g.scale.setScalar(1); x.grow = null; });
          cast.forEach((a, i) => { if (a) a.on = Boolean(stash.on[i]); }); stash = null; arrange(480);
        } else { [...stash.floors.flat(), ...(stash.live ?? [])].forEach((x) => tower.remove(x.g)); stash = null; key = ""; }
      }
      const fresh = key !== b.key || mode !== "game" || (b.live && !busy && !b.revealing && b.rows.length !== floors.length);
      if (fresh) {
        clearTower(key !== ""); key = b.key; cols = b.cols; mode = "game"; peek = 0; zoomTo = 1; busy = false; party = false;
        const settled = b.revealing ? b.rows.slice(0, -1) : b.rows;
        floors = settled.map((r, i) => placeFloor([...r.word], r.evaluation, i));
        if (b.live || b.revealing) newLive(cols);
        cast.forEach((a) => { if (a) a.on = false; });
      }
      const n = Math.min(b.players, 4); for (let i = 0; i < n; i += 1) { const a = actor(i); if (!a.on) { a.on = true; a.h.heat(null); } }
      const was = lead; if (!busy && !b.revealing) lead = b.players > 4 ? 0 : b.turn;
      if (fresh || (was !== lead && !busy)) arrange(fresh ? 700 : 620);
      if (b.revealing && !busy) api.reveal(b.rows.at(-1), b.live, b.turn, b.players);
      else if (!busy && live) api.letters(b.input, b.ghosts);
      if (!b.live && !b.revealing && !busy && live) { live.forEach((x) => tower.remove(x.g)); live = null; arrange(300); }
    },
    /** The word so far. New letters fly in from wherever they were pressed. */
    letters(word, ghosts = {}) {
      if (!live) return;
      live.forEach((b, i) => {
        const ch = word[i];
        if (ch) { if (b.kind !== "typed" || b.ch !== ch) { const from = b.kind !== "typed" ? api.from?.(ch) : null; b.paint("typed", ch); if (from && !calm) { b.throw = { from: unproject(from.x, from.y, 2.2), t: 0 }; } b.g.scale.setScalar(1); b.grow = null; } }
        else if (b.kind !== "glass" || b.ch !== (ghosts[i] ?? "")) { b.paint("glass", ghosts[i] ?? ""); b.knock(-2); b.throw = null; b.g.position.copy(b.home); }
      });
      peek = 0;
    },
    /** Hunch hops along the word, and each block shows its colour as he lands. */
    async reveal(row, more, nextTurn, players) {
      busy = true; peek = 0; const a = cast[lead]; const mine = live; const n = cols;
      [...row.word].forEach((ch, i) => { if (mine[i].kind !== "typed") { mine[i].paint("typed", ch); mine[i].g.scale.setScalar(1); mine[i].grow = null; } });
      const y = floorY(floors.length) + 0.5; const spot = (i) => new Vector3(slotX(i, n), y, 0.05);
      if (a && !calm) leap(a, spot(0), 250, 0.9);
      for (let i = 0; i < n; i += 1) {
        await wait(i ? 215 : 250);
        if (key !== api._key()) return;
        const b = mine[i]; const st = row.evaluation[i];
        b.paint(st); b.knock(-5); a?.h.squash(-3.5);
        if (st !== "absent") burst(b.home.x, b.home.y + 0.6, 0.6, [mats[st].color, "#ffffff"].map((c) => (c.isColor ? `#${c.getHexString()}` : c)), st === "correct" ? 12 : 7);
        onLand?.(i, st);
        if (i < n - 1 && a && !calm) leap(a, spot(i + 1), 205, st === "correct" ? 1.15 : 0.75);
      }
      await wait(240);
      floors.push(mine); live = null; busy = false;
      if (more) { newLive(cols); lead = players > 4 ? 0 : nextTurn; api.letters(""); }
      arrange(520);
    },
    _key: () => key,
    /** Wobble: that word isn't a word. */
    shake() { live?.forEach((b, i) => { b.sway = { t: 0, d: i * 0.02 }; }); cast[lead]?.h.shake(); },
    win() {
      party = true; zoomTo = 0.8; const row = floors.at(-1) ?? []; const a = cast[lead];
      row.forEach((b, i) => setTimeout(() => { b.knock(9); burst(b.home.x, b.home.y + 0.7, 0.7, ["#ffc933", "#ff5c8a", "#ffffff", "#8b5cff"], 9, 4, 4); }, i * 80));
      a?.h.celebrate();
      // The fanfare's last chord lands here: everything at once, and a leap.
      setTimeout(() => { if (mode !== "game") return; a?.h.spin(1); row.forEach((b) => b.knock(11)); for (const x of [-2, 0, 2]) burst(x, topY() + 1.6, 0.4, ["#ffc933", "#ff5c8a", "#3b8bff", "#2fb86e", "#ffffff"], 24, 6.5, 3.4); }, 1150);
      for (let i = 0; i < 5; i += 1) setTimeout(() => { if (mode === "game") burst(rnd(-2.6, 2.6), topY() + rnd(1.5, 3.6), -1, [["#ff5c8a", "#ffd24a"], ["#3b8bff", "#ffffff"], ["#2fb86e", "#ffd24a"]][i % 3], 22, 4.6, 0.6); }, 350 + i * 330);
    },
    /** Nobody got it: the answer drops out of the sky. */
    lose(word) { if (live) { live.forEach((b) => tower.remove(b.g)); live = null; } zoomTo = 0.86; floors.push(placeFloor([...word], [...word].map(() => "purple"), floors.length, 5)); arrange(700); },
    /** The new hat falls out of the sky and lands on his head. */
    gift(hat) { const a = cast[mode === "game" ? lead : 0]; a?.h.wear(hat, true); setTimeout(() => { if (a) burst(a.pos.x, a.holder.position.y + 2.3 * a.scale, 0.8, ["#ffc933", "#ffffff", "#ff5c8a"], 18, 3.6, 2); }, calm ? 0 : 560); },
    /** The colour at the top of the sky, for the browser's bars. */
    heaven: () => `#${land.zenith.getHexString()}`,
    /** Where every block's face is on the screen, for the change to and from Paper. */
    tiles() {
      const out = []; const game = mode === "game"; const all = game && live ? [...floors, live] : floors;
      all.forEach((row, i) => row.forEach((b, c) => { const { x, y } = b.home; const l = project(x - 0.5, y, 0.43); const r = project(x + 0.5, y, 0.43); const s = r.x - l.x; out.push({ r: game ? i : floors.length - 1 - i, c, x: l.x, y: (l.y + r.y) / 2 - s / 2, s, ch: b.ch || "", k: b.kind === "glass" ? "empty" : b.kind }); }));
      return out;
    },
    /** Everything folds flat, and Hunch floats off on a balloon. */
    fold() { openTo = 0; away = true; stir(1600); for (const b of floors.flat()) if (b.fall) { b.fall = null; b.g.position.copy(b.home); } cast.forEach((a) => { if (!a?.on) return; a.h.mood("joy"); a.h.wave(1); a.float = false; a.lift.visible = true; const up = a.pos.clone(); up.y += 11; leap(a, up, 900, 0); }); },
    /** Start flat, ready to open: everything in its place and nobody home. */
    flat() {
      open = 0; openTo = 0; away = true; first = true; zoom = zoomTo; cast.forEach((a) => { if (a) { a.holder.visible = false; a.jump = null; } });
      for (const b of [...floors.flat(), ...(live ?? [])]) { b.fall = null; b.throw = null; b.grow = null; b.g.scale.setScalar(1); b.g.position.copy(b.home); } draw(0);
    },
    unfold() { openTo = 1; stir(2600); [...floors.flat(), ...(live ?? [])].forEach((b, i) => setTimeout(() => b.knock(4 + (i % 3)), 260 + i * 16)); setTimeout(() => { away = false; arrange(); }, 420); },
    /** The part of the screen the scene has: rows top to bottom, and columns left to right (all of it if left out). */
    focus(top, bottom, left = 0, right = 0) { focus = { top, bottom, left, right }; },
    theme(name, m) {
      if (m) marks = m; mats.correct.color.set(marks.correct); mats.present.color.set(marks.present);
      const want = name === "dark" ? 1 : 0; theme = name;
      if (!turn || turn.to !== want) { turn = null; night = want; tint(); }
    },
    /** Sunset or sunrise, over `ms`. */
    turnTo(dark, ms = 3000) { turn = { from: night, to: dark ? 1 : 0, t: 0, ms }; stir(ms + 400); },
    /** Where to put a button over the sun or moon; null when they're away. */
    sky: () => (land.spot.on && !turn ? land.spot : null),
    hover(on) { hover = on; stir(700); },
    calm(on) { calm = on; cast.forEach((a) => a?.h.still(on)); },
    hero: () => actor(mode === "game" ? lead : 0).h,
    host: () => actor(0).h,
    /** Gives one player a hat and everyone else none. */
    dress(who, hat) { cast.forEach((a, i) => { if (!a) return; const id = i === who ? hat : "none"; if (a.h.hat !== id) a.h.wear(id); }); },
    /** Where Hunch's head is on the screen, for his speech bubble. */
    head() { const a = cast[mode === "game" ? lead : 0]; if (!a?.holder.visible) return null; const crowd = mode !== "game" && cast.filter((c) => c?.on).length > 4 ? 1.05 : 0;
      return project(a.pos.x, a.holder.position.y + crowd + (2.35 + (a.h.hat !== "none" && a.h.hat !== "shades" ? 0.95 : 0)) * a.scale, 0.2); },
    floors: () => floors.length,
    /** For checking how heavy a frame is. */
    load: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, quality }),
    drag(dx, dy) { held = true; const u = cam.u; peek = clamp(peek + dy * u, 0, Math.max(0, topY() - 2)); cam.sx = clamp(cam.sx - dx * 0.002, -0.5, 0.5); },
    release() { held = false; },
    tap(x, y) {
      const h = api.head(); if (!h) return false;
      const px = 1 / cam.u; return Math.abs(x - h.x) < px * 1.1 && y > h.y - 10 && y < h.y + px * 2.2;
    },
    tilt(v) { tiltTo = clamp(v, -1, 1); },
    look(x, y) { cast.forEach((a) => { if (!a?.on) return; const p = project(a.pos.x, a.pos.y + 1, 0); a.h.look(x == null ? null : (x - p.x) / 170, (p.y - y) / 170); }); },
    portrait({ tint = HUNCH_COLORS[0], hat = "none", mood = "happy", size = 144, close = false } = {}) {
      const m = buildHunch(tint); m.wear(hat); m.mood(mood); m.settle(); m.shadow.visible = false; m.group.rotation.y = -0.22;
      const sc = new Scene(); sc.add(m.group, new HemisphereLight("#fff", "#c9b4ff", 2.15)); const k1 = new DirectionalLight("#fff6e8", 2.4); k1.position.set(-2.5, 4, 5); sc.add(k1);
      const c = new PerspectiveCamera(26, 1, 0.1, 40); if (close) { c.position.set(0, 0.1, 5); c.lookAt(0, 0.02, 0); } else { c.position.set(0, 0.55, 8.4); c.lookAt(0, 0.22, 0); }
      return picture(() => renderer.render(sc, c), size);
    },
    /**
     * A postcard: the tower in colours only, Hunch on top, and the sky at the
     * height you reached. Returns a canvas.
     */
    postcard(w, h, rows, { hat = "none", mood = "joy", fill = 0.5, top = 0.335, floor = 0.8, friends = [] } = {}) {
      const keep = { aspect: camera.aspect, pos: camera.position.clone(), rot: camera.quaternion.clone(), sky: sky.scale.clone(), tower: tower.visible, bits: bits.visible };
      const hidden = cast.filter((a) => a?.holder.visible); hidden.forEach((a) => { a.holder.visible = false; }); tower.visible = false; bits.visible = false;
      const undress = land.dressUp(night);
      const set = new Group(); scene.add(set);
      rows.forEach((row, y) => row.forEach((item, i) => {
        const [k, ch] = [].concat(item); const m = new Mesh(blockGeo, mats[k]); if (ch) { const f = new Mesh(faceGeo, letterMat(ch, inks[k])); f.position.z = 0.437; m.add(f); }
         m.position.set((i - (row.length - 1) / 2) * P, y * P + 0.5, 0); set.add(m); }));
      const n = rows.length; const wide = Math.max(...rows.map((x) => x.length)); const size = clamp(0.8 * (wide / 5) ** 0.4, 0.75, 1);
      const star = buildHunch(HUNCH_COLORS[0]); star.wear(hat); star.mood(mood); star.settle(); star.group.scale.setScalar(size); star.group.position.set(0, (n - 1) * P + 1 + FEET * size, 0.05); star.group.rotation.y = -0.16; set.add(star.group);
      // Friends drop in by balloon.
      for (const f of friends) { const a = buildHunch(HUNCH_COLORS[f.color]); a.mood(f.mood ?? "happy"); a.fly(true); a.settle(); const g = new Group(); g.add(a.group); a.group.position.y = FEET; a.group.rotation.y = f.x < 0 ? 0.35 : -0.35; const b = add(ball, std(f.balloon, { roughness: 0.25 }), 0, 4.15, 0, g); b.scale.set(1, 1.18, 1); add(new ConeGeometry(0.16, 0.2, 10), b.material, 0, 2.95, 0, g); add(new CylinderGeometry(0.018, 0.018, 1.1, 5), std("#ffffff"), 0, 2.4, 0, g); g.position.set(f.x, f.y, f.z ?? -0.6); g.scale.setScalar(f.s ?? 0.62); set.add(g); }
      // Fit the width, then stand it under the words, or on the ground if it's short.
      const u = Math.max((wide * P + 1.5) / w, (Math.min(n, 7) * P + 3.1 * size) / (h * fill), 1 / 150);
      const roof = (n - 1) * P + 1 + 3.2 * size; const y = Math.max(roof - (h / 2 - h * top) * u, (h * floor - h / 2) * u);
      const t = Math.tan((camera.fov / 2) * Math.PI / 180); const dist = (h * u) / (2 * t);
      camera.clearViewOffset(); camera.aspect = w / h; camera.position.set(dist * 0.06, y + dist * 0.045, 0.43 + dist); camera.lookAt(0, y, 0.43); camera.updateProjectionMatrix();
      sky.scale.set(2 * t * 120 * camera.aspect * 1.05, 2 * t * 120 * 1.05, 1); land.paintSky(y, night); land.meadow.visible = y < 15; land.stars.visible = y > 9 || night > 0.5; land.stars.material.opacity = 0.9;
      renderer.setPixelRatio(1); renderer.setSize(w, h, false); renderer.render(scene, camera);
      const out = document.createElement("canvas"); out.width = w; out.height = h; out.getContext("2d").drawImage(canvas, 0, 0);
      scene.remove(set); undress();
      hidden.forEach((a) => { a.holder.visible = true; }); tower.visible = keep.tower; bits.visible = keep.bits; camera.position.copy(keep.pos); camera.quaternion.copy(keep.rot); resize();
      return out;
    },
    hand: (pose) => picture(() => drawHand(renderer, pose), 260),
  };
  function picture(draw, size) {
    renderer.setPixelRatio(1); renderer.setSize(size, size, false); renderer.setClearColor(0, 0); draw();
    const url = canvas.toDataURL("image/webp", 0.9); resize(); return url;
  }
  // Between the browser's bars, which isn't always innerHeight: see park() in /look.js.
  function tall() { return globalThis.gwHeight || innerHeight; }
  const v3 = new Vector3(); let bleed = { top: 0, bottom: 0 };
  function project(x, y, z) { v3.set(x, y, z).project(camera); return { x: (v3.x * 0.5 + 0.5) * innerWidth, y: (-v3.y * 0.5 + 0.5) * (tall() + bleed.top + bleed.bottom) - bleed.top }; }
  function unproject(px, py, z) { v3.set((px / innerWidth) * 2 - 1, -((py + bleed.top) / (tall() + bleed.top + bleed.bottom)) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize(); const t = (z - camera.position.z) / v3.z; return camera.position.clone().addScaledVector(v3, t); }

  function resize() {
    renderer.setPixelRatio(Math.min(quality, devicePixelRatio || 1)); bleed = globalThis.gwBleed ?? { top: 0, bottom: 0 }; const full = tall() + bleed.top + bleed.bottom; renderer.setSize(innerWidth, full, false);
    // On an iPhone the picture carries on behind Safari's bars; everything else still measures the part between them.
    camera.aspect = innerWidth / tall(); if (bleed.top) camera.setViewOffset(innerWidth, tall(), 0, -bleed.top, innerWidth, full); else camera.clearViewOffset(); camera.updateProjectionMatrix();
    const h = 2 * Math.tan((camera.fov / 2) * Math.PI / 180) * 120; sky.scale.set(h * camera.aspect * 1.05, h * (1.05 + (2 * Math.max(bleed.top, bleed.bottom)) / tall()), 1);
    draw(0);
  }

  function frameCamera(dt) {
    const H = focus.bottom - focus.top; const s = bodyScale(); const n = floors.length + (live ? 1 : 0);
    // Room for Hunch, his bubble, and as many floors as fit comfortably.
    const above = (mode === "game" ? 2.3 * s + 1.4 : mode === "cover" ? 2.9 : 2.75);
    const want = mode === "game" ? above + clamp(n, 3, 6.5) * P : above + n * P + 0.5;
    const people = cast.filter((c) => c?.on).length;
    const wide = mode === "game" ? cols * P + 0.7 : Math.max(cols * P + (mode === "cover" ? 1.1 : 2), (people > 4 ? Math.ceil(people / 2) * 1.4 : people * 1.5) + 1.6);
    // Zooming in never crops the word: the width always fits.
    // On a tablet the scene may have only one side of the screen: it centres there.
    const L = focus.left || 0; const R = focus.right > L ? focus.right : innerWidth;
    // Tablets get bigger blocks, up to 40% more than on a phone.
    const big = document.documentElement.classList.contains("tablet") ? Math.min(1.4, Math.max(1, Math.min(innerWidth, tall()) / 640)) : 1;
    // (Not while zoomed in on the answer: that close-up is sized for a phone.)
    const u = Math.max((want / H) * zoom, wide / Math.min(R - L, 620 * big), zoom / ((mode === "cover" ? 84 : 78) * (zoom < 0.999 ? 1 : big)));
    const roof = topY() + above * (zoom < 1 ? 0.94 : 1);
    const fromTop = roof - (tall() / 2 - focus.top) * u;
    const fromGround = (focus.bottom - (mode === "game" ? 34 : 26) - tall() / 2) * u;
    const y = Math.max(fromTop, fromGround) - peek;
    const k = first || calm ? 1 : 1 - Math.exp(-dt * 4.2);
    cam.y = lerp(cam.y, y, k); cam.u = lerp(cam.u, u, k); zoom = lerp(zoom, zoomTo, calm ? 1 : 1 - Math.exp(-dt * 3));
    first = false; if (!held) cam.sx *= Math.exp(-dt * 4);
    tilt = lerp(tilt, tiltTo, 1 - Math.exp(-dt * 4));
    const dist = (tall() * cam.u) / (2 * Math.tan((camera.fov / 2) * Math.PI / 180));
    const ax = cam.sx + tilt * 0.07;
    camera.position.set(Math.sin(ax) * dist, cam.y + dist * 0.045, 0.43 + Math.cos(ax) * dist); camera.lookAt(0, cam.y, 0.43);
    // Slide the picture so its middle is the middle of the scene's part (not on an iPhone, where the bars use the offset).
    if (!bleed.top) {
      cam.cx = lerp(cam.cx ?? innerWidth / 2, (L + R) / 2, k); const off = Math.round(innerWidth / 2 - cam.cx);
      if (Math.abs(off) > 0) camera.setViewOffset(innerWidth, tall(), off, 0, innerWidth, tall()); else camera.clearViewOffset();
      camera.updateProjectionMatrix();
      // The sky is as wide as the picture plus the slide, so no edge of it shows.
      sky.scale.x = 2 * Math.tan((camera.fov / 2) * Math.PI / 180) * 120 * camera.aspect * (1.05 + (2 * Math.abs(off)) / innerWidth);
    }
  }

  function draw(dt) {
    frameCamera(dt); 
    const w = innerWidth; const h = tall(); const wide = w > 760; const short = !wide && focus.bottom < 250; const r = wide ? 40 : short ? 23 : 31;
    land.frame(dt, { time, quiet, night, camY: cam.y, calm, w, h, wide, open, hover, sun: { r, x: wide ? w / 2 - Math.min(w * 0.32, 430) : w * (short ? 0.885 : 0.81), y: wide ? Math.max(96, focus.top + (focus.bottom - focus.top) * 0.2) : short ? 88 : Math.max(118, focus.top + Math.min(96, (focus.bottom - focus.top) * 0.3)) } });
    renderer.setClearColor(0, 1); renderer.render(scene, camera);
  }

  // Phones differ a lot. If frames run long, draw fewer pixels; and when nothing
  // is happening but clouds, half the frames will do. Both save heat and battery.
  let last = 0; let running = false; let slow = 0; let lively = 0;
  const stir = (ms = 1600) => { lively = Math.max(lively, performance.now() + ms); };
  for (const name of ["stage", "board", "letters", "reveal", "shake", "win", "lose", "gift", "drag", "focus"]) { const f = api[name]; api[name] = (...a) => { stir(name === "reveal" || name === "win" ? 4200 : 1600); return f(...a); }; }
  addEventListener("pointerdown", () => stir(2200), { passive: true });
  function frame(now) {
    if (!running) return; requestAnimationFrame(frame);
    const gap = now - last; if (gap < (now < lively ? 7 : 31)) return;
    if (now < lively && gap < 120) { slow = lerp(slow, gap, 0.04); if (slow > 24 && quality > 1) { quality = Math.max(1, quality - 0.35); slow = 12; resize(); } }
    const dt = Math.min(0.05, gap / 1000); last = now; time += dt;
    if (open !== openTo) { open = clamp(open + Math.sign(openTo - open) * (dt / (openTo ? 1.25 : 0.75)), 0, 1); tower.scale.z = lerp(0.06, 1, ease.out(open)); }
    if (turn) { turn.t = Math.min(1, turn.t + (dt * 1000) / turn.ms); night = lerp(turn.from, turn.to, ease.inOut(turn.t) * 0.5 + turn.t * 0.5); tint(); if (turn.t === 1) { night = turn.to; turn = null; tint(); } }
    quietTo = mode === "game" && !party ? 1 : 0; quiet = lerp(quiet, quietTo, calm ? 1 : 1 - Math.exp(-dt * 3.2));
    for (const b of [...floors.flat(), ...(live ?? [])]) {
      const p = b.g.position;
      if (b.fall) {
        b.fall.wait -= dt; if (b.fall.wait < 0) { b.fall.v -= 42 * dt; p.y += b.fall.v * dt; if (p.y <= b.home.y) { p.y = b.home.y; b.fall.v *= -0.28; if (Math.abs(b.fall.v) < 1.2) { b.fall = null; b.knock(-3); } } }
        continue;
      }
      if (b.throw) {
        b.throw.t = Math.min(1, b.throw.t + dt / 0.24); const t = ease.out(b.throw.t);
        p.lerpVectors(b.throw.from, b.home, t); p.y += Math.sin(t * Math.PI) * 0.8; p.z += Math.sin(t * Math.PI) * 0.6;
        b.g.rotation.set((1 - t) * -3, (1 - t) * 2, (1 - t) * 1.6); b.g.scale.setScalar(lerp(0.55, 1, t));
        if (b.throw.t === 1) { b.throw = null; b.g.rotation.set(0, 0, 0); b.knock(-4); cast[lead]?.h.squash(-1.2); }
        continue;
      }
      if (b.grow != null) { b.grow += dt / 0.36; if (b.grow > 0) b.g.scale.setScalar(Math.max(0.01, ease.back(Math.min(1, b.grow)))); if (b.grow >= 1) { b.grow = null; b.g.scale.setScalar(1); } }
      b.bv += (-b.bump * 330 - b.bv * 15) * dt; b.bump += b.bv * dt; p.y = b.home.y + b.bump; p.x = b.home.x;
      if (b.sway) { b.sway.t += dt; const t = b.sway.t - b.sway.d; if (t > 0) p.x += Math.sin(t * 42) * 0.13 * Math.max(0, 1 - t / 0.45); if (t > 0.45) b.sway = null; }
    }
    debris = debris.filter((b) => { b.vel.y -= 17 * dt; b.g.position.addScaledVector(b.vel, dt); b.g.rotation.x += b.spin.x * dt; b.g.rotation.y += b.spin.y * dt; b.g.rotation.z += b.spin.z * dt; b.life -= dt; b.g.scale.setScalar(clamp(b.life * 1.6, 0.01, 1)); if (b.life <= 0) tower.remove(b.g); return b.life > 0; });
    for (const a of cast) {
      if (!a?.holder.visible) continue;
      if (a.jump) {
        const j = a.jump; j.t = Math.min(1, j.t + (dt * 1000) / j.ms); const t = j.height ? j.t : ease.out(j.t);
        a.pos.lerpVectors(j.from, j.to, t); a.pos.y += Math.sin(j.t * Math.PI) * j.height;
        if (j.t === 1) { a.jump = null; if (!a.float) { a.h.fly(false); a.h.squash(-4); } j.done?.(); }
      }
      a.scale = lerp(a.scale, a.scaleTo, 1 - Math.exp(-dt * 7)); a.holder.scale.setScalar(a.scale);
      a.holder.position.copy(a.pos); if (a.float && !a.jump) { a.holder.position.y += Math.sin(time * 1.7 + a.phase) * 0.14; a.holder.rotation.z = Math.sin(time * 1.3 + a.phase) * 0.08; } else a.holder.rotation.z *= 0.9;
      a.h.step(dt);
    }
    for (let i = 0; i < N; i += 1) {
      const s = spark[i]; if (s.life > 0) { s.life -= dt; s.vy -= 9.5 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.r += s.vr * dt; dummy.position.set(s.x, s.y, s.z); dummy.rotation.set(s.r, s.r * 0.7, s.r); dummy.scale.setScalar(Math.max(0, Math.min(1, s.life * 2.5)) * s.k); } else dummy.scale.setScalar(0);
      dummy.updateMatrix(); bits.setMatrixAt(i, dummy.matrix);
    }
    bits.instanceMatrix.needsUpdate = true;
    draw(dt); api.onFrame?.();
  }
  function wake() { if (!running && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  document.addEventListener("visibilitychange", () => { if (document.hidden) running = false; else wake(); });
  addEventListener("resize", resize); addEventListener("gwfit", resize);
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); running = false; document.body.classList.remove("has-world"); });
  canvas.addEventListener("webglcontextrestored", () => { document.body.classList.add("has-world"); wake(); });
  api.start = () => { resize(); wake(); };
  return api;
}
