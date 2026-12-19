// TEST SEQUENCE of the 2D-3D hybrid pipeline (phase 9, 2026-12-19): the valley world (FastNoiseLite terrain, Sculta assets,
// Material Maker, meshoptimizer) with one Rigby2D cowboy and four shots that use every part of the character pipeline:
//  A 0-3 s     static wide, low: he walks toward the lens through a gap in the fence (depth occlusion, colour match, shadows)
//  B 3-5.5 s   front-side tracking shot, blended in (ahead of him: the lens never crosses the fence line) (follow, framing, feet locked on the slope, contact shadows)
//  C 5.5-7.7 s the camera circles him while he points, then jumps in surprise (orbit, kept whole in frame)
//  D 7.7-9.6 s front-side shot, easing back: he trips and falls toward it (framing pulls back so no limb is cut; the body lies on the ground)
//   node scenes/make_hybrid_test.mjs && node render.mjs scenes/hybrid_test.json --size 1080x1920 --out out/hybrid_test.mp4
import fs from 'fs'; import path from 'path'; import { heightAt } from '../env/terrain.js';
const HERE = path.dirname(new URL(import.meta.url).pathname), d = JSON.parse(fs.readFileSync(path.join(HERE, 'valley.json'), 'utf8')), T = d.terrain;
d.name = 'hybrid_test'; d.objects = d.objects.filter(o => o.id !== 'fence_879');   // the gap he walks through
const X = -2.8, Z0 = 6.6, g = (x, z) => heightAt(T, x, z), at = (z) => [X, g(X, z), z];
d.characters = [{ ...d.characters[0], pos: at(Z0), dir: 90, clips: [{ anim: 'walk', at: 0, loop: true }, { anim: 'pointing', at: 5.5, loop: false }, { anim: 'surprised', at: 6.6, loop: false }, { anim: 'falling', at: 7.7, loop: false }] }];
const zEnd = Z0 - 0.52 * 5.5, up = (p, h) => [p[0], g(p[0], p[2]) + h, p[2]];
d.camera.shots = [
  { start: 0, end: 3, type: 'static', from: { pos: up([X + 1.2, 0, Z0 - 7.5], 1.1), target: up([X, 0, Z0 - 1], 0.9), fov: 38 }, handheld: 0.01 },
  { start: 3, end: 5.5, type: 'follow', blend: 1.5, follow: 'cowboy', offset: [1.9, 0.55, -2.2], look: [0, 0.85, 0], lead: 0.3, fov: 36 },
  { start: 5.5, end: 7.7, type: 'orbit', blend: 1, frame: ['cowboy'], from: { pos: up([X + 2.4, 0, zEnd - 1.2], 1.2), target: up([X, 0, zEnd], 0.9), fov: 36 }, to: { pos: up([X - 2.2, 0, zEnd - 1.6], 1.0), target: up([X, 0, zEnd], 0.9), fov: 36 } },
  { start: 7.7, end: 9.6, type: 'dolly', frame: ['cowboy'], from: { pos: up([X + 1.0, 0, zEnd - 2.4], 1.1), target: up([X, 0, zEnd - 0.6], 0.5), fov: 40 }, to: { pos: up([X + 1.2, 0, zEnd - 2.7], 1.2), target: up([X, 0, zEnd - 0.8], 0.35), fov: 40 } },
];
fs.writeFileSync(path.join(HERE, 'hybrid_test.json'), JSON.stringify(d, null, 1)); console.log('hybrid_test.json:', d.objects.length, 'objects,', d.camera.shots.length, 'shots');
