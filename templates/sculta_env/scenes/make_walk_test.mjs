// Test (2026-12-17): a character walks over a bumpy hill; its feet must follow the FastNoiseLite ground (env/rigby_card.js ground).
import fs from 'fs'; import path from 'path'; import { SceneBuilder } from '../env/builder.js'; import { heightAt } from '../env/terrain.js';
const HERE = path.dirname(new URL(import.meta.url).pathname), cat = JSON.parse(fs.readFileSync(path.join(HERE, '../assets/catalog.json'), 'utf8'));
const T = { seed: 5, size: 80, res: 160, hills: 9, mountains: 0, valley: 2, layers: { grass: 'mm_grass_plain', dirt: 'mm_earth', rock: 'mm_stone_natural' } };
const b = new SceneBuilder(cat, { name: 'walk_test' }); b.doc.camera.shots = []; b.doc.terrain = T; b.doc.optimized = true; b.doc.look = { ...b.doc.look, preset: 'day', hdri: 'spruit_sunrise' };
const x0 = -4, z0 = 0; b.addCharacter('cowboy', '../characters/cowboy.rigby', { pos: [x0, heightAt(T, x0, z0), z0], dir: 90, clips: [{ anim: 'walk', at: 0, loop: true }] });
b.shot({ start: 0, end: 6, type: 'follow', follow: 'cowboy', offset: [0, 1.0, 6.5], look: [0, .6, 0], lead: 0, fov: 40 });
fs.writeFileSync(path.join(HERE, 'walk_test.json'), b.save()); console.log('ground along the walk:', [...Array(9)].map((_, i) => heightAt(T, x0 + i, z0).toFixed(2)).join(' '));
