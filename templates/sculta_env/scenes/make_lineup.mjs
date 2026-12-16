// Asset check scene (2026-12-17): the new Sculta rocks and vehicles in a row on grass, Material Maker stone on the rocks, under a Poly Haven HDRI.
//   node scenes/make_lineup.mjs && node render.mjs scenes/lineup.json --still 1 --size 1920x1080 --out out/lineup.png
import fs from 'fs'; import path from 'path'; import { SceneBuilder } from '../env/builder.js';
const HERE = path.dirname(new URL(import.meta.url).pathname), cat = JSON.parse(fs.readFileSync(path.join(HERE, '../assets/catalog.json'), 'utf8'));
const b = new SceneBuilder(cat, { name: 'lineup' }); b.doc.camera.shots = []; b.doc.optimized = true; b.doc.look = { ...b.doc.look, preset: 'day', hdri: 'quarry' };
b.place('ground_grass', { pos: [0, -0.01, 0], layer: 'back' });
const row = [['rock_small', -9], ['rock_medium', -7.4], ['boulder', -4.8], ['cliff_rock', -1], ['rock_slab', 2.4], ['bicycle', 5], ['scooter', 7], ['pickup_truck', 11.5], ['bus', 21]];
for (const [a, x] of row) b.place(a, { pos: [x, 0, 0], rot: a === 'bus' || a === 'pickup_truck' ? 20 : 15, layer: 'mid' });
b.shot({ start: 0, end: 2, type: 'static', from: { pos: [5, 4.5, 21], target: [5, 1.2, 0], fov: 50 } });
fs.writeFileSync(path.join(HERE, 'lineup.json'), b.save()); console.log('lineup.json');
