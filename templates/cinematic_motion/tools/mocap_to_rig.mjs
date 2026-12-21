// Video -> motion on the pirate rig with Rigby2D's own mocap module (cleanTrack: gap filling and
// zero-lag One Euro smoothing; footContacts; solveMotion: bones by angle, planted feet pinned with
// two-bone IK, key reduction). Input: JSON from tools/video2motion.py (MediaPipe Pose on the CPU).
// node tools/mocap_to_rig.mjs track.json out.json [startSec endSec]
import fs from 'node:fs';
import { cleanTrack, footContacts, solveMotion } from '../vendor/rigby2d-core/mocap.js';
import { readSkeletonJson } from '../vendor/rigby2d-core/index.js';
import { skeletonJson } from '../src/rig.mjs';
const [inF, outF, a = 0, b = 1e9] = process.argv.slice(2);
const tr = JSON.parse(fs.readFileSync(inF, 'utf8'));
const frames = tr.frames.filter((f) => f.t >= +a && f.t <= +b);
const track = { width: tr.width, height: tr.height, fps: tr.fps,
  frames: frames.map((f) => (f.points ? { image: f.points.map(([x, y, z, v]) => [x * tr.width, y * tr.height, z, v]) } : null)) };
const found = track.frames.filter(Boolean).length;
const clean = cleanTrack(track);
const contacts = footContacts(clean);
const sk = readSkeletonJson(skeletonJson(), 'pirate.json').skeleton;
const { animation, report } = solveMotion(clean, sk, { name: 'mocap', replace: true });
const keys = animation.bones?.reduce?.((n, t) => n + (t.keys?.length ?? 0), 0);
const summary = { frames: track.frames.length, with_body: found, contacts_l: contacts.l.filter(Boolean).length, contacts_r: contacts.r.filter(Boolean).length,
  duration: animation.duration, timelines: animation.bones?.length ?? Object.keys(animation).length, keys, report };
fs.writeFileSync(outF, JSON.stringify(summary, null, 1));
console.log(JSON.stringify(summary, null, 1).slice(0, 1500));
