// Tracked landmarks (tools/track.py) -> Rigby2D animation on the prototype rig, played back by the
// Rigby2D runtime, checked frame by frame, and drawn as a 2D puppet next to the tracked video.
// node tools/retarget.mjs OUTDIR [--treadmill auto|on|off]
// Reads OUTDIR/landmarks.json + report.json, writes OUTDIR/rigby2d_anim.json (the animation as
// Rigby2D JSON), OUTDIR/rigby2d_qc.json, OUTDIR/rigby2d_frames/ and OUTDIR/rigby2d_preview.mp4 (via ffmpeg).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createCanvas } from '@napi-rs/canvas';
import { cleanTrack, footContacts, solveMotion } from '../vendor/rigby2d-core/mocap.js';
import { readSkeletonJson, writeSkeletonJson, Pose, AnimationState, Animation } from '../vendor/rigby2d-core/index.js';
import { skeletonJson, PX, DIM } from '../src/rig.mjs';

const dir = process.argv[2];
const tm = (process.argv.indexOf('--treadmill') > 0 ? process.argv[process.argv.indexOf('--treadmill') + 1] : 'off');
const L = JSON.parse(fs.readFileSync(path.join(dir, 'landmarks.json'), 'utf8'));
const R = JSON.parse(fs.readFileSync(path.join(dir, 'tracking-report.json'), 'utf8').replace(/\bNaN\b/g, 'null'));
const { width: W, height: H, fps } = L;
const n = L.frames.length;

// 1. Treadmill: the belt carries the planted foot backwards. Taking the belt speed out of every
// point turns it into walking over the ground: planted feet stand still and the body moves on.
const belt = R.foot_contacts?.ground_speed_px_s ?? 0;
const useBelt = tm === 'on' || (tm === 'auto' && Math.abs(R.foot_contacts?.ground_speed_body_per_s ?? 0) > 0.15);
const shift = (f) => (useBelt ? -belt * (L.frames[f].t_ms / 1000) : 0);
const track = {
  width: W, height: H, fps,
  frames: L.frames.map((fr, f) => (fr.image ? { image: fr.image.map(([x, y, z, v]) => [x * W + shift(f), y * H, z, v]), world: fr.world } : null)),
};

// 2. Rigby2D mocap: gap fill + zero-lag smoothing, foot contacts, bones by angle (rig keeps its
// own proportions: scale = rig leg / actor leg), planted feet pinned by two-bone IK, root motion,
// key reduction.
const clean = cleanTrack(track);
const cOpt = {};
const contacts = footContacts(clean, cOpt);
const sk = readSkeletonJson(skeletonJson(), 'pirate.json').skeleton;
const stand = new Animation('stand', 1); sk.animations.push(stand);
const t0 = Date.now();
// Parts the camera mostly didn't see are not driven (the rig keeps its standing pose there) rather
// than moved by points MediaPipe guessed: a limb is dropped when its points are unobserved or only
// estimated in more than half the frames.
const seenShare = (ids) => L.frames.reduce((a, fr) => a + ids.every((j) => fr.state?.[j] === 'observed'), 0) / n;
const LIMBS = { l: { leg: [23, 25, 27], arm: [11, 13, 15] }, r: { leg: [24, 26, 28], arm: [12, 14, 16] } };
const mapping = {}; const dropped = [];
for (const s of ['l', 'r']) {
  if (seenShare(LIMBS[s].leg) < 0.5) { for (const p of ['thigh', 'shin', 'foot']) mapping[`${p}_${s}`] = null; dropped.push(`leg_${s}`); }
  if (seenShare(LIMBS[s].arm) < 0.5) { for (const p of ['upperarm', 'forearm', 'hand']) mapping[`${p}_${s}`] = null; dropped.push(`arm_${s}`); }
}
const noLegs = dropped.includes('leg_l') && dropped.includes('leg_r');
const { animation, report } = solveMotion(clean, sk, { name: 'mocap', replace: true, contacts: cOpt, mapping, lockFeet: !noLegs, rootMotion: !noLegs });
const solveMs = Date.now() - t0;
// Start the root at x = 0 so the blend from the standing pose doesn't drag the body across the set.
const hipsTl = animation.bones.find((t) => sk.bones[t.bone].name === 'hips');
const x0 = hipsTl?.translate?.[1]?.value?.[0] ?? 0;
for (const k of hipsTl?.translate ?? []) k.value[0] -= x0;
fs.writeFileSync(path.join(dir, 'rigby2d_rig_with_mocap.json'), JSON.stringify(writeSkeletonJson(sk).json));

// 3. Play it back in the Rigby2D runtime: start on the rig's standing pose and blend into the
// capture over 0.4 s (AnimationState crossfade), then step by the video's own timestamps.
const idx = Object.fromEntries(sk.bones.map((b, i) => [b.name, i]));
const pose = new Pose(sk), st = new AnimationState();
st.play(sk, 'stand', true, 0); st.update(sk, 0); st.apply(sk, pose); pose.updateWorld(sk);
st.play(sk, 'mocap', false, 0.4);
const at = (name, x = 0, y = 0) => { const p = pose.world[idx[name]].apply([x, y]); return [p[0], p[1]]; };
const tip = (name) => at(name, sk.bones[idx[name]].length, 0);
const JOINTS = ['hips', 'spine', 'chest', 'neck', 'head', ...['l', 'r'].flatMap((s) => [`upperarm_${s}`, `forearm_${s}`, `hand_${s}`, `thigh_${s}`, `shin_${s}`, `foot_${s}`])];
const frames = []; let nan = 0, prevT = 0;
for (let f = 0; f < n; f++) {
  const t = L.frames[f].t_ms / 1000;
  const dt = f === 0 ? 0 : t - prevT; prevT = t;
  st.update(sk, dt); st.apply(sk, pose); pose.physicsDelta = Math.max(dt, 1e-3); pose.updateWorld(sk);
  const J = {}; for (const b of JOINTS) { J[b] = { a: at(b), b: tip(b) }; if (!Number.isFinite(J[b].a[0] + J[b].b[1])) nan++; }
  J.headTop = { a: at('head', DIM.headUp, 0) };
  frames.push({ t, J, toe: { l: tip('foot_l'), r: tip('foot_r') }, ankle: { l: at('foot_l'), r: at('foot_r') } });
}

// 4. QC on what the runtime played.
const mm = (px) => +(px * PX * 1000).toFixed(2);
const slide = {};
for (const s of ['l', 'r']) {
  const ds = []; let run = null;
  for (let f = 0; f < n; f++) {
    const c = contacts[s][f] && L.frames[f].t_ms / 1000 > 0.45; // after the 0.4 s blend-in
    if (c && run) ds.push(Math.abs(frames[f].ankle[s][0] - run[0]));
    run = c ? (run ?? frames[f].ankle[s]) : null;
  }
  ds.sort((x, y) => x - y);
  if (dropped.includes(`leg_${s}`)) { slide[s] = 'n/a: leg not driven (mostly unobserved)'; continue; }
  slide[s] = { planted_frames: ds.length, mean_mm: mm(ds.reduce((a, b) => a + b, 0) / Math.max(1, ds.length)),
    p95_mm: mm(ds[Math.floor(ds.length * 0.95)] ?? 0), worst_mm: mm(ds[ds.length - 1] ?? 0) };
}
const lenErr = (() => { let worst = 0; for (const fr of frames) for (const b of JOINTS) { const l0 = sk.bones[idx[b]].length; if (!l0) continue; const l = Math.hypot(fr.J[b].b[0] - fr.J[b].a[0], fr.J[b].b[1] - fr.J[b].a[1]); worst = Math.max(worst, Math.abs(l / l0 - 1)); } return +(100 * worst).toFixed(3); })();
// Snaps: a joint whose acceleration jumps far above what the tracked (smoothed) video point does.
let jerkFlags = 0; const jerkBy = {}; const accs = [];
for (let f = 2; f < n; f++) for (const b of JOINTS) {
  const p = (k) => frames[k].J[b].b; const ax = p(f)[0] - 2 * p(f - 1)[0] + p(f - 2)[0], ay = p(f)[1] - 2 * p(f - 1)[1] + p(f - 2)[1];
  const a = Math.hypot(ax, ay); accs.push(a);
  if (a > 6) { jerkFlags++; jerkBy[b] = (jerkBy[b] ?? 0) + 1; }
}
accs.sort((x, y) => x - y);
const syncErr = Math.max(...L.frames.map((fr, f) => Math.abs(fr.t_ms - (f * 1000) / fps)));
const qc = {
  rigby2d: 'core from github.com/rismamaylani15-commits/rigby2d (vendor/rigby2d-core/SOURCE.txt)',
  treadmill_compensation: useBelt ? { belt_px_s: belt } : false,
  not_driven_mostly_unobserved: dropped,
  solve_ms: solveMs, frames: n, nan_values: nan,
  mapped_parts: report.mapped, unmapped_parts: report.unmapped, view: report.view, near_side: report.near,
  scale_rig_px_per_video_px: +report.scale.toFixed(4), keys: report.keys, muted_ik: report.mutedIk,
  foot_contacts: { l: contacts.l.filter(Boolean).length, r: contacts.r.filter(Boolean).length },
  foot_slide_while_planted: slide,
  bone_length_change_worst_pct: lenErr,
  jerk_flags_over_6px_per_frame2: jerkFlags, jerk_flags_by_bone: jerkBy,
  joint_accel_rig_px_per_frame2: { p50: +accs[accs.length >> 1].toFixed(2), p99: +accs[Math.floor(accs.length * 0.99)].toFixed(2), max: +accs[accs.length - 1].toFixed(2) },
  timestamp_vs_frame_clock_worst_ms: +syncErr.toFixed(2),
  blend_in_s: 0.4,
  animation_duration_s: +animation.duration.toFixed(3), video_duration_s: +(L.frames[n - 1].t_ms / 1000).toFixed(3),
};
fs.writeFileSync(path.join(dir, 'rigby2d-qc.json'), JSON.stringify(qc, null, 1));
console.log(JSON.stringify(qc, null, 1));

// 5. Preview: flat ink puppet drawn from the runtime's bone transforms, camera following the hips.
const PW = Math.round(H * 0.75) & ~1, PH = H & ~1, sc = PH / 300;
const cv = createCanvas(PW, PH), g = cv.getContext('2d');
const fdir = path.join(dir, 'rigby2d_frames'); fs.rmSync(fdir, { recursive: true, force: true }); fs.mkdirSync(fdir);
const near = report.near ?? 'r', far = near === 'l' ? 'r' : 'l';
let camX = frames[0].J.hips.a[0];
const groundY = Math.min(...frames.map((fr) => Math.min(fr.toe.l[1], fr.toe.r[1], fr.ankle.l[1], fr.ankle.r[1])));
for (let f = 0; f < n; f++) {
  const fr = frames[f];
  camX += (fr.J.hips.a[0] - camX) * 0.15;
  const X = (p) => PW / 2 + (p[0] - camX) * sc, Y = (p) => PH - 30 - (p[1] - groundY) * sc;
  g.fillStyle = '#9cc9e8'; g.fillRect(0, 0, PW, PH);
  g.fillStyle = '#c9a26b'; g.fillRect(0, PH - 30, PW, 30);
  g.strokeStyle = '#8a6a3f'; g.lineWidth = 2;
  for (let k = -10; k < 20; k++) { const x = PW / 2 + (k * 60 - camX) * sc; const xm = ((x % (PW + 200)) + PW + 200) % (PW + 200) - 100; g.beginPath(); g.moveTo(xm, PH - 30); g.lineTo(xm - 10, PH); g.stroke(); }
  const limb = (names, col, w) => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [c, lw] of [['#1c191d', w + 5], [col, w]]) {
      g.strokeStyle = c; g.lineWidth = lw * sc / 2; g.beginPath(); g.moveTo(X(fr.J[names[0]].a), Y(fr.J[names[0]].a));
      for (const b of names) g.lineTo(X(fr.J[b].b), Y(fr.J[b].b)); g.stroke();
    }
  };
  limb([`thigh_${far}`, `shin_${far}`, `foot_${far}`], '#5b5258', 9);
  limb([`upperarm_${far}`, `forearm_${far}`, `hand_${far}`], '#d9cfc0', 7);
  limb(['spine', 'chest'], '#f7f2e8', 22);
  limb(['neck'], '#fbf8f1', 8);
  const hc = fr.J.head.a, ht = fr.J.headTop.a, hx = (X(hc) + X(ht)) / 2, hy = (Y(hc) + Y(ht)) / 2;
  g.fillStyle = '#fbf8f1'; g.strokeStyle = '#1c191d'; g.lineWidth = 3; g.beginPath(); g.arc(hx, hy, DIM.headR * sc * 0.55, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#d6343b'; g.beginPath(); g.arc(hx, hy, DIM.headR * sc * 0.55, Math.PI, 2 * Math.PI); g.fill(); g.stroke();
  limb([`thigh_${near}`, `shin_${near}`, `foot_${near}`], '#3a3438', 9);
  limb([`upperarm_${near}`, `forearm_${near}`, `hand_${near}`], '#fbf8f1', 7);
  for (const s of ['l', 'r']) if (contacts[s][f]) { g.fillStyle = s === 'l' ? '#ffc800' : '#00c8ff'; g.beginPath(); g.arc(X(fr.ankle[s]), Y(fr.ankle[s]) + 6, 4, 0, 7); g.fill(); }
  g.fillStyle = '#000'; g.font = `${Math.round(14 * PH / 360)}px sans-serif`; g.fillText(`Rigby2D  ${fr.t.toFixed(2)} s`, 8, 20 * PH / 360);
  fs.writeFileSync(path.join(fdir, `${String(f).padStart(5, '0')}.png`), cv.toBuffer('image/png'));
}
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', path.join(fdir, '%05d.png'), '-i', path.join(dir, 'tracked-skeleton.mp4'),
  '-filter_complex', `[1:v]scale=-2:${PH}[a];[a][0:v]hstack=inputs=2`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20',
  path.join(dir, 'rigby2d-preview.mp4')]);
fs.rmSync(fdir, { recursive: true, force: true });
console.log('preview ->', path.join(dir, 'rigby2d-preview.mp4'));
