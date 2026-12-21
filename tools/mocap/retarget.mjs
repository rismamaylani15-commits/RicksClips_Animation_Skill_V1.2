// Tracked person -> Rigby2D animation on a film character's rig, with Rigby2D's own mocap solver (templates/rigby2d_core/core/mocap.js:
// gap fill, left/right swap fix, forward-backward One Euro, foot contacts, bones turned by angle so the rig keeps its proportions,
// planted feet pinned by two-bone IK, key reduction).
//
//   node tools/mocap/retarget.mjs <track.json> <rig.rigby> <out dir> [--name move/mocap] [--no-root] [--start s --end s]
//
// Writes in <out dir>: <rig>_mocap.rigby (the rig with the new animation: opens in the Rigby2D editor), retarget.json (report),
// bones.json (every frame: each bone's world start and end in rig units, y up; the actor's cleaned points; the foot contacts),
// for tools/mocap/preview.py to draw beside the video.
import fs from 'node:fs';
import path from 'node:path';
import { Skeleton, Pose } from '../../templates/rigby2d_core/core/index.js';
import { cleanTrack, solveMotion, footContacts } from './mocap_patched.mjs';   // Rigby2D mocap with the root-anchor fix (see its header)
import { unzip, zip } from '../../templates/rigby2d_core/editor/zip.js';

const A = process.argv.slice(2), opt = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
const [trackP, rigP, outD] = A; if (!outD) { console.log('usage: node tools/mocap/retarget.mjs <track.json> <rig.rigby> <out dir> [--name move/mocap] [--no-root] [--start s --end s]'); process.exit(1); }
fs.mkdirSync(outD, { recursive: true });
const name = opt('--name') || 'move/mocap', rootMotion = !A.includes('--no-root');

let track = JSON.parse(fs.readFileSync(trackP, 'utf8'));
const s0 = opt('--start'), s1 = opt('--end');
if (s0 || s1) { const f0 = Math.round((+s0 || 0) * track.fps), f1 = s1 ? Math.round(+s1 * track.fps) : track.frames.length; track = { ...track, frames: track.frames.slice(f0, f1) }; }
const files = unzip(new Uint8Array(fs.readFileSync(rigP))), sk = Skeleton.fromJson(new TextDecoder().decode(files.get('project.json')));

const t0 = performance.now();
let clean = cleanTrack(track), belt = null;
if (A.includes('--treadmill')) {   // a treadmill walk: the belt carries every planted foot backwards; add that speed back to every point so the actor walks over still ground
  // planted = the ankle within 3 % of the leg of its lowest line (cleanTrack is y up). Not footContacts: it finds feet by low speed, and on a belt a planted foot is
  // moving, so it caught only the slow moments and read the belt 40 % too slow (-2.50 vs -4.07 px/f on gait_video4; strides came out a third short).
  const F0 = clean.frames, v = [], legPx = (() => { const d = []; for (const fr of F0) if (fr) d.push(Math.hypot(fr[24][0] - fr[28][0], fr[24][1] - fr[28][1])); d.sort((a, b) => a - b); return d[Math.floor(d.length * .9)] || 1; })();
  for (const ia of [27, 28]) { const ys = F0.filter(Boolean).map(fr => fr[ia][1]).sort((a, b) => a - b), gy = ys[Math.floor(ys.length * .05)];
    for (let f = 1; f < F0.length; f++) if (F0[f] && F0[f - 1] && F0[f][ia][1] < gy + .03 * legPx && F0[f - 1][ia][1] < gy + .03 * legPx) v.push(F0[f][ia][0] - F0[f - 1][ia][0]); }
  v.sort((x, y) => x - y); belt = v[Math.floor(v.length / 2)] || 0;   // px per frame (x right), negative = the belt runs to the left
  track = { ...track, frames: track.frames.map((fr, f) => fr && { ...fr, image: fr.image.map(p => [p[0] - belt * f, ...p.slice(1)]) }) };
  clean = cleanTrack(track); }
// our film rigs keep the 'body' bone at rotation 0 with no length (its x axis lies across the body), while mocap's 'direction' mode
// points a bone's x axis along the actor's spine: solve on a copy whose body points up (hips turned back -90 so nothing else moves),
// then move the animation to the real rig. Keys are offsets from the setup pose, so the body's key is the lean itself on both rigs.
// one ground for both feet: in a side view the far foot sits higher in the picture, and Rigby2D's rootPath follows the hips relative to
// whichever feet are planted, so every change of standing foot added that height difference: 500 rig units of downward drift over a
// 33 s treadmill walk. Heel and toe of each side move by the same amount, so the foot's angle and the leg bones do not change.
let level = null;
{ const c = footContacts(clean), g = (c.ground.l + c.ground.r) / 2; level = { l: +(c.ground.l - g).toFixed(2), r: +(c.ground.r - g).toFixed(2) };
  clean = { ...clean, frames: clean.frames.map(fr => fr.map((p, k) => { const s = [29, 31].includes(k) ? 'l' : [30, 32].includes(k) ? 'r' : null; return s ? [p[0], p[1] - level[s]] : p; })) }; }
const solveOn = Skeleton.fromJson(sk.toJson()), bi = solveOn.bones.findIndex(b => b.name === 'body'), hi = solveOn.bones.findIndex(b => b.name === 'hips');
if (bi >= 0 && hi >= 0 && solveOn.bones[hi].parent === bi && !(solveOn.bones[bi].length > 0)) { solveOn.bones[bi].setup.rotation += 90; solveOn.bones[hi].setup.rotation -= 90;
  const h = solveOn.bones[hi].setup, x = h.x, y = h.y; h.x = y; h.y = -x; }   // the hips' offset seen from the turned body
const { animation, report } = solveMotion(clean, solveOn, { name, rootMotion, replace: true, stillCamera: A.includes('--still-camera') || A.includes('--treadmill'), ...(opt('--view') ? { view: opt('--view') } : {}), mapping: solveOn.bones.some(b => b.name === 'root') && solveOn.bones.some(b => b.name === 'body') ? { hips: 'root' } : {} })   // our rigs hang the legs on 'root', the upper body on body > hips: root motion must move 'root' or the legs stay behind;
{ const k = sk.animations.findIndex(a => a.name === name); if (k >= 0) sk.animations.splice(k, 1); sk.animations.push(animation); }
const ms = performance.now() - t0;
const contacts = footContacts(clean);

// sample the animation on every video frame: bone world segments (start = bone origin, end = origin + length along x)
const pose = new Pose(sk), frames = [], n = clean.frames.length;
for (let f = 0; f < n; f++) {
  pose.reset(sk); pose.apply(sk, animation, f / clean.fps, 1); pose.updateWorld(sk);
  frames.push(sk.bones.map((b, i) => { const w = pose.world[i]; return [...w.apply([0, 0]), ...w.apply([b.length || 0, 0])].map(v => Math.round(v * 10) / 10); }));
}
// foot slide on the rig: how far each foot bone's end moves per frame while the actor's foot is planted
const footIdx = { l: sk.bones.findIndex(b => b.name === 'foot_l'), r: sk.bones.findIndex(b => b.name === 'foot_r') };
const slide = {}; for (const s of ['l', 'r']) { const d = []; for (let f = 1; f < n; f++) if (contacts[s][f] && contacts[s][f - 1] && footIdx[s] >= 0) { const a = frames[f - 1][footIdx[s]], b = frames[f][footIdx[s]]; d.push(Math.hypot(b[0] - a[0], b[1] - a[1])); }
  d.sort((x, y) => x - y); slide[s] = { planted_frames: d.length, median: d[Math.floor(d.length / 2)] ?? null, p95: d[Math.floor(d.length * .95)] ?? null }; }
const legLen = ['thigh_l', 'shin_l'].map(nm => sk.bones.find(b => b.name === nm)?.length || 0).reduce((x, y) => x + y, 0);

fs.writeFileSync(path.join(outD, 'bones.json'), JSON.stringify({ fps: clean.fps, bones: sk.bones.map(b => b.name), frames, actor: clean.frames, contacts: { l: contacts.l, r: contacts.r } }));
const out = { source: path.basename(trackP), rig: path.basename(rigP), animation: name, frames: n, fps: clean.fps, duration_s: +(n / clean.fps).toFixed(2), solve_ms: Math.round(ms), root_motion: rootMotion, treadmill_belt_px_per_frame: belt, ground_levelled_px: level, still_camera: A.includes('--still-camera') || A.includes('--treadmill'),
  keys: animation.boneTimelines ? undefined : undefined, solver_report: report, rig_leg_units: legLen, foot_slide_rig_units_per_frame: slide };
fs.writeFileSync(path.join(outD, 'retarget.json'), JSON.stringify(out, null, 1));
const rigOut = path.join(outD, path.basename(rigP, '.rigby') + '_mocap.rigby');
fs.writeFileSync(rigOut, zip([...files.entries()].map(([p, bytes]) => ({ path: p, bytes: p === 'project.json' ? new TextEncoder().encode(sk.toJson()) : bytes }))));
console.log(JSON.stringify({ ...out, solver_report: Object.keys(report || {}) }, null, 1)); console.log('rig ->', rigOut);
