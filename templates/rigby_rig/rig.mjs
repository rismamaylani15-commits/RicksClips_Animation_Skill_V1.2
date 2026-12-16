// RIGBY2D CHARACTER RIG (2026-12-15, CB: "every movement and every facial expression of a character uses rigby2d, no exceptions").
// One Rigby2D skeleton per film character. Every frame of a character is a Rigby2D pose:
//   - a library move ("m:walk/A") is an animation "move/<key>", keyed at the move's own time,
//   - a plain pose ("hold_watch", "point_up", ...) is an animation "pose/<key>",
//   - every face is an animation "face/<kit face>", every lip-sync mouth "mouth/<shape>", every blink "blink/<half|closed>".
// The film plays them with the Rigby2D runtime (templates/rigby2d_core: Pose.apply + updateWorld) and draws the result with the
// locked char2d look. An animation the film needs and the rig does not have yet is SEEDED once from the motion library / pose
// table / kit face table, written into the rig, and from then on read back from the rig like every other frame. Edit a move or
// a face in the Rigby2D editor (open the film's rigby/<who>.rigby) and the next render draws the edit.
// Coordinates: Rigby2D units = card pixels, origin = the card's ground point (CARD.CX, CARD.GY), y up. Rotation in degrees, counter-clockwise.
import { Skeleton, Animation, Pose, makeBone, makeSlot, makeAttachment, transform } from '../rigby2d_core/core/index.js';
import { setKey } from '../rigby2d_core/core/animation.js';

export const FPS = 30;
// [name, parent, x, y, length] in the rest pose (card pixels from the ground point, y up); arms and legs hang straight
const BONES = [
  ['root', null], ['body', 'root'], ['hips', 'body'], ['head', 'hips'], ['brow_r', 'head'], ['brow_l', 'head'], ['lids', 'head'],
  ['upperarm_r', 'hips'], ['forearm_r', 'upperarm_r'], ['hand_r', 'forearm_r'], ['upperarm_l', 'hips'], ['forearm_l', 'upperarm_l'], ['hand_l', 'forearm_l'],
  ['thigh_r', 'root'], ['shin_r', 'thigh_r'], ['foot_r', 'shin_r'], ['toe_r', 'foot_r'], ['thigh_l', 'root'], ['shin_l', 'thigh_l'], ['foot_l', 'shin_l'], ['toe_l', 'foot_l'],
  ['ik_hand_r', 'root'], ['ik_hand_l', 'root'], ['leg_r', 'root'], ['leg_l', 'root'],
];
// marker slots: their attachment name carries a state the drawing needs (which view, which layer a limb is on)
const MARKERS = {
  view: ['front', '34', 'side', 'back'], dir: ['right', 'left', 'right_mirror', 'left_mirror'],
  layer_arm_r: ['front', 'behind', 'over'], layer_arm_l: ['front', 'behind', 'over'],
  layer_leg_r: ['back', 'front', 'back_far', 'front_far'], layer_leg_l: ['back', 'front', 'back_far', 'front_far'],
  tgt_r: ['set'], tgt_l: ['set'],
};
const R2D = 180 / Math.PI;
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * R2D;        // rigby space (y up)
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const unwrap = (keys, t, v) => { if (!keys.length) return v; let p = keys[0]; for (const k of keys) if (k.time <= t) p = k; while (v - p.value > 180) v -= 360; while (v - p.value < -180) v += 360; return v; };

export function createRig(name, card, ch, art = {}) {
  const sk = new Skeleton(); sk.name = name;
  sk.bones = [];
  const idx = {}; BONES.forEach(([n, p], i) => { idx[n] = i; sk.bones.push(makeBone(n, p == null ? null : idx[p], transform(0, 0, 0), 0)); });
  // rest pose: a standing front view of this character (only for the editor's setup mode; every frame is keyed)
  const hipY = (ch.hipY ?? 610) - (ch.ground ?? 1010), sh = ch.sh || [70, 360], aL = ch.armL || 200, lL = ch.legL || 380;
  const set = (n, x, y, r = 0, len = 0) => { const b = sk.bones[idx[n]]; b.setup = transform(x, y, r); b.length = len; };
  set('body', 0, -hipY); set('hips', 0, 0); set('head', 0, (ch.hipY ?? 610) - (ch.hy ?? 200), 0, 80);
  set('brow_r', 0, 0); set('brow_l', 0, 0); set('lids', 0, 0);
  for (const [s, k] of [[-1, 'r'], [1, 'l']]) {
    set('upperarm_' + k, s * sh[0], (ch.hipY ?? 610) - sh[1], -90, aL / 2); set('forearm_' + k, aL / 2, 0, 0, aL / 2); set('hand_' + k, aL / 2, 0);
    set('thigh_' + k, s * 30, -hipY, -90, lL / 2); set('shin_' + k, lL / 2, 0, 0, lL / 2); set('foot_' + k, lL / 2, 0, 90, 40); set('toe_' + k, 40, 0);
    set('ik_hand_' + k, s * (ch.handX ?? 120), 0); set('leg_' + k, 0, 0);
  }
  // slots: art (what the editor shows) + markers (the state the drawing needs) + face parts
  const img = (n, w, h, vector) => { if (!sk.images.find(i => i.name === n)) sk.images.push({ name: n, path: null, width: w, height: h, ...(vector ? { vector } : {}) }); return n; };
  const slot = (n, bone, atts, show = atts[0]) => { const s = makeSlot(n, idx[bone], null); for (const a of atts) s.attachments.push(makeAttachment(a.name, a.image, transform(a.x || 0, a.y || 0, a.r || 0), a.w, a.h)); s.attachment = show ? show.name : null; sk.slots.push(s); };
  const tiny = '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/>';
  for (const [m, names] of Object.entries(MARKERS)) slot(m, 'root', names.map(n => ({ name: n, image: img('marker', 4, 4, tiny), w: 4, h: 4 })), null);
  for (const [n, a] of Object.entries(art)) slot(n, a.bone, a.atts.map(x => ({ ...x, image: img(x.image, x.w, x.h, x.vector) })), a.show === null ? null : undefined);
  for (const n of ['expr', 'eyes', 'mouth', 'face_fx']) if (!sk.slots.find(s => s.name === n)) slot(n, 'head', [], null);
  sk.extra.rigbyRig = { version: 1, card, ch };
  return sk;
}

export const loadRig = json => Skeleton.fromJson(json);
export const saveRig = sk => sk.toJson();

// a face-part attachment (name) on a slot, added on first use (the editor shows it as a small placeholder)
function ensureAtt(sk, slotName, name) {
  const s = sk.slots.find(x => x.name === slotName); if (!s || !name || s.attachments.some(a => a.name === name)) return;
  if (!sk.images.find(i => i.name === 'marker')) sk.images.push({ name: 'marker', path: null, width: 4, height: 4, vector: '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/>' });
  s.attachments.push(makeAttachment(name, 'marker', transform(0, 0, 0), 4, 4));
}

export class RigPlayer {
  constructor(sk) {
    this.sk = sk; this.pose = new Pose(sk); this.idx = {}; sk.bones.forEach((b, i) => this.idx[b.name] = i);
    this.slot = {}; sk.slots.forEach((s, i) => this.slot[s.name] = i); this.seeded = 0;
  }
  anim(name) { return this.sk.animations.find(a => a.name === name); }
  has(name, t = 0) { const a = this.anim(name); if (!a) return false; if (!name.startsWith('move/')) return true; return a.extra.keyTimes ? a.extra.keyTimes.some(k => Math.abs(k - t) < 5e-4) : false; }
  newAnim(name) { let a = this.anim(name); if (!a) { a = new Animation(name, 0); this.sk.animations.push(a); } return a; }
  // ---- writing keys (values are LOCAL transforms; stored as offsets from the setup pose, as Rigby2D keeps them)
  keyBone(a, bone, t, { x, y, rotation, sx, sy }) {
    const i = this.idx[bone], st = this.sk.bones[i].setup, tl = a.boneTimelineMut(i);
    if (rotation != null) setKey(tl.rotate, t, unwrap(tl.rotate, t, rotation - st.rotation));
    if (x != null) setKey(tl.translate, t, [x - st.x, y - st.y]);
    if (sx != null) setKey(tl.scale, t, [sx / (st.scale_x || 1), sy / (st.scale_y || 1)]);
    a.duration = Math.max(a.duration, t);
  }
  keySlot(a, slot, t, name) { const i = this.slot[slot]; if (i == null) return; ensureAtt(this.sk, slot, name); setKey(a.slotTimelineMut(i).attachment, t, name ?? null); a.duration = Math.max(a.duration, t); }
  // a chain parent -> child points (rigby space): first bone at p[0], each next bone at the previous one's length
  keyChain(a, t, names, pts, parentWorld) {
    let prevAng = 0;
    names.forEach((n, i) => {
      const p = pts[i], q = pts[i + 1];
      if (i === 0) { const l = parentWorld ? parentWorld.inverse().apply(p) : p, wa = q ? ang(p, q) : 0, pa = parentWorld ? Math.atan2(parentWorld.b, parentWorld.a) * R2D : 0;
        this.keyBone(a, n, t, { x: l[0], y: l[1], rotation: wa - pa }); prevAng = wa; return; }
      const len = dist(pts[i - 1], p), wa = q ? ang(p, q) : prevAng;
      this.keyBone(a, n, t, { x: len, y: 0, rotation: wa - prevAng }); prevAng = wa;
    });
  }
  // ---- reading: apply animations (later ones win; alpha < 1 blends numbers, attachments switch at alpha 0.5)
  eval(list) {
    const P = this.pose; P.reset(this.sk);
    for (const [name, t, alpha = 1] of list) { const a = this.anim(name); if (a) P.apply(this.sk, a, t, alpha); }
    P.updateWorld(this.sk); return P;
  }
  at(bone) { const w = this.pose.world[this.idx[bone]]; return [w.tx, w.ty]; }
  worldOf(bone) { return this.pose.world[this.idx[bone]]; }
  att(slot) { const i = this.slot[slot]; return i == null ? null : this.pose.attachment[i]; }
  local(bone) { return this.pose.local[this.idx[bone]]; }
}

// ---- card <-> rigby space
export const toR = (card, p) => [p[0] - card.CX, card.GY - p[1]];
export const fromR = (card, p) => [p[0] + card.CX, card.GY - p[1]];

// ================= MOVES =================
// geo (card pixels): { view, dir, mirror, piv, rot, t: [x, y], head, arms: [{ s, e, h, layer }], legs: [{ pts: [H, K, A, T], layer }] }
//   arms: shoulder, elbow (the curve's middle), hand, in the BODY frame (before the lean); legs: world points on the card.
export function writeMove(rp, name, time, card, geo) {
  const a = rp.newAnim(name), t = time;
  a.extra.keyTimes = [...new Set([...(a.extra.keyTimes || []), Math.round(t * 1e4) / 1e4])].sort((x, y) => x - y);
  rp.keySlot(a, 'view', t, geo.view); rp.keySlot(a, 'dir', t, (geo.dir === -1 ? 'left' : 'right') + (geo.mirror ? '_mirror' : ''));
  const piv = toR(card, geo.piv);
  rp.keyBone(a, 'body', t, { x: piv[0], y: piv[1], rotation: -geo.rot });
  rp.keyBone(a, 'hips', t, { x: geo.t[0], y: -geo.t[1] });               // hips = the body's own shift (P.x, P.y) inside the leaned frame
  rp.keyBone(a, 'head', t, { rotation: -(geo.head || 0) });
  // the body frame in rigby space, to place the arm chains under 'hips'
  // an arm point c (card px, before the lean) sits at hips-local toR(c) - toR(piv): hips = the body frame shifted by (P.x, P.y), turned about the pivot
  rp.eval([[name, t]]); const HW = rp.worldOf('hips'), inH = c => { const p = toR(card, c); return HW.apply([p[0] - piv[0], p[1] - piv[1]]); };
  geo.arms.forEach((ar, i) => { const k = i ? 'l' : 'r'; rp.keySlot(a, 'layer_arm_' + k, t, ar.layer);
    rp.keyChain(a, t, ['upperarm_' + k, 'forearm_' + k, 'hand_' + k], [ar.s, ar.e, ar.h].map(inH), HW); });
  geo.legs.forEach((lg, i) => { const k = i ? 'l' : 'r'; rp.keySlot(a, 'layer_leg_' + k, t, lg.layer);
    rp.keyChain(a, t, ['thigh_' + k, 'shin_' + k, 'foot_' + k, 'toe_' + k], lg.pts.map(p => toR(card, p)), null); });
  rp.seeded++;
}
export function readMove(rp, name, time, card, from = null) {   // from = { name, t, u }: the move it blends out of (phase 6), the new one weighs u
  rp.eval(from ? [[from.name, from.t], [name, time, from.u]] : [[name, time]]);
  const body = rp.local('body'), hips = rp.local('hips'), HW = rp.worldOf('hips'), inv = HW.inverse(), pivR = [body.x, body.y];
  const dirA = rp.att('dir') || 'right', geo = { view: rp.att('view') || 'side', dir: dirA.startsWith('left') ? -1 : 1, mirror: dirA.endsWith('_mirror'),
    piv: fromR(card, [body.x, body.y]), rot: -body.rotation, t: [hips.x, -hips.y], head: -rp.local('head').rotation, arms: [], legs: [] };
  for (const k of ['r', 'l']) {
    const loc = b => { const p = inv.apply(rp.at(b)); return fromR(card, [p[0] + pivR[0], p[1] + pivR[1]]); };
    geo.arms.push({ s: loc('upperarm_' + k), e: loc('forearm_' + k), h: loc('hand_' + k), layer: rp.att('layer_arm_' + k) || 'front' });
    geo.legs.push({ pts: ['thigh_', 'shin_', 'foot_', 'toe_'].map(b => fromR(card, rp.at(b + k))), layer: rp.att('layer_leg_' + k) || 'back' });
  }
  return geo;
}

// ================= PLAIN POSES =================
// q: { tgt: { '-1': [x, y] | undefined, '1': ... } (hand targets, card px), legs: [[dx, lift, bend], [..]], head, rot, dy }
export function writePose(rp, name, card, q) {
  const a = rp.newAnim(name);
  rp.keyBone(a, 'body', 0, { x: 0, y: -(q.dy || 0), rotation: -(q.rot || 0) }); rp.keyBone(a, 'head', 0, { rotation: -(q.head || 0) });
  for (const [s, k] of [[-1, 'r'], [1, 'l']]) {
    const tg = q.tgt[s]; rp.keySlot(a, 'tgt_' + k, 0, tg ? 'set' : null);
    if (tg) { const p = toR(card, tg); rp.keyBone(a, 'ik_hand_' + k, 0, { x: p[0], y: p[1] }); }
    const l = (q.legs || [])[s < 0 ? 0 : 1] || [0, 0, 0]; rp.keyBone(a, 'leg_' + k, 0, { x: l[0], y: l[1], rotation: l[2] });
  }
  rp.seeded++;
}
export function readPose(rp, name, card) {
  rp.eval([[name, 0]]);
  const body = rp.local('body'), q = { tgt: {}, legs: [], head: -rp.local('head').rotation, rot: -body.rotation, dy: -body.y };
  for (const [s, k] of [[-1, 'r'], [1, 'l']]) {
    if (rp.att('tgt_' + k)) q.tgt[s] = fromR(card, [rp.local('ik_hand_' + k).x, rp.local('ik_hand_' + k).y]);
    const L = rp.local('leg_' + k); q.legs.push([L.x, L.y, L.rotation]);
  }
  return q;
}

// ================= FACES =================
// kit face F = { expr, eyes, brows: [[raise, tilt, arch, bw], [..]], mouth, lidTilt, fx, ...extras } (char2d FACES)
const eyesName = e => e == null ? null : Array.isArray(e) ? e.join('|') : String(e);
const eyesOf = n => n == null ? undefined : n.includes('|') ? n.split('|') : n;
export function writeFace(rp, name, F) {
  const a = rp.newAnim(name);
  rp.keySlot(a, 'expr', 0, 'expr:' + (F.expr || 'standard'));
  rp.keySlot(a, 'eyes', 0, F.eyes != null ? 'eyes:' + eyesName(F.eyes) : null);
  rp.keySlot(a, 'mouth', 0, F.mouth != null ? 'mouth:' + F.mouth : null);
  rp.keySlot(a, 'face_fx', 0, F.fx && F.fx.length ? 'fx:' + F.fx.join('+') : null);
  (F.brows || [null, null]).forEach((b, i) => rp.keyBone(a, i ? 'brow_l' : 'brow_r', 0, b ? { x: 0, y: b[0], rotation: b[1], sx: b[3] ?? 1, sy: 1 + (b[2] || 0) / 10 } : { x: 0, y: -999, rotation: 0, sx: 1, sy: 1 }));
  rp.keyBone(a, 'lids', 0, { rotation: F.lidTilt || 0 });
  rp.seeded++;
}
export function writePart(rp, name, slot, value) { const a = rp.newAnim(name); rp.keySlot(a, slot, 0, value); rp.seeded++; }
// the face on this frame: apply the face (and the one it blends from), then the mouth and the blink on top
export function readFace(rp, list, FACES) {
  rp.eval(list);
  const ex = (rp.att('expr') || 'expr:standard').slice(5), base = FACES[ex] || FACES.standard, F = { ...base, expr: ex };
  const e = rp.att('eyes'), m = rp.att('mouth'), fx = rp.att('face_fx');
  F.eyes = e ? eyesOf(e.slice(5)) : base.eyes; if (m) F.mouth = m.slice(6); F.fx = fx ? fx.slice(3).split('+') : [];
  const br = ['brow_r', 'brow_l'].map(b => { const L = rp.local(b); return L.y < -500 ? null : [L.y, L.rotation, (L.scale_y - 1) * 10, L.scale_x]; });
  F.brows = br.some(Boolean) ? br.map(b => b || [0, 0, 0]) : null; F.lidTilt = rp.local('lids').rotation;
  return F;
}
