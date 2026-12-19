// Foot contact for a Rigby2D card. Each foot (slots named foot_l / foot_r) is measured from the drawn pose: its lowest
// point and where along the body it is. A foot is planted while that point is within PLANT metres of the floor;
// whether it is planted at t depends on t alone (not on the frames drawn before), so the landing and lifting events are
// the same in every render. groundY places the card so no foot goes into the ground under it (terrain height or a
// raycast) and the planted feet stand on it; the other feet may hang above a dip, the 2D legs do not bend to the ground.
export const PLANT = 0.008;
const FOOT = /^foot_([lr])$/;

/** Feet of the current pose: [{ side: 'l'|'r', x: along the body from the root, y: lowest point, k: its corner, xs: corner xs }]
 *  in rig units. */
export function feetOf(rig) {
  const out = [], rx = rig.pose.world[0].tx;
  for (const q of rig.pose.quads(rig.sk)) { const m = FOOT.exec(rig.sk.slots[q.slot].name); if (!m) continue;
    const P = q.positions, k = P.reduce((b, p, i) => p[1] < P[b][1] ? i : b, 0);
    out.push({ side: m[1], x: P[k][0] - rx, y: P[k][1], k, xs: P.map(p => p[0] - rx) }); }
  return out;
}

export class FootContact {
  constructor(rig, mpu, fps = 30) { this.rig = rig; this.mpu = mpu; this.dt = 1 / fps; this.offs = [0]; this.prev = null;
    this.ik = Object.fromEntries(['l', 'r'].map(s => [s, rig.sk.bones.findIndex(b => b.name === `ik_foot_${s}`)]).filter(([, i]) => i >= 0)); }
  frame(i) { const s = this.rig.sample(i * this.dt); return { s, feet: feetOf(this.rig).map(f => ({ ...f, planted: f.y * this.mpu < PLANT })) }; }
  /** Foot lock: metres to add along the walk so a planted foot's contact corner does not slide. Summed frame by frame
   *  from t = 0 and cached, so it depends on t alone. A corner that jumps (heel to toe roll, lift-off) is not a slide. */
  lock(t) {
    const n = Math.round(t / this.dt);
    for (let i = this.offs.length; i <= n; i++) {
      const a = this.prev?.i === i - 1 ? this.prev.f : this.frame(i - 1), b = this.frame(i), moves = [];
      for (const fb of b.feet) { const fa = a.feet.find(f => f.side === fb.side);
        if (fa && fa.planted && fb.planted && fa.k === fb.k) { const mv = ((b.s.dist + fb.xs[fb.k]) - (a.s.dist + fa.xs[fa.k])) * this.mpu; if (Math.abs(mv) < 0.03) moves.push(mv); } }
      // two feet down: hold the one that moves least (the stance foot; the other is still settling from its landing)
      this.offs[i] = this.offs[i - 1] - (moves.length ? moves.reduce((x, y) => Math.abs(y) < Math.abs(x) ? y : x) : 0); this.prev = { i, f: b };
    }
    return this.offs[n];
  }
  /** Feet at t with `planted`, the lock, and the events crossed since the frame before: [{ type: 'down'|'up', side, time }]. */
  at(t) {
    const lock = this.lock(t), was = new Map(); if (t > 0) for (const f of this.frame(Math.round(t / this.dt) - 1).feet) was.set(f.side, f.planted);
    const s = this.rig.sample(t), feet = feetOf(this.rig).map(f => ({ ...f, planted: f.y * this.mpu < PLANT })), events = [];
    for (const f of feet) if (was.has(f.side) && was.get(f.side) !== f.planted) events.push({ type: f.planted ? 'down' : 'up', side: f.side, time: t });
    return { s, feet, events, lock };
  }
}

/** Card height (world y of the rig's floor line) at the root `pos` walking along `dir` (unit, xz), from `ground(x, z)`:
 *  no foot below the ground under it, planted feet on it, nothing drawn below the ground at the root (low, rig units). */
export function groundY(pos, dir, mpu, low, feet, ground) {
  let y = ground(pos.x, pos.z) + Math.max(0, -low) * mpu, plant = -Infinity;
  for (const f of feet) { const d = f.x * mpu, need = ground(pos.x + dir.x * d, pos.z + dir.z * d) - f.y * mpu;
    y = Math.max(y, need); if (f.planted) plant = Math.max(plant, need); }
  return Math.max(y, plant);
}

/** Lowest drawn point of everything but the legs (rig units): torso, head, arms, hat, as when lying down. */
const LEG = /^(foot|shin|thigh)_[lr]$/;
function bodyLow(rig) { let low = Infinity; for (const q of rig.pose.quads(rig.sk)) if (!LEG.test(rig.sk.slots[q.slot].name)) for (const [, y] of q.positions) low = Math.min(low, y); return low; }

export const REACH = 0.25;   // metres a foot can be raised by its IK onto higher ground
/** Stand the rig on the ground at t: the body goes down to the lowest planted foot's ground and every other foot is
 *  raised by its leg IK (ik_foot_l / ik_foot_r) onto the ground under it, so on a slope or a bump the feet meet the
 *  ground instead of the body riding on the highest foot. Without planted feet (a hop, lying down) or without foot IK,
 *  groundY. Leaves the rig posed for drawing; returns { s, feet, events, lock, y, raised: { side: metres } }. */
export function standOnGround(fc, t, pos, dir, ground) {
  const r = fc.at(t), m = fc.mpu, at = (f) => ground(pos.x + dir.x * f.x * m, pos.z + dir.z * f.x * m);
  const need = r.feet.map(f => ({ f, need: at(f) - f.y * m })), planted = need.filter(n => n.f.planted);
  if (!planted.length || need.some(n => !(n.f.side in fc.ik))) return { ...r, y: groundY(pos, dir, m, r.s.low, r.feet, ground), raised: {} };
  let y = Math.max(Math.min(...planted.map(n => n.need)), Math.max(...need.map(n => n.need)) - REACH);
  const body = bodyLow(fc.rig); if (body < 0) y = Math.max(y, ground(pos.x, pos.z) - body * m);   // a body part (not a leg) below the floor, as when lying down, still lifts the body
  // raise each foot by IK by what it needs, then measure again: a raised foot turns a little and may fall short (3 passes)
  const dy = {}; for (const n of need) dy[n.f.side] = Math.max(0, n.need - y);
  let feet = r.feet, s = r.s;
  for (let pass = 0; pass < 3; pass++) {
    const offsets = Object.entries(dy).filter(([, v]) => v > 1e-4).map(([side, v]) => [fc.ik[side], v / m]); if (!offsets.length) break;
    s = { ...fc.rig.sample(t, offsets), dist: r.s.dist }; feet = feetOf(fc.rig).map(f => ({ ...f, planted: r.feet.find(x => x.side === f.side)?.planted }));
    let done = true; for (const f of feet) { const gap = y + f.y * m - at(f); if (gap < -0.001 || (dy[f.side] > 0 && f.planted && gap > 0.001)) { dy[f.side] = Math.max(0, dy[f.side] - gap); done = false; } }
    if (done) break;
  }
  const raised = Object.fromEntries(Object.entries(dy).filter(([, v]) => v > 1e-4));
  return { ...r, s, feet, y, raised };
}
