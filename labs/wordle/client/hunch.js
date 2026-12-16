// Hunch: a letter block that came to life. Everything here is built from
// simple shapes at runtime, so there are no 3D files to download.
import {
  Group, Mesh, Color, CanvasTexture, SRGBColorSpace,
  MeshStandardMaterial, MeshBasicMaterial, SphereGeometry, CapsuleGeometry,
  TorusGeometry, ConeGeometry, CylinderGeometry, PlaneGeometry, CircleGeometry, ShapeGeometry, Shape, BoxGeometry,
  TubeGeometry, QuadraticBezierCurve3, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const HUNCH_COLORS = ["#8b5cff", "#ff7a3d", "#19b5a5", "#ff5c8a", "#3b8bff", "#f2a900", "#7bb52c", "#c04bd6"];

/** Cold to hot: how close the last guess was. */
const HEAT = ["#4c9dff", "#8b5cff", "#ff9f2e", "#ff5a4d"].map((c) => new Color(c));

/** A number that chases a target with some bounce. */
class Spring {
  constructor(value = 0, stiffness = 170, damping = 14) {
    this.value = value; this.target = value; this.v = 0; this.k = stiffness; this.c = damping;
  }
  step(dt) {
    this.v += ((this.target - this.value) * this.k - this.v * this.c) * dt;
    this.value += this.v * dt;
  }
  get busy() { return Math.abs(this.v) > 0.004 || Math.abs(this.target - this.value) > 0.002; }
  snap(v) { this.value = this.target = v; this.v = 0; }
}

// Each mood is a face and a stance. smile: -1 sad to 1 happy. open: 0 to 1.
const MOODS = {
  idle: { smile: 0.55, open: 0, lid: 1, brow: 0, arms: 0.35, lean: 0 },
  happy: { smile: 1, open: 0.55, lid: 1, brow: 0.1, arms: 1.1, lean: 0 },
  joy: { smile: 1, open: 1, lid: 1, brow: 0.2, arms: 2.5, lean: 0, arcs: true },
  think: { smile: 0.1, open: 0, lid: 0.85, brow: 0.12, arms: 0.5, lean: 0.1, look: [-0.5, 0.7], chin: true },
  oops: { smile: -0.5, open: 0, lid: 1, brow: 0.16, arms: 0.6, lean: -0.06 },
  sad: { smile: -0.9, open: 0, lid: 0.7, brow: 0.2, arms: 0.15, lean: -0.05, look: [0, -0.7] },
  wow: { smile: 0.2, open: 0.8, lid: 1.2, brow: 0.22, arms: 1.7, lean: 0 },
  worried: { smile: -0.35, open: 0.2, lid: 1.1, brow: 0.2, arms: 0.9, lean: 0 },
  sleep: { smile: 0.3, open: 0.1, lid: 1, shut: true, brow: 0, arms: 0.1, lean: 0.13, look: [0, -0.4] },
  smug: { smile: 0.9, open: 0, lid: 0.55, brow: -0.06, arms: 0.5, lean: 0.06 },
};

const std = (color, extra) => new MeshStandardMaterial({ color, roughness: 0.42, metalness: 0, ...extra });

function letterTexture(ch) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  g.font = "700 104px Fredoka, 'Arial Rounded MT Bold', system-ui, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff";
  g.fillText(ch, 64, 71);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  r.addColorStop(0, "rgba(20,8,50,.42)"); r.addColorStop(1, "rgba(20,8,50,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

// ---------- Hats, earned by levelling up ----------
function mesh(geo, mat, x = 0, y = 0, z = 0) { const m = new Mesh(geo, mat); m.position.set(x, y, z); return m; }
const HAT_BUILDERS = {
  none: () => new Group(),
  party: () => {
    const g = new Group();
    g.add(mesh(new ConeGeometry(0.42, 0.95, 28), std("#ff5c8a"), 0, 0.45));
    for (let i = 0; i < 3; i += 1) {
      const ring = mesh(new TorusGeometry(0.335 - i * 0.12, 0.035, 8, 28), std("#ffd24a"), 0, 0.18 + i * 0.27);
      ring.rotation.x = Math.PI / 2; g.add(ring);
    }
    g.add(mesh(new SphereGeometry(0.13, 16, 12), std("#fff"), 0, 0.96));
    g.rotation.z = -0.2; g.position.x = 0.22;
    return g;
  },
  beanie: () => {
    const g = new Group();
    const dome = mesh(new SphereGeometry(0.72, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), std("#19b5a5", { roughness: 0.85 }), 0, 0.02);
    dome.scale.set(1.06, 0.82, 0.98); g.add(dome);
    const band = mesh(new TorusGeometry(0.72, 0.13, 12, 36), std("#f6f1e7", { roughness: 0.9 }), 0, 0.06);
    band.rotation.x = Math.PI / 2; band.scale.set(1.04, 0.96, 1); g.add(band);
    g.add(mesh(new SphereGeometry(0.2, 16, 12), std("#f6f1e7", { roughness: 0.95 }), 0, 0.72));
    return g;
  },
  propeller: () => {
    const g = new Group();
    for (let i = 0; i < 6; i += 1) {
      const wedge = mesh(new SphereGeometry(0.66, 10, 12, (i * Math.PI) / 3, Math.PI / 3, 0, Math.PI / 2), std(["#ff5a4d", "#ffd24a", "#3b8bff"][i % 3]));
      wedge.scale.y = 0.72; g.add(wedge);
    }
    const brim = mesh(new CylinderGeometry(0.42, 0.42, 0.06, 24), std("#3b8bff"), 0, 0.03, 0.5);
    brim.scale.z = 0.75; g.add(brim);
    g.add(mesh(new CylinderGeometry(0.04, 0.04, 0.22, 10), std("#f6f1e7"), 0, 0.56));
    const blades = new Group(); blades.position.y = 0.68; blades.name = "spin";
    blades.add(mesh(new BoxGeometry(0.95, 0.04, 0.17), std("#ffd24a")));
    blades.add(mesh(new SphereGeometry(0.08, 12, 10), std("#ff5a4d")));
    g.add(blades);
    return g;
  },
  shades: () => {
    const g = new Group(); g.name = "face";
    const dark = std("#17121f", { roughness: 0.12 });
    for (const x of [-0.36, 0.36]) { const l = mesh(new RoundedBoxGeometry(0.6, 0.4, 0.1, 4, 0.05), dark, x, 0); g.add(l); }
    g.add(mesh(new BoxGeometry(0.2, 0.07, 0.08), dark, 0, 0.08));
    return g;
  },
  wizard: () => {
    const g = new Group();
    const blue = std("#4b3bd6", { roughness: 0.7 });
    const brim = mesh(new CylinderGeometry(0.98, 0.98, 0.07, 36), blue, 0, 0.02); brim.scale.z = 0.85; g.add(brim);
    g.add(mesh(new ConeGeometry(0.56, 0.8, 28), blue, 0, 0.42));
    const tip = mesh(new ConeGeometry(0.24, 0.66, 20), blue, 0.1, 0.93); tip.rotation.z = -0.5; g.add(tip);
    const band = mesh(new TorusGeometry(0.53, 0.055, 10, 32), std("#ffd24a"), 0, 0.1); band.rotation.x = Math.PI / 2; g.add(band);
    for (const [x, y, z] of [[0.2, 0.36, 0.34], [-0.2, 0.55, 0.22], [0.02, 0.2, 0.5]]) g.add(mesh(new SphereGeometry(0.055, 8, 8), std("#ffe68a", { emissive: "#ffb800", emissiveIntensity: 0.6 }), x, y, z));
    return g;
  },
  crown: () => {
    const g = new Group();
    const gold = std("#ffc21a", { roughness: 0.25, metalness: 0.35 });
    g.add(mesh(new CylinderGeometry(0.56, 0.5, 0.3, 30, 1, true), gold, 0, 0.16));
    gold.side = 2;
    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * Math.PI * 2 + Math.PI / 2;
      g.add(mesh(new ConeGeometry(0.16, 0.34, 4), gold, Math.cos(a) * 0.54, 0.42, Math.sin(a) * 0.54));
      g.add(mesh(new SphereGeometry(0.07, 12, 10), std(["#ff5c8a", "#3b8bff", "#19b5a5"][i % 3], { roughness: 0.15 }), Math.cos(a) * 0.55, 0.62, Math.sin(a) * 0.55));
    }
    return g;
  },
};
export const HAT_IDS = Object.keys(HAT_BUILDERS);

/** One Hunch. The world owns where he is; this owns how he feels. */
export function buildHunch(tint = HUNCH_COLORS[0]) {
  const outer = new Group();
  // ---- Body ----
  const root = new Group(); outer.add(root);       // jumps
  const body = new Group(); root.add(body);        // turns, leans, squashes
  const skin = std(tint);
  const limb = std(tint);
  const ink = std("#1d1233", { roughness: 0.25 });
  const white = std("#ffffff", { roughness: 0.2 });
  const block = new Mesh(new RoundedBoxGeometry(1.86, 1.78, 1.5, 7, 0.44), skin);
  body.add(block);

  // Letters on the other sides: you only see them when Hunch spins.
  const sides = [["?", 0, 0, -0.757, Math.PI], ["G", 0.937, 0, 0, Math.PI / 2], ["W", -0.937, 0, 0, -Math.PI / 2]];
  const letters = [];
  const paintLetters = () => {
    letters.splice(0).forEach((m) => { m.material.map.dispose(); m.material.dispose(); body.remove(m); });
    for (const [ch, x, y, z, ry] of sides) {
      const m = new Mesh(new PlaneGeometry(1.1, 1.1), new MeshBasicMaterial({ map: letterTexture(ch), transparent: true, opacity: 0.92 }));
      m.position.set(x, y, z); m.rotation.y = ry; letters.push(m); body.add(m);
    }
  };
  paintLetters();
  document.fonts?.load?.("700 40px Fredoka").then(paintLetters).catch(() => {});

  const face = new Group(); face.position.z = 0.7; body.add(face);
  const eyes = [-0.36, 0.36].map((x) => {
    const g = new Group(); g.position.set(x, 0.2, 0.02);
    const ball = new Mesh(new SphereGeometry(0.27, 24, 18), white); ball.scale.set(0.92, 1.12, 0.42); g.add(ball);
    const pupil = new Group(); pupil.position.z = 0.1;
    const dot = new Mesh(new SphereGeometry(0.15, 20, 14), ink); dot.scale.z = 0.35; pupil.add(dot);
    const glint = new Mesh(new SphereGeometry(0.05, 10, 8), new MeshBasicMaterial({ color: "#fff" })); glint.position.set(0.05, 0.06, 0.05); pupil.add(glint);
    g.add(pupil); face.add(g);
    const arc = new Mesh(new TorusGeometry(0.2, 0.055, 10, 20, Math.PI), ink); arc.position.set(x, 0.14, 0.1); arc.visible = false; face.add(arc);
    // The same curve upside down makes a closed, sleeping eye.
    const shut = new Mesh(arc.geometry, ink); shut.position.set(x, 0.26, 0.1); shut.rotation.z = Math.PI; shut.visible = false; face.add(shut);
    const brow = new Mesh(new CapsuleGeometry(0.04, 0.24, 4, 8), ink); brow.position.set(x, 0.6, 0.06); brow.rotation.z = Math.PI / 2; face.add(brow);
    return { g, pupil, arc, shut, brow, side: Math.sign(x) };
  });
  const cheeks = [-0.64, 0.64].map((x) => {
    const m = new Mesh(new CircleGeometry(0.13, 20), new MeshBasicMaterial({ color: "#ff8fb8", transparent: true, opacity: 0.6 }));
    m.position.set(x, -0.12, 0.062); m.scale.y = 0.7; face.add(m); return m;
  });

  const mouthLine = new Mesh(undefined, ink); face.add(mouthLine);
  const d = new Shape(); d.moveTo(-0.3, 0); d.quadraticCurveTo(0, 0.05, 0.3, 0); d.bezierCurveTo(0.3, -0.42, -0.3, -0.42, -0.3, 0);
  const mouthOpen = new Mesh(new ShapeGeometry(d, 20), new MeshBasicMaterial({ color: "#4a1030" })); mouthOpen.position.set(0, -0.2, 0.075); face.add(mouthOpen);
  const tongue = new Mesh(new CircleGeometry(0.14, 20), new MeshBasicMaterial({ color: "#ff6f91" })); tongue.position.set(0, -0.24, 0.004); tongue.scale.y = 0.55; mouthOpen.add(tongue);
  let mouthKey = "";
  function drawMouth(smile) {
    const k = smile.toFixed(2);
    if (k === mouthKey) return;
    mouthKey = k;
    mouthLine.geometry?.dispose();
    const w = 0.2 + Math.abs(smile) * 0.08;
    const lift = smile * 0.1;
    mouthLine.geometry = new TubeGeometry(new QuadraticBezierCurve3(
      new Vector3(-w, -0.26 + lift, 0.09), new Vector3(0, -0.26 - smile * 0.2, 0.1), new Vector3(w, -0.26 + lift, 0.09)), 16, 0.042, 8);
  }

  const arms = [-1, 1].map((side) => {
    const pivot = new Group(); pivot.position.set(side * 0.9, -0.12, 0.12);
    const a = new Mesh(new CapsuleGeometry(0.135, 0.34, 6, 14), limb); a.position.y = -0.28; pivot.add(a);
    body.add(pivot); return { pivot, side };
  });
  const feet = [-1, 1].map((side) => {
    const f = new Mesh(new CapsuleGeometry(0.17, 0.16, 6, 14), limb); f.rotation.x = Math.PI / 2; f.position.set(side * 0.42, -1.02, 0.16);
    root.add(f); return f;
  });
  const shadow = new Mesh(new PlaneGeometry(3, 1.5), new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.19; shadow.scale.set(1, 1.3, 1); outer.add(shadow);

  // ---- Hat ----
  let hat = null; let hatId = "none";
  let hatY = null; let hatRest = 0; let hatV = 0;
  function wear(id, drop = false) {
    if (hat) body.remove(hat);
    hatId = HAT_BUILDERS[id] ? id : "none";
    hat = HAT_BUILDERS[hatId]();
    if (hat.name === "face") hat.position.set(0, 0.2, 0.96); else hat.position.y += 0.86;
    body.add(hat);
    hatRest = hat.position.y; hatY = drop ? 9 : null; hatV = 0; if (drop) hat.position.y += 9;
  }

  // ---- State ----
  const s = {
    y: 0, vy: 0,
    turn: new Spring(0, 90, 11), leanZ: new Spring(0, 150, 10), leanX: new Spring(0, 150, 12),
    squash: new Spring(1, 260, 11), smile: new Spring(0.55, 160, 15), open: new Spring(0, 220, 16), lid: new Spring(1, 300, 22),
    brow: new Spring(0, 200, 15), armL: new Spring(0.35, 150, 9), armR: new Spring(0.35, 150, 9),
    lookX: new Spring(0, 120, 14), lookY: new Spring(0, 120, 14), cheek: new Spring(0.5, 120, 14),
  };
  const springs = Object.values(s).filter((v) => v instanceof Spring);
  const color = new Color(tint); const colorTo = new Color(tint);
  let mood = "idle"; let moodTimer = 0; let dancing = false; let waving = 0; let talking = 0;
  let nextBlink = 1.6; let blink = 0; let time = Math.random() * 9; let gaze = null; let still = false; let airborne = false;

  function setMood(name, ms = 0) {
    const m = MOODS[name] ?? MOODS.idle;
    mood = MOODS[name] ? name : "idle";
    clearTimeout(moodTimer);
    s.smile.target = m.smile; s.open.target = m.open; s.lid.target = m.lid; s.brow.target = m.brow;
    s.armL.target = m.arms; s.armR.target = m.chin ? 2.2 : m.arms; s.leanZ.target = m.lean;
    s.cheek.target = m.smile > 0.6 ? 0.85 : 0.45;
    const look = m.look ?? gaze ?? [0, 0];
    s.lookX.target = look[0]; s.lookY.target = look[1];
    eyes.forEach((e) => { e.arc.visible = Boolean(m.arcs); e.shut.visible = Boolean(m.shut); e.g.visible = !m.arcs && !m.shut; });
    dancing = false;
    if (ms) moodTimer = setTimeout(() => setMood("idle"), ms);
  }
  function hop(power = 1) { if (s.y <= 0.01) { s.vy = 4.6 * power; s.squash.v = 3.4 * power; } }

  const api = {
    group: outer,
    mood: setMood,
    hop,
    /** A small bob, for each letter typed. */
    tick() { s.squash.v -= 1.5; s.leanZ.v += (Math.random() - 0.5) * 1.6; },
    spin(turns = 1) { s.turn.value -= Math.PI * 2 * turns; hop(1.15); },
    shake() { s.turn.v = 13; setTimeout(() => { s.turn.v = -13; }, 110); setTimeout(() => { s.turn.v = 8; }, 220); },
    nod() { s.leanX.v = 4.5; },
    wave(sec = 1.5) { waving = sec; },
    talk(sec = 0.8) { talking = Math.max(talking, sec); },
    celebrate() { setMood("joy"); api.spin(2); dancing = true; },
    /** Eyes follow a direction (-1 to 1 each way); null looks ahead again. */
    look(x, y) {
      gaze = x == null ? null : [Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))];
      if (!MOODS[mood].look) { s.lookX.target = gaze?.[0] ?? 0; s.lookY.target = gaze?.[1] ?? 0; }
    },
    /** In the air: arms up, no shadow. */
    fly(on) { airborne = on; },
    squash(v) { s.squash.v += v; },
    lean(v) { s.leanZ.v += v; },
    /** 0 is cold, 1 is burning hot; null goes back to purple. */
    heat(t) {
      if (t == null) colorTo.set(tint);
      else { const f = Math.max(0, Math.min(0.999, t)) * 3; const i = Math.floor(f); colorTo.copy(HEAT[i]).lerp(HEAT[i + 1], f - i); }
      },
    setTint(hex) { tint = hex; colorTo.set(hex); color.set(hex); },
    wear,
    get hat() { return hatId; },
    drag(dx) { s.turn.value += dx * 0.012; s.turn.v = dx * 0.35; },
    poke() {
      const r = Math.random();
      if (r < 0.3) { setMood("joy", 1300); api.spin(1); }
      else if (r < 0.6) { setMood("wow", 1000); hop(1.25); }
      else { setMood("happy", 1200); s.squash.v = -9; api.wave(1); }
    },
    still(on) { still = on; },
    /** Jump straight to the resting pose (for pictures). */
    settle() { springs.forEach((x) => { x.value = x.target; x.v = 0; }); s.y = 0; color.copy(colorTo); apply(1); },
    get shadow() { return shadow; },
    step,
  };

  function apply(dt) {
    color.lerp(colorTo, Math.min(1, dt * 5)); skin.color.copy(color); limb.color.copy(color).multiplyScalar(0.82);
    const breathe = still ? 0 : Math.sin(time * 2.1) * 0.012;
    const sq = Math.max(0.6, Math.min(1.45, s.squash.value + breathe));
    const beat = dancing ? Math.sin(time * 9) : 0;
    root.position.y = s.y + (dancing ? Math.abs(beat) * 0.16 : 0);
    body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    body.position.y = (sq - 1) * 0.85;
    body.rotation.set(s.leanX.value - s.lookY.value * 0.1, s.turn.value + s.lookX.value * 0.3, s.leanZ.value + beat * 0.16);
    const lid = Math.max(0.05, s.lid.value * (1 - blink));
    eyes.forEach((e) => {
      e.g.scale.y = lid;
      e.pupil.position.x = s.lookX.value * 0.1; e.pupil.position.y = s.lookY.value * 0.1;
      e.brow.position.y = 0.58 + Math.max(0, s.brow.value) * 0.4;
      e.brow.rotation.z = Math.PI / 2 + e.side * (s.smile.value < 0 ? -0.35 : -0.1 - s.brow.value * 0.4);
    });
    cheeks.forEach((c) => { c.material.opacity = s.cheek.value; });
    const chat = talking > 0 ? Math.abs(Math.sin(time * 17)) * 0.6 : 0;
    const open = Math.max(0, s.open.value, chat);
    mouthOpen.visible = open > 0.08; mouthLine.visible = !mouthOpen.visible;
    mouthOpen.scale.set(0.75 + open * 0.3, open * 1.05 + 0.05, 1);
    if (mouthLine.visible) drawMouth(Math.max(-1, Math.min(1, s.smile.value)));
    const wav = waving > 0 ? Math.sin(time * 13) * 0.4 : 0;
    const up0 = airborne ? 1.7 : 0;
    const armL = Math.max(up0, s.armL.value) + beat * 0.35; const armR = (waving > 0 ? 2.5 + wav : Math.max(up0, s.armR.value)) - beat * 0.35;
    arms[0].pivot.rotation.z = -armL; arms[1].pivot.rotation.z = armR;
    arms[1].pivot.rotation.x = MOODS[mood].chin ? -0.9 : 0;
    feet.forEach((f, i) => { f.position.y = -1.02 + (s.y > 0.05 ? -0.04 : 0) + (dancing ? Math.max(0, (i ? 1 : -1) * beat) * 0.18 : 0); });
    const up = Math.min(1, root.position.y / 1.4);
    shadow.scale.set(1 - up * 0.45, 1.3 - up * 0.5, 1); shadow.material.opacity = 1 - up * 0.6; shadow.visible = !airborne;
    const spinner = hat?.getObjectByName("spin"); if (spinner) spinner.rotation.y = time * (dancing || s.y > 0.02 ? 22 : 5);
  }

  function step(dt) {
    time += dt;
    if (hatY != null) { hatV -= 46 * dt; hatY = Math.max(0, hatY + hatV * dt); hat.position.y = hatRest + hatY; if (hatY === 0) { hatY = null; s.squash.v -= 7; } }
    for (let left = dt; left > 0; left -= 1 / 120) springs.forEach((x) => x.step(Math.min(left, 1 / 120)));
    if (s.y > 0 || s.vy > 0) {
      s.vy -= 15 * dt; s.y += s.vy * dt;
      if (s.y <= 0) { s.y = 0; s.squash.v = Math.min(-2, s.vy * 1.1); s.vy = 0; }
    }
    waving = Math.max(0, waving - dt); talking = Math.max(0, talking - dt);
    nextBlink -= dt;
    if (nextBlink < 0) { blink = 1; nextBlink = 1.8 + Math.random() * 3.4; }
    blink = Math.max(0, blink - dt * 8);
    apply(dt);
  }

  setMood("idle"); wear("none");
  return api;
}
