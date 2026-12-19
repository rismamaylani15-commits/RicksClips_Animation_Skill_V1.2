// node tests/ground_phase2.mjs [rig.rigby ...]: Phase 2 checks, a Rigby2D character on a ground plane.
// Every frame (30 fps) of every animation: nothing drawn goes into the floor (the card's lift), and the grounded
// animations keep their lowest point on the floor (no floating). Hops and falls may leave the floor, but a fall ends on it.
import fs from 'fs'; import path from 'path';
import { Skeleton } from '../../rigby2d_core/core/index.js';
import { unzip } from '../../rigby2d_core/editor/zip.js';
import { RigbyAdapter } from '../env/rigby_adapter.js';
const HERE = path.dirname(new URL(import.meta.url).pathname), rigs = process.argv.slice(2);
if (!rigs.length) rigs.push(...['cowboy', 'garbo', 'farmer'].map(n => path.join(HERE, `../characters/${n}.rigby`)));
const AIRBORNE = /run|surprised|jump|hop|fall/, FLOAT_CM = 1.0, SINK_CM = 0.5; let fails = 0;
for (const f of rigs) {
  const files = unzip(new Uint8Array(fs.readFileSync(f))), sk = Skeleton.fromJson(new TextDecoder().decode(files.get('project.json')));
  const images = {}; for (const [p] of files) if (p.startsWith('images/')) images[p.slice(7, -4)] = { width: 1, height: 1 };
  const ad = new RigbyAdapter(sk, images, [{ anim: sk.animations[0].name, at: 0, loop: true }]); ad.setup();
  const s0 = ad.bounds(), mpu = 1.75 / (s0[3] - Math.min(0, s0[1]));   // as RigbyCard: setup pose = 1.75 m
  for (const a of sk.animations) {
    let sink = Infinity, float = -Infinity, lifted = 0, last = 0;
    for (let fr = 0; fr <= Math.round(a.duration * 30); fr++) { ad.poseAt(a, fr / 30); const low = ad.bounds()[1] * mpu, lift = Math.max(0, -low), lowest = (low + lift) * 100;
      sink = Math.min(sink, lowest); float = Math.max(float, lowest); lifted = Math.max(lifted, lift * 100); last = lowest; }
    const bad = sink < -SINK_CM || (!AIRBORNE.test(a.name) && float > FLOAT_CM) || (/fall/.test(a.name) && last > FLOAT_CM); if (bad) fails++;
    console.log(`${bad ? 'FAIL' : 'PASS'} ${path.basename(f)} ${a.name.padEnd(12)} lowest ${sink.toFixed(1)}..${float.toFixed(1)} cm, lifted up to ${lifted.toFixed(1)} cm`);
  }
}
console.log(fails ? `PHASE 2: FAIL (${fails})` : 'PHASE 2: PASS'); process.exit(fails ? 1 : 0);
