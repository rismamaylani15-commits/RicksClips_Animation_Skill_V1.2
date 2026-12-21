// Sound effects synthesised from the performance's animation events (no samples, no licence
// questions): every footstep, grab, clunk, thunk, whoosh, clatter, boom, gulp, thud and phew is placed
// at the exact sample of its event time, so picture and sound cannot drift.
import fs from 'node:fs';
const SR = 48000;
let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
function lp(x, a) { let y = 0; return x.map((v) => (y += a * (v - y))); }
function tone(dur, f0, f1, decay, amp = 1) { const n = Math.round(dur * SR), o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const u = i / n; ph += (2 * Math.PI * (f0 + (f1 - f0) * u)) / SR; o[i] = Math.sin(ph) * Math.exp(-i / SR / decay) * amp; } return o; }
function noise(dur, decay, cut, amp = 1, attack = 0.002) { const n = Math.round(dur * SR); const raw = Array.from({ length: n }, () => rnd()); const f = lp(raw, cut); return Float32Array.from(f, (v, i) => v * amp * Math.min(1, i / SR / attack) * Math.exp(-i / SR / decay)); }
const mix = (...xs) => { const n = Math.max(...xs.map((x) => x.length)); const o = new Float32Array(n); for (const x of xs) for (let i = 0; i < x.length; i++) o[i] += x[i]; return o; };
const SFX = {
  step: (e) => mix(noise(0.09, 0.025, 0.08, e.gait === 'run' ? 0.5 : 0.38), tone(0.08, 140, 90, 0.025, 0.25)),
  land: () => mix(noise(0.18, 0.05, 0.06, 0.8), tone(0.2, 110, 60, 0.06, 0.6)),
  grab: () => mix(noise(0.07, 0.02, 0.25, 0.25), tone(0.06, 300, 220, 0.02, 0.15)),
  clunk: () => mix(tone(0.5, 420, 400, 0.12, 0.35), tone(0.5, 1130, 1120, 0.08, 0.2), tone(0.5, 2310, 2300, 0.05, 0.12), noise(0.06, 0.02, 0.3, 0.3)),
  thunk: () => mix(noise(0.12, 0.03, 0.12, 0.6), tone(0.15, 180, 120, 0.04, 0.5)),
  whoosh: () => { const n = noise(0.45, 0.2, 0.2, 0.35, 0.15); return n; },
  clatter: () => mix(...[0, 0.11, 0.19, 0.25].map((d, k) => { const x = new Float32Array(Math.round((d + 0.12) * SR)); const s = mix(noise(0.1, 0.02, 0.25, 0.5 / (k + 1)), tone(0.1, 900 - k * 80, 700, 0.02, 0.3 / (k + 1))); x.set(s, Math.round(d * SR)); return x; })),
  boom: () => mix(noise(2.2, 0.45, 0.035, 1.3, 0.004), tone(2.0, 70, 32, 0.5, 0.9), noise(0.3, 0.06, 0.5, 0.6)),
  gulp: () => tone(0.16, 180, 420, 0.06, 0.45),
  thud: () => mix(noise(0.2, 0.05, 0.05, 0.9), tone(0.25, 95, 55, 0.08, 0.7), tone(0.3, 240, 230, 0.1, 0.15)),
  phew: () => noise(0.7, 0.35, 0.18, 0.28, 0.08),
};
export function writeSoundtrack(S, file, { duration, from = 0 }) {
  const n = Math.round(duration * SR), out = new Float32Array(n);
  // sea wash ambience
  let y = 0; for (let i = 0; i < n; i++) { y += 0.004 * (rnd() - y); out[i] = y * 1.6 * (0.6 + 0.4 * Math.sin((i / SR) * 0.9)); }
  const placed = [];
  for (const e of S.events) {
    const f = SFX[e.name]; if (!f) continue;
    const s = f(e), at = Math.round((e.t - from) * SR);
    if (at < 0) continue;
    for (let i = 0; i < s.length && at + i < n; i++) out[at + i] += s[i];
    placed.push({ name: e.name, t: e.t, sample: at });
  }
  let peak = 0; for (const v of out) peak = Math.max(peak, Math.abs(v));
  const g = 0.89 / (peak || 1);
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, out[i] * g)) * 32767), 44 + i * 2);
  fs.writeFileSync(file, buf);
  fs.writeFileSync(file.replace(/\.wav$/, '_events.json'), JSON.stringify(placed));
  return placed;
}
