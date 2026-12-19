// node tests/feet_phase5.mjs: Phase 5 checks, foot contact of Rigby2D characters (env/feet.js, as RigbyCard uses it).
// Walk and run on three rigs: a planted foot's contact corner does not slide once it has settled; steps land left, right, left...;
// on a slope and on bumpy ground (feet raised onto it by their leg IK) no foot goes into the ground and a planted foot stands on it.
import fs from 'fs'; import path from 'path';
import { Skeleton } from '../../rigby2d_core/core/index.js';
import { unzip } from '../../rigby2d_core/editor/zip.js';
import { RigbyAdapter } from '../env/rigby_adapter.js';
import { FootContact, standOnGround } from '../env/feet.js';
const HERE = path.dirname(new URL(import.meta.url).pathname), FPS = 30; let fails = 0;
const ok = (name, pass, info) => { if (!pass) fails++; console.log(`${pass ? 'PASS' : 'FAIL'} ${name} ${JSON.stringify(info)}`); };
const GROUNDS = { flat: () => 0, slope: (x) => 0.12 * x, bumps: (x, z) => 0.05 * Math.sin(x * 4) + 0.03 * Math.sin(z * 3 + x) };
for (const n of ['cowboy', 'garbo', 'farmer']) for (const anim of ['walk', 'run']) {
  const files = unzip(new Uint8Array(fs.readFileSync(path.join(HERE, `../characters/${n}.rigby`)))), sk = Skeleton.fromJson(new TextDecoder().decode(files.get('project.json')));
  const images = {}; for (const [p] of files) if (p.startsWith('images/')) images[p.slice(7, -4)] = {};
  const rig = new RigbyAdapter(sk, images, [{ anim, at: 0, loop: true }]); rig.setup(); const s0 = rig.bounds(), mpu = 1.75 / (s0[3] - Math.min(0, s0[1]));
  const dir = { x: 1, z: 0 }, fc = new FootContact(rig, mpu, FPS), T = 3 * rig.anim(anim).duration;
  let slide = 0, downs = [], sink = 0, standGap = 0, worstAt = ''; const last = {};
  for (const [gname, g] of Object.entries(GROUNDS)) for (let f = 0; f <= Math.round(T * FPS); f++) {
    const t = f / FPS, base = fc.at(t), pos = { x: base.s.dist * mpu + base.lock, z: 0.3 }, { feet, events, y } = standOnGround(fc, t, pos, dir, g);
    let planted = []; for (const ft of feet) { const wx = pos.x + ft.x * mpu, gy = g(wx, pos.z), bottom = y + ft.y * mpu - gy; sink = Math.min(sink, bottom); if (ft.planted) planted.push(bottom);
            // how far the contact corner moves over one stance, once settled (2 frames after landing; a heel-to-toe roll starts a new corner)
      if (gname === 'flat') { const cx = pos.x + ft.xs[ft.k] * mpu, L = last[ft.side], age = ft.planted ? (L?.age ?? 0) + 1 : 0, same = L && L.planted && ft.planted && L.k === ft.k && Math.abs(cx - L.cx) < 0.03;
        const from = same && age > 3 ? L.from : cx; if (same && age > 3) slide = Math.max(slide, Math.abs(cx - from)); last[ft.side] = { planted: ft.planted, k: ft.k, cx, age, from }; } }
    if (planted.length && Math.min(...planted) > standGap) { standGap = Math.min(...planted); worstAt = `${gname} t=${t.toFixed(2)}`; }
    if (gname === 'flat') downs.push(...events.filter(e => e.type === 'down').map(e => e.side)); }
  const alternates = downs.every((d, i) => !i || d !== downs[i - 1]);
  ok(`${n} ${anim}: a planted foot drifts at most 1 cm over a stance`, slide <= 0.01, { slideCm: +(slide * 100).toFixed(2) });
  ok(`${n} ${anim}: steps land l, r, l, r (${downs.length} in 3 cycles)`, alternates && downs.length >= 5 && downs.length <= 7, { downs: downs.join('') });
  ok(`${n} ${anim}: on flat, slope and bumps no foot sinks over 0.5 cm, a planted foot stands within 1 cm`, sink > -0.005 && standGap < 0.01, { sinkCm: +(sink * 100).toFixed(2), standGapCm: +(standGap * 100).toFixed(2), worstAt });
}
console.log(fails ? `PHASE 5 FEET: FAIL (${fails})` : 'PHASE 5 FEET: PASS'); process.exit(fails ? 1 : 0);
