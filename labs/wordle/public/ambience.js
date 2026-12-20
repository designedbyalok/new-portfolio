// The quiet underneath everything: a breeze, birds and soft keys by day;
// crickets, the odd owl and slower, lower keys at night.
//
// It's played live rather than looped, so it never comes round to the same
// moment twice and there's nothing to download. Everything is in C, like the
// fanfare and the letters, so the game's own sounds land in tune on top.

const hz = (n) => 440 * 2 ** ((n - 69) / 12); // from a MIDI note number
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (l) => l[Math.floor(Math.random() * l.length)];

const MUSIC = {
  day: { bar: 8, chords: [[48, 55, 59, 62, 64], [45, 55, 59, 60, 64], [53, 57, 60, 64, 67], [55, 60, 62, 64, 69]], tune: [72, 74, 76, 79, 81, 84], attack: 0.02, ring: 4.2, level: 0.046, hold: 0.011 },
  night: { bar: 11.5, chords: [[53, 60, 64, 67], [45, 55, 60, 64], [48, 55, 59, 64], [52, 59, 62, 67]], tune: [67, 69, 72, 74, 76], attack: 0.07, ring: 6.5, level: 0.046, hold: 0.014 },
};
// How each bird sings: [start, length, from, to] as multiples of its own pitch.
const SONGS = [
  [[0, 0.09, 1, 1.35], [0.14, 0.1, 1.35, 1.1], [0.3, 0.16, 1.2, 1.5]],
  [[0, 0.07, 1.25, 1], [0.12, 0.07, 1.25, 1], [0.24, 0.07, 1.25, 1], [0.36, 0.07, 1.25, 1]],
  [[0, 0.28, 1, 0.94], [0.36, 0.34, 0.84, 0.8]],
  [[0, 0.06, 1, 1.2], [0.09, 0.06, 1.1, 1.3], [0.18, 0.06, 1.2, 1.4], [0.28, 0.2, 1.45, 1.1]],
];

/** Writes the soundscape into `out`, a stretch at a time. Works offline too. */
export class Soundscape {
  constructor(ctx, out) {
    this.ctx = ctx; const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
    // A soft, roomy echo puts everything a little way off.
    const rate = ctx.sampleRate; const n = Math.floor(rate * 2.6); const ir = ctx.createBuffer(2, n, rate);
    for (let c = 0; c < 2; c += 1) { const d = ir.getChannelData(c); let low = 0; for (let i = 0; i < n; i += 1) { const t = i / n; low += (Math.random() * 2 - 1 - low) * (0.5 - t * 0.42); d[i] = low * (1 - t) ** 3.2 * Math.min(1, i / 400); } }
    const room = ctx.createConvolver(); room.buffer = ir; room.connect(gain(0.9, out));
    // Old tape: no sharp edges, and a slow waver in pitch.
    this.waver = ctx.createGain(); this.waver.gain.value = 5; const wob = ctx.createOscillator(); wob.frequency.value = 0.42; wob.connect(this.waver); wob.start();
    const hiss = ctx.createBuffer(2, rate * 7, rate); for (let c = 0; c < 2; c += 1) { const d = hiss.getChannelData(c); const m = d.length; const f = rate; for (let i = 0; i < m; i += 1) d[i] = Math.random() * 2 - 1; for (let i = 0; i < f; i += 1) { const t = i / f; d[i] = d[i] * Math.sqrt(t) + d[m - f + i] * Math.sqrt(1 - t); } }
    this.sides = {};
    for (const name of ["day", "night"]) {
      const bus = gain(0, out); const send = gain(0, room);
      const tape = ctx.createBiquadFilter(); tape.type = "lowpass"; tape.frequency.value = name === "day" ? 2300 : 1500; tape.Q.value = 0.3; tape.connect(bus); const te = gain(0.5, send); tape.connect(te);
      const far = gain(0.45, bus); const fe = gain(0.9, send); // birds and crickets: more echo than voice
      const wild = ctx.createGain(); wild.connect(far); wild.connect(fe);
      const wind = (type, f, q, v) => { const s = ctx.createBufferSource(); s.buffer = hiss; s.loop = true; s.loopEnd = 6; const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = gain(v * 0.5, bus); s.connect(b); b.connect(g); s.start(0, Math.random() * 5); return { b, g, v, f }; };
      const air = name === "day" ? [wind("bandpass", 480, 0.5, 0.085), wind("bandpass", 2800, 0.4, 0.016)] : [wind("bandpass", 300, 0.55, 0.085), wind("bandpass", 2000, 0.4, 0.006)];
      this.sides[name] = { name, bus, send, tape, wild, air, on: false, next: null, step: 0, last: 2 };
    }
  }
  /** Fade to one side over `secs`. */
  face(dark, at, secs = 3) {
    for (const s of Object.values(this.sides)) { const on = (s.name === "night") === dark; if (on && !s.on) s.next = null; s.on = on; for (const g of [s.bus.gain, s.send.gain]) { g.cancelScheduledValues(at); g.setTargetAtTime(on ? 1 : 0, at, secs / 3); } }
  }
  key(side, note, at, level, ring, attack) {
    const { ctx } = this; const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(level, at + attack); g.gain.setTargetAtTime(0.0001, at + attack, ring / 4); g.connect(side.tape);
    for (const [k, v, type] of [[1, 0.8, "sine"], [1, 0.2, "triangle"], [2, 0.12, "sine"]]) { const o = ctx.createOscillator(); const q = ctx.createGain(); o.type = type; o.frequency.value = hz(note) * k; o.detune.value = rnd(-3, 3); this.waver.connect(o.detune); q.gain.setValueAtTime(v, at); if (k === 2) q.gain.setTargetAtTime(0.0001, at, 0.35); o.connect(q); q.connect(g); o.start(at); o.stop(at + ring * 1.3); o.onended = () => { this.waver.disconnect(o.detune); q.disconnect(); if (k === 2) g.disconnect(); }; }
  }
  /** A held chord that breathes in and out beneath the keys, overlapping the next one. */
  hold(side, notes, at, len, level) {
    const { ctx } = this; const g = ctx.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(level, at + len * 0.4); g.gain.setValueAtTime(level, at + len * 0.75); g.gain.linearRampToValueAtTime(0, at + len * 1.4); g.connect(side.tape);
    for (const n of notes) for (const c of [-5, 5]) { const o = ctx.createOscillator(); o.type = "triangle"; o.frequency.value = hz(n); o.detune.value = c; this.waver.connect(o.detune); o.connect(g); o.start(at); o.stop(at + len * 1.4); o.onended = () => this.waver.disconnect(o.detune); }
  }
  bird(side, at, level) {
    const { ctx } = this; const p = ctx.createStereoPanner(); p.pan.value = rnd(-0.85, 0.85); p.connect(side.wild); const song = pick(SONGS); const f = (song.length === 2 ? rnd(1500, 1900) : rnd(2300, 3300)); const far = rnd(0.35, 1) * level; const times = song.length === 2 ? 1 : pick([1, 1, 2, 3]); let end = at;
    for (let r = 0; r < times; r += 1) for (const [t, len, a, b] of song) { const s = at + r * rnd(0.62, 0.7) + t; const o = ctx.createOscillator(); const g = ctx.createGain(); o.frequency.setValueAtTime(f * a, s); o.frequency.exponentialRampToValueAtTime(f * b, s + len); g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(far, s + len * 0.35); g.gain.linearRampToValueAtTime(0.0001, s + len); o.connect(g); g.connect(p); o.start(s); o.stop(s + len + 0.01); end = Math.max(end, s + len); }
    return end;
  }
  cricket(side, c, at, level) {
    const { ctx } = this; const o = ctx.createOscillator(); const g = ctx.createGain(); const p = ctx.createStereoPanner(); p.pan.value = c.pan; o.frequency.value = c.f; g.gain.setValueAtTime(0, at);
    for (let i = 0; i < c.n; i += 1) { const s = at + i * 0.042; g.gain.linearRampToValueAtTime(level * c.v * (0.6 + i * 0.13), s + 0.012); g.gain.linearRampToValueAtTime(0, s + 0.034); g.gain.setValueAtTime(0, s + 0.042); }
    o.connect(g); g.connect(p); p.connect(side.wild); o.start(at); o.stop(at + c.n * 0.042 + 0.02);
  }
  owl(side, at) {
    const { ctx } = this; const p = ctx.createStereoPanner(); p.pan.value = rnd(-0.7, 0.7); p.connect(side.wild);
    for (const [t, len, v] of [[0, 0.28, 0.6], [0.5, 0.2, 0.45], [0.78, 0.75, 1]]) { const s = at + t; const o = ctx.createOscillator(); const g = ctx.createGain(); o.frequency.setValueAtTime(375, s); o.frequency.linearRampToValueAtTime(350, s + len); g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(0.055 * v, s + len * 0.3); g.gain.linearRampToValueAtTime(0.0001, s + len); o.connect(g); g.connect(p); o.start(s); o.stop(s + len + 0.01); }
  }
  /** Schedule everything up to `until`. While you're thinking (`hush`), less happens. */
  fill(now, until, hush = false) {
    for (const s of Object.values(this.sides)) {
      if (!s.on) continue; const M = MUSIC[s.name];
      if (!s.next || s.next.bar < now - 2) s.next = { bar: now + 0.4, gust: now, bird: now + rnd(0.8, 2), owl: now + rnd(9, 16), crickets: [{ f: 3900, pan: -0.6, n: 4, v: 1, gap: 0.62 }, { f: 4180, pan: 0.65, n: 3, v: 0.7, gap: 0.78 }, { f: 3620, pan: 0.1, n: 5, v: 0.45, gap: 1.05 }].map((c) => ({ ...c, at: now + rnd(0.3, 2), left: 6 })) };
      const t = s.next;
      while (t.gust < until) { const k = rnd(0.45, 1); const len = rnd(2.5, 5.5); for (const a of s.air) { a.g.gain.setTargetAtTime(a.v * k, t.gust, len / 2.5); a.b.frequency.setTargetAtTime(a.f * (0.75 + k * 0.5), t.gust, len / 2.5); } t.gust += len; }
      while (t.bar < until) {
        const chord = M.chords[s.step % 4]; chord.forEach((n, i) => this.key(s, n, t.bar + i * rnd(0.05, 0.11), M.level * (i ? 0.62 : 0.85) * rnd(0.85, 1), M.ring * 1.25, M.attack));
        const len = M.bar * (hush ? 1.25 : 1); this.hold(s, chord.slice(1), t.bar, len, M.hold);
        // A few notes wander up and down by small steps, and sometimes none do.
        const notes = hush ? pick([0, 0, 1]) : pick(s.name === "day" ? [1, 2, 3, 4] : [0, 1, 2, 2]); let when = t.bar + (M.bar / 8) * pick([2, 3]);
        for (let i = 0; i < notes; i += 1) { s.last = Math.max(0, Math.min(M.tune.length - 1, s.last + pick([-2, -1, -1, 1, 1, 2]))); this.key(s, M.tune[s.last], when, M.level * rnd(0.5, 0.75), M.ring * 0.75, M.attack); when += (M.bar / 8) * pick([1, 1, 1.5, 2]); }
        s.step += 1; t.bar += len;
      }
      if (s.name === "day") while (t.bird < until) { const end = this.bird(s, t.bird, hush ? 0.06 : 0.085); t.bird = end + (hush ? rnd(7, 15) : rnd(1.4, 5)); }
      else {
        for (const c of t.crickets) while (c.at < until) { this.cricket(s, c, c.at, hush ? 0.034 : 0.05); c.left -= 1; c.at += c.gap * rnd(0.96, 1.05); if (c.left <= 0) { c.left = Math.round(rnd(4, 10)); c.at += rnd(0.8, hush ? 5 : 2.6); } }
        while (t.owl < until) { if (!hush) this.owl(s, t.owl); t.owl += rnd(22, 45); }
      }
    }
  }
}

// ---------- In the game ----------
const HUSHED = 0.6; const AHEAD = 1.6;
/** Slider (0 to 100) to loudness, curved so each step sounds about as big as the last. */
const loudness = (v) => 1.25 * (v / 100) ** 1.6;
let scape = null; let ctx = null; let master = null; let get = null; let side = null; let quietUntil = 0; let timer = 0; let sleep = 0;

/** `getState` says {on, volume, dark, hush, low} and `getCtx` gives the shared audio. */
export function init(getState, getCtx) {
  get = { state: getState, ctx: getCtx };
  // Browsers only allow sound after a first tap or key press.
  const events = ["pointerup", "click", "keydown"]; const begin = () => { if (!get.state().on) return; start(); if (ctx?.state === "running") events.forEach((e) => removeEventListener(e, begin, true)); else ctx?.resume?.().then(() => events.forEach((e) => removeEventListener(e, begin, true)), () => {}); };
  events.forEach((e) => addEventListener(e, begin, { capture: true, passive: true }));
  document.addEventListener("visibilitychange", () => { if (!ctx) return; if (document.hidden) { clearInterval(timer); timer = 0; aim = -1; if (master) fade(0, 0.15); clearTimeout(sleep); sleep = setTimeout(() => { if (document.hidden) ctx.suspend(); }, 700); } else { clearTimeout(sleep); if (get.state().on) { ctx.resume(); start(); } } });
}
const fade = (v, tc) => { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(v, ctx.currentTime, tc); };
function start() {
  if (timer || document.hidden) return;
  if (!scape) { ctx = get.ctx(); if (!ctx) return; try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch { /* older browsers */ } master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination); scape = new Soundscape(ctx, master); }
  timer = setInterval(() => tick(), 350); tick();
}
let aim = -1;
function tick(quick = false) {
  const s = get.state(); const now = ctx.currentTime;
  if (!s.on) { if (aim !== 0) { aim = 0; fade(0, 0.35); } clearInterval(timer); timer = 0; aim = -1; return; }
  if (ctx.state !== "running") return;
  if (side !== s.dark) { scape.face(s.dark, now, side === null ? 0.1 : 4); side = s.dark; }
  const want = loudness(s.volume) * (s.low ? 0.35 : s.hush ? HUSHED : 1) * (now < quietUntil ? 0.25 : 1);
  if (want !== aim) { fade(want, quick ? 0.06 : aim < 0 ? 1.3 : want < aim ? 0.35 : 1.4); aim = want; }
  scape.fill(now, now + AHEAD, s.hush);
}
/** A setting changed: start, stop or follow the slider now. */
export function refresh() { if (!get) return; if (!get.state().on) { if (timer) tick(); } else if (timer) tick(true); else start(); }
/** Step back for a moment so a big sound can have the room. */
export function duck(seconds) { if (!ctx || !timer) return; quietUntil = ctx.currentTime + seconds; tick(); }
