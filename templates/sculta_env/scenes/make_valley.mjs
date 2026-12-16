// PROTOTYPE SCENE (2026-12-17): a mountain valley built procedurally. FastNoiseLite terrain (env/terrain.js) with a dirt road, Material Maker
// surfaces (dry earth on the road, rock on the cliffs), seeded scatter of Sculta trees, bushes, grass and flowers, a few houses by the road
// (meshopt-compressed assets, assets/opt), a Rigby2D character walking the road, a dolly then a follow shot. 1920x1080.
//   node scenes/make_valley.mjs && node render.mjs scenes/valley.json --size 1920x1080 --out out/valley.mp4
import fs from 'fs'; import path from 'path'; import { SceneBuilder } from '../env/builder.js'; import { heightAt, scatter } from '../env/terrain.js';
const HERE = path.dirname(new URL(import.meta.url).pathname), cat = JSON.parse(fs.readFileSync(path.join(HERE, '../assets/catalog.json'), 'utf8'));
const T = { seed: 3, size: 240, res: 220, hills: 5, mountains: 40, valley: 32, road: { points: [[-120, 14], [-60, 8], [-20, 2], [0, 0], [30, -6], [70, -16], [120, -30]], width: 3.4 },
  layers: { grass: 'grass', dirt: 'mm_dry_earth', rock: 'mm_rock' } };
const b = new SceneBuilder(cat, { name: 'valley' }); b.doc.camera.shots = []; b.doc.terrain = T; b.doc.optimized = true;
b.doc.look = { ...b.doc.look, preset: 'morning' };
const keep = [[0, 0, 7], [-6, 6, 4], [-14, 22, 6], [-11, 17, 6], [-8, 12, 6], [-5, 6, 5]];   // the walk and the camera path stay clear
const put = list => { for (const o of list) b.place(o.asset, { pos: o.pos, rot: o.rot[1], scale: o.scale[0], layer: o.layer }); return list.length; };
let n = 0;
n += put(scatter(T, { kinds: ['tree_oak', 'tree_round', 'tree', 'poplar'], spacing: 7, density: .55, keep, seed: 11, scale: [.8, 1.4], area: [-110, -110, 110, 110] }));
n += put(scatter(T, { kinds: ['bush', 'bush', 'grass_tuft'], spacing: 3.2, density: .45, keep, seed: 12, scale: [.7, 1.4], area: [-45, -45, 45, 45], roadGap: 1.2 }));
n += put(scatter(T, { kinds: ['grass_tuft', 'flowers', 'grass_tuft'], spacing: 1.4, density: .5, keep: [[0, 0, 2.5]], seed: 13, scale: [.8, 1.5], area: [-14, -10, 14, 18], roadGap: .4 }));
for (const [x, z, r, a] of [[-14, -9, 15, 'store_general'], [-1, -13, 0, 'store_post'], [12, -15, -20, 'store_feed']]) b.place(a, { pos: [x, heightAt(T, x, z) - .1, z], rot: r, layer: 'mid' }); n += 3;
for (let x = -9; x <= 9; x += 3.1) { const z = 4.2 - x * .1; b.place('fence', { pos: [x, heightAt(T, x, z), z], rot: -6, layer: 'front' }); n++; }
const RIG = '../characters/cowboy.rigby', y0 = heightAt(T, -4, 1.3);
b.addCharacter('cowboy', RIG, { pos: [-4, y0, 1.3], dir: 90, clips: [{ anim: 'walk', at: 0, loop: true }, { anim: 'idle', at: 5.5, loop: true }] });
b.shot({ start: 0, end: 3, type: 'dolly', from: { pos: [-14, 7, 22], target: [0, 2, -10], fov: 42 }, to: { pos: [-8, 3.2, 12], target: [-2, 1.2, 0], fov: 38 } });
b.shot({ start: 3, end: 7, type: 'follow', blend: 1, follow: 'cowboy', offset: [-1.5, 1.4, 5.5], look: [0, 1.0, 0], lead: .6, fov: 34 });
fs.writeFileSync(path.join(HERE, 'valley.json'), b.save()); console.log('valley.json:', n, 'objects on the terrain');
