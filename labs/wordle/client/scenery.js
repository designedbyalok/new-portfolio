// Everything behind the tower: sky, sun and moon, mountains, hills, the
// windmill, trees, flowers, clouds, balloons, and space further up.
//
// Each thing is modelled from many small parts, then merged into one mesh with
// its colours painted on, so detail costs almost nothing to draw. Night is a
// tint over those colours plus a few lights.
import {
  Group, Mesh, Color, CanvasTexture, SRGBColorSpace, MeshStandardMaterial, MeshBasicMaterial, BufferGeometry, Float32BufferAttribute, Points, PointsMaterial, Matrix4, Euler, Quaternion, Vector3, AdditiveBlending,
  SphereGeometry, ConeGeometry, CylinderGeometry, PlaneGeometry, BoxGeometry, TorusGeometry, CapsuleGeometry,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (t) => t * t * (3 - 2 * t);
/** The same "random" every time, so the meadow doesn't reshuffle itself. */
let seed = 7; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };

// Sky by height: [height, top, bottom]
const SKIES = {
  day: [[0, "#4db5ff", "#d9f4ff"], [5, "#3c93ff", "#b5e2ff"], [10, "#6a5cf0", "#ffb3cf"], [15, "#2b1a78", "#b25be0"], [21, "#0d0628", "#35186e"]],
  night: [[0, "#1a1152", "#7a4fc4"], [5, "#180f50", "#5f3fb8"], [10, "#170c49", "#4b2ea6"], [15, "#0f0734", "#33207c"], [21, "#080319", "#1e0f4c"]],
};

// ---------- Modelling ----------
const ball = (w = 16, h = 12) => new SphereGeometry(1, w, h);
const BALL = ball(); const BALL_LOW = ball(8, 6); const CONE = new ConeGeometry(1, 1, 9); const ROD = new CylinderGeometry(1, 1, 1, 8); const BOX = new BoxGeometry(1, 1, 1);
const c1 = new Color(); const c2 = new Color(); const m4 = new Matrix4(); const eu = new Euler(); const qu = new Quaternion(); const v1 = new Vector3(); const v2 = new Vector3();
/** Collects parts, then builds one mesh. A colour can be [bottom, top]. */
class Kit {
  constructor() { this.parts = []; }
  add(geo, color, [x = 0, y = 0, z = 0] = [], [sx = 1, sy = sx, sz = sx] = [], [rx = 0, ry = 0, rz = 0] = []) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
    const p = g.attributes.position; const n = p.count; const col = new Float32Array(n * 3); const [lo, hi] = [].concat(color, color); c1.set(lo); c2.set(hi);
    g.computeBoundingBox(); const a = g.boundingBox.min.y; const span = g.boundingBox.max.y - a || 1;
    for (let i = 0; i < n; i += 1) { const t = clamp((p.getY(i) - a) / span, 0, 1); col[i * 3] = lerp(c1.r, c2.r, t); col[i * 3 + 1] = lerp(c1.g, c2.g, t); col[i * 3 + 2] = lerp(c1.b, c2.b, t); }
    g.setAttribute("color", new Float32BufferAttribute(col, 3));
    g.applyMatrix4(m4.compose(v1.set(x, y, z), qu.setFromEuler(eu.set(rx, ry, rz)), v2.set(sx, sy, sz))); this.parts.push(g); return this;
  }
  build(material) { const m = new Mesh(mergeGeometries(this.parts), material); this.parts.forEach((g) => g.dispose()); this.parts = []; return m; }
}

function radial(stops, size = 128) {
  const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d"); const r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, s]) => r.addColorStop(o, s)); g.fillStyle = r; g.fillRect(0, 0, size, size); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

export function buildScenery(scene, camera) {
  const paint = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });       // land and things on it
  const airy = new MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: "#c4d0ff", emissiveIntensity: 0.22 }); // clouds
  const toy = new MeshStandardMaterial({ vertexColors: true, roughness: 0.45 });          // balloons, planets
  const haze = new MeshBasicMaterial({ vertexColors: true });                              // mountains
  const glass = new MeshStandardMaterial({ color: "#7fb6d9", emissive: "#ffb938", emissiveIntensity: 0, roughness: 0.3 }); // windows light up at night
  const put = (parent, mesh, x = 0, y = 0, z = 0, k = 1) => { mesh.position.set(x, y, z); mesh.scale.setScalar(k); parent.add(mesh); return mesh; };

  // ---------- Sky ----------
  const skyGeo = new PlaneGeometry(1, 1, 1, 1); skyGeo.setAttribute("color", new Float32BufferAttribute(new Float32Array(12), 3));
  const sky = new Mesh(skyGeo, new MeshBasicMaterial({ vertexColors: true, depthWrite: false, depthTest: false })); sky.renderOrder = -10; sky.position.z = -120; camera.add(sky); scene.add(camera);
  const at = (list, h, k, out) => { let i = 0; while (i < list.length - 2 && h > list[i + 1][0]) i += 1; return out.set(list[i][k]).lerp(c2.set(list[i + 1][k]), clamp((h - list[i][0]) / (list[i + 1][0] - list[i][0]), 0, 1)); };
  const top = new Color(); const low = new Color(); const other = new Color();
  function paintSky(h, night) {
    const dusk = Math.sin(Math.PI * night);
    at(SKIES.day, h, 1, top).lerp(at(SKIES.night, h, 1, other), night).lerp(other.set("#6b46c8"), dusk * 0.5);
    at(SKIES.day, h, 2, low).lerp(at(SKIES.night, h, 2, other), night).lerp(other.set("#ff8f55"), dusk * 0.85 * clamp(1 - h / 14, 0, 1));
    const a = skyGeo.attributes.color; a.setXYZ(0, top.r, top.g, top.b); a.setXYZ(1, top.r, top.g, top.b); a.setXYZ(2, low.r, low.g, low.b); a.setXYZ(3, low.r, low.g, low.b); a.needsUpdate = true;
  }

  // ---------- Sun and moon: they hang in the view, and set behind the hills ----------
  const sunG = new Group(); const moonG = new Group(); camera.add(sunG, moonG);
  const glow = new Mesh(new PlaneGeometry(7.5, 7.5), new MeshBasicMaterial({ map: radial([[0, "rgba(255,240,170,.95)"], [0.28, "rgba(255,214,90,.5)"], [1, "rgba(255,190,60,0)"]]), transparent: true, depthWrite: false })); sunG.add(glow); glow.position.z = -0.8;
  const rays = new Group(); sunG.add(rays); const rayMat = new MeshBasicMaterial({ color: "#ffb52e" });
  for (let i = 0; i < 10; i += 1) { const a = (i * Math.PI) / 5; const r = new Mesh(new CapsuleGeometry(0.12, i % 2 ? 0.16 : 0.34, 6, 10), rayMat); r.position.set(Math.cos(a) * (i % 2 ? 1.42 : 1.5), Math.sin(a) * (i % 2 ? 1.42 : 1.5), 0); r.rotation.z = a - Math.PI / 2; rays.add(r); }
  const orb = (g, color, glowColor, k) => { const m = new Mesh(ball(36, 28), new MeshStandardMaterial({ color, emissive: glowColor, emissiveIntensity: k, roughness: 0.5 })); g.add(m); return m; };
  orb(sunG, "#ffd23e", "#ff9d00", 0.62);
  const ink = new MeshBasicMaterial({ color: "#6b3a00" }); const blush = new MeshBasicMaterial({ color: "#ff8a5c", transparent: true, opacity: 0.6 });
  for (const s of [-1, 1]) { put(sunG, new Mesh(ball(12, 10), ink), s * 0.3, 0.1, 0.94, 0.1); const b = put(sunG, new Mesh(ball(12, 8), blush), s * 0.52, -0.14, 0.8, 0.14); b.scale.z = 0.05; }
  const smile = new Mesh(new TorusGeometry(0.2, 0.045, 8, 18, Math.PI), ink); smile.rotation.z = Math.PI; smile.position.set(0, -0.06, 0.97); sunG.add(smile);
  const halo = new Mesh(new PlaneGeometry(7, 7), new MeshBasicMaterial({ map: radial([[0, "rgba(226,214,255,.8)"], [0.3, "rgba(190,170,255,.3)"], [1, "rgba(160,140,255,0)"]]), transparent: true, depthWrite: false })); halo.position.z = -0.8; moonG.add(halo);
  orb(moonG, "#f1eaff", "#b7a4ff", 0.4);
  for (const [x, y, r] of [[-0.56, 0.5, 0.2], [0.6, 0.42, 0.14], [0.36, -0.62, 0.22], [-0.66, -0.36, 0.13]]) { const z = Math.sqrt(Math.max(0, 1 - x * x - y * y)); const m = put(moonG, new Mesh(ball(14, 10), new MeshStandardMaterial({ color: "#cdbff0", roughness: 1 })), x, y, z, r); m.scale.z = r * 0.25; }
  const sleepy = new MeshBasicMaterial({ color: "#5a4794" });
  for (const s of [-1, 1]) { const e = new Mesh(new TorusGeometry(0.13, 0.035, 8, 14, Math.PI), sleepy); e.rotation.z = Math.PI; e.position.set(s * 0.28, 0.1, 0.95); moonG.add(e); }
  const hush = new Mesh(new TorusGeometry(0.1, 0.034, 8, 14, Math.PI), sleepy); hush.rotation.z = Math.PI; hush.position.set(0, -0.16, 0.99); moonG.add(hush);

  // ---------- Land ----------
  const meadow = new Group(); scene.add(meadow);
  const HILLS = [[0, -9, -2, 26, 9, 12, ["#4fae42", "#8ae05f"]], [-13, -5.4, -14, 15, 8.4, 6, ["#3f9a4c", "#79d365"]], [12, -6, -17, 16, 10, 6, ["#3f9a4c", "#7fd86a"]], [2, -7, -26, 30, 10, 6, ["#5dbb74", "#a9ebae"]]];
  const heightOn = (i, x, z) => { const [hx, hy, hz, sx, sy, sz] = HILLS[i]; const v = 1 - ((x - hx) / sx) ** 2 - ((z - hz) / sz) ** 2; return v > 0 ? hy + sy * Math.sqrt(v) : -99; };
  const ground = (x, z) => Math.max(...HILLS.map((_, i) => heightOn(i, x, z)));
  const land = new Kit(); const dome = new SphereGeometry(1, 56, 30, 0, Math.PI * 2, 0, Math.PI / 2);
  HILLS.forEach(([x, y, z, sx, sy, sz, c]) => land.add(dome, c, [x, y, z], [sx, sy, sz]));
  // The ground carries on down, for when the view pulls back.
  land.add(new CylinderGeometry(1, 1, 1, 56, 1, true), "#4fae42", [0, -33.8, -2], [26, 50, 12]);
  // Stepping stones up to the windmill.
  [[1.9, 2.5], [2.35, 1.7], [2.5, 0.8], [2.35, -0.1], [2.6, -1], [3.1, -1.9], [3.35, -2.9], [3.3, -4], [3.7, -5]].forEach(([x, z], i) => land.add(BALL, ["#c9b48a", "#f3e3ba"], [x, ground(x, z), z], [0.3 - i * 0.012, 0.06, 0.2 - i * 0.006], [0, i * 0.7, 0]));
  // Woods along the skyline, small enough to read as far away.
  for (let i = 0; i < 26; i += 1) { const far = i % 3 === 0; const x = rnd(-13, 14); const z = far ? rnd(-25, -23) : rnd(-16, -13); const y = ground(x, z); if (Math.abs(x - 5.4) < 1.6) continue; const s = rnd(0.4, 0.75); if (i % 2) land.add(CONE, ["#3a8f55", "#66bf6e"], [x, y + s * 0.8, z], [s * 0.55, s * 2, s * 0.55]); else land.add(BALL_LOW, ["#3d9657", "#78cd78"], [x, y + s * 0.5, z], [s * 0.8, s * 0.9, s * 0.8]); }
  meadow.add(land.build(paint));
  const peaks = new Kit(); const PEAK = new ConeGeometry(1, 1, 7, 1);
  [[-11.5, 4.6, 5.4], [-5.5, 5.4, 4.6], [0.5, 7.4, 5.4], [8.5, 9, 6.6], [14, 7, 5]].forEach(([x, h, w], i) => { peaks.add(PEAK, ["#b9d9f6", "#7fa9e3"], [x, h / 2 - 0.5, -38], [w, h, w * 0.5], [0, i * 0.8, 0]); peaks.add(PEAK, ["#e8f3ff", "#ffffff"], [x, h - 0.5 - h * 0.14, -37.9], [w * 0.31, h * 0.29, w * 0.17], [0, i * 0.8, 0]); });
  const range = peaks.build(haze); meadow.add(range);

  const details = new Kit();
  const tufts = ["#3f9f42", "#57b84b", "#9be86a"];
  for (let i = 0; i < 64; i += 1) { const x = rnd(-8, 8); const z = rnd(-5, 3.4); const y = ground(x, z); const s = rnd(0.7, 1.25); for (let j = -1; j < 2; j += 1) details.add(CONE, [tufts[i % 2], tufts[2]], [x + j * 0.05 * s, y + 0.07 * s, z], [0.028 * s, (j ? 0.15 : 0.22) * s, 0.028 * s], [0, 0, -j * 0.4]); }
  const bloom = (x, z, c, s) => { const y = ground(x, z); details.add(ROD, "#3c9440", [x, y + 0.11 * s, z], [0.012 * s, 0.24 * s, 0.012 * s]); for (let p = 0; p < 5; p += 1) { const a = (p / 5) * Math.PI * 2; details.add(BALL_LOW, c, [x + Math.cos(a) * 0.062 * s, y + (0.25 + Math.sin(a) * 0.062) * s, z + 0.01], [0.044 * s, 0.044 * s, 0.018 * s]); } details.add(BALL_LOW, c === "#ffd24a" ? "#ff9f2e" : "#ffd24a", [x, y + 0.25 * s, z + 0.025 * s], [0.036 * s]); };
  const patches = [[-3.5, 1.4], [-4.8, -0.4], [4.1, 1.2], [5.4, -0.5], [-1.9, 2.5], [3.1, 2.6]]; const petals = ["#ff5c8a", "#ffffff", "#ffd24a", "#b48cff"];
  for (let i = 0; i < 22; i += 1) { const [px, pz] = patches[i % patches.length]; bloom(px + rnd(-0.8, 0.8), pz + rnd(-0.6, 0.6), petals[(i % patches.length + (i % 5 === 0 ? 1 : 0)) % 4], rnd(0.75, 1.15)); }
  [[-2.8, -0.6, 0.24], [-3.1, -0.4, 0.15], [4.5, 0.4, 0.22], [-6.2, 0.6, 0.3], [6.4, 1.4, 0.26]].forEach(([x, z, s], i) => details.add(BALL_LOW, ["#8d93a8", "#cfd5e4"], [x, ground(x, z) + s * 0.3, z], [s, s * 0.72, s * 0.8], [0.2, i, 0.1]));
  [[-5.35, 0.9, 1], [-5.1, 1.05, 0.7], [3.65, -0.9, 0.85]].forEach(([x, z, s]) => { const y = ground(x, z); details.add(ROD, ["#e9dcc8", "#fff8ea"], [x, y + 0.1 * s, z], [0.05 * s, 0.22 * s, 0.05 * s]); details.add(new SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), ["#d8344a", "#ff6372"], [x, y + 0.19 * s, z], [0.17 * s, 0.15 * s, 0.17 * s]); for (const [a, b] of [[0.2, 0.7], [1.6, 0.4], [2.6, 0.75]]) details.add(BALL_LOW, "#ffffff", [x + Math.cos(a) * 0.1 * s, y + (0.21 + b * 0.1) * s, z + Math.sin(a) * 0.11 * s], [0.026 * s]); });
  const flowers = new Group(); flowers.add(details.build(paint)); meadow.add(flowers);
  // A picket fence wandering along the right.
  const fence = new Kit(); let lastPost = null;
  for (let i = 0; i < 9; i += 1) { const x = 4 + i * 0.56; const z = -1.5 - i * 0.2; const y = ground(x, z); fence.add(new RoundedBoxGeometry(0.1, 0.52, 0.07, 2, 0.03), ["#e6d9c4", "#ffffff"], [x, y + 0.24, z]); fence.add(CONE, "#ffffff", [x, y + 0.53, z], [0.06, 0.09, 0.05]); if (lastPost) for (const h of [0.16, 0.34]) { const dx = x - lastPost[0]; const dy = y - lastPost[1]; const dz = z - lastPost[2]; fence.add(BOX, "#f3ead9", [(x + lastPost[0]) / 2, (y + lastPost[1]) / 2 + h, (z + lastPost[2]) / 2], [Math.hypot(dx, dz), 0.06, 0.035], [0, -Math.atan2(dz, dx), Math.atan2(dy, dx)]); } lastPost = [x, y, z]; }
  const fenceG = new Group(); fenceG.add(fence.build(paint)); meadow.add(fenceG);

  const shade = new MeshBasicMaterial({ map: radial([[0, "rgba(16,50,40,.42)"], [0.6, "rgba(16,50,40,.2)"], [1, "rgba(16,50,40,0)"]]), transparent: true, depthWrite: false });
  const shadow = (g, r) => { const m = new Mesh(new PlaneGeometry(r * 2, r * 1.3), shade); m.rotation.x = -Math.PI / 2 + 0.12; m.position.set(0.15, 0.05, 0.1); g.add(m); };
  const plant = (kit, x, z, k, r) => { const g = new Group(); g.add(kit.build(paint)); shadow(g, r); put(meadow, g, x, ground(x, z), z, k); return g; };
  const pine = (x, z, k) => { const t = new Kit(); t.add(new CylinderGeometry(0.13, 0.21, 0.7, 9), ["#6d4022", "#a06a3c"], [0, 0.3, 0]); for (let i = 0; i < 5; i += 1) { const w = 0.92 - i * 0.165; t.add(new ConeGeometry(1, 1, 11), [["#25774a", "#2b8450", "#329158", "#3b9e5e", "#46ab64"][i], ["#4fb765", "#59c26b", "#66cd72", "#74d87a", "#8be488"][i]], [0, 0.86 + i * 0.43, 0], [w, 0.86 - i * 0.05, w], [0, i * 0.5, (i % 2 ? 1 : -1) * 0.025]); for (let j = 0; j < 7; j += 1) { const a = (j / 7) * Math.PI * 2 + i * 0.5; t.add(BALL_LOW, ["#2a8350", "#4fb868"], [Math.cos(a) * w * 0.86, 0.5 + i * 0.43, Math.sin(a) * w * 0.86], [w * 0.2, w * 0.13, w * 0.2]); } } return plant(t, x, z, k, 1.15); };
  const oak = (x, z, k, fruit) => { const t = new Kit(); t.add(new CylinderGeometry(0.12, 0.24, 1.05, 9), ["#6d4022", "#a87143"], [0, 0.45, 0]); t.add(ROD, ["#84532f", "#a87143"], [0.2, 0.86, 0.04], [0.05, 0.42, 0.05], [0, 0, -0.75]); t.add(ROD, ["#84532f", "#a87143"], [-0.18, 0.9, 0.04], [0.045, 0.36, 0.045], [0, 0, 0.8]);
    for (const [a, b, c, d] of [[0, 1.5, -0.1, 0.74], [-0.56, 1.2, 0.05, 0.52], [0.58, 1.24, 0, 0.54], [-0.3, 1.82, 0, 0.5], [0.34, 1.86, -0.05, 0.48], [0.05, 1.14, 0.36, 0.5], [-0.05, 2.1, -0.1, 0.36]]) t.add(BALL, ["#2c8a4b", "#7fdc6c"], [a, b, c], [d, d * 0.92, d]);
    for (let i = 0; i < 16; i += 1) { const a = rnd(0, Math.PI * 2); const h = rnd(-0.5, 0.9); const r = Math.sqrt(1 - h * h * 0.8) * 0.86; t.add(BALL_LOW, ["#5cc45e", "#a8f089"], [Math.cos(a) * r, 1.5 + h * 0.66, Math.sin(a) * r * 0.8 + 0.1], [0.15, 0.1, 0.12]); }
    if (fruit) for (const [a, b, c] of [[-0.5, 1.28, 0.52], [0.28, 1.06, 0.8], [0.62, 1.5, 0.48], [-0.12, 1.78, 0.5], [0.02, 1.36, 0.78]]) { t.add(BALL_LOW, ["#d32d44", "#ff6b74"], [a, b, c], [0.085]); }
    return plant(t, x, z, k, 1.05); };
  const trees = [pine(-4.7, -3.5, 1.1), pine(-6, -5, 1.42), oak(4.9, -3.4, 1.06, true), pine(6.9, -5.5, 1.5), oak(-3.3, -6.4, 0.95), oak(7.7, -2.7, 0.92), pine(3, -7.4, 1.1), pine(-8.2, -2.6, 1.15), oak(-10, -4.4, 1.2, true), pine(10, -4.2, 1.35), pine(-12.5, -3.4, 1.4), oak(12.6, -3, 1.2)];

  // ---------- The windmill ----------
  const mill = new Group(); { const w = new Kit(); const timber = ["#7a4a2a", "#a86f43"];
    w.add(new CylinderGeometry(0.86, 0.98, 0.5, 12), ["#8f8794", "#c9c1cc"], [0, 0.22, 0]);
    for (let i = 0; i < 22; i += 1) { const a = (i / 11) * Math.PI * 2 + (i > 10 ? 0.28 : 0); w.add(new RoundedBoxGeometry(0.36, 0.17, 0.12, 2, 0.05), i % 3 ? ["#a79fae", "#dcd5e0"] : ["#958d9d", "#c4bcc9"], [Math.cos(a) * 0.9, 0.12 + (i > 10 ? 0.2 : 0), Math.sin(a) * 0.9], [1], [0, -a + Math.PI / 2, 0]); }
    w.add(new CylinderGeometry(0.5, 0.82, 2.5, 12), ["#f0ddc0", "#fffaf0"], [0, 1.66, 0]);
    for (const [y, r] of [[0.52, 0.86], [1.62, 0.69], [2.86, 0.53]]) w.add(new TorusGeometry(r, 0.05, 6, 24), timber, [0, y, 0], [1], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 6; i += 1) { const a = (i / 6) * Math.PI * 2 + 0.5; w.add(BOX, timber, [Math.cos(a) * 0.665, 1.66, Math.sin(a) * 0.665], [0.06, 2.42, 0.06], [Math.sin(a) * -0.13, 0, Math.cos(a) * 0.13]); }
    // The gallery halfway up, with its railing and braces.
    w.add(new CylinderGeometry(1.06, 1.0, 0.09, 20), ["#8b5833", "#bb8050"], [0, 1.24, 0]);
    for (let i = 0; i < 16; i += 1) { const a = (i / 16) * Math.PI * 2; w.add(ROD, timber, [Math.cos(a) * 1, 1.45, Math.sin(a) * 1], [0.022, 0.36, 0.022]); if (i % 2) w.add(ROD, timber, [Math.cos(a) * 0.88, 1.04, Math.sin(a) * 0.88], [0.026, 0.46, 0.026], [Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7]); }
    w.add(new TorusGeometry(1, 0.03, 6, 32), timber, [0, 1.64, 0], [1], [Math.PI / 2, 0, 0]);
    // Door, steps and window frames.
    w.add(new RoundedBoxGeometry(0.46, 0.72, 0.1, 3, 0.05), timber, [0, 0.72, 0.8]); w.add(new CylinderGeometry(0.23, 0.23, 0.1, 18), timber, [0, 1.04, 0.79], [1], [Math.PI / 2, 0, 0]); w.add(new RoundedBoxGeometry(0.34, 0.6, 0.1, 3, 0.04), ["#b3353f", "#e85a5f"], [0, 0.7, 0.83]); w.add(BALL_LOW, "#ffd24a", [0.1, 0.7, 0.9], [0.035]);
    for (const [y, s] of [[0.08, 0.62], [0.2, 0.5]]) w.add(new RoundedBoxGeometry(s, 0.12, 0.3, 2, 0.03), ["#a79fae", "#dcd5e0"], [0, y, 1.1 - y * 0.6]);
    for (const [x, y, z, r] of [[0, 2.06, 0.6, 0.17], [0.46, 2.36, 0.34, 0.13]]) w.add(new TorusGeometry(r, 0.045, 6, 20), timber, [x, y, z + 0.04], [1], [-0.12, x ? 0.95 : 0, 0]);
    // The cap: shingled, with a gilded ball.
    w.add(new SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), ["#b92f3d", "#f2646a"], [0, 2.86, 0], [0.66, 0.74, 0.66]); w.add(new TorusGeometry(0.64, 0.06, 6, 26), ["#8f2431", "#c53d49"], [0, 2.88, 0], [1], [Math.PI / 2, 0, 0]);
    for (const [y, r] of [[3.08, 0.625], [3.26, 0.545], [3.42, 0.41]]) w.add(new TorusGeometry(r, 0.026, 5, 24), "#a82a38", [0, y, 0], [1], [Math.PI / 2, 0, 0]);
    w.add(ROD, timber, [0, 3.66, 0], [0.028, 0.24, 0.028]); w.add(BALL_LOW, ["#e09a00", "#ffd860"], [0, 3.82, 0], [0.085]); w.add(ROD, ["#6d4022", "#8f5c36"], [0, 2.9, 0.6], [0.11, 0.62, 0.11], [Math.PI / 2, 0, 0]);
    // Sacks of flour and a bush at the foot.
    for (const [x, z, s] of [[0.92, 0.72, 0.24], [1.16, 0.6, 0.2]]) { w.add(BALL, ["#c9a877", "#f1dcb2"], [x, s * 0.9, z], [s, s * 1.1, s]); w.add(CONE, "#e6cd9d", [x, s * 2, z], [s * 0.4, s * 0.4, s * 0.4], [Math.PI, 0, 0]); } for (const [x, s] of [[-1, 0.34], [-1.32, 0.26]]) w.add(BALL, ["#2c8a4b", "#86de70"], [x, s * 0.7, 0.66], [s]);
    mill.add(w.build(paint)); shadow(mill, 1.9);
    for (const [x, y, z, r, ry] of [[0, 2.06, 0.63, 0.16, 0], [0.48, 2.36, 0.37, 0.12, 0.95]]) { const p = new Mesh(new CylinderGeometry(r, r, 0.04, 20), glass); p.rotation.set(Math.PI / 2 - 0.12, 0, 0); const h = new Group(); h.rotation.y = ry; h.position.set(x, y, z); h.add(p); mill.add(h); }
  }
  const sails = new Group(); sails.position.set(0, 2.9, 0.95); mill.add(sails); { const b = new Kit(); b.add(BALL, ["#c98a00", "#ffd24a"], [0, 0, 0.06], [0.15, 0.15, 0.11]);
    for (let i = 0; i < 4; i += 1) { const a = (i * Math.PI) / 2; const turn = (x, y) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), 0]; const bar = (x, y, w, h, c, z = 0) => { const [X, Y] = turn(x, y); b.add(BOX, c, [X, Y, z], [w, h, 0.035], [0, 0, a]); };
      bar(0, 1, 0.075, 2, ["#6d4022", "#9a643a"]); bar(0.2, 1.22, 0.3, 1.42, ["#ffffff", "#fff3dc"], -0.012); bar(0.37, 1.22, 0.035, 1.46, "#9a643a"); bar(-0.1, 1.22, 0.035, 1.46, "#9a643a"); for (let j = 0; j < 7; j += 1) bar(0.135, 0.52 + j * 0.235, 0.5, 0.03, "#a8713f", 0.012); }
    sails.add(b.build(paint)); }
  put(meadow, mill, 5.4, ground(5.4, -13.6) - 0.12, -13.6, 1.02); mill.rotation.y = -0.3;

  // ---------- In the air ----------
  const guests = []; const guest = (g) => { guests.push({ g, k: g.scale.x }); return g; };
  guest(mill); guest(flowers); guest(fenceG); trees.slice(2).forEach(guest);
  const drifters = []; const PUFF = ball(20, 14);
  const cloud = (x, y, z, k, v, keep) => { const c = new Kit(); const tone = ["#c9d2ff", "#ffffff"]; for (const [a, b, d, r] of [[0, 0.22, 0, 0.86], [-0.86, 0, 0.1, 0.6], [0.92, 0.02, 0.06, 0.66], [-0.44, 0.46, -0.1, 0.56], [0.52, 0.5, -0.12, 0.58], [-1.5, -0.14, 0, 0.36], [1.6, -0.14, 0, 0.4], [0.1, -0.1, 0.36, 0.6]]) c.add(PUFF, tone, [a, b, d], [r * 1.12, r * 0.86, r * 0.8]); c.add(PUFF, "#c3ccfb", [0.04, -0.3, 0], [1.7, 0.22, 0.6]); const g = new Group(); g.add(c.build(airy)); put(scene, g, x, y, z, k); drifters.push({ g, v, span: 11, from: y < 8 ? -0.8 : null }); if (!keep) guest(g); };
  [[1.2, 6.5, -10, 0.82], [4.9, 7.4, -11, 1], [-5.6, 9.4, -12, 1.3], [3.6, 10.6, -13, 1.15], [6.4, 5.3, -18, 1], [-2.5, 12, -11, 0.95], [5, 13.2, -12, 1.3], [-5, 14.4, -10, 1.05]].forEach(([x, y, z, k], i) => cloud(x, y, z, k, (i % 2 ? 1 : -1) * rnd(0.12, 0.26), i % 2 === 0));
  const balloon = (x, y, z, k, a, b, trim) => { const t = new Kit(); for (let i = 0; i < 12; i += 1) t.add(new SphereGeometry(1, 4, 18, (i * Math.PI) / 6, Math.PI / 6, 0, Math.PI * 0.83), i % 2 ? a : b, [0, 0, 0], [1, 1.14, 1]); t.add(new TorusGeometry(1, 0.045, 8, 36), trim, [0, 0.02, 0], [1], [Math.PI / 2, 0, 0]); t.add(new CylinderGeometry(0.5, 0.3, 0.28, 16, 1, true), trim, [0, -1.06, 0]); t.add(BALL_LOW, trim, [0, 1.16, 0], [0.09]);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) t.add(ROD, "#e9dcc8", [sx * 0.22, -1.42, sz * 0.22], [0.012, 0.56, 0.012], [sz * -0.1, 0, sx * 0.1]); t.add(new RoundedBoxGeometry(0.5, 0.36, 0.5, 3, 0.07), ["#8d5a2f", "#c98a4e"], [0, -1.86, 0]); t.add(new RoundedBoxGeometry(0.56, 0.08, 0.56, 2, 0.035), "#7a4a26", [0, -1.68, 0]); for (const s of [-1, 1]) t.add(BALL_LOW, ["#b99868", "#e9cf9f"], [s * 0.28, -1.9, 0.16], [0.07, 0.1, 0.07]);
    const g = new Group(); g.add(t.build(toy)); put(scene, g, x, y, z, k); drifters.push({ g, v: x > 0 ? -0.1 : 0.1, span: 8, from: y < 8.5 ? -0.6 : null, bob: 0.25, y }); guest(g); };
  balloon(0.6, 8.3, -12, 0.7, "#ff5c8a", "#fff6f0", "#ffd24a"); balloon(4.2, 11, -11, 0.92, "#ffc933", "#ff7a3d", "#8b5cff"); balloon(3, 6.2, -19, 0.56, "#19b5a5", "#f2fffb", "#ff7a3d");

  const flock = new Group(); scene.add(flock); const wings = []; const birdMat = new MeshBasicMaterial({ color: "#3a4a7a" });
  for (let i = 0; i < 5; i += 1) { const b = new Group(); for (const s of [-1, 1]) { const w = new Mesh(new CapsuleGeometry(0.018, 0.2, 4, 6), birdMat); w.geometry.translate(0, 0.11, 0); w.rotation.z = s * 1.2; b.add(w); wings.push({ w, s, p: i * 0.9 }); } b.position.set(i * 0.42 - 0.8, Math.abs(i - 2) * -0.16, 0); flock.add(b); }
  flock.position.set(-9, 4.3, -15); guest(flock);

  const flyGeo = new BufferGeometry(); const fp = []; for (let i = 0; i < 34; i += 1) { const x = rnd(-6.5, 6.5); const z = rnd(-4.5, 2.5); fp.push(x, ground(x, z) + rnd(0.25, 1.5), z); } flyGeo.setAttribute("position", new Float32BufferAttribute(fp, 3));
  const flies = new Points(flyGeo, new PointsMaterial({ map: radial([[0, "rgba(255,255,200,1)"], [0.35, "rgba(255,225,90,.8)"], [1, "rgba(255,210,60,0)"]], 48), size: 0.2, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0 })); meadow.add(flies);

  // ---------- Space ----------
  const sg = new BufferGeometry(); const sp = []; for (let i = 0; i < 420; i += 1) sp.push(rnd(-26, 26), rnd(3, 64), rnd(-46, -40)); sg.setAttribute("position", new Float32BufferAttribute(sp, 3));
  const stars = new Points(sg, new PointsMaterial({ color: "#fff6d6", size: 0.24, transparent: true, opacity: 0, depthWrite: false })); scene.add(stars);
  const planet = new Group(); planet.position.set(6.2, 21.5, -20); planet.rotation.set(0.5, 0, 0.35); scene.add(planet); { const p = new Kit(); p.add(ball(36, 26), ["#f07f3c", "#ffc083"], [0, 0, 0], [1.7]); for (const [y, r] of [[0.7, 1.55], [0.1, 1.7], [-0.6, 1.6]]) p.add(new TorusGeometry(r, 0.05, 6, 48), "#ffd7a6", [0, y, 0], [1], [Math.PI / 2, 0, 0]); for (const [r, c] of [[2.3, "#ffe3b8"], [2.7, "#f5c98f"], [3.05, "#ffe9cb"]]) p.add(new TorusGeometry(r, 0.13, 3, 56), c, [0, 0, 0], [1, 1, 0.25], [Math.PI / 2, 0, 0]); planet.add(p.build(toy)); }
  const bigMoon = new Kit(); bigMoon.add(ball(36, 26), ["#cbbcec", "#f5efff"], [0, 0, 0], [2.6]); for (const [a, b, d] of [[0.9, 0.8, 0.5], [-0.8, 0.2, 0.62], [0.3, -1, 0.42], [1.5, -0.3, 0.3], [-0.3, 1.4, 0.34], [-1.5, -0.9, 0.36]]) bigMoon.add(BALL, "#bfaee6", [a, b, Math.sqrt(Math.max(0, 6.76 - a * a - b * b)) - d * 0.7], [d]); put(scene, bigMoon.build(paint), -6.4, 28, -20);
  const ufo = new Group(); const uk = new Kit(); uk.add(BALL, ["#7a6cab", "#d3c8f5"], [0, 0, 0], [1.15, 0.28, 1.15]); uk.add(BALL, ["#63d6ee", "#d8fbff"], [0, 0.2, 0], [0.5]); for (let i = 0; i < 8; i += 1) uk.add(BALL_LOW, ["#ffd24a", "#ff5c8a"][i % 2], [Math.cos(i * 0.785) * 0.95, -0.06, Math.sin(i * 0.785) * 0.95], [0.1]); ufo.add(uk.build(toy)); put(scene, ufo, 3.6, 24, -6); guest(ufo); drifters.push({ g: ufo, v: 0.5, span: 7, bob: 0.4, y: 24, tilt: true });

  // ---------- Day and night ----------
  const tintDay = new Color("#ffffff"); const tintNight = new Color("#7fa0dc"); const tintDusk = new Color("#ffc79c"); const cloudDay = new Color("#ffffff"); const cloudNight = new Color("#9c84e6"); const cloudQuietDay = new Color("#b5dcff"); const cloudQuietNight = new Color("#5b41ac"); const peakNight = new Color("#5a49a8");
  function light(night, quiet) {
    const dusk = Math.sin(Math.PI * night) * 0.6;
    paint.color.copy(tintDay).lerp(tintNight, night).lerp(tintDusk, dusk * 0.5); toy.color.copy(tintDay).lerp(c1.set("#b9b4ee"), night); haze.color.copy(tintDay).lerp(peakNight, night).lerp(tintDusk, dusk * 0.6);
    airy.color.copy(cloudDay).lerp(cloudNight, night).lerp(c1.copy(cloudQuietDay).lerp(cloudQuietNight, night), quiet * 0.8).lerp(c2.set("#ffa98a"), dusk * 0.7); airy.emissiveIntensity = lerp(0.22, 0.1, Math.max(night, quiet * 0.6));
    glass.emissiveIntensity = smooth(clamp((night - 0.45) / 0.4, 0, 1)) * 1.7;
  }
  // A pop-up book: each thing lies flat on the ground until its page opens.
  // `open` runs from 0 to 1, and things further away stand up a little later.
  const pages = [...trees.map((g) => ({ g, tip: true })), { g: mill, tip: true }, { g: fenceG }, { g: flowers }, { g: range }].map((q) => ({ ...q, late: q.g === range ? 0.1 : q.g === mill ? 0.3 : q.tip ? 0.04 + Math.min(0.32, Math.hypot(q.g.position.x, q.g.position.z) * 0.022) : 0.34 }));
  const spring = (t) => { const c = 1.9; const u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
  function pop(open) { for (const q of pages) { const e = spring(clamp((open - q.late) / 0.56, 0, 1)); if (q.tip) q.g.rotation.x = -(1 - e) * 1.5; else q.g.scale.y = Math.max(0.001, q.g.scale.y * e); } }
  /** Where the sun sits, in screen pixels from the top left. */
  const spot = { x: 0, y: 0, r: 34, on: false };
  let hover = 0; let shape = null; let popped = false;
  /** Phones see only the middle of the meadow, so the windmill steps in and the sun's side of the sky is kept clear. */
  function arrange(wide) {
    if (shape === wide) return; const first = shape === null; shape = wide; const x = wide ? 5.4 : 3.05; const z = wide ? -13.6 : -13.2; mill.position.set(x, ground(x, z) - 0.12, z); guests[0].k = wide ? 1.02 : 0.86;
    const p = trees[6]; const px = wide ? 3 : -2.6; p.position.set(px, ground(px, -7.4), -7.4); if (!first || !wide) for (const d of drifters) if (d.from != null) d.g.position.x *= -1;
  }
  function frame(dt, s) {
    const { time, quiet, night, camY, calm, w, h, sun, wide, open } = s; arrange(wide);
    paintSky(camY, night); light(night, quiet);
    sails.rotation.z -= dt * 0.62; planet.rotation.y += dt * 0.2; trees.forEach((t, i) => { t.rotation.z = Math.sin(time * 1.1 + i) * 0.018; });
    for (const q of guests) { const k = q.k * Math.max(0, 1 - quiet * 1.04); q.g.visible = k > q.k * 0.08; if (q.g.visible) q.g.scale.setScalar(k); }
    range.scale.y = 1; if (open < 1) pop(open); else if (popped) pop(1); popped = open < 1;
    const pace = 1 - quiet * 0.85; for (const d of drifters) { d.g.position.x += d.v * dt * pace; { const x = d.g.position.x; const lo = d.from != null && wide ? d.from : -d.span; const hi = d.from != null && !wide ? -d.from : d.span; if (x > hi) d.v = -Math.abs(d.v); else if (x < lo) d.v = Math.abs(d.v); } if (d.bob) d.g.position.y = d.y + Math.sin(time * 0.8 + d.span) * d.bob; if (d.tilt) d.g.rotation.z = -d.v * 0.3 + Math.sin(time * 2) * 0.08; }
    flock.position.x += dt * 0.55; if (flock.position.x > 12) flock.position.x = -14; flock.position.y = 4.3 + Math.sin(time * 0.5) * 0.3; flock.visible = flock.visible && night < 0.4; wings.forEach((q) => { q.w.rotation.z = q.s * (1.15 + Math.sin(time * 7 + q.p) * 0.42); });
    flies.material.opacity = night * (1 - quiet) * (0.6 + Math.sin(time * 2.2) * 0.3); flies.visible = flies.material.opacity > 0.02; flies.position.set(Math.sin(time * 0.35) * 0.3, Math.sin(time * 0.6) * 0.16, 0);
    meadow.visible = camY < 15; const high = clamp((camY - 8) / 7, 0, 1); stars.material.opacity = Math.max(high, night * 0.85) * (0.9 + Math.sin(time * 1.3) * 0.1); stars.visible = stars.material.opacity > 0.02; stars.material.size = 0.24 - quiet * 0.08;
    // The sun sinks through the first half; the moon climbs through the second.
    const span = 2 * Math.tan((camera.fov / 2) * Math.PI / 180) * 90; const u = span / h; const show = open * (1 - quiet) * clamp(1 - (camY - 9) / 4, 0, 1);
    hover = lerp(hover, s.hover ? 1 : 0, 1 - Math.exp(-dt * 10)); const r = sun.r * (1 + hover * 0.14);
    const set = (g, t) => { const y = sun.y + (1 - t) * h * 0.52; const x = sun.x + (1 - t) * w * (g === sunG ? 0.1 : -0.1); g.position.set((x - w / 2) * u, (h / 2 - y) * u, -90); g.scale.setScalar(Math.max(0.001, r * u * show)); g.visible = show > 0.03 && t > 0.01; g.rotation.z = calm ? 0 : Math.sin(time * 0.9) * 0.06; };
    set(sunG, 1 - smooth(clamp(night / 0.56, 0, 1))); set(moonG, smooth(clamp((night - 0.44) / 0.56, 0, 1))); rays.rotation.z += dt * (0.25 + hover * 1.4);
    Object.assign(spot, { x: sun.x, y: sun.y, r: sun.r, on: show > 0.5 && (night < 0.03 || night > 0.97) });
  }
  /** Full scenery for a postcard; call the returned function to put it back. */
  function dressUp(night) { const was = guests.map((q) => [q.g.scale.x, q.g.visible]); guests.forEach((q) => { q.g.visible = true; q.g.scale.setScalar(q.k); }); const sv = [sunG.visible, moonG.visible]; sunG.visible = moonG.visible = false; light(night, 0); return () => { guests.forEach((q, i) => { q.g.scale.setScalar(was[i][0]); [, q.g.visible] = was[i]; }); [sunG.visible, moonG.visible] = sv; }; }
  return { frame, paintSky, dressUp, zenith: top, sky, meadow, stars, spot };
}
