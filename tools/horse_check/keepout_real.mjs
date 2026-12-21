// KEEP-OUT ON A REAL SET (CB 2026-12-18): no browser. Builds an example place with sets/props.js (same code the film uses), takes its keep-out boxes
// and walks a test path straight across it, reporting where a character would be pushed and by what.   node tools/horse_check/keepout_real.mjs [demo]
import * as THREE from '../../templates/threejs_film/vendor/three.module.js';
import * as ATM from '../../templates/threejs_film/atmos.mjs';
import { solidsOf, keepOut } from '../../templates/threejs_film/keepout.mjs';
const demo = process.argv[2] || 'street';
const ctx2d = new Proxy({}, { get: (t, k) => k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : k === 'measureText' ? () => ({ width: 0 }) : () => {} });
globalThis.document = { createElement: () => ({ width: 256, height: 256, getContext: () => ctx2d, style: {} }) }; globalThis.location = { origin: 'http://localhost' };
const { build } = await import('../../templates/threejs_film/sets/props.js');
const B2T = p => new THREE.Vector3(p[0], p[2], -p[1]), film = { sky: { time: 'siang', weather: 'cerah', auto: false } }, pl = { demo, set: 'props' };
const LIGHTS = { day: { top: '#5d9be0', hor: '#cfe6f7', sun: '#fff6e0', si: 2.6, amb: '#c7d8ee', ai: 1.0, dir: [-3, 10, 4] } }, sky = ATM.resolve(film, pl, demo, ''), L = { ...ATM.light(LIGHTS, pl, sky) };
const toon = (color, o = {}) => { const { gradientMap, ...r } = o; return new THREE.MeshStandardMaterial({ color, roughness: .78, ...r }); };
const scene = new THREE.Scene(), log = console.log; console.log = () => {};
build(THREE, scene, film, { THREE, B2T, film, place: pl, light: L, toon, pbr: null, relief: Object.assign((k, base) => new THREE.MeshStandardMaterial({ color: base }), { on: true }), sky: null, trees: null }); console.log = log;
let meshes = 0; scene.traverse(o => { if (o.isMesh) meshes++; });
const B = solidsOf(THREE, scene), kinds = {}; for (const b of B) { const k = (b.name || '?').replace(/#\d+$/, '').replace(/[_\-]?\d+$/, ''); kinds[k] = (kinds[k] || 0) + 1; }
console.log(`${demo}: ${meshes} meshes -> ${B.length} keep-out boxes`); console.log(Object.entries(kinds).sort((a, b) => b[1] - a[1]).slice(0, 18).map(([k, n]) => `${k} ${n}`).join(', '));
let pushed = 0, stuck = 0; const hits = {};
for (let z = -8; z <= 8; z += 1) for (let x = -10; x <= 10; x += .1) { const o = keepOut([x, 0, z], .2, 1.7, B); if (o.moved > .01) { pushed++; hits[o.hit] = (hits[o.hit] || 0) + 1; } if (o.stuck) stuck++; }
console.log(`grid walk (21 x 17 m, 10 cm steps): pushed at ${pushed} points, stuck at ${stuck}; pushed by: ` + Object.entries(hits).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, n]) => `${k || '?'} ${n}`).join(', '));
