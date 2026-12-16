// The 3D icon set: small toys in the same material as Hunch. `shoot` takes the
// photographs in public/icons/3d (see "Icons" in the README). `turntable` ships
// with the game, and brings the toy on the chosen card to life.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, HemisphereLight, DirectionalLight, CanvasTexture, SRGBColorSpace,
  SphereGeometry, CylinderGeometry, ConeGeometry, TorusGeometry, CapsuleGeometry, PlaneGeometry, ExtrudeGeometry, Shape,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { buildHunch, HUNCH_COLORS } from "./hunch.js";

const C = { purple: "#8b5cff", orange: "#ff7a3d", teal: "#19b5a5", pink: "#ff5c8a", blue: "#3b8bff", sun: "#ffc21a", green: "#2fb86e", white: "#ffffff", cream: "#f4edff", ink: "#2b1a4d", red: "#ff4d5e", grey: "#b9acd6" };
const mat = (c, o) => new MeshStandardMaterial({ color: c, roughness: 0.36, ...o });
const put = (g, geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new Mesh(geo, typeof c === "string" ? mat(c) : c); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
const rb = (w, h, d, r = 0.16) => new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2, h / 2, d / 2));
const pill = (r, l) => new CapsuleGeometry(r, l, 8, 18);
const puff = (shape, depth = 0.36, b = 0.1) => { const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 6, curveSegments: 24 }); g.center(); return g; };
const poly = (pts) => { const s = new Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
function glyph(g, ch, color, size, x, y, z, ry = 0) {
  const c = document.createElement("canvas"); c.width = c.height = 256; const k = c.getContext("2d");
  k.font = "700 210px Fredoka"; k.textAlign = "center"; k.textBaseline = "middle"; k.fillStyle = color; k.fillText(ch, 128, 142);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  put(g, new PlaneGeometry(size, size), new MeshBasicMaterial({ map: t, transparent: true }), x, y, z, 0, ry);
}
const face = (g, tint, x, y, s, { hat = "none", mood = "happy", z = 0, ry = -0.2 } = {}) => { const h = buildHunch(tint); h.wear(hat); h.mood(mood); h.settle(); h.shadow.visible = false; h.group.position.set(x, y, z); h.group.scale.setScalar(s); h.group.rotation.y = ry; g.add(h.group); };
const star = (r, k = 0.5) => poly(Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5; const q = i % 2 ? r * k : r; return [Math.cos(a) * q, Math.sin(a) * q]; }));

const TOYS = {
  solo: (g) => face(g, C.purple, 0, 0.1, 1.02),
  duo: (g) => { face(g, C.orange, 0.62, 0.18, 0.74, { z: -0.5, ry: -0.35 }); face(g, C.purple, -0.56, -0.08, 0.8, { ry: 0.05 }); },
  group: (g) => { face(g, C.teal, -0.84, 0.36, 0.58, { z: -0.6, ry: 0.15 }); face(g, C.orange, 0.84, 0.36, 0.58, { z: -0.6, ry: -0.35 }); face(g, C.purple, 0, -0.16, 0.76, { ry: -0.1 }); },
  join: (g) => { const t = put(g, rb(2.3, 1.35, 0.34, 0.2), C.orange); t.rotation.set(0, -0.3, 0.2); for (const s of [-1, 1]) put(t, new CylinderGeometry(0.2, 0.2, 0.36, 24), "#c9501a", 0.42, s * 0.7, 0, Math.PI / 2); put(t, puff(star(0.42), 0.08, 0.05), C.sun, -0.42, 0, 0.22); for (let i = -1; i < 2; i += 1) put(t, pill(0.045, 0.09), "#c9501a", 0.42, i * 0.28, 0.17); },
  link: (g) => { for (const [x, y, c] of [[-0.46, -0.4, C.green], [0.46, 0.4, "#3fd084"]]) { const l = new Group(); for (const s of [-1, 1]) { put(l, new CapsuleGeometry(0.2, 0.62, 8, 16), c, s * 0.42, 0, 0); put(l, new TorusGeometry(0.42, 0.2, 16, 30, Math.PI), c, 0, s * 0.31, 0, 0, 0, s > 0 ? 0 : Math.PI); } l.position.set(x, y, c === C.green ? 0.1 : -0.1); l.rotation.set(0.1, x > 0 ? -0.5 : 0.35, -0.8); g.add(l); } },
  phone: (g) => { const p = put(g, rb(1.3, 2.3, 0.3, 0.26), C.blue, 0, 0, 0, 0, -0.4, 0.12); put(p, rb(1.08, 1.94, 0.08, 0.14), "#e9f3ff", 0, 0.02, 0.14); const b = new Group(); b.position.z = 0.24; p.add(b); for (const [x, y, c] of [[-0.26, 0.28, C.purple], [0.26, 0.28, C.sun], [0, -0.24, C.green]]) put(b, rb(0.44, 0.44, 0.16, 0.1), c, x, y, 0); },
  dice: (g) => { const d = put(g, rb(1.72, 1.72, 1.72, 0.36), C.pink, 0, 0, 0, 0.5, -0.68, 0.06); const dot = (x, y, z) => { const m = put(d, new SphereGeometry(0.17, 18, 14), C.white, x, y, z); m.scale.set(Math.abs(x) > 0.8 ? 0.35 : 1, Math.abs(y) > 0.8 ? 0.35 : 1, Math.abs(z) > 0.8 ? 0.35 : 1); }; for (const [a, b] of [[-0.4, -0.4], [0.4, 0.4], [0, 0], [-0.4, 0.4], [0.4, -0.4]]) dot(a, b, 0.86); dot(0, 0.86, 0); for (const a of [-0.35, 0.35]) dot(0.86, a, a); },
  calendar: (g) => { const c = put(g, rb(2, 1.95, 0.42, 0.24), C.white, 0, -0.08, 0, 0, -0.35, 0.06); put(c, rb(2.04, 0.62, 0.46, 0.22), C.red, 0, 0.7, 0.01); for (const s of [-0.5, 0.5]) put(c, pill(0.1, 0.3), C.sun, s, 1.02, 0.06); put(c, puff(star(0.46), 0.1, 0.06), C.sun, 0, -0.28, 0.3); },
  invite: (g) => { const e = put(g, rb(2.3, 1.6, 0.36, 0.2), C.cream, 0, -0.05, 0, 0, -0.3, 0.1); put(e, puff(poly([[-1, 0.62], [1, 0.62], [0, -0.22]]), 0.06, 0.07), "#d9c9ff", 0, 0.24, 0.2); put(e, new SphereGeometry(0.28, 22, 16), C.pink, 0, 0, 0.3).scale.z = 0.5; },
  hats: (g) => { const h = new Group(); put(h, new ConeGeometry(0.84, 1.9, 36), C.pink, 0, -0.05, 0); for (let i = 0; i < 3; i += 1) put(h, new TorusGeometry(0.7 - i * 0.24, 0.07, 10, 36), C.sun, 0, -0.72 + i * 0.54, 0, Math.PI / 2); put(h, new SphereGeometry(0.27, 20, 16), C.white, 0, 1, 0); h.rotation.set(0.2, 0, -0.22); g.add(h); },
  giveup: (g) => { const f = new Group(); put(f, pill(0.1, 2), C.cream, -0.72, 0, 0); put(f, new SphereGeometry(0.17, 16, 12), C.sun, -0.72, 1.16, 0); const s = new Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.5, 0.3, 0.9, -0.22, 1.5, 0.06); s.lineTo(1.5, 1.04); s.bezierCurveTo(0.9, 0.76, 0.5, 1.28, 0, 0.98); put(f, puff(s, 0.12, 0.07), C.red, 0.14, 0.48, 0); f.rotation.set(0, -0.3, 0.08); g.add(f); },
  length: (g) => { const r = put(g, rb(2.6, 0.92, 0.3, 0.16), C.sun, 0, 0, 0, 0, -0.25, 0.5); for (let i = 0; i < 7; i += 1) put(r, pill(0.045, i % 2 ? 0.14 : 0.32), "#8a5a00", -1.02 + i * 0.34, 0.3 - (i % 2 ? 0 : 0.08), 0.16); },
  stats: (g) => { [[-0.76, 0.9, C.blue], [0, 1.5, C.purple], [0.76, 2.1, C.green]].forEach(([x, h, c]) => put(g, rb(0.62, h, 0.62, 0.18), c, x, h / 2 - 1.05, 0)); g.rotation.y = -0.4; g.rotation.x = 0.12; },
  rounds: (g) => { const c = new Group(); put(c, new CylinderGeometry(1.1, 1.1, 0.4, 48), C.teal, 0, 0, 0, Math.PI / 2); put(c, new CylinderGeometry(0.86, 0.86, 0.1, 48), C.white, 0, 0, 0.18, Math.PI / 2); put(c, pill(0.07, 0.42), C.ink, 0, 0.24, 0.28); put(c, pill(0.07, 0.3), C.ink, 0.17, -0.08, 0.28, 0, 0, 1.15); put(c, new SphereGeometry(0.12, 16, 12), C.pink, 0, 0, 0.3); c.rotation.y = -0.4; g.add(c); },
  install: (g) => { const t = put(g, rb(2, 0.72, 1.1, 0.22), C.purple, 0, -0.72, 0); put(t, rb(1.5, 0.3, 0.7, 0.12), "#5f35d0", 0, 0.28, 0); put(g, puff(poly([[-0.26, 0.9], [0.26, 0.9], [0.26, 0.15], [0.68, 0.15], [0, -0.62], [-0.68, 0.15], [-0.26, 0.15]]), 0.26, 0.09), C.sun, 0, 0.42, 0.1); g.rotation.set(0.2, -0.35, 0); },
  rules: (g) => { const b = put(g, rb(1.8, 1.8, 1.5, 0.36), C.blue, 0, 0, 0, 0.12, -0.42, 0); glyph(b, "?", "#fff", 1.6, 0, 0, 0.76); },
  contrast: (g) => { put(g, new SphereGeometry(1.06, 40, 30, Math.PI / 2, Math.PI), C.ink, -0.02, 0, 0, 0, 0.5, 0); put(g, new SphereGeometry(1.06, 40, 30, -Math.PI / 2, Math.PI), C.cream, 0.02, 0, 0, 0, 0.5, 0); g.rotation.z = -0.25; },
  sound: (g) => { const s = new Group(); put(s, rb(0.7, 0.82, 0.6, 0.16), C.purple, -0.72, 0, 0); put(s, new CylinderGeometry(0.86, 0.34, 0.8, 36), C.purple, -0.16, 0, 0, 0, 0, -Math.PI / 2); put(s, new SphereGeometry(0.52, 24, 18), "#c7b0ff", 0.16, 0, 0).scale.x = 0.4; for (const r of [0.62, 1]) put(s, new TorusGeometry(r, 0.1, 12, 26, 1.5), C.sun, 0.22, 0, 0, 0, 0, -0.75); s.rotation.y = -0.3; s.position.x = -0.1; g.add(s); },
  music: (g) => { const m = new Group(); for (const s of [-1, 1]) { const y = s > 0 ? 0.16 : -0.06; const h = put(m, new SphereGeometry(0.42, 26, 20), C.teal, s * 0.62 - 0.12, -0.8 + y, 0, 0, 0, 0.4); h.scale.set(1.12, 0.82, 0.75); put(m, pill(0.1, 1.4), C.teal, s * 0.62 + 0.24, -0.04 + y, 0); } const b = put(m, rb(1.5, 0.42, 0.28, 0.13), "#3fd0c0", 0.24, 0.78, 0, 0, 0, 0.17); b.position.z = 0.01; m.rotation.set(0, -0.35, 0.04); m.position.set(-0.1, 0.1, 0); g.add(m); },
  ladder: (g) => { [C.teal, C.blue, C.purple].forEach((c, i) => put(g, rb(0.78, 0.7 * (i + 1), 0.9, 0.17), c, -0.78 + i * 0.78, 0.35 * (i + 1) - 1.05, 0)); put(g, puff(star(0.34), 0.1, 0.06), C.sun, 0.8, 1.36, 0.1); g.rotation.set(0.14, -0.42, 0); g.position.y = -0.22; },
  clue: (g) => { const m = new Group(); put(m, new TorusGeometry(0.72, 0.17, 18, 44), C.orange, 0, 0.34, 0); put(m, new CylinderGeometry(0.68, 0.68, 0.08, 40), mat("#bfe9ff", { transparent: true, opacity: 0.85, roughness: 0.1 }), 0, 0.34, 0, Math.PI / 2); put(m, pill(0.18, 0.72), C.purple, 0, -0.98, 0); m.rotation.set(0, -0.3, 0.7); m.position.set(-0.08, 0.1, 0); g.add(m); },
  timer: (g) => { const c = new Group(); put(c, new CylinderGeometry(0.98, 0.98, 0.42, 48), C.red, 0, -0.16, 0, Math.PI / 2); put(c, new CylinderGeometry(0.75, 0.75, 0.1, 48), C.white, 0, -0.16, 0.2, Math.PI / 2); put(c, rb(0.4, 0.34, 0.3, 0.09), C.sun, 0, 1, 0); put(c, pill(0.12, 0.16), C.sun, 0.78, 0.68, 0, 0, 0, -0.75); put(c, pill(0.07, 0.4), C.ink, 0.12, 0.06, 0.3, 0, 0, -0.5); c.rotation.y = -0.36; g.add(c); },
  hard: (g) => put(g, puff(poly([[0.24, 1.2], [-0.78, -0.14], [-0.08, -0.14], [-0.26, -1.2], [0.8, 0.3], [0.08, 0.3]]), 0.34, 0.11), C.sun, 0, 0, 0, 0, -0.36, 0.06),
  sun: (g) => { put(g, new SphereGeometry(0.72, 32, 24), C.sun); for (let i = 0; i < 8; i += 1) { const a = (i * Math.PI) / 4; put(g, pill(0.12, 0.2), "#ff9f2e", Math.cos(a) * 1.08, Math.sin(a) * 1.08, 0, 0, 0, a - Math.PI / 2); } },
  moon: (g) => { const s = new Shape(); s.absarc(0, 0, 1, 0.75, Math.PI * 1.86, false); s.absarc(0.44, 0.18, 0.82, Math.PI * 1.72, 1.12, true); put(g, puff(s, 0.34, 0.1), "#b79cff", 0, 0, 0, 0, -0.3, 0); put(g, puff(star(0.24), 0.08, 0.05), C.sun, 0.62, 0.46, 0.2); },
  auto: (g) => { put(g, new SphereGeometry(0.56, 28, 20), C.sun, -0.5, 0.5, -0.1); for (let i = 1; i < 6; i += 1) { const a = 0.45 + (i * Math.PI) / 4.4; put(g, pill(0.09, 0.14), "#ff9f2e", -0.5 + Math.cos(a) * 0.86, 0.5 + Math.sin(a) * 0.86, -0.1, 0, 0, a - Math.PI / 2); } const s = new Shape(); s.absarc(0, 0, 0.74, 0.75, Math.PI * 1.86, false); s.absarc(0.32, 0.14, 0.6, Math.PI * 1.72, 1.12, true); put(g, puff(s, 0.26, 0.09), C.purple, 0.48, -0.46, 0.2, 0, -0.2, 0); },
  hint: (g) => { put(g, new SphereGeometry(0.84, 34, 26), mat(C.sun, { emissive: "#ff9d00", emissiveIntensity: 0.28 }), 0, 0.34, 0); put(g, new CylinderGeometry(0.5, 0.38, 0.5, 30), mat(C.sun, { emissive: "#ff9d00", emissiveIntensity: 0.2 }), 0, -0.48, 0); for (let i = 0; i < 2; i += 1) put(g, new TorusGeometry(0.37 - i * 0.04, 0.1, 12, 30), C.grey, 0, -0.82 - i * 0.2, 0, Math.PI / 2); put(g, new SphereGeometry(0.2, 16, 12), C.purple, 0, -1.14, 0); put(g, new SphereGeometry(0.15, 14, 10), C.white, -0.32, 0.72, 0.62); g.rotation.z = -0.2; },
  classic: (g) => { [[-0.74, C.green, "A"], [0, C.sun, "B"], [0.74, C.grey, "C"]].forEach(([x, c, ch], i) => { const b = put(g, rb(0.94, 0.94, 0.8, 0.22), c, x * 1.06, [0.18, -0.12, 0.18][i], i === 1 ? 0.2 : 0, 0, -0.25, [0.08, 0, -0.08][i]); glyph(b, ch, i === 1 ? "#4a2c00" : "#fff", 0.8, 0, 0, 0.41); }); },
  thread: (g) => { [2.3, 1.84, 1.38, 0.94, 0.5].forEach((w, i) => put(g, rb(w, 0.4, 0.62, 0.15), [C.purple, C.blue, C.teal, C.green, C.sun][i], 0, -0.96 + i * 0.46, 0)); g.rotation.set(0.1, -0.4, 0); },
  insider: (g) => face(g, C.red, 0, 0.1, 1, { hat: "shades", mood: "smug" }),
};
export const NAMES = Object.keys(TOYS);

const studio = () => {
  const scene = new Scene(); scene.add(new HemisphereLight("#fff", "#c9b4ff", 2.2)); const k = new DirectionalLight("#fff6e8", 2.5); k.position.set(-2.5, 4, 5); scene.add(k); const rim = new DirectionalLight("#ff9ad0", 1.3); rim.position.set(4, 2, -3); scene.add(rim);
  const cam = new PerspectiveCamera(24, 1, 0.1, 40); cam.position.set(0, 0.5, 7.1); cam.lookAt(0, 0, 0); return { scene, cam };
};

// How each toy moves once it's chosen: some look good from every side, while
// the ones with a face only sway.
const TURNS = { link: "spin", dice: "tumble", phone: "sway", classic: "sway", thread: "spin", insider: "sway" };
/** One small canvas that moves to whichever card is chosen and turns its toy. */
export function turntable() {
  const r = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" }); r.setPixelRatio(1); r.setSize(232, 232, false); r.setClearColor(0, 0);
  const canvas = r.domElement; canvas.className = "toy"; canvas.setAttribute("aria-hidden", "true");
  const { scene, cam } = studio(); const made = new Map(); let img = null; let toy = null; let kind = ""; let t = 0; let lost = false;
  canvas.addEventListener("webglcontextlost", () => { lost = true; leave(); });
  function leave() { img?.classList.remove("live"); canvas.remove(); if (toy) toy.visible = false; img = null; toy = null; }
  return {
    /** Point it at a card's picture, or at nothing. */
    show(next) {
      if (next === img && (!img || canvas.parentNode === img.parentNode)) return; leave(); if (!next || lost) return;
      const name = next.getAttribute("src").match(/([a-z]+)\.webp/)?.[1]; if (!TURNS[name]) return;
      if (!made.has(name)) { const inner = new Group(); TOYS[name](inner); const g = new Group(); g.add(inner); scene.add(g); made.set(name, g); }
      img = next; toy = made.get(name); kind = TURNS[name]; t = 0; toy.visible = true; toy.rotation.set(0, 0, 0); toy.position.y = 0; toy.scale.setScalar(1);
      r.render(scene, cam); img.after(canvas); img.classList.add("live");
    },
    step(dt) {
      if (!toy) return; t += dt;
      // A quick twirl and a hop to say "picked", then an easy turn.
      const p = Math.min(1, t / 0.85); const whip = (1 - (1 - p) ** 3) * Math.PI * 2; const hop = Math.sin(Math.min(1, t / 0.5) * Math.PI); const rest = Math.max(0, t - 0.7); const ease = Math.min(1, rest / 1.2); const calm = rest * ease;
      if (kind === "sway") toy.rotation.set(0, whip + Math.sin(rest * 1.5) * 0.42 * ease, Math.sin(rest * 1.1) * 0.06 * ease);
      else if (kind === "tumble") toy.rotation.set(calm * 0.45, whip + calm * 0.7, 0);
      else toy.rotation.set(0, whip + calm * 0.85, Math.sin(rest) * 0.05 * ease);
      toy.position.y = hop * 0.2 + Math.sin(rest * 2) * 0.04 * ease; toy.scale.setScalar(1 + hop * 0.06); r.render(scene, cam);
    },
  };
}

export async function shoot(name, size = 192) {
  await document.fonts.load("700 60px Fredoka");
  const r = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(size * 2, size * 2, false); r.setClearColor(0, 0);
  const { scene, cam } = studio(); const g = new Group(); TOYS[name](g); scene.add(g);
  r.render(scene, cam);
  const c = document.createElement("canvas"); c.width = c.height = size; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(r.domElement, 0, 0, size, size); r.dispose(); r.forceContextLoss();
  return c;
}
