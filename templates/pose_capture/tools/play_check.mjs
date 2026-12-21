// Reads the saved rig + 'mocap' animation back with the Rigby2D runtime and plays it through.
// node tools/play_check.mjs OUTDIR/rigby2d_rig_with_mocap.json
import fs from 'node:fs';
import { readSkeletonJson, Pose, AnimationState } from '../vendor/rigby2d-core/index.js';
const { skeleton: sk, warnings } = readSkeletonJson(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), 'rig.json');
const a = sk.animations.find((x) => x.name === 'mocap');
const pose = new Pose(sk), st = new AnimationState(); st.play(sk, 'mocap', false, 0);
let nan = 0, frames = 0;
for (let t = 0; t <= a.duration; t += 1 / 30) { st.update(sk, frames ? 1 / 30 : 0); st.apply(sk, pose); pose.physicsDelta = 1 / 30; pose.updateWorld(sk); frames++; for (const w of pose.world) if (!Number.isFinite(w.tx + w.ty + w.a + w.d)) nan++; }
console.log(JSON.stringify({ bones: sk.bones.length, animations: sk.animations.map((x) => x.name), duration_s: +a.duration.toFixed(3), played_frames: frames, nan, warnings: warnings?.length ?? 0 }));
