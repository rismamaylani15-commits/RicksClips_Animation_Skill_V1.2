// Writes the example scenes: every recipe as a set, three with Garbo (Rigby2D) acting in them and a camera plan,
// and one built from a story sentence. Run: node scenes/make_examples.mjs
import fs from 'fs'; import path from 'path'; import { SceneBuilder } from '../env/builder.js';
const HERE = path.dirname(new URL(import.meta.url).pathname), cat = JSON.parse(fs.readFileSync(path.join(HERE, '../assets/catalog.json'), 'utf8'));
const save = (b, name) => { fs.writeFileSync(path.join(HERE, name + '.json'), b.save()); console.log(name.padEnd(14), JSON.stringify(b.stats()).slice(0, 48)); };
for (const r of SceneBuilder.recipes()) { const b = new SceneBuilder(cat, { name: r }); b.recipe(r); save(b, r); }
const RIG = '../characters/garbo.rigby';

// street: Garbo walks along the far sidewalk; the camera tracks him, then blends to a wide static as he stops
{ const b = new SceneBuilder(cat, { name: 'street_walk' }); b.recipe('street', { time: 'morning' }); b.doc.camera.shots = [];
  b.addCharacter('garbo', RIG, { pos: [-7, 0.15, -5.0], dir: 0, clips: [{ anim: 'walk', at: 0, loop: true }, { anim: 'idle', at: 5, loop: true }] });
  b.shot({ start: 0, end: 5, type: 'follow', follow: 'garbo', offset: [-1.2, 1.35, 6.5], look: [0, 1.05, 0], lead: 0.5, fov: 36 });
  b.shot({ start: 5, end: 8, type: 'dolly', blend: 1.2, from: { pos: [-3, 1.5, 5], target: [-3.3, 1.2, -5], fov: 40 }, to: { pos: [-3.5, 1.4, 3.6], target: [-3.4, 1.15, -5], fov: 36 } });
  save(b, 'street_walk'); }
// bank: Garbo walks in toward the counter, stops, looks surprised; push-in, then a pan to the vault
{ const b = new SceneBuilder(cat, { name: 'bank_scene' }); b.recipe('bank'); b.doc.camera.shots = [];
  b.addCharacter('garbo', RIG, { pos: [-4.2, 0, 0.6], dir: 0, clips: [{ anim: 'walk', at: 0, loop: true }, { anim: 'idle', at: 3.6, loop: true }, { anim: 'surprised', at: 4.6, loop: false }] });
  b.shot({ start: 0, end: 4.2, type: 'dolly', from: { pos: [-2.6, 1.5, 6.2], target: [-3.2, 1.1, 0.4], fov: 42 }, to: { pos: [-1.6, 1.45, 4.6], target: [-2.2, 1.1, 0.4], fov: 38 } });
  b.shot({ start: 4.2, end: 7, type: 'pan', blend: 0.8, from: { pos: [-1.0, 1.5, 4.4], target: [-2.2, 1.1, 0.4], fov: 38 }, to: { pos: [-1.0, 1.5, 4.4], target: [1.6, 1.3, -3.2], fov: 38 } });
  save(b, 'bank_scene'); }
// bedroom: Garbo talks by the bed; slow zoom
{ const b = new SceneBuilder(cat, { name: 'bedroom_talk' }); b.recipe('bedroom'); b.doc.camera.shots = [];
  b.addCharacter('garbo', RIG, { pos: [-0.1, 0, -0.5], dir: 180, clips: [{ anim: 'talk', at: 0, loop: true }] });
  b.shot({ start: 0, end: 5, type: 'zoom', from: { pos: [0.9, 1.5, 5.4], target: [-0.3, 1.05, -1.0], fov: 46 }, to: { fov: 30 } });
  save(b, 'bedroom_talk'); }
// story sentence -> set
{ const b = new SceneBuilder(cat, { name: 'story_office' }); console.log('story ->', JSON.stringify(b.fromStory('Pagi hari di kantor, para pegawai menunggu kabar dari bank'))); save(b, 'story_office'); }
// catalog test: every asset of the library once, in rows by size, on paving, for a look/material check
{ const b = new SceneBuilder(cat, { name: 'catalog_test', look: 'day' }); b.place('ground_paving', { pos: [0, -0.01, 0] });
  const names = Object.keys(cat.assets).filter(n => !n.startsWith('ground')).sort((x, y) => Math.max(...cat.assets[x].size) - Math.max(...cat.assets[y].size));
  let x = -9, z = 6, rowD = 0;
  for (const n of names) { const [w, , d] = cat.assets[n].size; if (x + w > 9) { x = -9; z -= rowD + 1.2; rowD = 0; }
    b.place(n, { pos: [x + w / 2, n === 'ceiling_lamp' ? 1.0 : n === 'painting' ? 0.4 : 0, z], id: 'test_' + n }); x += w + 0.8; rowD = Math.max(rowD, d); }
  b.shot({ start: 0, end: 4, type: 'static', from: { pos: [0, 16, 22], target: [0, 0, -6], fov: 50 } }); save(b, 'catalog_test'); }
