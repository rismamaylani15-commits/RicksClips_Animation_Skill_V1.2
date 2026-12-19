// node tests/frame_phase3.mjs: Phase 3 checks, camera framing and anti-clipping on a Rigby2D character.
// A follow shot set too tight on purpose; the character walks, points, jumps in surprise and falls. With framing on,
// no drawn part leaves the picture on any frame and the camera distance changes smoothly; with framing off the same
// shot cuts limbs (so the test can see clipping).
import fs from 'fs'; import path from 'path'; import * as THREE from 'three';
import { Skeleton } from '../../rigby2d_core/core/index.js';
import { unzip } from '../../rigby2d_core/editor/zip.js';
import { RigbyAdapter } from '../env/rigby_adapter.js';
import { CineCamera } from '../env/camera.js';
import { characterBox } from '../env/framing.js';
const HERE = path.dirname(new URL(import.meta.url).pathname), FPS = 30;
const files = unzip(new Uint8Array(fs.readFileSync(path.join(HERE, '../characters/cowboy.rigby')))), sk = Skeleton.fromJson(new TextDecoder().decode(files.get('project.json')));
const images = {}; for (const [p] of files) if (p.startsWith('images/')) images[p.slice(7, -4)] = { width: 1, height: 1 };
const clips = [{ anim: 'walk', at: 0, loop: true }, { anim: 'pointing', at: 1.5, loop: false }, { anim: 'surprised', at: 3, loop: false }, { anim: 'falling', at: 4, loop: false }];
// the parts of RigbyCard.update that place the card (no canvas in Node)
function makeCard() {
  const rig = new RigbyAdapter(sk, images, clips); rig.setup(); const s0 = rig.bounds(), mpu = 1.75 / (s0[3] - Math.min(0, s0[1]));
  const group = new THREE.Group(), card = new THREE.Object3D(); group.add(card);
  const c = { rig, mpu, card, group, height: 1.75, flip: 1, lift: 0, velocity: new THREE.Vector3(), position: new THREE.Vector3() };
  c.update = (t, dt, cam) => { const s = rig.sample(t), prev = c.position.clone(); c.lift = Math.max(0, -s.low) * mpu;
    c.position.set(s.dist * mpu, c.lift, 0); c.velocity.copy(c.position).sub(prev).divideScalar(dt); if (c.velocity.length() > 8) c.velocity.set(0, 0, 0);
    group.position.copy(c.position); const to = cam.position.clone().sub(c.position); card.rotation.set(0, Math.atan2(to.x, to.z), 0); };
  return c;
}
function run(frame) {
  const c = makeCard(), cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.05, 500); cam.position.set(0, 1, 3);
  const cine = new CineCamera(cam, [{ start: 0, end: 6, type: 'follow', follow: 'hero', offset: [0, 0.3, 1.9], look: [0, 0.95, 0], lead: 0, handheld: 0, frame }], () => c);
  let lowCam = Infinity, clipped = 0, worst = 0, dMax = 0, sMax = 0, hMax = 0, prevB = null, prevS = null, prevH = null;
  for (let f = 0; f <= 5.5 * FPS; f++) { const t = f / FPS; c.update(t, 1 / FPS, cam); cine.update(t, 1 / FPS); cam.updateMatrixWorld();
    const ndc = characterBox(c, t, { look: 0, pad: 0 }).map(p => p.clone().project(cam)), m = Math.max(...ndc.map(p => Math.max(Math.abs(p.x), Math.abs(p.y))));
    worst = Math.max(worst, m); if (m > 1.0005) clipped++; lowCam = Math.min(lowCam, cam.position.y);
    // scale on screen: the projected height of a fixed 1.75 m upright at the character (pose changes do not count)
    const b = cine.pullBack || 0, h = c.position.clone().setY(1.75).project(cam).y - c.position.clone().setY(0).project(cam).y;
    const sh = cine.framing.shift; if (prevS !== null) sMax = Math.max(sMax, Math.abs(sh - prevS)); prevS = sh;
    if (prevB !== null) dMax = Math.max(dMax, Math.abs(b - prevB)); if (prevH !== null) hMax = Math.max(hMax, Math.abs(h - prevH) / prevH); prevB = b; prevH = h; }
  return { lowestCameraY: +lowCam.toFixed(2), clipped, worst: +worst.toFixed(3), maxStepM: +dMax.toFixed(3), maxShiftStepM: +sMax.toFixed(3), maxScreenSizeStep: +(hMax * 100).toFixed(1) + '%' };
}
const off = run(false), on = run(undefined);
console.log('framing off:', JSON.stringify(off)); console.log('framing on: ', JSON.stringify(on));
const checks = [['the tight shot clips limbs without framing', off.clipped > 0], ['with framing no frame clips any part', on.clipped === 0], ['the camera keeps its height (never under the floor)', on.lowestCameraY > 0.2],
  ['camera distance moves at most 0.12 m per frame', on.maxStepM <= 0.12], ['camera slides sideways at most 0.12 m per frame', on.maxShiftStepM <= 0.12], ['character scale on screen changes at most 4 % per frame', parseFloat(on.maxScreenSizeStep) <= 4]];
for (const [n, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'} ${n}`);
const fail = checks.some(c => !c[1]); console.log(fail ? 'PHASE 3: FAIL' : 'PHASE 3: PASS'); process.exit(fail ? 1 : 0);
