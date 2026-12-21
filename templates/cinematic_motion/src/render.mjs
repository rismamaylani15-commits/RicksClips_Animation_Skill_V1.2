// Renders a scene to PNG stills and/or an MP4 (H.264, 30 fps, 720x1280) on the CPU:
// motion (Rigby2D) -> 2D ink layers (canvas) -> three.js deck (headless-gl) -> ffmpeg.
// node src/render.mjs scenes/pirate.mjs out/run --video [--from 0 --to 99 --stills 2.5,8.1]
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { PNG } from 'pngjs';
import * as THREE from 'three';
import { makeRenderer } from './gl.mjs';
import { perform } from './motion/solve.mjs';
import { CharacterPainter, CARD } from './draw.mjs';
import { buildWorld } from './world3d.mjs';
import { Channel, Spring, lerp, clamp, EASE } from './motion/core.mjs';
import { PX } from './rig.mjs';
import { writeSoundtrack } from './audio.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const [mod, outDir] = args;
const W = +opt('w', 720), H = +opt('h', 1280), FPS = 30;
fs.mkdirSync(outDir, { recursive: true });
const { build, SET } = await import(path.resolve(mod));
const S = build();
const t0 = Date.now();
const frames = perform(S, { fps: FPS, duration: S.duration });
fs.writeFileSync(path.join(outDir, 'motion.json'), JSON.stringify({ fps: FPS, duration: S.duration, marks: S.marks, events: S.events,
  frames: frames.map((f) => ({ t: f.t, th: f.th, pel: f.pel, J: f.J, feet: f.feet, hands: f.hands, torso: f.torso, ikErr: f.ikErr, objs: { ball: f.objs.ball?.pos, ballVis: f.objs.ball?.visible, rodTip: f.objs.rod?.tip, rodBottom: f.objs.rod?.bottom } })) }));
console.log(`motion: ${frames.length} frames in ${Date.now() - t0} ms`);

const world = await buildWorld(SET);
const { scene, P, cards, shadows } = world;
const M = (px) => px * PX;
const renderer = makeRenderer(W, H);
const camera = new THREE.PerspectiveCamera(34, W / H, 0.05, 200);
const painter = new CharacterPainter();

// camera: follows the pirate with lag (a camera operator, not a lock), dollies in for hand work
const mk = S.marks;
const dist = new Channel(4.6), lookY = new Channel(0.86);
dist.move(mk.tStop - 0.6, mk.tStop + 0.6, 3.8).move(mk.lIn + 0.6, mk.lIn + 1.8, 4.3).move(mk.gGrip - 0.6, mk.gGrip + 0.4, 3.9)
  .move(mk.tb - 0.8, mk.tb - 0.1, 3.7, 'io').move(mk.tb + 0.05, mk.tb + 0.6, 4.3, 'out').move(mk.hs0 - 1.6, mk.hs0 - 0.6, 4.8).move(mk.hsSit + 0.2, mk.hsSit + 1.4, 3.6);
const camX = new Spring(M(frames[0].pel.x) + 0.6, 1.1, 0.95), camZ = new Spring(0, 0.75, 1);
const lead = new Spring(0, 0.7, 1);

const from = +opt('from', 0), to = +opt('to', 1e9), every = +opt('every', 1);
const stills = (opt('stills', '') || '').split(',').filter(Boolean).map(Number);
const video = args.includes('--video');
let ff = null;
if (video) {
  ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(outDir, 'video_silent.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
}
const pix = new Uint8Array(W * H * 4);
const v3m = (p) => new THREE.Vector3(M(p.x), M(p.y), M(p.z));
const tEnd = Math.min(to, S.duration);
const stillIdx = new Set(stills.map((s) => Math.round(s * FPS)));
let rendered = 0;
for (const fr of frames) {
  const t = fr.t;
  // camera follows even on skipped frames so the springs stay true
  const vx = fr.i ? (fr.pel.x - frames[fr.i - 1].pel.x) * FPS : 0;
  lead.step(clamp(vx * 0.0028, -0.45, 0.45), 1 / FPS);
  const cx = camX.step(M(fr.pel.x) + lead.v, 1 / FPS), cz = camZ.step(M(fr.pel.z), 1 / FPS);
  const d = dist.at(t);
  const boom = mk.tb ? Math.max(0, 1 - (t - mk.tb) / 0.5) * (t >= mk.tb ? 1 : 0) : 0;
  const shake = boom * 0.035 * Math.sin(t * 90);
  camera.position.set(cx + 0.22 * Math.sin(t * 0.21) + shake, 0.95 + d * 0.07, cz + d);
  camera.lookAt(cx + shake * 0.5, lookY.at(t) - 0.05 + M(fr.pel.y - 86) * 0.4, cz);
  if (t < from || t > tEnd || (fr.i % every && !stillIdx.has(fr.i))) continue;

  // character layers
  const camDeck = { x: camera.position.x / PX, z: camera.position.z / PX };
  const pr = painter.paint(fr, camDeck);
  const O = pr.origin, R = pr.R;
  const center = new THREE.Vector3(M(O.x + R.x * (CARD.x0 + CARD.x1) / 2), M((CARD.y0 + CARD.y1) / 2), M(O.z + R.z * (CARD.x0 + CARD.x1) / 2));
  const yaw = Math.atan2(-R.z, R.x);
  [-0.12, 0, 0.12].forEach((depth, k) => {
    const card = cards[k];
    const tex = card.material.map;
    const img = pr.layers[k].g.getImageData(0, 0, pr.layers[k].c.width, pr.layers[k].c.height);
    tex.image.data.set(img.data); tex.needsUpdate = true;
    // move the layer along the camera ray: same picture, true depth for occlusion with props
    const toC = new THREE.Vector3().subVectors(camera.position, center);
    const dd = toC.length(), kk = (dd - depth) / dd;
    card.position.copy(camera.position).addScaledVector(toC, -kk);
    card.scale.setScalar(kk);
    card.rotation.set(0, yaw, 0);
  });
  // shadows
  const sh = (m, x, z, w, a) => { m.position.set(M(x), 0.003, M(z)); m.scale.set(w, w * 0.45, 1); m.material.opacity = a; m.visible = a > 0.01; };
  const air = clamp((fr.pel.y - 86) / 80, 0, 1);
  sh(shadows.body, fr.pel.x, fr.pel.z, 0.55 * (1 - 0.3 * air), 0.8 * (1 - 0.6 * air) * (fr.pel.y > 95 && fr.feet.l.p.y > 20 ? 0.3 : 1));
  for (const s of ['l', 'r']) { const f = fr.feet[s].p; sh(shadows[s], f.x + 4, f.z, 0.2, clamp(1 - (f.y - 5) / 25) * 0.9); }
  // props
  const ball = fr.objs.ball;
  P.ball.visible = !!ball?.visible;
  if (ball) P.ball.position.copy(v3m(ball.pos));
  sh(shadows.ball, ball?.pos.x ?? 0, ball?.pos.z ?? 0, 0.22, ball?.visible ? clamp(1 - ball.pos.y / 120) * 0.9 : 0);
  const rod = fr.objs.rod;
  if (rod) {
    P.rod.position.copy(v3m(rod.bottom));
    P.rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(rod.dir.x, rod.dir.y, rod.dir.z).normalize());
  }
  // shot: recoil, flash, smoke
  const ts = mk.tb !== undefined ? t - mk.tb : -1;
  P.cannon.position.x = P.cannon.userData.x0 + (ts >= 0 ? 0.32 * EASE.snap(clamp(ts / 0.12)) * (1 - EASE.io(clamp((ts - 0.6) / 1.4))) : 0);
  P.flash.visible = ts >= 0 && ts < 0.12;
  if (P.flash.visible) { P.flash.position.copy(v3m(SET.muzzle)).add(new THREE.Vector3(-0.12, 0, 0)); P.flash.scale.setScalar(0.12 + ts * 2.5); P.flash.material.opacity = 1 - ts / 0.12; }
  P.smoke.forEach((s, k) => {
    const u = ts - k * 0.025;
    s.visible = u > 0 && u < 2.6;
    if (!s.visible) return;
    const dir = new THREE.Vector3(-1, 0.25 + 0.12 * Math.sin(k * 2.1), 0.25 * Math.cos(k * 1.7));
    const travel = 1.6 * (1 - Math.exp(-u * 3.2)) * (0.6 + 0.08 * k);
    s.position.copy(v3m(SET.muzzle)).addScaledVector(dir, travel).add(new THREE.Vector3(0, u * 0.12, 0));
    s.scale.setScalar(0.12 + 0.5 * (1 - Math.exp(-u * 2.5)) * (0.7 + 0.06 * k));
    s.material.opacity = 0.92 * clamp(1 - (u - 0.8) / 1.8);
  });
  renderer.render(scene, camera);
  renderer.readFrame(pix);
  if (ff && t >= from && t <= tEnd) ff.stdin.write(Buffer.from(pix));
  if (stillIdx.has(fr.i)) {
    const png = new PNG({ width: W, height: H }); png.data = Buffer.from(pix);
    fs.writeFileSync(path.join(outDir, `still_${t.toFixed(2)}.png`), PNG.sync.write(png));
  }
  if (++rendered % 60 === 0) console.log(`frame ${fr.i}/${frames.length} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
if (ff) {
  ff.stdin.end();
  await new Promise((ok) => ff.on('close', ok));
  const wav = path.join(outDir, 'sound.wav');
  writeSoundtrack(S, wav, { duration: S.duration, from });
  await new Promise((ok) => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(outDir, 'video_silent.mp4'), '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', path.join(outDir, 'prototype.mp4')], { stdio: 'inherit' }).on('close', ok));
}
console.log(`done: ${rendered} frames rendered in ${((Date.now() - t0) / 1000).toFixed(0)} s on ${renderer.info.glRenderer}`);
