// Performance builder: a timeline of channels, foot moves, hand actions, objects and events,
// written with verbs (walk, run, turn, pick up, use a tool, react, sit). Each verb starts from the
// state the last one left, so poses join without pops; easing curves carry anticipation and
// overshoot. The per-frame solver (solve.mjs) adds foot locking, reach limits, IK and secondary motion.
import { Channel, EASE, clamp, lerp, smooth, frame, add3, v3 } from './core.mjs';

export const GAITS = {
  walk:  { L: 50, T: 0.42, sw: 0.8, lift: 12, bob: 3, base: -3, lean: 7, arm: 24, reach: 0.93 },
  carry: { L: 40, T: 0.5, sw: 0.8, lift: 8, bob: 2.5, base: -6, lean: -7, arm: 0, reach: 0.9 },
  shuffle: { L: 36, T: 0.36, sw: 0.75, lift: 7, bob: 1.5, base: -4, lean: 2, arm: 8, reach: 0.93 },
  run:   { L: 82, T: 0.27, sw: 1.32, lift: 26, bob: 5, base: -10, lean: 17, arm: 52, reach: 0.6 },
};
export const STAND = 86; // pelvis height standing (knees a hair soft, never locked straight)
export const FOOT_LAT = 6;

const CH = {
  px: 0, py: STAND, bob: 0, th: 0, lean: 0, chest: 0, head: 0, headYaw: 0, sq: 1, hsq: 1, pz: 0,
  swingL: 0, swingR: 0, gait: 0, reach: 0.95, wL: 0, wR: 0, armIdle: 1,
  eye: 1, pup: 1, browY: 0, browA: 0, mOpen: 0, mSmile: 0.15, mWide: 1, teeth: 0, blinkLock: 0,
  wind: 0, sweat: 0,
};

export class Script {
  constructor({ x = 0, th = 0, fps = 30 } = {}) {
    this.fps = fps;
    this.t = 0;
    this.ch = Object.fromEntries(Object.entries(CH).map(([k, v]) => [k, new Channel(v)]));
    this.ch.px = new Channel(x);
    this.ch.th = new Channel(th);
    const { L } = frame(th);
    this.feet = {
      l: { moves: [], plant: v3(x + L.x * FOOT_LAT, 5, L.z * FOOT_LAT) },
      r: { moves: [], plant: v3(x - L.x * FOOT_LAT, 5, -L.z * FOOT_LAT) },
    };
    this.free = { l: [], r: [] }; // windows where a foot follows a function (air, dangling)
    this.hand = { l: [], r: [] }; // action target segments {t0, t1, fn(t, body)}
    this.look = [];               // {t0, fn(t, body)} look-at targets
    this.objects = {};            // name -> [{t0, fn(t, body, hands)}]
    this.events = [];
    this.x = x; this.th = th;
  }
  key(name, t, v, e) { this.ch[name].to(t, v, e); return this; }
  wait(d) { this.t += d; return this; }
  event(name, t = this.t, data = {}) { this.events.push({ t, name, ...data }); return this; }
  lookAt(fn, t = this.t) { this.look.push({ t0: t, fn: typeof fn === 'function' ? fn : () => fn }); return this; }
  handTo(side, t0, t1, fn) { this.hand[side].push({ t0, t1, fn }); return this; }
  obj(name, t0, fn) { (this.objects[name] ??= []).push({ t0, fn }); return this; }
  footMove(side, t0, t1, to, o = {}) {
    const f = this.feet[side];
    f.moves.push({ t0, t1, from: { ...f.plant }, to: { ...to }, lift: o.lift ?? 10, gait: o.gait ?? 'walk', pivot: o.pivot ?? true });
    f.plant = { ...to };
    this.event('step', t1, { foot: side, gait: o.gait ?? 'walk', pos: { ...to } });
  }
  freeFoot(side, t0, t1, fn, land) {
    this.free[side].push({ t0, t1, fn, land: land ? { ...land } : null });
    if (land) { this.feet[side].plant = { ...land }; this.event('step', t1, { foot: side, gait: 'land', pos: { ...land } }); }
  }
  /** feet position helpers */
  stance(x, th, z = 0, spread = FOOT_LAT) {
    const { L } = frame(th);
    return { l: v3(x + L.x * spread, 5, z + L.z * spread), r: v3(x - L.x * spread, 5, z - L.z * spread) };
  }

  /** Walk/run/carry/shuffle along the facing line to x (forward or backward). */
  walk(toX, gaitName = 'walk', o = {}) {
    const g = { ...GAITS[gaitName], ...(o.gait ?? {}) };
    const t0 = this.t, x0 = this.x, th = this.th, { F, L } = frame(th);
    const dir = Math.sign(toX - x0) || 1;
    const fwd = Math.sign(F.x) === dir ? 1 : -1; // moving forward or backing up
    const D = Math.abs(toX - x0);
    const n = Math.max(2, Math.round(D / g.L) + 1);
    const plants = [];
    for (let k = 0; k <= n - 2; k++) plants.push(x0 + dir * ((D - 4) * (k + 0.5)) / (n - 1.5));
    plants.push(toX + dir * 4);
    // first foot: the one further back along the travel direction
    const back = (s) => this.feet[s].plant.x * dir;
    let side = o.lead ?? (back('l') <= back('r') ? 'l' : 'r');
    const lat = (s) => (s === 'l' ? 1 : -1) * FOOT_LAT;
    const steps = [];
    let ts = t0;
    for (let k = 0; k < n; k++) {
      const T = g.T * (k === 0 || k === n - 1 ? 1.18 : 1);
      const to = v3(plants[k] + L.x * lat(side), 5, L.z * lat(side));
      const t1 = ts + T * Math.min(g.sw, k === n - 1 ? 0.9 : g.sw);
      this.footMove(side, ts, t1, to, { lift: g.lift * (k === 0 || k === n - 1 ? 0.7 : 1), gait: gaitName });
      steps.push({ ts, T, t1, side, x: plants[k] });
      ts += T;
      side = side === 'l' ? 'r' : 'l';
    }
    const tEnd = steps[n - 1].t1 + 0.12;
    // pelvis path: monotone cubic through mid-stance points
    const kp = [[t0, x0]];
    for (let k = 1; k < n - 1; k++) kp.push([steps[k].t1, (steps[k].x + steps[k - 1].x) / 2 + dir * 3]);
    kp.push([tEnd, toX]);
    const px = monotone(kp);
    const dt = 1 / 60;
    for (const c of ['px', 'bob', 'swingL', 'swingR', 'gait']) this.ch[c].hold(t0);
    const env = (t) => smooth((t - t0) / (g.T * 0.9)) * smooth((tEnd - t) / (g.T * 0.9));
    for (let t = t0 + dt; t < tEnd; t += dt) {
      this.ch.px.to(t, px(t), 'lin');
      // bob and arm swing from the step phase
      const k = Math.max(0, steps.findLastIndex((s) => s.ts <= t));
      const s = steps[k], u = clamp((t - s.ts) / s.T);
      const peak = gaitName === 'run' ? 0.15 : 0.4;
      const e = env(t);
      this.ch.bob.to(t, e * g.bob * Math.cos(2 * Math.PI * (u - peak)), 'lin');
      const a = g.arm * EASE.sin(u) * 2 - g.arm; // opposite arm goes back -> front
      const opp = s.side === 'l' ? 'swingR' : 'swingL', same = s.side === 'l' ? 'swingL' : 'swingR';
      this.ch[opp].to(t, e * a * fwd, 'lin');
      this.ch[same].to(t, -e * a * fwd, 'lin');
      this.ch.gait.to(t, e, 'lin');
    }
    for (const c of ['bob', 'swingL', 'swingR', 'gait']) this.ch[c].to(tEnd, 0, 'lin');
    this.ch.px.to(tEnd, toX, 'lin');
    const ramp = Math.min(0.3, (tEnd - t0) / 3);
    this.ch.py.move(t0, t0 + ramp, STAND + g.base, 'io').move(tEnd - ramp, tEnd, STAND, 'io');
    this.ch.lean.move(t0, t0 + ramp, g.lean * fwd, 'io').move(tEnd - ramp, tEnd, 0, 'io');
    this.ch.reach.move(t0, t0 + ramp, g.reach, 'io').move(tEnd - ramp, tEnd, 0.95, 'io');
    this.t = tEnd; this.x = toX;
    return this;
  }

  /** Turn on the spot to yaw `to` (deg) with two pivot steps; front view is 90. */
  turn(to, d = 0.5, o = {}) {
    const t0 = this.t, from = this.th;
    this.ch.th.move(t0 + d * 0.08, t0 + d, to, o.ease ?? 'turn');
    // pivot steps: each foot lifts while the body swings past it, landing in the new stance
    const mid = (from + to) / 2;
    const st1 = this.stance(this.x, mid, this.ch.pz.at(t0)), st2 = this.stance(this.x, to, this.ch.pz.at(t0));
    const first = o.lead ?? 'r', second = first === 'l' ? 'r' : 'l';
    this.footMove(first, t0 + d * 0.05, t0 + d * 0.5, st1[first], { lift: 7, gait: 'pivot' });
    this.footMove(second, t0 + d * 0.4, t0 + d * 0.88, st2[second], { lift: 7, gait: 'pivot' });
    this.footMove(first, t0 + d * 0.75, t0 + d * 1.05, st2[first], { lift: 4, gait: 'pivot' });
    this.ch.py.move(t0, t0 + d * 0.2, STAND - 4, 'antic').to(t0 + d * 0.6, STAND + 1, 'io').to(t0 + d * 1.05, STAND, 'io');
    this.t = t0 + d * 1.05; this.th = to;
    return this;
  }
}

/** Monotone cubic (Fritsch-Carlson) through [[t, v]...]: no overshoot, smooth speed. */
export function monotone(pts) {
  const n = pts.length, d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
  return (t) => {
    if (t <= pts[0][0]) return pts[0][1];
    if (t >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0;
    while (pts[i + 1][0] < t) i++;
    const h = pts[i + 1][0] - pts[i][0], u = (t - pts[i][0]) / h;
    const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
    return h00 * pts[i][1] + h10 * h * m[i] + h01 * pts[i + 1][1] + h11 * h * m[i + 1];
  };
}
export { add3 };
