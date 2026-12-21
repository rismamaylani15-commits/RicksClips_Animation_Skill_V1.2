// Footstep track from the foot-contact events (frame-exact), plus a quiet wind bed. Deterministic (seeded noise).
// Written as 48 kHz 16-bit stereo WAV; FFmpeg encodes it to AAC when it builds the MP4.
import fs from 'node:fs';

export function footstepWav(file, { events, fps, seconds, rate = 48000, gain = 0.8, wind = 0.03, seed = 7 }) {
  const N = Math.round(seconds * rate), L = new Float32Array(N), R = new Float32Array(N);
  let s = seed >>> 0; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
  // wind: brown noise, slowly swelling
  let b = 0;
  for (let i = 0; i < N; i++) { b = 0.995 * b + 0.02 * rnd(); const sw = 0.6 + 0.4 * Math.sin((2 * Math.PI * i) / rate / 5.3); L[i] += wind * b * sw; R[i] += wind * b * (1.2 - sw); }
  // step: low thump (pitch falls 70 -> 45 Hz, 180 ms) + short dull scuff (low-passed noise, 40 ms). Far-side feet quieter.
  for (const e of events) {
    const at = Math.round((e.frame / fps) * rate), amp = gain * (e.far ? 0.45 : 1), pan = e.far ? 0.1 : -0.1;
    let lp = 0, ph = 0;
    for (let k = 0; k < 0.25 * rate && at + k < N; k++) {
      const t = k / rate; ph += (2 * Math.PI * (45 + 25 * Math.exp(-t / 0.05))) / rate;
      lp += 0.08 * (rnd() - lp);
      const v = amp * (Math.sin(ph) * Math.exp(-t / 0.06) * Math.min(1, t / 0.002) + 0.6 * lp * Math.exp(-t / 0.015));
      L[at + k] += v * (1 - pan); R[at + k] += v * (1 + pan);
    }
  }
  const buf = Buffer.alloc(44 + N * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), 46 + i * 4); }
  fs.writeFileSync(file, buf);
  return file;
}
