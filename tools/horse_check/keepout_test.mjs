// KEEP-OUT TEST (CB 2026-12-18): no browser. Builds a small three.js scene (floor, wall, crate, a fence of instances, a lamp above head height,
// a step) and checks keepout.mjs: what counts as solid, the push out of a wall, a corner, a crate's middle, and the floor height on a step.
//   node tools/horse_check/keepout_test.mjs
import * as THREE from '../../templates/threejs_film/vendor/three.module.js';
import { solidsOf, keepOut, groundAt, qcText, qcLine } from '../../templates/threejs_film/keepout.mjs';
const S = new THREE.Scene(), mat = new THREE.MeshStandardMaterial(), add = (name, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.name = name; m.position.set(x, y, z); S.add(m); return m; };
add('ground', 40, .1, 40, 0, -.05, 0); add('wall', 6, 3, .3, 0, 1.5, -2); add('crate', 1, 1, 1, 3, .5, 1); add('lamp', .4, .4, .4, -2, 2.6, 0); add('step', 2, .2, 2, -4, .1, 3);
const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.1, 1, .1), mat, 5); im.name = 'fence'; for (let i = 0; i < 5; i++) im.setMatrixAt(i, new THREE.Matrix4().makeTranslation(5, .5, -2 + i * .5)); S.add(im);
const card = add('card_hero', 1, 2, .01, 0, 1, 0); card.userData.noExport = true;
const B = solidsOf(THREE, S), names = B.map(b => b.name.replace(/#\d+/, '#'));
let ok = true; const t = (label, cond, info = '') => { ok &&= cond; console.log((cond ? 'PASS ' : 'FAIL ') + label + (info ? '  ' + info : '')); };
t('solids: wall, crate, step, 5 fence posts; not ground, lamp or the card', names.filter(n => n === 'fence#').length === 5 && ['wall', 'crate', 'step'].every(n => names.includes(n)) && !names.some(n => /ground|lamp|card/.test(n)), names.join(' '));
let r = keepOut([0, 0, -1.9], .2, 1.7, B); t('walks into the wall -> pushed back out to its face + radius', Math.abs(r.p[2] - (-1.85 + .2)) < .005 && r.hit === 'wall', `z ${r.p[2].toFixed(3)} moved ${r.moved.toFixed(3)}`);
r = keepOut([3.1, 0, 1.05], .2, 1.7, B); t('stands in the middle of the crate -> out the nearest side', Math.hypot(...[r.p[0] - 3, r.p[2] - 1].map(Math.abs).map((v, i) => Math.max(0, v - .5))) >= .199 && !r.stuck, `-> ${r.p.map(v => v.toFixed(2)).join(',')}`);
r = keepOut([-2, 0, 0], .2, 1.7, B); t('under the lamp (above the head) -> not moved', r.moved === 0);
r = keepOut([1, 0, 1], .2, 1.7, B); t('in the open -> not moved', r.moved === 0);
r = keepOut([-4, .2, 3], .2, 1.7, B); t('standing ON the step (feet at its top) -> not pushed', r.moved === 0); r = keepOut([-2.9, 0, 3], .2, 1.7, B); t('walking up to a 20 cm step -> not pushed (stepped onto)', r.moved === 0);
t('floor height on the step = 0.2', Math.abs(groundAt(THREE, S, [-4, .25, 3]) - .2) < .001); t('floor height in the open = 0', Math.abs(groundAt(THREE, S, [1, .3, 1])) < .001);
console.log(qcText([qcLine(31, 30, 'hero', 'pushed', { by: .12, what: 'wall' }), qcLine(32, 30, 'hero', 'pushed', { by: .2, what: 'wall' }), qcLine(95, 30, 'kuda', 'head_cut', { by: .05 })], 30).split('\n').slice(0, 3).join('\n'));
process.exit(ok ? 0 : 1);
