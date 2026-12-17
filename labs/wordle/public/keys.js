// The mechanical keyboard: how it sounds, and the glove that swaps keycaps.
// Presses and releases are real recordings: keyboard sounds from Mechvibes
// (https://mechvibes.com) by Hai Nguyen, CC BY 4.0, trimmed and levelled by
// scripts/make-key-sounds.py. Pulling a cap off and seating a new one add
// sounds made here from noise and damped tones, which also stand in for the
// recordings until they've loaded.

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let ctx = null;
let out = null;
let soundOn = () => true;
const bank = new Map();

function audio() {
  if (!ctx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx();
    // A gentle compressor lets fast typing pile up without clipping.
    const squeeze = ctx.createDynamicsCompressor();
    squeeze.threshold.value = -16; squeeze.ratio.value = 4; squeeze.attack.value = 0.002; squeeze.release.value = 0.08;
    out = ctx.createGain(); out.gain.value = 0.5;
    out.connect(squeeze); squeeze.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

/** The shared audio whatever the effects switch says, for the background sound. */
export const context = () => audio();
/** The shared audio, for longer pieces. */
export const stage = () => (soundOn() ? audio() : null);

/** Builds one sound from layers: {at, gain, decay, tone?, noise?: "low"|"mid"|"high"}. */
function build(seconds, layers) {
  const rate = ctx.sampleRate;
  const buf = ctx.createBuffer(1, Math.ceil(rate * seconds), rate);
  const data = buf.getChannelData(0);
  for (const l of layers) {
    const start = Math.floor((l.at ?? 0) * rate);
    let low = 0; let low2 = 0;
    const cut = { low: 0.045, mid: 0.22, high: 0.6 }[l.noise] ?? 0;
    for (let i = start; i < data.length; i += 1) {
      const t = (i - start) / rate;
      const env = Math.min(1, t / (l.attack ?? 0.0004)) * Math.exp(-t / l.decay);
      if (env < 0.0005 && t > 0.01) break;
      let v;
      if (l.noise) {
        const n = Math.random() * 2 - 1;
        low += (n - low) * cut; low2 += (low - low2) * cut;
        v = l.noise === "high" ? n - low : l.noise === "mid" ? (low - low2) * 2.2 : low2 * 5;
      } else v = Math.sin(2 * Math.PI * (l.tone * t + (l.bend ?? 0) * t * t));
      data[i] += v * env * l.gain;
    }
  }
  return buf;
}

const j = (v, by = 0.08) => v * (1 + (Math.random() * 2 - 1) * by);
const RECIPES = {
  // Click of the switch, then the cap landing in the case.
  down: () => build(0.16, [
    { noise: "high", gain: j(0.34, 0.2), decay: 0.0016 },
    { noise: "mid", at: 0.0035, gain: j(0.5, 0.15), decay: 0.0055 },
    { tone: j(236), at: 0.004, gain: 0.5, decay: 0.021, bend: -260 },
    { tone: j(512), at: 0.004, gain: 0.24, decay: 0.012 },
    { tone: j(1380), at: 0.003, gain: 0.1, decay: 0.005 },
    { noise: "low", at: 0.005, gain: 0.24, decay: 0.032 },
  ]),
  up: () => build(0.09, [
    { noise: "high", gain: j(0.16, 0.2), decay: 0.0014 },
    { noise: "mid", at: 0.002, gain: j(0.22, 0.2), decay: 0.0045 },
    { tone: j(410), at: 0.002, gain: 0.12, decay: 0.009 },
    { tone: j(1720), at: 0.001, gain: 0.06, decay: 0.004 },
  ]),
  // Enter and backspace are longer bars: lower, with a little rattle.
  big: () => build(0.22, [
    { noise: "high", gain: 0.34, decay: 0.002 },
    { noise: "mid", at: 0.004, gain: 0.55, decay: 0.008 },
    { tone: j(158), at: 0.004, gain: 0.68, decay: 0.034, bend: -120 },
    { tone: j(344), at: 0.005, gain: 0.3, decay: 0.018 },
    { noise: "mid", at: 0.019, gain: 0.16, decay: 0.005 },
    { noise: "low", at: 0.006, gain: 0.34, decay: 0.045 },
  ]),
  // A cap pulled off its stem: plastic creaks, then lets go with a pop.
  pull: () => build(0.2, [
    ...[0, 0.016, 0.029, 0.04, 0.049].map((at, i) => ({ noise: "mid", at, gain: 0.12 + i * 0.05, decay: 0.004 })),
    { noise: "high", at: 0.06, gain: 0.4, decay: 0.0022 },
    { tone: j(690), at: 0.06, gain: 0.36, decay: 0.016, bend: 2600 },
    { tone: j(1260), at: 0.06, gain: 0.14, decay: 0.009 },
  ]),
  // And the new one pressed home: touches the stem, then seats.
  snap: () => build(0.26, [
    { noise: "mid", gain: 0.26, decay: 0.004 },
    { noise: "high", at: 0.034, gain: 0.5, decay: 0.002 },
    { noise: "mid", at: 0.036, gain: 0.7, decay: 0.008 },
    { tone: j(196), at: 0.036, gain: 0.72, decay: 0.034, bend: -180 },
    { tone: j(468), at: 0.036, gain: 0.34, decay: 0.017 },
    { tone: j(1180), at: 0.036, gain: 0.14, decay: 0.007 },
    { noise: "low", at: 0.038, gain: 0.34, decay: 0.05 },
  ]),
};

// Where each recording sits in keys.wav: [start, length] in seconds.
const SLICES = {
  down: [[0, 0.0527], [0.0547, 0.06], [0.1167, 0.053], [0.1717, 0.052], [0.2257, 0.0585], [0.2862, 0.0545], [0.3427, 0.058], [0.4027, 0.0565]],
  up: [[0.4612, 0.0521], [0.5153, 0.0568], [0.5741, 0.0512], [0.6273, 0.0475], [0.6768, 0.0581], [0.7369, 0.0545], [0.7934, 0.0402], [0.8356, 0.0529]],
  big: [[0.8905, 0.058], [0.9505, 0.0655], [1.018, 0.0715]],
};
let bytes = null;
let recording = null;
async function loadRecording() {
  if (recording || !bytes || !ctx) return;
  const b = bytes; bytes = null;
  try { recording = await ctx.decodeAudioData(b); } catch { /* the made sounds carry on */ }
}

/** Plays a sound, panned to where the key sits. */
export function keySound(name, el = null, gain = 1) {
  if (!soundOn()) return;
  try {
    if (!audio()) return;
    if (!recording) loadRecording();
    const real = recording && SLICES[name];
    const src = ctx.createBufferSource();
    let slice = null;
    if (real) {
      // Each key keeps its own recording, as it would on a real board.
      const key = el?.dataset?.key ?? "";
      slice = real[(key.charCodeAt(0) || Math.floor(Math.random() * 8)) % real.length];
      src.buffer = recording;
      src.playbackRate.value = 0.98 + Math.random() * 0.04;
    } else {
      if (!bank.has(name)) bank.set(name, Array.from({ length: 5 }, RECIPES[name]));
      const takes = bank.get(name);
      src.buffer = takes[Math.floor(Math.random() * takes.length)];
      src.playbackRate.value = 0.96 + Math.random() * 0.08;
      // A new cap seating is a firm real press with the snap underneath.
      if (recording && name === "snap") { gain *= 0.5; keySound("big", el, 1.15); }
      if (recording && name === "pull") keySound("up", el, 0.8);
    }
    const g = ctx.createGain(); g.gain.value = gain * (0.88 + Math.random() * 0.2);
    src.connect(g);
    let tail = g;
    if (el && ctx.createStereoPanner) {
      const r = el.getBoundingClientRect(); const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-0.6, Math.min(0.6, ((r.left + r.width / 2) / innerWidth - 0.5) * 1.1));
      g.connect(p); tail = p;
    }
    tail.connect(out);
    if (slice) src.start(0, slice[0], slice[1]); else src.start();
  } catch { /* no audio: the game plays on */ }
}

// ---------- Building the keys ----------
export function initKeys(keyboard, opts) {
  soundOn = opts.soundOn;
  keyboard.querySelectorAll(".kb-key").forEach((key) => {
    const legend = key.innerHTML;
    key.innerHTML = `<span class="switch-hole" aria-hidden="true"><i></i></span><span class="cap"><span class="cap-top">${legend}</span></span>`;
  });
  // Fetched once the page is quiet, decoded on the first touch anywhere (a
  // browser won't start audio before that).
  const fetchSounds = () => fetch("/sounds/keys.wav").then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { bytes = b; loadRecording(); }).catch(() => {});
  if ("requestIdleCallback" in window) requestIdleCallback(fetchSounds, { timeout: 2500 }); else setTimeout(fetchSounds, 800);
  addEventListener("pointerdown", () => {
    if (!soundOn() || !audio()) return;
    loadRecording();
    for (const name of ["down", "up", "big"]) if (!bank.has(name)) bank.set(name, Array.from({ length: 5 }, RECIPES[name]));
  }, { once: true });
}

/** Presses a key down and lets it back up, with both sounds. */
export function pressKey(el) {
  if (!el) return;
  const big = el.classList.contains("kb-wide");
  el.classList.add("pressing");
  keySound(big ? "big" : "down", el);
  clearTimeout(el._up);
  el._up = setTimeout(() => { el.classList.remove("pressing"); keySound("up", el, 0.7); }, 95);
}

// ---------- The glove ----------
const pending = new Set();
export const isSwapping = (key) => pending.has(key);
let pictures = null;
export function setHandPictures(p) { pictures = p; p && [p.open, p.pinch].forEach((src) => { new Image().src = src; }); }

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const MARKS = ["t-correct", "t-present", "t-absent"];
const paint = (el, status) => { el.classList.remove(...MARKS); if (status) el.classList.add(`t-${status}`); };

async function swapOne(el, status, layer) {
  const key = el.dataset.key;
  pending.add(key);
  const r = el.getBoundingClientRect();
  const W = Math.max(112, Math.min(150, r.width * 3.5));
  const x = r.left + r.width / 2; const y = r.top + r.height / 2;
  // The hand reaches up from below, a little to the side it's nearest.
  const side = x < innerWidth / 2 ? -1 : 1;
  const away = `translate(${side * 46}px, ${(window.gwHeight || innerHeight) - y + 40}px) rotate(${side * 16}deg)`;
  const grip = `translate(0px, 0px) rotate(${side * 4}deg)`;
  const lifted = `translate(${side * 4}px, -26px) rotate(${side * 9}deg)`;
  const rig = document.createElement("div");
  rig.className = "rig";
  rig.style.cssText = `left:${x - W / 2}px;top:${y - W * 0.16}px;width:${W}px;height:${W}px`;
  const cap = el.querySelector(".cap");
  const carry = document.createElement("span");
  carry.className = `kb-key rig-cap ${MARKS.find((m) => el.classList.contains(m)) ?? ""}`;
  carry.style.cssText = `width:${r.width}px;height:${r.height}px;left:${(W - r.width) / 2}px;top:${W * 0.16 - r.height / 2}px`;
  carry.append(cap.cloneNode(true));
  carry.style.visibility = "hidden";
  const glove = new Image(); glove.src = pictures.open; glove.alt = "";
  rig.append(carry, glove); layer.append(rig);
  const move = (frames, duration, easing) => rig.animate(frames.map((transform) => ({ transform })), { duration, easing, fill: "forwards" }).finished;

  try {
    await move([away, grip], 260, "cubic-bezier(.2,.9,.3,1)");
    glove.src = pictures.pinch;
    await wait(50);
    // Grab it, tug, and it comes free: the switch is bare for a moment.
    carry.style.visibility = ""; el.classList.add("bare");
    keySound("pull", el, 0.9);
    await move([grip, `translate(0,-5px) rotate(${side * -5}deg)`, lifted], 170, "cubic-bezier(.3,0,.2,1.3)");
    await move([lifted, away], 190, "cubic-bezier(.5,0,.9,.4)");
    paint(carry, status);
    await move([away, lifted], 230, "cubic-bezier(.2,.9,.3,1)");
    await move([lifted, grip], 90, "cubic-bezier(.6,0,1,.6)");
    keySound("snap", el);
    opts.haptic?.(14);
    paint(el, status); el.classList.remove("bare"); carry.remove();
    el.classList.add("seated"); setTimeout(() => el.classList.remove("seated"), 420);
    sparks(x, y, status, layer);
    glove.src = pictures.open;
    await move([grip, `translate(0,-8px) rotate(0deg)`, away], 280, "cubic-bezier(.4,0,.8,.5)");
  } finally {
    paint(el, status); el.classList.remove("bare"); pending.delete(key); rig.remove();
  }
}

function sparks(x, y, status, layer) {
  for (let i = 0; i < 7; i += 1) {
    const s = document.createElement("i"); s.className = `spark t-${status}`;
    s.style.cssText = `left:${x}px;top:${y}px`;
    layer.append(s);
    const a = (i / 7) * Math.PI * 2 + Math.random() * 0.5; const d = 26 + Math.random() * 18;
    s.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(0)`, opacity: 0 }],
      { duration: 420 + Math.random() * 160, easing: "cubic-bezier(.1,.7,.3,1)" }).finished.then(() => s.remove());
  }
}

const opts = { haptic: null };
export function onHaptic(fn) { opts.haptic = fn; }

/** Updates the keyboard's colours. `swap` sends the glove in for found letters. */
export function colourKeys(keyboard, map, { swap = false } = {}) {
  const layer = document.getElementById("hand-layer");
  const glove = swap && pictures && !reduceMotion.matches && !document.hidden;
  const jobs = [];
  keyboard.querySelectorAll(".kb-key").forEach((el) => {
    const key = el.dataset.key;
    if (!key || key.length !== 1 || pending.has(key)) return;
    const next = map[key];
    const had = MARKS.find((m) => el.classList.contains(m));
    if ((next ? `t-${next}` : undefined) === had) return;
    if (glove && (next === "correct" || next === "present")) jobs.push([el, next]);
    else {
      paint(el, next);
      if (swap && next === "absent") { el.classList.add("sinks"); setTimeout(() => el.classList.remove("sinks"), 360); }
    }
  });
  // Yellow first, then green, so it builds. They overlap: a quick pair of hands.
  jobs.sort((a, b) => (a[1] === "correct") - (b[1] === "correct"));
  const gap = jobs.length > 3 ? 190 : 270;
  jobs.forEach(([el, status], i) => {
    pending.add(el.dataset.key);
    setTimeout(() => swapOne(el, status, layer), i * gap);
  });
  return jobs.length ? (jobs.length - 1) * gap + 1250 : 0;
}

/** Everything you press feels like a switch: a click down and a click up. */
export function makeTactile() {
  const pressable = "button:not(.kb-key), .toggle-row, summary, a.chrome-btn, .streak-card";
  let held = null;
  document.addEventListener("pointerdown", (e) => {
    held = e.target.closest?.(pressable); if (!held || held.disabled) { held = null; return; }
    keySound(held.matches(".btn-primary, .toggle-row, .menu-row") ? "big" : "down", held, 0.75);
  }, { passive: true });
  for (const type of ["pointerup", "pointercancel"]) document.addEventListener(type, () => { if (held) keySound("up", held, 0.55); held = null; }, { passive: true });
}
