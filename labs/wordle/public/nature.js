// What you hear when you tap the sun or the moon. Both are made here, so
// there's nothing to download, and both end when the sky has finished turning.
const ready = new Map();
export const TURN_MS = 3600;
const SECONDS = TURN_MS / 1000 + 0.4;

const note = (ac, to, f, at, len, gain, { type = "sine", attack = 0.01, bend = 1, pan = 0 } = {}) => {
  const o = ac.createOscillator(); const g = ac.createGain(); const p = ac.createStereoPanner(); o.type = type; p.pan.value = pan;
  o.frequency.setValueAtTime(f, at); if (bend !== 1) o.frequency.exponentialRampToValueAtTime(f * bend, at + len);
  g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(gain, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(g); g.connect(p); p.connect(to); o.start(at); o.stop(at + len + 0.02);
};
/** Soft held chord whose brightness follows `sweep` (Hz over the length). */
function pad(ac, to, freqs, at, len, gain, sweep, peak) {
  const f = ac.createBiquadFilter(); f.type = "lowpass"; f.Q.value = 0.6; f.frequency.setValueAtTime(sweep[0], at); f.frequency.exponentialRampToValueAtTime(sweep[1], at + len * 0.75);
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(gain, at + len * peak); g.gain.linearRampToValueAtTime(0.0001, at + len); f.connect(g); g.connect(to);
  for (const hz of freqs) for (const cents of [-7, 6]) { const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz; o.detune.value = cents; const q = ac.createGain(); q.gain.value = 1 / freqs.length; o.connect(q); q.connect(f); o.start(at); o.stop(at + len); }
}
const strum = (ac, to, f, at, gain, pan) => { note(ac, to, f, at, 1.5, gain, { type: "triangle", attack: 0.004, pan }); note(ac, to, f * 2, at, 0.8, gain * 0.35, { attack: 0.004, pan }); };

function sunrise(ac, out) {
  pad(ac, out, [130.8, 196, 261.6, 329.6, 392], 0, SECONDS, 0.34, [260, 3200], 0.68);
  [261.6, 329.6, 392, 493.9, 587.3, 659.3, 784, 1046.5].forEach((f, i) => strum(ac, out, f, 0.35 + i * 0.2 + i * i * 0.006, 0.07 + i * 0.011, (i % 2 ? 1 : -1) * 0.35));
  [1046.5, 1318.5, 1568].forEach((f, i) => strum(ac, out, f, 2.5 + i * 0.05, 0.09, (i - 1) * 0.4));
  // Two birds wake up: one whistles, the other answers.
  const tweet = (at, f, steps, pan, k) => steps.forEach(([d, up, len]) => note(ac, out, f * up[0], at + d, len, k, { attack: len * 0.25, bend: up[1] / up[0], pan }));
  const call = [[0, [1, 1.5], 0.08], [0.11, [1.5, 1.1], 0.09], [0.24, [1.1, 1.6], 0.07], [0.34, [1.6, 1.25], 0.12]];
  const reply = [[0, [1.3, 1], 0.07], [0.09, [1.3, 1], 0.07], [0.18, [1.3, 1], 0.07], [0.29, [0.95, 1.45], 0.14]];
  tweet(0.95, 2500, call, -0.55, 0.1); tweet(1.55, 3050, reply, 0.6, 0.085); tweet(2.15, 2600, call, -0.5, 0.1); tweet(2.75, 3150, reply, 0.65, 0.08); tweet(3.1, 2500, call.slice(0, 2), -0.5, 0.06);
}

function nightfall(ac, out) {
  pad(ac, out, [110, 164.8, 220, 261.6, 329.6], 0, SECONDS * 0.7, 0.16, [1500, 240], 0.22);
  [784, 659.3, 523.3, 440, 392, 329.6].forEach((f, i) => strum(ac, out, f, 0.1 + i * 0.24, 0.06 - i * 0.006, (i % 2 ? 1 : -1) * 0.3));
  // Crickets: each chirp is a few quick pulses of one very high note.
  const cricket = (f, from, gap, pulses, pan, k) => {
    for (let t = from; t < SECONDS - 0.35; t += gap) { const fade = Math.min(1, (t - from) / 0.7 + 0.25) * Math.min(1, (SECONDS - 0.2 - t) / 0.8); for (let i = 0; i < pulses; i += 1) { note(ac, out, f, t + i * 0.034, 0.028, k * fade * (0.6 + i * 0.12), { attack: 0.008, pan }); note(ac, out, f * 2.01, t + i * 0.034, 0.022, k * fade * 0.1, { attack: 0.006, pan }); } }
  };
  cricket(4350, 0.55, 0.43, 4, -0.5, 0.2); cricket(4720, 1.0, 0.52, 3, 0.6, 0.15); cricket(3980, 1.7, 0.61, 5, 0.1, 0.1);
}

export function prepare(dark) {
  if (!ready.has(dark)) {
    const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!Off) return Promise.resolve(null);
    const ac = new Off(2, Math.ceil(44100 * SECONDS), 44100); const out = ac.createGain(); out.gain.setValueAtTime(1, SECONDS - 0.5); out.gain.linearRampToValueAtTime(0, SECONDS); out.connect(ac.destination);
    (dark ? nightfall : sunrise)(ac, out);
    ready.set(dark, ac.startRendering().then((b) => { let p = 0; for (let c = 0; c < 2; c += 1) for (const v of b.getChannelData(c)) p = Math.max(p, Math.abs(v)); const k = 0.8 / (p || 1); for (let c = 0; c < 2; c += 1) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i += 1) d[i] *= k; } return b; }).catch(() => null));
  }
  return ready.get(dark);
}
/** Plays nothing when `ctx` is null (sound is off). */
export async function play(ctx, dark, volume = 0.5) {
  if (!ctx) return; const b = await prepare(dark); if (!b) return;
  const s = ctx.createBufferSource(); const g = ctx.createGain(); g.gain.value = volume; s.buffer = b; s.connect(g); g.connect(ctx.destination); s.start();
}
