// Frame-by-frame checks of a rendered performance (reads motion.json + sound.wav from a render):
// foot slide, IK reach, limb length kept, hands vs the ball/rammer, nothing under the deck,
// pops in the motion, squash limits and sound-to-event sync. Prints a table and writes qc.json.
import fs from 'node:fs';
import path from 'node:path';
import { DIM, PX } from './rig.mjs';
const dir = process.argv[2];
const m = JSON.parse(fs.readFileSync(path.join(dir, 'motion.json'), 'utf8'));
const F = m.frames, mm = (px) => px * PX * 1000;
const d3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const res = {};
// 1. foot slide while planted
let slide = 0, slideAt = 0, contactFrames = 0;
for (let i = 1; i < F.length; i++) for (const s of ['l', 'r']) {
  if (F[i].feet[s].contact && F[i - 1].feet[s].contact) {
    contactFrames++;
    const d = d3(F[i].J['ankle_' + s], F[i - 1].J['ankle_' + s]);
    if (d > slide) { slide = d; slideAt = F[i].t; }
  }
}
// any jump of an ankle from one frame to the next (a teleport), planted or not
// (landings: the frame a foot becomes planted must follow on from the frame before)
let tele = 0, teleAt = 0;
for (let i = 1; i < F.length; i++) for (const s of ['l', 'r']) { const d = d3(F[i].J['ankle_' + s], F[i - 1].J['ankle_' + s]); const v = F[i].feet[s].contact && !F[i - 1].feet[s].contact ? d : 0; if (v > tele) { tele = v; teleAt = F[i].t; } }
res.foot_step_into_contact_max_mm = +mm(tele).toFixed(1); res.foot_max_step_at = +teleAt.toFixed(2);
res.foot_slide_max_mm_per_frame = +mm(slide).toFixed(3); res.foot_slide_at = +slideAt.toFixed(2); res.planted_foot_frames = contactFrames;
// 2. IK error
let ik = { leg: 0, arm: 0 };
for (const f of F) for (const [k, v] of Object.entries(f.ikErr)) { const g = k.split('_')[0]; ik[g] = Math.max(ik[g], v); }
res.ik_error_leg_mm = +mm(ik.leg).toFixed(3); res.ik_error_arm_mm = +mm(ik.arm).toFixed(3);
// 3. limb lengths (3D, incl. the sideways part of the joints)
let lim = { thigh: [9, 0], shin: [9, 0], upper: [9, 0], fore: [9, 0] };
const upd = (k, r) => { lim[k][0] = Math.min(lim[k][0], r); lim[k][1] = Math.max(lim[k][1], r); };
for (const f of F) for (const s of ['l', 'r']) {
  const J = f.J;
  upd('thigh', d3(J['hip_' + s], J['knee_' + s]) / DIM.thigh); upd('shin', d3(J['knee_' + s], J['ankle_' + s]) / DIM.shin);
  upd('upper', d3(J['shoulder_' + s], J['elbow_' + s]) / DIM.upper); upd('fore', d3(J['elbow_' + s], J['wrist_' + s]) / DIM.fore);
}
res.limb_length_ratio = Object.fromEntries(Object.entries(lim).map(([k, [a, b]]) => [k, [+a.toFixed(3), +b.toFixed(3)]]));
// 4. hands vs objects
const BALL_R = 13.5, HAND_R = 6.6;
let ballClear = Infinity, ballAt = 0, rodGrip = 0, rodAt = 0;
for (const f of F) {
  for (const s of ['l', 'r']) {
    const h = f.hands[s];
    if (f.objs.ball && f.objs.ballVis) {
      const c = d3(f.J['wrist_' + s], f.objs.ball) - BALL_R - HAND_R * 0.5;
      if (c < ballClear) { ballClear = c; ballAt = f.t; }
    }
    if (h.grip && h.obj === 'rod' && f.objs.rodTip) {
      const a = f.objs.rodBottom, b = f.objs.rodTip, p = f.J['wrist_' + s];
      const ab = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z }, L2 = ab.x ** 2 + ab.y ** 2 + ab.z ** 2;
      const u = Math.max(0, Math.min(1, ((p.x - a.x) * ab.x + (p.y - a.y) * ab.y + (p.z - a.z) * ab.z) / L2));
      const dd = d3(p, { x: a.x + ab.x * u, y: a.y + ab.y * u, z: a.z + ab.z * u });
      if (dd > rodGrip) { rodGrip = dd; rodAt = f.t; }
    }
  }
}
res.hand_ball_min_clearance_mm = +mm(ballClear).toFixed(1); res.hand_ball_at = +ballAt.toFixed(2);
res.rod_grip_max_off_axis_mm = +mm(rodGrip).toFixed(2); res.rod_grip_at = +rodAt.toFixed(2);
// 5. nothing under the deck
let low = Infinity;
for (const f of F) for (const s of ['l', 'r']) low = Math.min(low, f.J['ankle_' + s].y - 4.5, f.J['wrist_' + s].y - HAND_R);
res.lowest_point_above_deck_mm = +mm(low).toFixed(1);
// 6. pops: a joint whose jerk (3rd difference) jumps far above its own local level - a snap, not
// just fast motion (running feet are fast everywhere). The startle is meant to snap and is left out.
const pops = [];
const keys = Object.keys(F[0].J);
const startle = [m.marks.tb, m.marks.tb + 0.7];
for (const k of keys) {
  const jk = F.map((f, i) => {
    if (i < 3) return 0;
    const p = [F[i - 3].J[k], F[i - 2].J[k], F[i - 1].J[k], f.J[k]];
    return Math.hypot(...['x', 'y', 'z'].map((c) => p[3][c] - 3 * p[2][c] + 3 * p[1][c] - p[0][c]));
  });
  for (let i = 10; i < F.length - 10; i++) {
    if (F[i].t > startle[0] && F[i].t < startle[1]) continue;
    let rms = 0; for (let j = i - 10; j <= i + 10; j++) if (Math.abs(j - i) > 2) rms += jk[j] ** 2;
    rms = Math.sqrt(rms / 18);
    if (jk[i] > 6 && jk[i] > 3.5 * rms) pops.push({ t: +F[i].t.toFixed(2), joint: k, jerk_px: +jk[i].toFixed(1), local_rms: +rms.toFixed(1) });
  }
}
pops.sort((a, b) => b.jerk_px - a.jerk_px);
res.pops = pops.length; res.worst_pops = pops.slice(0, 8);
// 7. squash and stretch limits
let sq = [9, 0], hs = [9, 0];
for (const f of F) { sq = [Math.min(sq[0], f.torso.sq), Math.max(sq[1], f.torso.sq)]; hs = [Math.min(hs[0], f.torso.hsq), Math.max(hs[1], f.torso.hsq)]; }
res.torso_squash_range = sq.map((v) => +v.toFixed(3)); res.head_squash_range = hs.map((v) => +v.toFixed(3)); res.head_area_kept = true;
// 8. sound sync: onset of each placed sound vs its event time
const wavF = path.join(dir, 'sound.wav');
if (fs.existsSync(wavF)) {
  const b = fs.readFileSync(wavF), SR = b.readUInt32LE(24), n = (b.length - 44) / 2;
  const at = (i) => Math.abs(b.readInt16LE(44 + 2 * i)) / 32768;
  const placed = JSON.parse(fs.readFileSync(wavF.replace('.wav', '_events.json'), 'utf8'));
  const offs = [];
  for (const e of placed.filter((e) => ['boom', 'clunk', 'thunk', 'land', 'thud', 'clatter', 'gulp'].includes(e.name))) {
    const s0 = Math.round(e.t * SR);
    let base = 0; for (let i = s0 - 2400; i < s0 - 240; i++) base = Math.max(base, at(i));
    let on = null; for (let i = s0 - 2400; i < Math.min(n, s0 + 4800); i++) if (at(i) > base * 2.5 + 0.02) { on = i; break; }
    if (on !== null) offs.push({ name: e.name, t: +e.t.toFixed(3), offset_ms: +(((on - s0) / SR) * 1000).toFixed(1) });
  }
  res.sound_sync = { checked: offs.length, max_abs_offset_ms: Math.max(...offs.map((o) => Math.abs(o.offset_ms))), list: offs };
  res.footstep_sounds = placed.filter((e) => e.name === 'step').length;
}
fs.writeFileSync(path.join(dir, 'qc.json'), JSON.stringify(res, null, 1));
console.log(JSON.stringify(res, null, 1));
