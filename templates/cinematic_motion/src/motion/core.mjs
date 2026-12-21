// Small motion toolkit: easing curves (with anticipation and overshoot), keyframe channels,
// damped springs (overlap, drag, follow-through) and a zero-lag smoothing filter.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, u) => a + (b - a) * u;
export const smooth = (u) => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
const C1 = 1.70158;
export const EASE = {
  lin: (u) => u,
  io: smooth,
  in: (u) => u * u * u,
  out: (u) => 1 - (1 - u) ** 3,
  sin: (u) => 0.5 - 0.5 * Math.cos(Math.PI * u),
  /** overshoot then settle (follow-through) */
  back: (u) => { const c = C1 * 1.2, v = u - 1; return 1 + (c + 1) * v ** 3 + c * v ** 2; },
  /** pull back first (anticipation), then go */
  antic: (u) => { const c = C1; return (c + 1) * u ** 3 - c * u ** 2; },
  /** anticipation in, overshoot out */
  anticback: (u) => { const c = C1 * 1.1 * 1.525; return u < 0.5 ? ((2 * u) ** 2 * ((c + 1) * 2 * u - c)) / 2 : ((2 * u - 2) ** 2 * ((c + 1) * (u * 2 - 2) + c) + 2) / 2; },
  /** springy settle (landing, recoil) */
  elastic: (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6.5 * u) * Math.cos(u * Math.PI * 3.2)),
  /** body turn: eased, a touch of wind-up and settle (the head leads via look-at) */
  turn: (u) => smooth(u) - 0.05 * Math.sin(Math.PI * clamp(u / 0.35)) * (u < 0.35 ? 1 : 0) + 0.04 * Math.sin(Math.PI * clamp((u - 0.7) / 0.3)),
  /** fast attack (startle) */
  snap: (u) => 1 - (1 - u) ** 5,
};

/** Keyframe channel: to(t, v, ease) appends a key; the ease shapes the segment that ends at it. */
export class Channel {
  constructor(v0 = 0) { this.k = [{ t: -1e9, v: v0, e: 'lin' }]; }
  get last() { return this.k[this.k.length - 1]; }
  to(t, v, e = 'io') {
    // a key earlier than the last one is pushed just after it (verbs that overlap hand over smoothly)
    if (t < this.last.t + 1e-6) { Channel.late = (Channel.late ?? 0) + 1; t = this.last.t + 1e-3; }
    this.k.push({ t, v, e });
    return this;
  }
  /** Keeps the current value until t (so the next key starts moving at t). */
  hold(t) { if (t > this.last.t) this.k.push({ t, v: this.last.v, e: 'lin' }); return this; }
  /** hold until t0, then move to v by t1 */
  move(t0, t1, v, e = 'io') { const a = Math.max(t0, this.last.t); this.hold(a); return this.to(Math.max(t1, a + (t1 - t0) * 0.5), v, e); }
  at(t) {
    const k = this.k;
    if (t >= k[k.length - 1].t) return k[k.length - 1].v;
    let i = 1;
    while (k[i].t < t) i++;
    const a = k[i - 1], b = k[i];
    const u = (t - a.t) / Math.max(1e-9, b.t - a.t);
    return lerp(a.v, b.v, EASE[b.e](clamp(u)));
  }
}

/** Damped spring on one number (semi-implicit Euler, substepped): overlap and follow-through. */
export class Spring {
  constructor(v = 0, freq = 3, damp = 0.5) { this.v = v; this.vel = 0; this.freq = freq; this.damp = damp; }
  step(target, dt, sub = 4) {
    const w = 2 * Math.PI * this.freq, h = dt / sub;
    for (let i = 0; i < sub; i++) {
      this.vel += (w * w * (target - this.v) - 2 * this.damp * w * this.vel) * h;
      this.v += this.vel * h;
    }
    return this.v;
  }
}

/** Zero-lag Gaussian smoothing of a dense series (forward-backward), ends kept. */
export function gaussSmooth(vals, sigma = 1.5) {
  const r = Math.ceil(sigma * 3), w = [];
  for (let i = -r; i <= r; i++) w.push(Math.exp(-(i * i) / (2 * sigma * sigma)));
  return vals.map((_, i) => {
    if (i === 0 || i === vals.length - 1) return vals[i];
    let s = 0, ws = 0;
    for (let k = -r; k <= r; k++) { const j = clamp(i + k, 0, vals.length - 1); s += vals[j] * w[k + r]; ws += w[k + r]; }
    return s / ws;
  });
}

/** Seeded hash noise in [0,1). */
export const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

export const v3 = (x = 0, y = 0, z = 0) => ({ x, y, z });
export const add3 = (a, b, s = 1) => ({ x: a.x + b.x * s, y: a.y + b.y * s, z: a.z + b.z * s });
export const sub3 = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
export const len3 = (a) => Math.hypot(a.x, a.y, a.z);
export const lerp3 = (a, b, u) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u) });
export const dot3 = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
export const norm3 = (a) => { const l = len3(a) || 1; return { x: a.x / l, y: a.y / l, z: a.z / l }; };
/** Body frame on the deck for yaw th (degrees): F forward, L the character's left. */
export const frame = (th) => { const r = (th * Math.PI) / 180; return { F: { x: Math.cos(r), y: 0, z: Math.sin(r) }, L: { x: Math.sin(r), y: 0, z: -Math.cos(r) } }; };
