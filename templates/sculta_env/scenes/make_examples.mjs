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
  b.shot({ start: 0, end: 5, type: 'follow', follow: 'cowboy', offset: [-1.2, 1.35, 6.5], look: [0, 1.05, 0], lead: 0.5, fov: 36 });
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
// frontier town in the cartoon look, with the reference camera language: slow push-ins with a dutch sway, a truck that
// tracks the walker, fast whip pushes between places (zoom blur), townsfolk on the boardwalk, a surprise in the bank
{ const b = new SceneBuilder(cat, { name: 'town_reference' }); b.recipe('frontier'); b.doc.camera.shots = [];
  b.withOffset([80, 0, 0], () => b.recipe('bank', { keepLook: true }));   // the bank interior, built away from the street
  // cast: the skill's own characters as Rigby2D rigs (templates/cast_rigs/make.mjs <cast name>)
  const C = (n) => '../characters/' + n + '.rigby';
  b.addCharacter('cowboy', C('cowboy'), { pos: [-14, 0.3, -6.3], dir: 0, show: [0, 10.4], clips: [{ anim: 'walk', at: 0, loop: true }] });
  for (const [who, x, z, anim, dir] of [['sheriff', -3, -6.9, 'talk', 180], ['prospector', -1.8, -6.9, 'idle', 0], ['farmer', 6, -7.0, 'idle', 180], ['farmer', -8, 6.6, 'talk', 0]])
    b.addCharacter(who + '_' + x, C(who), { pos: [x, 0.3, z], dir, clips: [{ anim, at: x * 0.13 + 3, loop: true }], show: [0, 10.4] });
  b.addCharacter('cowboy_bank', C('cowboy'), { pos: [78.6, 0, 0.6], dir: 0, show: [10.4, 99], clips: [{ anim: 'idle', at: 0, loop: true }, { anim: 'surprised', at: 12.6, loop: false }] });
  b.addCharacter('prospector_bank', C('prospector'), { pos: [77.9, 0, -2.0], dir: 0, show: [10.4, 99], clips: [{ anim: 'talk', at: 10.4, loop: true }] });
  // 1 meadow: low in the grass and flowers, poplars and the town behind; slow push with a sway, whip into the street
  b.shot({ start: 0, end: 3, type: 'dolly', from: { pos: [-49, 0.6, 4.5], target: [-22, 3.4, -3], fov: 46, roll: -2 }, to: { pos: [-45.5, 0.75, 3.4], target: [-20, 3.2, -3], fov: 42, roll: 1 }, sway: 1.2, whipOut: { dur: 0.35, dist: 6 } });
  // 2 the street: establishing push-in with dutch sway
  b.shot({ start: 3, end: 6.2, type: 'dolly', from: { pos: [-20, 3.2, 3.4], target: [0, 2.6, -4], fov: 44, roll: -2 }, to: { pos: [-15.5, 2.3, 2.4], target: [-6, 1.6, -6], fov: 40, roll: 1 }, sway: 1.2, whipIn: { dur: 0.35, dist: 4 }, whipOut: { dur: 0.35, dist: 5 } });
  // 3 truck with the walker
  b.shot({ start: 6.2, end: 10.4, type: 'follow', follow: 'cowboy', offset: [-1.4, 1.7, 7.8], look: [0.6, 1.2, 0], lead: 0.6, fov: 42, sway: 2, whipIn: { dur: 0.35, dist: 4 }, whipOut: { dur: 0.4, dist: 7 } });
  // 4 the bank: push-in to the counter, the surprise
  b.shot({ start: 10.4, end: 15.6, type: 'dolly', from: { pos: [80.6, 1.6, 5.4], target: [78.6, 1.2, -0.6], fov: 42, roll: 2 }, to: { pos: [79.6, 1.45, 3.4], target: [78.7, 1.15, -0.4], fov: 36, roll: -1 }, sway: 1.8, whipIn: { dur: 0.4, dist: 5 } });
  save(b, 'town_reference'); }
