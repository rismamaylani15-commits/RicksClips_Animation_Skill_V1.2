// Phase 7: the 3D world. Terrain from FastNoiseLite, ground material (Material Maker export or procedural), props that go
// through GLB -> gltfpack (meshoptimizer) -> GLTFLoader + MeshoptDecoder with a disk cache, and props that keep their id
// and world position for the whole shot.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import * as THREE from 'three';
import { PNG } from 'pngjs';
import { Shot } from '../src/shot.mjs';
import { Terrain, propGLB, loadGLB, simpleProp } from '../src/world.mjs';
import { makeRenderer } from '../src/gl.mjs';
import { loadShot, savePNG, check, sheet } from './common.mjs';

// triangles with area (gltfpack drops zero-area ones, like the tip row of a cone)
const tris = (o) => {
  let t = 0; const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  o.traverse((m) => {
    if (!m.isMesh) return; const p = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : p.count;
    for (let i = 0; i < n; i += 3) {
      a.fromBufferAttribute(p, ix ? ix.getX(i) : i); b.fromBufferAttribute(p, ix ? ix.getX(i + 1) : i + 1); c.fromBufferAttribute(p, ix ? ix.getX(i + 2) : i + 2);
      if (b.sub(a).cross(c.sub(a)).length() > 1e-8) t++;
    }
  });
  return t;
};

export default async function phase7(out) {
  const R = []; const cfg = loadShot();

  // 1) terrain: same seed gives the same ground; the walk strip is flatter than the land around it
  const hash = (t) => crypto.createHash('sha1').update(Buffer.from(t.grid.h.buffer)).digest('hex');
  const t1 = new Terrain({ seed: 7 }), t2 = new Terrain({ seed: 7 }), t3 = new Terrain({ seed: 8 });
  check(R, 'terrain is deterministic', hash(t1) === hash(t2) && hash(t1) !== hash(t3), `seed 7 twice: same heights; seed 8: different`);
  const relief = (z0, z1) => { let lo = Infinity, hi = -Infinity; for (let x = -40; x <= 40; x += 0.5) for (let z = z0; z <= z1; z += 0.5) { const h = t1.height(x, z); lo = Math.min(lo, h); hi = Math.max(hi, h); } return hi - lo; };
  const rPath = relief(-1, 1), rLand = relief(12, 30);
  check(R, 'walk strip is gentle, land around it is hilly', rPath < 0.6 && rLand > 1.0, `height range on the walk ${rPath.toFixed(2)} m, off the walk ${rLand.toFixed(2)} m`);
  check(R, 'ground material without an export is procedural', t1.mesh.material.name === 'ground-procedural', t1.mesh.material.name);
  // Material Maker hook: albedo / normal / roughness PNGs in <materials>/ground/ are picked up
  const mm = fs.mkdtempSync(path.join(os.tmpdir(), 'mm-')); fs.mkdirSync(path.join(mm, 'ground'));
  for (const [n, c] of [['albedo', [90, 120, 60]], ['normal', [128, 128, 255]], ['roughness', [230, 230, 230]]]) {
    const png = new PNG({ width: 4, height: 4 }); for (let i = 0; i < 16; i++) png.data.set([...c, 255], i * 4);
    fs.writeFileSync(path.join(mm, 'ground', `${n}.png`), PNG.sync.write(png));
  }
  const tm = new Terrain({ seed: 7, materials: mm }).mesh.material;
  check(R, 'Material Maker export is used when present', tm.name === 'ground-materialmaker' && tm.map?.image.width === 4 && tm.normalMap && tm.roughnessMap,
    `${tm.name}: albedo ${tm.map?.image.width}x${tm.map?.image.height}, normal ${!!tm.normalMap}, roughness ${!!tm.roughnessMap}`);
  fs.rmSync(mm, { recursive: true });

  // 2) props through gltfpack: compressed, same shape after the round trip
  fs.rmSync(path.join(path.dirname(out), '..', 'cache/props'), { recursive: true, force: true });
  const glb = [];
  for (const k of ['tree', 'rock', 'hut', 'cart']) {
    const t0 = Date.now(); const { raw, opt } = await propGLB(k); const build = Date.now() - t0;
    const t1c = Date.now(); await propGLB(k); const again = Date.now() - t1c;
    const json = fs.readFileSync(opt).toString('latin1');
    const o = await loadGLB(opt), src = simpleProp(k);
    const bA = new THREE.Box3().setFromObject(o), bB = new THREE.Box3().setFromObject(src);
    const err = Math.max(bA.min.distanceTo(bB.min), bA.max.distanceTo(bB.max));
    glb.push({ k, raw: fs.statSync(raw).size, opt: fs.statSync(opt).size, meshopt: json.includes('EXT_meshopt_compression'), trisA: tris(o), trisB: tris(src), err, build, again });
  }
  check(R, 'props are meshopt-compressed by gltfpack', glb.every((g) => g.meshopt && g.opt < g.raw),
    glb.map((g) => `${g.k} ${(g.raw / 1024).toFixed(1)} -> ${(g.opt / 1024).toFixed(1)} KB`).join(', '));
  check(R, 'props keep their shape after the round trip', glb.every((g) => g.trisA === g.trisB && g.err < 0.01),
    glb.map((g) => `${g.k} ${g.trisA}/${g.trisB} triangles, ${(g.err * 1000).toFixed(1)} mm`).join(', '));
  check(R, 'second load comes from the cache', glb.every((g) => g.again < 20 && g.again < g.build / 2), glb.map((g) => `${g.k} ${g.build} ms -> ${g.again} ms`).join(', '));

  // 3) the shot with props: ids, positions, nothing in the character's way, nothing moves during the shot
  const shot = await Shot.create(cfg, { stage: 'full' });
  const frames = shot.simulate(), man = shot.manifest, T = shot.terrain;
  const ids = man.map((m) => m.id);
  check(R, 'every prop has its own id', new Set(ids).size === ids.length, `${ids.length} props, ${new Set(ids).size} ids`);
  const fixedOk = cfg.world.props.every((p) => { const m = man.find((x) => x.id === p.id); return m && Math.abs(m.position[0] - p.x) < 1e-6 && Math.abs(m.position[2] - p.z) < 1e-6; });
  check(R, 'props from the shot file are where the file puts them', fixedOk, cfg.world.props.map((p) => p.id).join(', '));
  // standing on the ground: no part of a prop's base is above the ground under it
  let float = 0;
  shot.props.updateMatrixWorld(true);
  for (const o of shot.props.children) {
    const v = new THREE.Vector3(); let minY = Infinity; const pts = [];
    o.traverse((m) => { if (!m.isMesh) return; const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); pts.push(v.clone()); minY = Math.min(minY, v.y); } });
    for (const p of pts) if (p.y < minY + 0.05) float = Math.max(float, p.y - T.raycast(p.x, p.z));
  }
  check(R, 'props stand on the ground (no floating base)', float < 0.02, `highest base point above ground ${(float * 100).toFixed(1)} cm`);
  // character never runs into a prop, camera never sits inside one
  const boxes = shot.props.children.map((o) => ({ id: o.name, b: new THREE.Box3().setFromObject(o) }));
  let hit = [], camIn = [];
  for (const f of frames) {
    const cb = new THREE.Box3().setFromPoints(f.corners);
    for (const { id, b } of boxes) if (b.intersectsBox(cb)) hit.push(`${id}@${f.n}`);
    const cam = shot.camCtl.place(f.target, f.dist, f.ang);
    for (const { id, b } of boxes) if (b.clone().expandByScalar(0.3).containsPoint(cam.position)) camIn.push(`${id}@${f.n}`);
  }
  check(R, 'character never walks through a prop', !hit.length, hit.length ? [...new Set(hit.map((h) => h.split('@')[0]))].join(', ') : `${frames.length} frames`);
  check(R, 'camera never inside a prop', !camIn.length, camIn.length ? camIn.slice(0, 5).join(', ') : `${frames.length} frames`);

  // render at full size; props keep id, place and count on every frame; memory stays flat
  const W = cfg.width, H = cfg.height, r = makeRenderer(W, H);
  const before = new Map(shot.props.children.map((o) => [o.name, o.matrixWorld.clone()]));
  let moved = 0, recount = 0; const shots = [], times = [];
  const picks = [0, 60, 120, 180, frames.length - 1];
  let mem0, rss0;
  for (let pass = 0; pass < 2; pass++) { // pass 1 warms up (first use of each mesh uploads it once), pass 2 must add nothing
    if (pass === 1) { mem0 = { ...r.info.memory }; rss0 = process.memoryUsage().rss; }
    for (const n of picks) {
      const t0 = Date.now(); shot.render(r, n); const img = r.readFrame(); times.push(Date.now() - t0);
      if (pass === 1) { shots.push(img); savePNG(`${out}/frame${String(n).padStart(3, '0')}.png`, W, H, img); }
      shot.props.updateMatrixWorld(true);
      if (shot.props.children.length !== before.size) recount++;
      for (const o of shot.props.children) if (!before.get(o.name)?.equals(o.matrixWorld)) moved++;
    }
  }
  const mem1 = { ...r.info.memory }, rss1 = process.memoryUsage().rss - shots.reduce((a, b) => a + b.byteLength, 0); // minus the frames this test keeps
  check(R, 'props keep id and world position on every frame', !moved && !recount, `${picks.length} frames x2 checked, ${moved} moved, ${recount} count changes`);
  check(R, 'no GPU/RAM growth while rendering', mem1.geometries === mem0.geometries && mem1.textures === mem0.textures && rss1 - rss0 < 30e6,
    `geometries ${mem0.geometries}->${mem1.geometries}, textures ${mem0.textures}->${mem1.textures}, RAM +${((rss1 - rss0) / 1e6).toFixed(0)} MB`);
  fs.writeFileSync(`${out}/manifest.json`, JSON.stringify(man, null, 2));
  sheet(`${out}/sheet.png`, shots, W, H, 4, 5);
  R.push({ name: 'render time (info)', ok: true, detail: `${(times.reduce((a, b) => a + b) / times.length / 1000).toFixed(2)} s per ${W}x${H} frame on ${r.info.glRenderer} (software GL here)` });
  return R;
}
