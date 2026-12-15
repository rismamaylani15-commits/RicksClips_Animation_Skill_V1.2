// Garbo: nine animations keyed through the Rigby2D MCP tool batch_edit (one atomic call per run).
// Pose-to-pose: extremes first (contact, down, passing, up / anticipation, action, overshoot, settle), Bezier and ease curves between,
// follow-through on head and hat a few frames late, feet planted by IK (their world x never moves while down), hands by IK riding the chest.
//   node anims.mjs garbo.rigby       (run on a fresh rig: build_rig.mjs + the four IK constraints)
import { spawnSync } from 'child_process'; import fs from 'fs';
const FILE = process.argv[2] || 'garbo.rigby';
const ops = [], EIO = 'easeInOut', EO = 'easeOut', EI = 'easeIn', LIN = 'linear', ST = 'stepped';
const BACK = [0.34, 1.45, 0.64, 1];         // overshoot then settle (back-out)
const SNAP = [0.2, 0.9, 0.3, 1];            // fast start, soft landing
const SOFT = [0.45, 0, 0.55, 1];            // slow in, slow out (gentle)
// rig numbers (setup, from build_rig.mjs): foot IK targets in world under root, hand IK targets under the chest
const FOOT0 = { l: [-12, 7], r: [10, 7] };
let A = null;
const anim = (name, dur) => { A = name; ops.push({ op: 'add_animation', name, duration: dur }); };
const rot = (bone, t, v, curve = EIO) => ops.push({ op: 'set_bone_key', animation: A, bone, channel: 'rotate', time: +t.toFixed(4), value: +v.toFixed(3), curve });
const tr = (bone, t, x, y, curve = EIO) => ops.push({ op: 'set_bone_key', animation: A, bone, channel: 'translate', time: +t.toFixed(4), x: +x.toFixed(3), y: +y.toFixed(3), curve });
const sc = (bone, t, x, y, curve = EIO) => ops.push({ op: 'set_bone_key', animation: A, bone, channel: 'scale', time: +t.toFixed(4), x, y, curve });
const att = (slot, t, name) => ops.push({ op: 'set_attachment_key', animation: A, slot, time: +t.toFixed(4), attachment: name });
// a foot in WORLD (x along the walk, y up); rootX = where the root is at that time (root motion)
const foot = (s, t, wx, wy, rootX = 0, curve = EIO) => tr('ik_foot_' + s, t, wx - rootX - FOOT0[s][0], wy - FOOT0[s][1], curve);
// a hand moved from where it hangs: dx forward, dy up, in the body's frame (the target rides the chest: chest x = up, chest y = back)
const hand = (s, t, dx, dy, curve = EIO) => tr('ik_hand_' + s, t, dy, -dx, curve);
const face = (t, eye = 'eye', mouth = 'mouth') => { att('eye', t, eye); att('mouth', t, mouth); };
const blink = (t) => { att('eye', t - 1 / 30, 'eye_half'); att('eye', t, 'eye_closed'); att('eye', t + 2 / 30, 'eye_half'); att('eye', t + 3 / 30, 'eye'); };
// follow-through: a channel that copies a driver's keys `lag` seconds later with a gain
const follow = (keys, lag, gain, fn) => keys.forEach(([t, v, c]) => fn(t + lag, v * gain, c));

// ============ IDLE (2.4 s loop): breath in the chest, weight shifting hip to hip, head and hat following late, one blink ============
anim('idle', 2.4);
for (const [t, y] of [[0, 1], [1.2, 1.025], [2.4, 1]]) sc('chest', t, 1, y, SOFT);
for (const [t, y, x] of [[0, 0, 0], [1.2, -3, 5], [2.4, 0, 0]]) tr('hip', t, x, y, SOFT);         // hip translate is in root space: x = forward, y = up
const idleHead = [[0, 0, SOFT], [1.2, 2.2, SOFT], [2.4, 0, SOFT]]; idleHead.forEach(([t, v, c]) => rot('head', t, v, c));
follow([[0, 0, SOFT], [1.2, 1.5, SOFT], [2.4, 0, SOFT]], 0.25, 1, (t, v, c) => rot('hat', Math.min(t, 2.4), v, c)); rot('hat', 0, 0, SOFT);
for (const s of ['l', 'r']) { for (const [t, dx, dy] of [[0, 0, 0], [1.2, s === 'r' ? 6 : -4, 4], [2.4, 0, 0]]) hand(s, t, dx, dy, SOFT); foot(s, 0, FOOT0[s][0], FOOT0[s][1], 0, ST); }
face(0); blink(1.62);

// ============ WALK (1.0 s cycle, root motion 300 px per cycle): contact, down, passing, up, twice ============
{ const T = 1.0, D = 300, S = D / 2, root = t => D * t / T; anim('walk', T);
  tr('root', 0, 0, 0, LIN); tr('root', T, D, 0, LIN);
  // feet: stance 60 %, swing 40 %; contact a half step ahead of the hip, toe-off a half step behind; heel strike toe up, toe-off toe down
  const footCycle = (s, tc) => {                        // tc = contact time of this foot (0 or .5)
    const X0 = FOOT0[s][0], Xc = root(tc) + S / 2 + X0;     // world x at contact
    const pts = [];                                        // [t, worldX, worldY, footRot, curve] inside one cycle, shifted to [0, T]
    pts.push([tc, Xc, 7, 8, LIN], [tc + 0.06, Xc, 7, 0, LIN], [tc + 0.6, Xc, 7, -28, EO],           // planted: x fixed while the root moves
      [tc + 0.75, Xc + D * 0.45, 58, -10, EIO], [tc + 0.92, Xc + D * 0.92, 22, 14, EI], [tc + 1.0, Xc + D, 7, 8, LIN]);
    const keys = pts.map(([t, x, y, r, c]) => { let tt = t, xx = x; if (tt > T + 1e-6) { tt -= T; xx -= D; } return [tt, xx, y, r, c]; }).sort((a, b) => a[0] - b[0]);
    // wrap: the value at t = 0 and t = T must match (loop); interpolate along the stance line for the cut point
    const at = t => { for (let i = 0; i < pts.length - 1; i++) if (t >= pts[i][0] && t <= pts[i + 1][0]) { const [t0, x0, y0, r0] = pts[i], [t1, x1, y1, r1] = pts[i + 1], u = (t - t0) / (t1 - t0); return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, r0 + (r1 - r0) * u]; } };
    if (tc > 0) { const [x, y, r] = at(T); keys.unshift([0, x - D, y, r, LIN]); keys.push([T, x, y, r, LIN]); }
    for (const [t, x, y, r, c] of keys) { foot(s, t, x, y, root(t), c); rot('foot_' + s, t, r, c); }
  };
  footCycle('r', 0); footCycle('l', 0.5);
  // body: down just after each contact, up at passing; lean forward, a little twist of the chest against the hips
  for (const [t, y] of [[0, -6], [0.09, -16], [0.25, 8], [0.5, -6], [0.59, -16], [0.75, 8], [1.0, -6]]) tr('hip', t, 0, y, EIO);
  for (const [t, r] of [[0, -4], [0.25, -5.5], [0.5, -4], [0.75, -5.5], [1, -4]]) rot('hip', t, r, EIO);
  for (const [t, r] of [[0, 2], [0.5, -2], [1, 2]]) rot('chest', t, r, EIO);
  // body bounce: the torso squashes a little as the weight lands, stretches through the passing pose
  for (const [t, k] of [[0, 1], [0.09, 0.965], [0.25, 1.025], [0.5, 1], [0.59, 0.965], [0.75, 1.025], [1, 1]]) sc('chest', t, 2 - k, k, EIO);
  const headK = [[0, 1.5, EIO], [0.25, -2, EIO], [0.5, 1.5, EIO], [0.75, -2, EIO], [1, 1.5, EIO]]; follow(headK, 0.05, 1, (t, v, c) => rot('head', Math.min(t, T), v, c)); rot('head', 0, 1.5);
  follow([[0, 2, EIO], [0.25, -3, EIO], [0.5, 2, EIO], [0.75, -3, EIO], [1, 2, EIO]], 0.1, 1, (t, v, c) => rot('hat', Math.min(t, T), v, c)); rot('hat', 0, 2);
  // arms swing against the legs: the near arm (r) goes forward with the far leg (l)
  for (const [s, ph] of [['r', 0.5], ['l', 0]]) { const fwd = t => ((t - ph + T) % T) < 1e-6;
    const k = [[ph, 85, 34], [(ph + 0.25) % T, 0, 4], [(ph + 0.5) % T, -70, 22], [(ph + 0.75) % T, 0, 4]].sort((a, b) => a[0] - b[0]);
    const first = k[0]; for (const [t, dx, dy] of k) hand(s, t, dx, dy, EIO); if (first[0] > 0) { const last = k[k.length - 1]; } hand(s, T, ...(k.find(x => x[0] === 0) || k[0]).slice(1), EIO); }
  face(0); }

// ============ RUN (0.6 s cycle, root 420 px per cycle): stance 35 %, flight between, strong lean, bent arms pumping ============
{ const T = 0.6, D = 420, root = t => D * t / T; anim('run', T);
  tr('root', 0, 0, 0, LIN); tr('root', T, D, 0, LIN);
  const footCycle = (s, tc) => { const X0 = FOOT0[s][0], Xc = root(tc) + 55 + X0, st = 0.35 * T;
    const pts = [[tc, Xc, 7, 6, LIN], [tc + st, Xc, 7, -35, EO], [tc + st + 0.1, Xc - 10 + D * 0.15, 120, -60, EIO],      // push off, heel kicks up behind
      [tc + st + 0.25, Xc + D * 0.75, 95, 10, EIO], [tc + T - 0.04, Xc + D * 0.95, 30, 12, EI], [tc + T, Xc + D, 7, 6, LIN]];  // knee drives forward, reach, strike
    const at = t => { for (let i = 0; i < pts.length - 1; i++) if (t >= pts[i][0] && t <= pts[i + 1][0]) { const [t0, x0, y0, r0] = pts[i], [t1, x1, y1, r1] = pts[i + 1], u = (t - t0) / (t1 - t0); return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, r0 + (r1 - r0) * u]; } };
    let keys = pts.map(([t, x, y, r, c]) => t > T + 1e-6 ? [t - T, x - D, y, r, c] : [t, x, y, r, c]).sort((a, b) => a[0] - b[0]);
    if (tc > 0) { const [x, y, r] = at(T); keys.unshift([0, x - D, y, r, LIN]); keys.push([T, x, y, r, LIN]); }
    for (const [t, x, y, r, c] of keys) { foot(s, t, x, y, root(t), c); rot('foot_' + s, t, r, c); } };
  footCycle('r', 0); footCycle('l', T / 2);
  for (const [t, y] of [[0, -22], [0.05, -32], [0.16, 18], [0.3, -22], [0.35, -32], [0.46, 18], [0.6, -22]]) tr('hip', t, 0, y, EIO);
  for (const [t, r] of [[0, -13], [0.15, -15], [0.3, -13], [0.45, -15], [0.6, -13]]) rot('hip', t, r, EIO);
  for (const [t, r] of [[0, 4], [0.3, -4], [0.6, 4]]) rot('chest', t, r, EIO);
  for (const [t, k] of [[0, 1], [0.05, 0.94], [0.16, 1.045], [0.3, 1], [0.35, 0.94], [0.46, 1.045], [0.6, 1]]) sc('chest', t, 2 - k, k, EIO);   // harder landings: deeper squash
  follow([[0, -3, EIO], [0.15, 2, EIO], [0.3, -3, EIO], [0.45, 2, EIO], [0.6, -3, EIO]], 0.04, 1, (t, v, c) => rot('head', Math.min(t, T), v, c)); rot('head', 0, -3);
  follow([[0, 5, EIO], [0.15, -4, EIO], [0.3, 5, EIO], [0.45, -4, EIO], [0.6, 5, EIO]], 0.07, 1, (t, v, c) => rot('hat', Math.min(t, T), v, c)); rot('hat', 0, 5);
  for (const [s, ph] of [['r', 0.3], ['l', 0]]) { const k = [[ph, 120, 230], [(ph + 0.3) % T, -60, 170]].sort((a, b) => a[0] - b[0]); for (const [t, dx, dy] of k) hand(s, t, dx, dy, EIO); hand(s, T, ...k[0].slice(1), EIO); }
  face(0, 'eye_angry', 'mouth_O'); }

// ============ TALK (2.6 s): a phrase with beats; mouth shapes on the syllables, nods on the stressed words, one open-hand gesture ============
anim('talk', 2.6);
for (const s of ['l', 'r']) foot(s, 0, FOOT0[s][0], FOOT0[s][1], 0, ST);
for (const [t, y] of [[0, 1], [1.3, 1.02], [2.6, 1]]) sc('chest', t, 1, y, SOFT);
for (const [t, dx, dy, c] of [[0, 0, 0, EO], [0.35, 95, 190, BACK], [0.9, 120, 215, EIO], [1.05, 105, 195, EIO], [1.55, 125, 220, EIO], [1.7, 108, 200, EIO], [2.2, 60, 120, EIO], [2.6, 0, 0, EIO]]) hand('r', t, dx, dy, c);
for (const [t, dx, dy] of [[0, 0, 0], [1.3, 8, 6], [2.6, 0, 0]]) hand('l', t, dx, dy, SOFT);
const nod = [[0, 0, EIO], [0.5, -5, SNAP], [0.7, 1, EIO], [1.1, -4, SNAP], [1.3, 0.5, EIO], [1.75, -6, SNAP], [2.0, 1, EIO], [2.6, 0, EIO]];
nod.forEach(([t, v, c]) => rot('head', t, v, c)); follow(nod, 0.08, 0.8, (t, v, c) => rot('hat', Math.min(t, 2.6), v, c)); rot('hat', 0, 0);
for (const [t, r] of [[0, 0], [0.5, -1.5], [1.1, -1], [1.75, -2], [2.6, 0]]) rot('chest', t, r, EIO);
for (const [t, y] of [[0, 0], [0.4, 9], [0.8, 3], [1.7, 11], [2.0, 2], [2.6, 0]]) tr('brow', t, 0, y, EIO);      // brow bone: y = up on the face
face(0, 'eye', 'mouth');
const syl = [['mouth_MBP', 0.18], ['mouth_A', 0.26], ['mouth_E', 0.38], ['mouth_L', 0.48], ['mouth_A', 0.56], ['mouth', 0.7], ['mouth_O', 0.82], ['mouth_U', 0.92], ['mouth_FV', 1.02], ['mouth_A', 1.12],
  ['mouth_E', 1.24], ['mouth_MBP', 1.34], ['mouth', 1.46], ['mouth_A', 1.58], ['mouth_O', 1.7], ['mouth_E', 1.82], ['mouth_L', 1.92], ['mouth_A', 2.04], ['mouth_MBP', 2.16], ['mouth_smile', 2.28]];
for (const [m, t] of syl) att('mouth', t, m);
att('eye', 1.6, 'eye_happy'); att('eye', 2.05, 'eye'); blink(0.95);

// ============ POINTING (1.8 s): anticipation back, snap forward with overshoot, hold with life ============
anim('pointing', 1.8);
for (const s of ['l', 'r']) foot(s, 0, FOOT0[s][0], FOOT0[s][1], 0, ST);
for (const [t, dx, dy, c] of [[0, 0, 0, EI], [0.32, -45, 120, SNAP], [0.5, 392, 400, BACK], [0.68, 362, 380, EIO], [1.4, 366, 386, SOFT], [1.8, 362, 380, SOFT]]) hand('r', t, dx, dy, c);
for (const [t, dx, dy, c] of [[0, 0, 0, EI], [0.32, 20, 10, SNAP], [0.5, -40, 30, BACK], [0.75, -25, 15, EIO], [1.8, -25, 15, EIO]]) hand('l', t, dx, dy, c);
for (const [t, r, c] of [[0, 0, EI], [0.32, 6, SNAP], [0.5, -9, BACK], [0.7, -5, EIO], [1.8, -5, EIO]]) rot('hip', t, r, c);
for (const [t, y, c] of [[0, 0, EI], [0.32, -10, SNAP], [0.5, 4, EIO], [0.7, 0, EIO], [1.8, 0, EIO]]) tr('hip', t, 0, y, c);
const ph = [[0, 0, EI], [0.32, 6, SNAP], [0.52, -6, BACK], [0.72, -2, EIO], [1.3, -3, SOFT], [1.8, -2, SOFT]]; ph.forEach(([t, v, c]) => rot('head', t, v, c));
follow(ph, 0.09, 1.4, (t, v, c) => rot('hat', Math.min(t, 1.8), v, c)); rot('hat', 0, 0);
for (const [t, y] of [[0, 0], [0.32, -4], [0.5, 10], [0.9, 6], [1.8, 6]]) tr('brow', t, 0, y, EIO);
face(0, 'eye', 'mouth'); att('eye', 0.32, 'eye_lidHalf'); att('eye', 0.5, 'eye_wideXL'); att('mouth', 0.5, 'mouth_O'); att('mouth', 0.9, 'mouth_smile'); att('eye', 0.9, 'eye'); blink(1.45);

// ============ SURPRISED (1.4 s): squash, take (up, arms flung, hat pops), hang, settle ============
anim('surprised', 1.4);
for (const [t, y, c] of [[0, 0, EI], [0.14, -18, SNAP], [0.32, 42, EO], [0.5, 30, EIO], [0.66, -8, BACK], [0.85, 0, EIO], [1.4, 0, EIO]]) tr('hip', t, 0, y, c);
for (const [t, y, c] of [[0, 1, EI], [0.14, 0.95, SNAP], [0.32, 1.05, EO], [0.66, 1, EIO], [1.4, 1, EIO]]) sc('chest', t, 1, y, c);
for (const s of ['l', 'r']) for (const [t, y, c] of [[0, 0, EI], [0.14, 0, SNAP], [0.32, 22, EO], [0.52, 10, EI], [0.6, 0, LIN], [1.4, 0, LIN]]) foot(s, t, FOOT0[s][0], FOOT0[s][1] + y, 0, c);
for (const s of ['l', 'r']) for (const [t, dx, dy, c] of [[0, 0, 0, EI], [0.14, 20, -10, SNAP], [0.32, s === 'r' ? 70 : -30, 470, EO], [0.55, s === 'r' ? 60 : -25, 440, EIO], [0.85, s === 'r' ? 70 : 0, 220, EIO], [1.4, s === 'r' ? 60 : 0, 200, EIO]]) hand(s, t, dx, dy, c);
for (const [t, r, c] of [[0, 0, EI], [0.14, -3, SNAP], [0.32, 9, EO], [0.66, 3, EIO], [1.4, 3, EIO]]) rot('head', t, r, c);
for (const [t, x, y, r, c] of [[0, 0, 0, 0, EI], [0.18, 0, 0, 0, SNAP], [0.38, -10, 85, 18, EO], [0.6, 0, -6, -4, EI], [0.7, 0, 8, 3, EO], [0.8, 0, 0, 0, EIO], [1.4, 0, 0, 0, EIO]]) { tr('hat', t, x, y, c); rot('hat', t, r, c); }
for (const [t, y] of [[0, 0], [0.14, -3], [0.3, 16], [0.8, 12], [1.4, 11]]) tr('brow', t, 0, y, EIO);
face(0); att('eye', 0.14, 'eye_closed'); att('eye', 0.3, 'eye_wideXL'); att('mouth', 0.3, 'mouth_gasp'); att('mouth', 0.9, 'mouth_O');

// ============ SITTING (1.6 s): feet planted, the hips travel back and down, the chest leans forward to balance, hands come to the knees ============
const SIT = { hipX: -95, hipY: -170, lean: -6, hands: [150, 110] };
anim('sitting', 1.6);
for (const s of ['l', 'r']) foot(s, 0, FOOT0[s][0], FOOT0[s][1], 0, ST);
for (const [t, x, y, c] of [[0, 0, 0, EI], [0.18, 0, -12, EIO], [0.95, SIT.hipX * 0.85, SIT.hipY * 0.92, EIO], [1.15, SIT.hipX, SIT.hipY - 6, EO], [1.35, SIT.hipX, SIT.hipY, EIO], [1.6, SIT.hipX, SIT.hipY, EIO]]) tr('hip', t, x, y, c);
for (const [t, r, c] of [[0, 0, EI], [0.25, -6, EIO], [0.7, -24, EIO], [1.15, -10, EO], [1.35, SIT.lean, EIO], [1.6, SIT.lean, EIO]]) rot('hip', t, r, c);
for (const [t, r, c] of [[0, 0, EI], [0.7, 14, EIO], [1.2, 3, EIO], [1.6, 2, EIO]]) rot('head', t, r, c);
follow([[0, 0, EI], [0.7, 6, EIO], [1.2, -2, EIO], [1.6, 0, EIO]], 0.1, 1, (t, v, c) => rot('hat', Math.min(t, 1.6), v, c)); rot('hat', 0, 0);
for (const s of ['l', 'r']) for (const [t, dx, dy, c] of [[0, 0, 0, EI], [0.6, 170, 220, EIO], [1.15, SIT.hands[0] + 8, SIT.hands[1] - 6, EO], [1.35, ...SIT.hands, EIO], [1.6, ...SIT.hands, EIO]]) hand(s, t, s === 'l' ? dx - 10 : dx, dy, c);
face(0); blink(1.4);

// ============ STANDING UP (1.4 s): weight forward over the feet, push on the knees, rise, overshoot, settle ============
anim('standing_up', 1.4);
for (const s of ['l', 'r']) foot(s, 0, FOOT0[s][0], FOOT0[s][1], 0, ST);
for (const [t, x, y, c] of [[0, SIT.hipX, SIT.hipY, EIO], [0.35, SIT.hipX + 25, SIT.hipY - 4, EIO], [0.85, -10, -6, EO], [1.0, 0, 7, EIO], [1.2, 0, -2, EIO], [1.4, 0, 0, EIO]]) tr('hip', t, x, y, c);
for (const [t, r, c] of [[0, SIT.lean, EIO], [0.35, -30, EIO], [0.8, -8, EO], [1.0, 3, EIO], [1.2, -1, EIO], [1.4, 0, EIO]]) rot('hip', t, r, c);
for (const [t, r, c] of [[0, 2, EIO], [0.35, 16, EIO], [0.85, 2, EO], [1.05, -2, EIO], [1.4, 0, EIO]]) rot('head', t, r, c);
follow([[0, 0, EIO], [0.35, 6, EIO], [0.85, -3, EO], [1.05, 2, EIO], [1.4, 0, EIO]], 0.1, 1, (t, v, c) => rot('hat', Math.min(t, 1.4), v, c)); rot('hat', 0, 0);
for (const s of ['l', 'r']) for (const [t, dx, dy, c] of [[0, ...SIT.hands, EIO], [0.35, 175, 150, EIO], [0.55, 140, 120, EIO], [0.95, 20, 15, EO], [1.4, 0, 0, EIO]]) hand(s, t, s === 'l' ? dx - 10 : dx, dy, c);
face(0); att('eye', 0.35, 'eye_lidHalf'); att('eye', 0.9, 'eye');

// ============ FALLING (1.7 s): slip on the front foot, legs fly up, the body tips back, lands on the back, bounce, dazed ============
anim('falling', 1.7);
for (const [t, x, y, c] of [[0, 0, 0, EI], [0.12, 0, -10, EI], [0.42, -110, -150, EI], [0.56, -150, -182, LIN], [0.64, -152, -164, EO], [0.72, -152, -176, EIO], [1.7, -152, -176, EIO]]) tr('hip', t, x, y, c);
for (const [t, r, c] of [[0, 0, EI], [0.12, -4, EI], [0.42, 45, EI], [0.56, 84, LIN], [0.64, 80, EO], [0.72, 86, EIO], [1.7, 86, EIO]]) rot('hip', t, r, c);
for (const [t, y, c] of [[0, 1, EIO], [0.56, 1, LIN], [0.6, 0.9, EO], [0.7, 1.04, EIO], [0.8, 1, EIO], [1.7, 1, EIO]]) sc('chest', t, 1, y, c);
// the front foot slips forward and up, the back foot follows; both come down past the body, heels on the floor
for (const [t, x, y, r, c] of [[0, 10, 7, 0, EI], [0.12, 60, 9, 6, EI], [0.42, 150, 180, 40, EO], [0.56, 170, 120, 20, EI], [0.72, 175, 14, 0, EO], [1.7, 175, 14, 0, EIO]]) { foot('r', t, x, y, 0, c); rot('foot_r', t, r, c); }
for (const [t, x, y, r, c] of [[0, -12, 7, 0, EI], [0.18, -10, 7, -10, EI], [0.45, 90, 140, 25, EO], [0.6, 120, 90, 10, EI], [0.76, 130, 12, 0, EO], [1.7, 130, 12, 0, EIO]]) { foot('l', t, x, y, 0, c); rot('foot_l', t, r, c); }
for (const s of ['l', 'r']) for (const [t, dx, dy, c] of [[0, 0, 0, EI], [0.15, s === 'r' ? 90 : -40, 260, EO], [0.3, s === 'r' ? 40 : 60, 420, EIO], [0.45, s === 'r' ? 120 : -60, 360, EI], [0.58, s === 'r' ? 60 : -120, 300, EO], [0.75, s === 'r' ? 40 : -140, 280, EIO], [1.7, s === 'r' ? 40 : -140, 280, EIO]]) hand(s, t, dx, dy, c);
for (const [t, r, c] of [[0, 0, EI], [0.15, -8, EO], [0.42, -16, EI], [0.58, 10, EO], [0.72, 0, EIO], [1.7, -4, EIO]]) rot('head', t, r, c);
// hat jolts on the hit and settles askew; it stays on (the hat layer carries the hair, so it cannot fly off)
for (const [t, x, y, r, c] of [[0, 0, 0, 0, EI], [0.3, -10, 20, 12, EO], [0.56, -18, 30, 22, EI], [0.66, 8, -6, 4, EO], [0.8, 0, 0, 9, EIO], [1.7, 0, 0, 9, EIO]]) { tr('hat', t, x, y, c); rot('hat', t, r, c); }
face(0); att('eye', 0.12, 'eye_wideXL'); att('mouth', 0.12, 'mouth_gasp'); att('eye', 0.6, 'eye_closed'); att('mouth', 0.6, 'mouth_frown'); att('eye', 1.0, 'eye_half'); att('eye', 1.35, 'eye_closed'); att('eye', 1.5, 'eye_half');

const r = spawnSync('node', ['/home/user/rismamaylani15-commits/rigby2d/bin/rigby.js', 'call', 'batch_edit', '--path', FILE, '--operations', JSON.stringify(ops)], { encoding: 'utf8', maxBuffer: 1 << 26 });
console.log(ops.length, 'operations', r.status === 0 ? 'applied' : 'FAILED'); if (r.status !== 0) console.log((r.stdout + r.stderr).slice(-2000));
