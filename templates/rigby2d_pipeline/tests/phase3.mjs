// Phase 3: camera (static / tracking / cinematic) + anti-clipping, on the ground plane.
// Every vertex of every part is projected for every frame: nothing may leave the safe frame.
import * as THREE from 'three';
import { Shot } from '../src/shot.mjs';
import { makeRenderer } from '../src/gl.mjs';
import { loadShot, sheet, check } from './common.mjs';

export async function cameraStats(shot) {
  const frames = shot.frames; let lag = 0, maxNdc = 0, maxStep = 0, maxSize = 0, slip = 0, prev = null, prevFoot = {};
  for (const f of frames) {
    const cam = shot.pose(f.n);
    lag = Math.max(lag, Math.abs(THREE.MathUtils.radToDeg(f.cardYaw - f.ang.yaw)));
    for (const p of f.parts) for (let k = 0; k < p.positions.length; k += 2) {
      const v = shot.character.toWorld(p.positions[k], p.positions[k + 1]).project(cam);
      maxNdc = Math.max(maxNdc, Math.abs(v.x), Math.abs(v.y));
    }
    const ys = f.corners.map((c) => c.clone().project(cam).y), hFrac = (Math.max(...ys) - Math.min(...ys)) / 2;
    if (prev) { maxStep = Math.max(maxStep, Math.abs(f.dist - prev.dist) / prev.dist); maxSize = Math.max(maxSize, Math.abs(hFrac - prev.hFrac)); }
    const firm = f.planted.filter((i) => f.soles[i].y <= shot.foot.groundPx + shot.foot.epsPx / 3);
    for (const i of firm) {
      const w = shot.character.toWorld(f.soles[i].x, f.soles[i].y);
      if (prevFoot[i] && prev && prev.planted.includes(i)) slip = Math.max(slip, Math.hypot(w.x - prevFoot[i].x, w.z - prevFoot[i].z));
      prevFoot[i] = w;
    }
    prev = { dist: f.dist, hFrac, planted: firm };
  }
  return { lag, maxNdc, maxStep, maxSize, slip };
}

export default async function phase3(out) {
  const R = []; const W = 1080, H = 1920;
  const r = makeRenderer(W, H);
  for (const [mode, anim] of [['static', 'walk_reference'], ['tracking', 'walk_reference'], ['cinematic', 'walk_reference'], ['tracking', 'trumpet']]) {
    const cfg = loadShot(); cfg.camera.mode = mode; cfg.character.animation = anim; cfg.seconds = 6;
    const shot = await Shot.create(cfg, { stage: 'ground', shadows: false });
    shot.simulate();
    const s = await cameraStats(shot);
    const tag = `${mode}/${anim}`;
    check(R, `${tag}: whole character inside the safe frame on every frame`, s.maxNdc <= cfg.camera.safe + 1e-6, `furthest vertex at ${(s.maxNdc * 100).toFixed(1)}% of half-frame (limit ${cfg.camera.safe * 100}%), ${shot.N} frames`);
    check(R, `${tag}: camera distance changes smoothly`, s.maxStep < 0.02, `max change ${(s.maxStep * 100).toFixed(2)}% per frame`);
    check(R, `${tag}: character size on screen has no jumps`, s.maxSize < 0.01, `max change ${(s.maxSize * 100).toFixed(2)}% of frame height per frame`);
    if (anim.startsWith('walk')) check(R, `${tag}: planted feet do not slide while the camera moves`, s.slip < 0.003, `max drift of a foot that is down ${(s.slip * 1000).toFixed(2)} mm per frame (1 px is about 6 mm here)`);
    check(R, `${tag}: card keeps facing the camera`, s.lag < 2, `card turns at most ${s.lag.toFixed(2)} deg behind the camera`);
    const shots = [];
    for (const n of [0, Math.floor(shot.N / 3), Math.floor(2 * shot.N / 3), shot.N - 1]) { shot.render(r, n); shots.push(r.readFrame().slice()); }
    sheet(`${out}/${mode}_${anim}.png`, shots, W, H, 4, 4);
  }
  return R;
}
