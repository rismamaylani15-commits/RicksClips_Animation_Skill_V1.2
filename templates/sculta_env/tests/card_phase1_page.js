// Phase 1 test page: the Rigby2D adapter and the card renderer against the runtime itself.
import { RigbyCard } from '../env/rigby_card.js';
import { RigbyAdapter } from '../env/rigby_adapter.js';
import { toAffine } from '../../rigby2d_core/core/index.js';
const R = { checks: [] }, ok = (name, pass, info) => R.checks.push({ name, pass: !!pass, info });
const RIG = new URLSearchParams(location.search).get('rig') || '/sculta_env/characters/cowboy.rigby';
const load = () => RigbyCard.load(RIG, { id: 't', height: 1.75, clips: [{ anim: 'walk', at: 0, loop: true }] });
const px = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
// the region drawing the card used before the adapter: one affine picture per region quad (Pose.quads)
function reference(card) {
  const cv = new OffscreenCanvas(card.canvas.width, card.canvas.height), g = cv.getContext('2d'), k = card.ppu, ox = -card.bounds[0], oy = card.bounds[3];
  const pose = card.rig.pose, rx = pose.world[0].tx;
  for (const q of pose.quads(card.sk)) { if (q.kind !== 'region') continue; const img = card.images[q.image]; if (!img) continue; const p = q.positions;
    const ax = p[1][0] - p[0][0], ay = p[1][1] - p[0][1], bx = p[3][0] - p[0][0], by = p[3][1] - p[0][1];
    g.setTransform(k * ax / img.width, -k * ay / img.width, k * bx / img.height, -k * by / img.height, (p[0][0] - rx + ox) * k, (oy - p[0][1]) * k); g.drawImage(img, 0, 0); }
  return cv;
}
function diff(a, b) { const A = px(a), B = px(b); let max = 0, n = 0; for (let i = 0; i < A.length; i++) { const d = Math.abs(A[i] - B[i]); if (d > max) max = d; if (d > 40) n++; } return { max, over40: n / 4, of: A.length / 4 }; }
try {
  // 1. regions: the adapter path draws what the old region path drew, frame by frame
  const card = await load(), fps = 30; let worst = 0, worstN = 0;
  for (const f of [0, 7, 13, 22, 31, 45]) { const s = card.rig.sample(RigbyAdapter.time(f, fps)); card.draw(s.rootX); const d = diff(card.canvas, reference(card)); worst = Math.max(worst, d.max); worstN = Math.max(worstN, d.over40); }
  ok('regions match the runtime region drawing', worstN < 30, { worstMax: worst, worstPixelsOver40: worstN });
  // 2. frame accuracy: the same frame gives the same pixels, whatever came before
  const a1 = card.rig.sample(RigbyAdapter.time(17, fps)); card.draw(a1.rootX); const p1 = px(card.canvas).slice();
  card.rig.sample(RigbyAdapter.time(44, fps)); const a2 = card.rig.sample(RigbyAdapter.time(17, fps)); card.draw(a2.rootX); const p2 = px(card.canvas);
  let same = p1.length === p2.length; for (let i = 0; same && i < p1.length; i++) if (p1[i] !== p2[i]) same = false;
  ok('frame 17 is the same pixels after frame 44', same && a1.dist === a2.dist, { dist: a1.dist });
  // 3. mesh: the torso as a 3x3 mesh (per-triangle path) draws like the region it replaces
  const m = await load(), sk = m.sk, si = sk.slots.findIndex(s => /torso|chest|body/.test(s.name)), att = m.rig.pose.slotAttachment(sk, si);
  const before = await load(); before.rig.sample(0.5); before.draw(before.rig.sample(0.5).rootX);
  const A = toAffine(att.offset), uvs = [], verts = [], tris = [];
  for (let j = 0; j <= 2; j++) for (let i = 0; i <= 2; i++) { const u = i / 2, v = j / 2, p = A.apply([-att.width / 2 + u * att.width, att.height / 2 - v * att.height]); uvs.push(u, v); verts.push(p[0], p[1]); }
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const a = j * 3 + i; tris.push(a, a + 1, a + 4, a, a + 4, a + 3); }
  Object.assign(att, { type: 'mesh', uvs, vertices: verts, weights: null, triangles: tris, hull: 8, edges: null });
  const mm = new RigbyAdapter(sk, m.images, [{ anim: 'walk', at: 0, loop: true }]); m.rig = mm; const ms = mm.sample(0.5); let meshTris = 0;
  mm.geometry((img, bl, P, U, T) => { if (T.length === 24) meshTris += 8; }); m.draw(ms.rootX); const dm = diff(m.canvas, before.canvas);
  ok('a mesh part draws like the region it replaced', meshTris === 8 && dm.over40 < 200, { slot: sk.slots[si].name, meshTris, ...dm });
  // 4. clipping: the first slot turned into a clipping box round the head clips every later slot to it
  const c = await load(), csk = c.sk, order = c.rig.pose.drawOrder, first = order[0], hi = csk.slots.findIndex(s => /head/.test(s.name));
  c.rig.sample(0.5); const hb = (() => { const b = [Infinity, Infinity, -Infinity, -Infinity]; for (const q of c.rig.pose.quads(csk)) if (q.slot === hi) for (const [x, y] of q.positions) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } return b; })();
  const fa = c.rig.pose.slotAttachment(csk, first), boneW = c.rig.pose.world[csk.slots[first].bone], inv = boneW.inverse();
  const box = [[hb[0], hb[1]], [hb[2], hb[1]], [hb[2], hb[3]], [hb[0], hb[3]]].map(p => inv ? inv.apply(p) : p);
  Object.assign(fa, { type: 'clipping', vertices: box.flat(), vertexCount: 4, weights: null, end: order[order.length - 1] });
  const cc = new RigbyAdapter(csk, c.images, [{ anim: 'walk', at: 0, loop: true }]); c.rig = cc; const cs = cc.sample(0.5); c.draw(cs.rootX);
  const k = c.ppu, ox = -c.bounds[0], oy = c.bounds[3], D = px(c.canvas); let outside = 0, inside = 0;
  for (let y = 0; y < c.canvas.height; y++) for (let x = 0; x < c.canvas.width; x++) { if (D[(y * c.canvas.width + x) * 4 + 3] < 128) continue;
    const wx = x / k - ox + cs.rootX, wy = oy - y / k; (wx < hb[0] - 2 || wx > hb[2] + 2 || wy < hb[1] - 2 || wy > hb[3] + 2) ? outside++ : inside++; }
  ok('a clipping attachment keeps only what is inside it', inv && inside > 200 && outside === 0, { inside, outside, hasInvert: !!inv });
  // 5. events: keyed events come back once each, at film time, loops unrolled, window (t0, t1]
  const e = await load(), wa = e.sk.animations.find(a => a.name === 'walk'), d = wa.duration; wa.events = [{ time: 0.1, name: 'step_l' }, { time: d / 2 + 0.1, name: 'step_r' }];
  const ev = e.rig.events(0, 2 * d), ev2 = e.rig.events(0.1, 0.1), ev3 = e.rig.events(0.05, 0.1);
  ok('events in (t0, t1], loops unrolled', ev.length === 4 && Math.abs(ev[2].time - (d + 0.1)) < 1e-9 && ev2.length === 0 && ev3.length === 1, { all: ev.map(x => x.name + '@' + x.time.toFixed(3)), d });
  // 6. draw order keys: the adapter walks pose.drawOrder, the same order Pose.quads uses
  const o = await load(); o.rig.sample(0.5); const seen = []; o.rig.geometry((img) => seen.push(img)); const qs = o.rig.pose.quads(o.sk).filter(q => q.kind === 'region').map(q => o.images[q.image]).filter(Boolean);
  ok('pieces come in the runtime draw order', seen.length === qs.length && seen.every((x, i) => x === qs[i]), { pieces: seen.length });
} catch (err) { R.error = String(err.stack || err); }
window.RESULT = R;
