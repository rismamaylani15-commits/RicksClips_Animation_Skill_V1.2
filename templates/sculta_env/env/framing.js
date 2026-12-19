// Character bounds and camera framing. CharacterBounds: the box of everything a Rigby2D card draws, over the pose now
// AND the next 2 s (overscan, so a limb that is about to swing out is framed before it does), padded by a share
// of the character's height that grows with its speed. FramingController: how far the camera must move back along its
// axis, at the same height, so every corner of every kept box sits inside the safe frame; it eases back fast (at most 2.4 m/s), returns slowly, and never
// lets the box of this frame leave the picture (no clipped limb on any frame). Aim and lens are left alone, so the
// character's size on screen changes only as smoothly as the distance does.
import * as THREE from 'three';

export const LOOK = 2.0, SAMPLES = 10;

/** World corners [Vector3 x4] of the card-plane box of `card` (a RigbyCard: rig, mpu, card, height, velocity). */
export function characterBox(card, t, { look = LOOK, pad = 0.06 } = {}) {
  const b = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i <= (look > 0 ? SAMPLES : 0); i++) { const s = card.rig.sample(t + look * i / SAMPLES), q = s.box;
    b[0] = Math.min(b[0], q[0] - s.rootX); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[2] - s.rootX); b[3] = Math.max(b[3], q[3]); }
  if (look > 0) card.rig.sample(t);   // leave the rig on this frame's pose
  const m = card.mpu, h = card.height || 1.75, p = h * pad + (card.velocity ? card.velocity.length() * 0.15 : 0);
  const x0 = b[0] * m - p, x1 = b[2] * m + p, y0 = b[1] * m - p * 0.25, y1 = b[3] * m + p;   // card-local: the group already stands at the lifted floor line
  card.card.updateWorldMatrix(true, false);
  return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => card.card.localToWorld(new THREE.Vector3(x, y, 0)));
}

/** Do all `corners` fit inside +-safe of the frame of a camera at `pos` aimed at `target`? */
export function fits(pos, target, fov, aspect, corners, safe) {
  const f = target.clone().sub(pos).normalize(), r = f.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), u = r.clone().cross(f);
  const ty = Math.tan(THREE.MathUtils.degToRad(fov) / 2) * safe, tx = ty * aspect;
  return corners.every(c => { const v = c.clone().sub(pos), z = v.dot(f); return z > 0.05 && Math.abs(v.dot(r)) <= tx * z && Math.abs(v.dot(u)) <= ty * z; });
}
/** Metres the camera must move back HORIZONTALLY (same height, same aim point) so all `corners` fit: pulling back along a
 *  tilted view would sink the camera into the floor or lift it into the sky. */
export function backNeeded(pos, target, fov, aspect, corners, safe = 0.9) {
  const h = pos.clone().sub(target).setY(0); if (h.lengthSq() < 1e-8) h.set(0, 0, 1); h.normalize();
  const at = (d) => pos.clone().addScaledVector(h, d);
  if (fits(pos, target, fov, aspect, corners, safe)) return 0;
  let lo = 0, hi = 2; while (!fits(at(hi), target, fov, aspect, corners, safe) && hi < 200) hi *= 2;
  for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; fits(at(m), target, fov, aspect, corners, safe) ? hi = m : lo = m; }
  return hi;
}

export class FramingController {
  constructor({ safe = 0.9, rise = 0.2, fall = 1.2, speed = 2.4, look = LOOK } = {}) { Object.assign(this, { safe, rise, fall, speed, look }); this.back = 0; this.shift = 0; this.held = []; this.inited = false; }
  ease(v, goal, dt, up) { if (!this.inited) return goal; const k = 1 - Math.pow(0.5, dt / (up ? this.rise : this.fall)), cap = this.speed * dt;
    return v + Math.max(-cap, Math.min(cap, (goal - v) * k)); }   // at most `speed` m/s: a dolly, never a jump
  /** cards: RigbyCards to keep whole. Returns { back: metres to pull back horizontally, shift: metres to slide aim and camera sideways }. */
  update(t, dt, pos, target, fov, aspect, cards, until = Infinity) {
    if (!cards.length) { this.back = this.shift = 0; this.held = []; this.inited = false; return { back: 0, shift: 0 }; }
    const f = target.clone().sub(pos).normalize(), r = f.clone().cross(new THREE.Vector3(0, 1, 0)).normalize();
    const look = Math.max(0, Math.min(this.look, until - t)), ahead = cards.flatMap(c => characterBox(c, t, { look })),   // never past the end of the shot
      now = cards.flatMap(c => characterBox(c, t, { look: 0, pad: 0 }));
    // aim at the middle of the silhouette (across the frame), not at the root: a wide pose to one side needs less pull-back
    const xs = ahead.map(c => c.clone().sub(target).dot(r)), mid = (Math.min(...xs) + Math.max(...xs)) / 2;
    this.shift = this.ease(this.shift, mid, dt, true);
    const P = pos.clone().addScaledVector(r, this.shift), T = target.clone().addScaledVector(r, this.shift);
    // a need seen ahead is kept until its time has passed, so a pose met once in the look-ahead samples is not forgotten
    this.held = this.held.filter(h => h[0] >= t); this.held.push([t + look, backNeeded(P, T, fov, aspect, ahead, this.safe)]);
    const goal = Math.max(...this.held.map(h => h[1])), floor = backNeeded(P, T, fov, aspect, now, 1);
    if (globalThis.FRAMING_DEBUG) globalThis.FRAMING_DEBUG.push([t, goal, floor, this.back]);
    this.back = Math.max(this.ease(this.back, goal, dt, goal > this.back), floor); this.inited = true;   // the floor: this frame's drawn box is never cut
    return { back: this.back, shift: this.shift };
  }
}
