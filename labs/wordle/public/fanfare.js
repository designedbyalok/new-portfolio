// The winning sound: a short victory fanfare in C major, played by instruments
// built here (brass, bells, timpani, cymbal, a little crowd and Hunch himself).
// It's rendered once into a buffer, so playing it costs nothing on a phone.

const NOTE = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const hz = (n) => { const m = /^([A-G]b?)(\d)$/.exec(n); return 440 * 2 ** ((NOTE[m[1]] + (Number(m[2]) - 4) * 12 - 9) / 12); };

/** Notes for the hops across a word: each step climbs toward the fanfare's C. */
export const CLIMB = ["C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6"].map(hz);
export const CHIME = ["C6", "E6", "G6"].map(hz);

function score(ac, out, { grand, mine }) {
  const noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i += 1) nd[i] = Math.random() * 2 - 1;
  // A small hall, so it sounds like an event and not a phone.
  const hall = ac.createConvolver(); const ir = ac.createBuffer(2, ac.sampleRate * 1.7, ac.sampleRate);
  for (let c = 0; c < 2; c += 1) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2; }
  hall.buffer = ir; const wet = ac.createGain(); wet.gain.value = 0.2; hall.connect(wet); wet.connect(out);
  const bus = (pan = 0, send = 1) => { const g = ac.createGain(); const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(out); if (send) { const s = ac.createGain(); s.gain.value = send; p.connect(s); s.connect(hall); } return g; };
  const env = (param, t, a, peak, hold, rel, floor = 0.0001) => { param.setValueAtTime(floor, t); param.linearRampToValueAtTime(peak, t + a); param.setValueAtTime(peak, t + a + hold); param.exponentialRampToValueAtTime(floor, t + a + hold + rel); };

  /** Trumpets and horns: three slightly different saws, brightening as they speak. */
  const brass = (n, t, len, vol, pan = 0) => {
    const f = hz(n); const g = bus(pan); const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 0.8; lp.connect(g);
    lp.frequency.setValueAtTime(f * 1.4, t); lp.frequency.linearRampToValueAtTime(Math.min(9000, f * 6.5), t + 0.05); lp.frequency.exponentialRampToValueAtTime(f * 3.2, t + Math.max(0.12, len));
    env(g.gain, t, 0.018, vol, Math.max(0.02, len - 0.05), len > 0.6 ? 0.7 : 0.11);
    for (const cents of [-7, 0, 6]) { const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.detune.setValueAtTime(cents - 40, t); o.detune.linearRampToValueAtTime(cents, t + 0.03); if (len > 0.6) { const v = ac.createOscillator(); const vg = ac.createGain(); v.frequency.value = 5.4; vg.gain.setValueAtTime(0, t + 0.3); vg.gain.linearRampToValueAtTime(9, t + 0.7); v.connect(vg); vg.connect(o.detune); v.start(t); v.stop(t + len + 1); } const m = ac.createGain(); m.gain.value = 0.33; o.connect(m); m.connect(lp); o.start(t); o.stop(t + len + 0.9); }
  };
  /** Glockenspiel: a pure tone with the ringing overtones of struck metal. */
  const bell = (n, t, vol, pan = 0, ring = 1.3) => { const f = hz(n); for (const [k, v, d] of [[1, 1, 1], [2.76, 0.36, 0.42], [5.4, 0.16, 0.2]]) { if (f * k > 16000) continue; const g = bus(pan, 1.2); env(g.gain, t, 0.002, vol * v, 0, ring * d); const o = ac.createOscillator(); o.frequency.value = f * k; o.connect(g); o.start(t); o.stop(t + ring * d + 0.1); } };
  const bass = (n, t, len, vol) => { const g = bus(0, 0.2); env(g.gain, t, 0.008, vol, len * 0.7, 0.25); for (const [type, k, v] of [["triangle", 1, 1], ["sine", 0.5, 0.5]]) { const o = ac.createOscillator(); o.type = type; o.frequency.value = hz(n) * k; const m = ac.createGain(); m.gain.value = v; o.connect(m); m.connect(g); o.start(t); o.stop(t + len + 0.5); } };
  const timpani = (n, t, vol) => { const f = hz(n); const g = bus(0, 0.7); env(g.gain, t, 0.003, vol, 0.02, 0.75); const o = ac.createOscillator(); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.07); o.connect(g); o.start(t); o.stop(t + 0.95); hiss(t, 0.05, vol * 0.35, "lowpass", 900); };
  function hiss(t, len, vol, type, f, { to, q = 0.7, attack = 0.002, pan = 0, send = 0.5 } = {}) { const s = ac.createBufferSource(); s.buffer = noise; const b = ac.createBiquadFilter(); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + len); const g = bus(pan, send); env(g.gain, t, attack, vol, 0, Math.max(0.02, len - attack)); s.connect(b); b.connect(g); s.start(t, Math.random() * 0.9); s.stop(t + len + 0.1); }
  /** Applause: hundreds of separate claps, thick at first, then thinning out. */
  const applause = (t, len, vol) => { for (let i = 0; i < 230; i += 1) { const u = Math.random() ** 1.5; const at = t + u * len; hiss(at, 0.02 + Math.random() * 0.018, vol * (1 - u * 0.75) * (0.5 + Math.random() * 0.6), "bandpass", 900 + Math.random() * 1500, { q: 1.3, pan: Math.random() * 1.6 - 0.8, send: 0.8 }); } };
  /** Hunch: "yaaay!" A buzzy little voice whose mouth opens and then smiles. */
  const yay = (t, pitch, vol, pan) => { const g = bus(pan, 0.5); env(g.gain, t, 0.05, vol, 0.34, 0.3); const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(pitch * 0.8, t); o.frequency.exponentialRampToValueAtTime(pitch * 1.22, t + 0.16); o.frequency.exponentialRampToValueAtTime(pitch * 0.92, t + 0.68); for (const [a, b, c, v] of [[420, 780, 480, 1], [2300, 1750, 2500, 0.65], [3100, 2900, 3300, 0.28]]) { const f = ac.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 7; f.frequency.setValueAtTime(a, t); f.frequency.linearRampToValueAtTime(b, t + 0.13); f.frequency.linearRampToValueAtTime(c, t + 0.5); const m = ac.createGain(); m.gain.value = v * 2.4; o.connect(f); f.connect(m); m.connect(g); } o.start(t); o.stop(t + 0.8); };
  const chord = (notes, t, len, vol) => notes.forEach((n, i) => brass(n, t, len, vol / Math.sqrt(notes.length), (i / (notes.length - 1) - 0.5) * 0.9));

  if (!mine) {
    // Someone else got it: warm and friendly, without stealing their moment.
    chord(["G3", "D4", "G4", "B4"], 0.02, 0.16, 0.2); bass("G2", 0.02, 0.18, 0.26);
    chord(["C4", "E4", "G4", "C5"], 0.26, 0.7, 0.22); bass("C2", 0.26, 0.6, 0.32);
    ["C6", "E6", "G6"].forEach((n, i) => bell(n, 0.3 + i * 0.085, 0.1, i * 0.3 - 0.3)); applause(0.34, 1.2, 0.6);
    return;
  }
  // Up the stairs…
  ["G4", "C5", "E5", "G5"].forEach((n, i) => { bell(n, i * 0.062, 0.1, -0.3 + i * 0.2, 0.5); brass(n, i * 0.062, 0.06, 0.12); });
  hiss(0, 0.3, 0.1, "highpass", 1800, { to: 6500, attack: 0.26 });
  // …ta-ta, TA, TA…
  chord(["C4", "G4", "C5", "E5"], 0.28, 0.1, 0.3); bass("C2", 0.28, 0.11, 0.42); timpani("C2", 0.28, 0.34);
  chord(["C4", "G4", "C5", "E5"], 0.44, 0.1, 0.3); bass("C2", 0.44, 0.11, 0.4);
  chord(["Ab3", "Eb4", "Ab4", "C5", "Eb5"], 0.62, 0.2, 0.36); bass("Ab1", 0.62, 0.22, 0.46); timpani("Ab2", 0.62, 0.36);
  chord(["Bb3", "F4", "Bb4", "D5", "F5"], 0.88, 0.2, 0.39); bass("Bb1", 0.88, 0.22, 0.48); timpani("Bb2", 0.88, 0.4);
  hiss(0.86, 0.3, 0.12, "highpass", 2500, { to: 8000, attack: 0.27 });
  // …DAAAA!
  const T = 1.15;
  chord(["C4", "E4", "G4", "C5", "E5", "G5"], T, 1.25, 0.46); brass("C6", T, 1.2, 0.1, 0.1);
  bass("C2", T, 1.2, 0.55); timpani("C2", T, 0.62); timpani("C2", T + 0.2, 0.3); timpani("C2", T + 0.36, 0.36);
  hiss(T, 1.9, 0.2, "highpass", 4200, { send: 0.9 }); hiss(T, 0.7, 0.1, "bandpass", 7800, { q: 0.5 });
  ["C6", "E6", "G6", "C7", "G6", "C7", "E7"].forEach((n, i) => bell(n, T + 0.1 + i * 0.075, 0.12 - i * 0.008, Math.sin(i * 1.7) * 0.6));
  if (grand) ["G6", "A6", "B6", "C7", "D7", "E7", "G7"].forEach((n, i) => bell(n, T + 0.78 + i * 0.05, 0.075, i / 3 - 1, 0.9));
  yay(T + 0.07, 430, 0.17, 0); yay(T + 0.12, 560, 0.09, -0.5); yay(T + 0.1, 350, 0.09, 0.5);
  applause(T + 0.05, grand ? 2.6 : 2.1, 1.15);
}

const ready = new Map();
/** Renders one version ahead of time. mine: your win. grand: an extra flourish. */
export function prepare(kind = "win") {
  if (!ready.has(kind)) {
    const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!Off) return Promise.resolve(null);
    const long = kind === "other" ? 2 : 4.2; const ac = new Off(2, 44100 * long, 44100);
    const out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 3.2; out.attack.value = 0.004; out.release.value = 0.16;
    const trim = ac.createGain(); trim.gain.value = 0.95; trim.gain.setValueAtTime(0.95, long - 0.4); trim.gain.linearRampToValueAtTime(0, long); out.connect(trim); trim.connect(ac.destination);
    score(ac, out, { mine: kind !== "other", grand: kind === "grand" });
    ready.set(kind, ac.startRendering().then((b) => { let p = 0; for (let c = 0; c < 2; c += 1) for (const v of b.getChannelData(c)) p = Math.max(p, Math.abs(v)); const k = 0.89 / (p || 1); for (let c = 0; c < 2; c += 1) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i += 1) d[i] *= k; } return b; }).catch(() => null));
  }
  return ready.get(kind);
}
/** Plays it through the game's audio. */
export async function play(ctx, kind = "win", volume = 0.55) {
  const buffer = await prepare(kind); if (!ctx || !buffer) return;
  const src = ctx.createBufferSource(); src.buffer = buffer; const g = ctx.createGain(); g.gain.value = volume; src.connect(g); g.connect(ctx.destination); src.start();
}
