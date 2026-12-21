// SCENE DUMP for the no-browser preview (CB 2026-12-16): builds a REAL example place with templates/threejs_film/sets/props.js (the same code the film
// uses: props, Sculta models, trees, grass, ground detail, weather colours from atmos.mjs) in plain Node, and writes its triangles, instances, colours
// and the light to one binary + JSON pair for sky_preview.py --scene. No textures (canvas and relief maps need a browser: a relief stub gives each surface its base colour), no Rigby2D cards.
//   node tools/sky_preview/scene_dump.mjs <demo> <time> <weather> out/scene_<name>      demo = street, village, forest, park, mountain ...
import * as THREE from '../../templates/threejs_film/vendor/three.module.js';
import * as ATM from '../../templates/threejs_film/atmos.mjs';
import fs from 'fs';

const [demo = 'street', time = 'siang', weather = 'cerah', out = 'out/scene_street'] = process.argv.slice(2);
// canvas stand-in: props.js paints pattern textures on a 2D canvas; here they are blank (the preview shades colour only)
const ctx2d = new Proxy({}, { get: (t, k) => k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : k === 'measureText' ? () => ({ width: 0 }) : () => {}, set: () => true });
globalThis.document = { createElement: () => ({ width: 256, height: 256, getContext: () => ctx2d, style: {} }) };
globalThis.location = { origin: 'http://localhost' };
const { build } = await import('../../templates/threejs_film/sets/props.js');

const B2T = p => new THREE.Vector3(p[0], p[2], -p[1]);
const LIGHTS = { day: { top: '#5d9be0', hor: '#cfe6f7', sun: '#fff6e0', si: 2.6, amb: '#c7d8ee', ai: 1.0, dir: [-3, 10, 4] } };
const film = { sky: { time, weather, auto: false } }, pl = { demo, time, weather, set: 'props' };
const sky = ATM.resolve(film, pl, demo, ''), L = { ...ATM.light(LIGHTS, pl, sky) };
const toon = (color, o = {}) => { const { gradientMap, ...r } = o; return new THREE.MeshStandardMaterial({ color, roughness: .78, metalness: 0, ...r }); };
const scene = new THREE.Scene();
const ctx = { THREE, B2T, film, place: pl, light: L, toon, pbr: null, relief: Object.assign((k, base) => new THREE.MeshStandardMaterial({ color: base, roughness: .85 }), { on: true }), sky: null, trees: null };
const log = console.log; let rep = ''; console.log = (...a) => { const s = a.join(' '); if (s.startsWith('props demo')) rep = s; else log(...a); };
build(THREE, scene, film, ctx); console.log = log;
{ const HZ = await import('../../templates/threejs_film/sets/horizon.mjs'), th = scene.userData.theme, kind = HZ.HORIZON_OF[th] || HZ.HORIZON_OF[demo];   // the same far world film.js adds
  if (kind && !scene.userData.indoor) { const hz = HZ.horizon(THREE, scene, { kind, reach: 1400, seaY: scene.userData.seaY }); log(`horizon ${hz.kind}: ${hz.far} far things, ${hz.windows} windows, core ${hz.core.map(v => v.toFixed(0))}`); } }
const dr = ATM.dress(THREE, scene, L); if (process.env.DBG) { const r = {}; scene.traverse(o => { if (o.isMesh && /lamp|globe|lens/.test(o.name)) r[o.name + ":" + o.userData.role] = (r[o.name + ":" + o.userData.role] || 0) + 1; }); log("dress", JSON.stringify(dr), JSON.stringify(r)); }   // weather colours: snow on ground and leaves, wet ground, lamps
scene.updateMatrixWorld(true);

// one merged buffer for plain meshes (world space), one block per instanced mesh; each vertex: pos3 nrm3 col3 rough1 emis1
const plain = [], blocks = [], v3 = new THREE.Vector3(), n3 = new THREE.Vector3(), nm = new THREE.Matrix3(), c = new THREE.Color();
const tri = g => { g = g.index ? g.toNonIndexed() : g; if (!g.attributes.normal) g.computeVertexNormals(); return g; };
const glow = mm => mm.emissive && (mm.emissiveIntensity ?? 1) * Math.max(mm.emissive.r, mm.emissive.g, mm.emissive.b) > .05;   // lit lamp heads and windows (atmos.mjs dress)
const matInfo = m => { const mm = Array.isArray(m) ? m[0] : m; return { col: glow(mm) ? mm.emissive.clone().multiplyScalar(mm.emissiveIntensity ?? 1) : (mm.color || c.set('#888')).clone(), rough: mm.roughness ?? 1, emis: mm.isMeshBasicMaterial || glow(mm) ? 1 : 0, skip: mm.isShaderMaterial || mm.isPointsMaterial || (mm.transparent && (mm.opacity ?? 1) < .3) }; };
let nPlain = 0, nInst = 0, nObj = 0;
scene.traverse(o => {
  if (!o.isMesh || !o.visible || /^sky|rain|snow|splash/.test(o.name)) return; let hidden = false; o.traverseAncestors(a => { if (!a.visible) hidden = true; }); if (hidden) return;
  const mi = matInfo(o.material); if (mi.skip) return; const g = tri(o.geometry), P = g.attributes.position, N = g.attributes.normal;
  if (o.isInstancedMesh) {
    const geo = new Float32Array(P.count * 6); for (let i = 0; i < P.count; i++) geo.set([P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i)], i * 6);
    const inst = new Float32Array(o.count * 19), M = new THREE.Matrix4();
    for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, M); M.premultiply(o.matrixWorld); if (o.instanceColor) o.getColorAt(k, c); else c.set(1, 1, 1); c.multiply(mi.col); inst.set(M.elements, k * 19); inst.set([c.r, c.g, c.b], k * 19 + 16); }
    blocks.push({ name: o.name, geo, inst, n: o.count, rough: mi.rough, emis: mi.emis, far: o.material.customProgramCacheKey && /^gfade/.test(o.material.customProgramCacheKey()) ? +o.material.customProgramCacheKey().slice(5) : 0 }); nInst += o.count; return; }
  nm.getNormalMatrix(o.matrixWorld); const col = mi.col;
  for (let i = 0; i < P.count; i++) { v3.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); n3.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); plain.push(v3.x, v3.y, v3.z, n3.x, n3.y, n3.z, col.r, col.g, col.b, mi.rough, mi.emis); }
  nPlain++;
});
const lights = []; scene.traverse(o => { if (o.isPointLight && o.visible && o.intensity > 0) { const p = o.getWorldPosition(new THREE.Vector3()); lights.push({ p: [p.x, p.y, p.z], col: [o.color.r, o.color.g, o.color.b], i: o.intensity, d: o.distance }); } });
const head = { demo, time, weather, L: { ...L, sky: undefined }, sky, report: rep, lights, plain: plain.length / 11, blocks: [] };
const parts = [new Float32Array(plain)]; let off = plain.length * 4;
for (const b of blocks) { head.blocks.push({ name: b.name, n: b.n, verts: b.geo.length / 6, rough: b.rough, emis: b.emis, far: b.far, geo_off: off, inst_off: off + b.geo.byteLength }); parts.push(b.geo, b.inst); off += b.geo.byteLength + b.inst.byteLength; }
fs.mkdirSync(out.replace(/[^/]+$/, '') || '.', { recursive: true });
fs.writeFileSync(out + '.bin', Buffer.concat(parts.map(p => Buffer.from(p.buffer, p.byteOffset, p.byteLength))));
fs.writeFileSync(out + '.json', JSON.stringify(head));
console.log(`${demo} ${time}+${weather}: ${nPlain} meshes (${head.plain} verts), ${blocks.length} instanced (${nInst} copies). ${rep}`);
