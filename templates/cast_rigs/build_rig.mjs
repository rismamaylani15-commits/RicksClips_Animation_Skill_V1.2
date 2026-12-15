// Side-view stick-limb rig for Rigby2D, built bone by bone (AutoRig put the knees upside down on stick legs).
//   node build_rig.mjs <layers dir> <out.rigby>   (layers: the parts as PNG on one canvas + meta.json with the joints)
// World: x right, y up, 0 = the ground under the hips. Units = art pixels. Parts are the layers/*.png cut from the locked char2d character.
import fs from 'fs';
const RB = '/home/user/rismamaylani15-commits/rigby2d/src/';
const { Skeleton, makeBone, makeSlot, makeAttachment, transform, Pose } = await import(RB + 'core/index.js');
const { workfileBytes } = await import(RB + 'cli/project.js');
const { decodePng, encodePng } = await import(RB + 'mcp/png.js');
const [LAY = 'layers', OUT = 'garbo.rigby'] = process.argv.slice(2);
const meta = JSON.parse(fs.readFileSync(LAY + '/meta.json')), G = meta.G, toW = (x, y) => [x - meta.CX, G - y];
const sk = new Skeleton(); sk.name = OUT.split('/').pop().replace('.rigby', ''); sk.bones = [];
const idx = {};
// bones from WORLD points: name, parent, start, end (len + direction), inherit
const B = (name, parent, a, b, inherit = 'normal') => { const P = parent ? sk.bones[idx[parent]] : null; idx[name] = sk.bones.length;
  const ang = b ? Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI : 0, len = b ? Math.hypot(b[0] - a[0], b[1] - a[1]) : 0;
  const bone = makeBone(name, parent ? idx[parent] : null, transform(0, 0, 0), len); bone.inherit = inherit; bone._w = { a, ang }; sk.bones.push(bone); return bone; };
const hipW = toW(400, meta.hipY), shW = meta.shY, kneeY = meta.hipY + meta.legL / 2, ankY = G - 7, elbY = shW + meta.armL / 2, wriY = shW + meta.armL;
B('root', null, [0, 0], null);
B('hip', 'root', hipW, [hipW[0], hipW[1] + 120]);
B('chest', 'hip', [0, hipW[1] + 120], toW(400, shW));
B('head', 'chest', toW(400, meta.bodyTop + 30), toW(400, meta.headCentre[1] - 160));
B('brow', 'head', toW(440, meta.headCentre[1] - 45), toW(500, meta.headCentre[1] - 45));
B('mouth', 'head', toW(470, meta.headCentre[1] + 45), toW(500, meta.headCentre[1] + 45));
B('hat', 'head', toW(380, meta.headCentre[1] - 120), toW(560, meta.headCentre[1] - 120));
for (const [s, hx, sx] of [['l', 388, 402], ['r', 410, 414]]) {
  B('upperarm_' + s, 'chest', toW(sx, shW), toW(sx, elbY)); B('forearm_' + s, 'upperarm_' + s, toW(sx, elbY), toW(sx, wriY)); B('hand_' + s, 'forearm_' + s, toW(sx, wriY), toW(sx + 1, wriY + 20));
  B('thigh_' + s, 'hip', toW(hx, meta.hipY), toW(hx, kneeY)); B('shin_' + s, 'thigh_' + s, toW(hx, kneeY), toW(hx, ankY));
  B('foot_' + s, 'shin_' + s, toW(hx, ankY), toW(hx + 44, ankY), 'onlyTranslation');      // the foot keeps its own angle (flat on the floor unless keyed)
  B('ik_foot_' + s, 'root', toW(hx, ankY), null);
}
for (const [s, sx] of [['l', 402], ['r', 414]]) B('ik_hand_' + s, 'chest', toW(sx, wriY), null);   // hand targets ride the chest: a lean carries the hands with it
// world -> local setup transforms (no scale): local = parent world inverse applied
for (const b of sk.bones) { const p = b.parent == null ? null : sk.bones[b.parent]; const pw = p ? p._w : { a: [0, 0], ang: 0 }, r = -pw.ang * Math.PI / 180;
  const dx = b._w.a[0] - pw.a[0], dy = b._w.a[1] - pw.a[1];
  b.setup = transform(dx * Math.cos(r) - dy * Math.sin(r), dx * Math.sin(r) + dy * Math.cos(r), b.inherit === 'onlyTranslation' ? b._w.ang : b._w.ang - pw.ang); }
// foot under onlyTranslation: its rotation is world, so make the setup rotation the world angle (set above); IK targets under root: world angle 0
// slots: each layer on its bone, attachment placed where the layer was drawn
const pose = new Pose(sk), pngs = new Map();
const order = ['thigh_l', 'shin_l', 'foot_l', 'upperarm_l', 'forearm_l', 'hand_l', 'torso', 'thigh_r', 'shin_r', 'foot_r', 'head', 'eye', 'brow', 'mouth', 'hat', 'upperarm_r', 'forearm_r', 'hand_r'];
const onBone = { torso: 'chest', head: 'head', eye: 'head', brow: 'brow', mouth: 'mouth', hat: 'hat' };
const alts = { eye: ['eye_closed', 'eye_half', 'eye_happy', 'eye_wideXL', 'eye_angry', 'eye_lidHalf'], mouth: ['mouth_A', 'mouth_E', 'mouth_O', 'mouth_U', 'mouth_MBP', 'mouth_FV', 'mouth_L', 'mouth_smile', 'mouth_gasp', 'mouth_frown'] };
const trim = n => { const img = decodePng(new Uint8Array(fs.readFileSync(LAY + '/' + n + '.png'))); let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (img.data[(y * img.width + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) d.set(img.data.subarray(((y + y0) * img.width + x0) * 4, ((y + y0) * img.width + x1 + 1) * 4), y * w * 4);
  pngs.set(n, encodePng({ width: w, height: h, data: d })); sk.images.push({ name: n, path: null, width: w, height: h }); return { w, h, c: toW(x0 + w / 2, y0 + h / 2) }; };
const attOf = (n, bone) => { const t = trim(n), W = pose.world[idx[bone]], inv = W.inverse(), l = inv.apply(t.c), rot = -Math.atan2(W.b, W.a) * 180 / Math.PI; return makeAttachment(n, n, transform(l[0], l[1], rot), t.w, t.h); };
for (const n of order) { const bone = onBone[n] || n; const s = makeSlot(n, idx[bone], attOf(n, bone)); for (const a of alts[n] || []) s.attachments.push(attOf(a, bone)); sk.slots.push(s); }
for (const b of sk.bones) delete b._w;
const err = sk.validate(); if (err) throw new Error(err);
fs.writeFileSync(OUT, workfileBytes(sk, pngs)); console.log(OUT, sk.bones.length, 'bones', sk.slots.length, 'slots');
