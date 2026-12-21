// The prototype pirate as a Rigby2D skeleton (Spine-style JSON, built in code, read by the official
// Rigby2D runtime). Rigby2D does the bone hierarchy, the two-bone IK of arms and legs (with softness,
// so a straightening knee never pops) and the physics of the bandana tails and hair tuft.
// Units: skeleton pixels, y up. 'world' is the origin of the deck plane; 'root' carries the body
// (x = position along the deck, scale_x = facing +1/-1). IK targets hang off 'world', so they are
// placed straight in deck coordinates (feet locked to the deck stay put however the body moves).
import { Pose, readSkeletonJson } from '../vendor/rigby2d-core/index.js';

export const DIM = {
  hip: 88, thigh: 46, shin: 44, foot: 15, spine: 34, chest: 30, neck: 8, headR: 34, headUp: 34,
  upper: 32, fore: 30, hand: 7, shoulderDown: 4,
};
export const LEG = DIM.thigh + DIM.shin;
export const ARM = DIM.upper + DIM.fore;
export const PX = 1.5 / 222; // metres per skeleton pixel (head top ~222 px = 1.5 m)

export function skeletonJson() {
  const D = DIM;
  const bones = [
    { name: 'world' },
    { name: 'root', parent: 'world' },
    { name: 'hips', parent: 'root', y: D.hip },
    { name: 'spine', parent: 'hips', rotation: 90, length: D.spine },
    { name: 'chest', parent: 'spine', x: D.spine, length: D.chest },
    { name: 'neck', parent: 'chest', x: D.chest, length: D.neck },
    { name: 'head', parent: 'neck', x: D.neck, length: D.headUp },
    { name: 'tail1', parent: 'head', x: D.headUp + 6, y: 22, rotation: 150, length: 14 },
    { name: 'tail2', parent: 'tail1', x: 14, rotation: 12, length: 13 },
    { name: 'tuft1', parent: 'head', x: 8, y: 27, rotation: 170, length: 9 },
    { name: 'tuft2', parent: 'tuft1', x: 9, rotation: 15, length: 8 },
  ];
  for (const s of ['l', 'r']) {
    bones.push(
      { name: `upperarm_${s}`, parent: 'chest', x: D.chest - D.shoulderDown, rotation: 180, length: D.upper },
      { name: `forearm_${s}`, parent: `upperarm_${s}`, x: D.upper, length: D.fore },
      { name: `hand_${s}`, parent: `forearm_${s}`, x: D.fore, length: D.hand },
      { name: `thigh_${s}`, parent: 'hips', rotation: -90, length: D.thigh },
      { name: `shin_${s}`, parent: `thigh_${s}`, x: D.thigh, length: D.shin },
      { name: `foot_${s}`, parent: `shin_${s}`, x: D.shin, rotation: 0, length: D.foot, inherit: 'noRotationOrReflection' },
      { name: `legik_${s}`, parent: 'world', x: 0, y: 0 },
      { name: `armik_${s}`, parent: 'world', x: 30, y: 60 },
    );
  }
  const ik = [];
  for (const s of ['l', 'r']) {
    ik.push({ name: `leg_${s}`, order: ik.length, bones: [`thigh_${s}`, `shin_${s}`], target: `legik_${s}`, bendPositive: false, softness: 2 });
    ik.push({ name: `arm_${s}`, order: ik.length, bones: [`upperarm_${s}`, `forearm_${s}`], target: `armik_${s}`, bendPositive: true, softness: 1.5 });
  }
  const phys = (name, bone, o) => ({ name, order: 10 + o.i, bone, rotate: 1, inertia: o.inertia, strength: o.strength, damping: o.damping, mass: 1, gravity: o.gravity, limit: 3000, fps: 60 });
  return {
    skeleton: { spine: '4.2.0', hash: 'gerak-sinematik' },
    bones, slots: [], ik,
    physics: [
      phys('tail1', 'tail1', { i: 0, inertia: 0.9, strength: 95, damping: 0.86, gravity: 40 }),
      phys('tail2', 'tail2', { i: 1, inertia: 0.95, strength: 70, damping: 0.84, gravity: 45 }),
      phys('tuft1', 'tuft1', { i: 2, inertia: 0.8, strength: 140, damping: 0.85, gravity: 20 }),
      phys('tuft2', 'tuft2', { i: 3, inertia: 0.9, strength: 110, damping: 0.85, gravity: 20 }),
    ],
    skins: [{ name: 'default', attachments: {} }],
    animations: {},
  };
}

export class Rig {
  constructor() {
    this.sk = readSkeletonJson(skeletonJson(), 'pirate.json').skeleton;
    this.pose = new Pose(this.sk);
    this.idx = Object.fromEntries(this.sk.bones.map((b, i) => [b.name, i]));
    this.setup = this.pose.local.map((t) => ({ ...t }));
  }
  bone(name) { return this.pose.local[this.idx[name]]; }
  reset() { this.pose.local.forEach((t, i) => Object.assign(t, this.setup[i])); }
  /** World position of a point given in a bone's own space (default its origin). */
  at(name, x = 0, y = 0) { const p = this.pose.world[this.idx[name]].apply([x, y]); return { x: p[0], y: p[1] }; }
  tip(name) { return this.at(name, this.sk.bones[this.idx[name]].length, 0); }
  angle(name) { const m = this.pose.world[this.idx[name]]; return Math.atan2(m.b, m.a); }
  /** Solve with `dt` seconds of physics. */
  solve(dt) { this.pose.physicsDelta = dt; this.pose.updateWorld(this.sk); }
}
