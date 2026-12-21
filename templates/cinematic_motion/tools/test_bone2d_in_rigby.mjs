// Compatibility test: a rig exported by Bone 2D (Spine 4.3 JSON) played by the Rigby2D runtime.
import fs from 'node:fs';
import { readSkeletonJson, Pose, AnimationState } from '../vendor/rigby2d-core/index.js';
const json = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const { skeleton: sk, warnings } = readSkeletonJson(json, 'kit.json');
const pose = new Pose(sk), st = new AnimationState();
const out = { spine: json.skeleton?.spine, bones: sk.bones.length, slots: sk.slots.length, ik: sk.ik.length,
  otherConstraints: (json.constraints ?? []).filter((c) => c.type !== 'ik').map((c) => c.type), animations: sk.animations.map((a) => a.name), warnings: warnings?.length ?? 0, played: {} };
for (const a of sk.animations) {
  st.stop(); pose.setToSetup?.(sk); st.play(sk, a.name, true, 0);
  let nan = 0;
  for (let i = 0; i < 60; i++) { st.update(sk, 1 / 30); st.apply(sk, pose); pose.physicsDelta = 1 / 30; pose.updateWorld(sk); for (const w of pose.world) if (!Number.isFinite(w.tx + w.ty + w.a + w.d)) nan++; }
  out.played[a.name] = nan ? `NaN x${nan}` : 'ok (60 frames)';
}
console.log(JSON.stringify(out, null, 1));
