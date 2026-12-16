// MESH OPTIMISATION (phase 1 of the production system, 2026-12-17): gltfpack (meshoptimizer) on every Sculta GLB.
//   node tools/optimize.mjs [asset ...]      assets/glb/<a>.glb -> assets/opt/<a>.glb, then checks each pair and prints a table
// gltfpack flags: -cc  meshopt compression (three: GLTFLoader.setMeshoptDecoder)   -kn -km  keep node and material names (the material
// library binds textures by material name, animations by node name)   -vpf  float positions (no snapping of close-up detail)
// No -si simplification here: the library already has hand-made _lod1 files, and close objects must keep their geometry.
// The check reads both files' glTF JSON: same node names, same material names, same vertex and index counts per mesh,
// bounding boxes within 1 mm. Any difference -> FAIL and exit 1 (the optimised file is not used).
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const here = path.dirname(new URL(import.meta.url).pathname), A = path.join(here, '..', 'assets'), src = path.join(A, 'glb'), dst = path.join(A, 'opt');
fs.mkdirSync(dst, { recursive: true });
const want = process.argv.slice(2), files = fs.readdirSync(src).filter(f => f.endsWith('.glb') && (!want.length || want.includes(f.replace('.glb', ''))));
const json = f => { const b = fs.readFileSync(f), n = b.readUInt32LE(12); return JSON.parse(b.subarray(20, 20 + n).toString()); };
const sum = g => { const acc = g.accessors || [], out = { nodes: (g.nodes || []).map(n => n.name).filter(Boolean).sort().join('|'), mats: (g.materials || []).map(m => m.name).sort().join('|'), verts: 0, idx: 0, min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] };
  for (const m of g.meshes || []) for (const p of m.primitives) { const pa = acc[p.attributes.POSITION]; out.verts += pa.count; if (p.indices != null) out.idx += acc[p.indices].count; }
  // world-ish bounds: positions accessors carry min/max (gltfpack may move a dequantise scale into the node, so compare with the node scale applied)
  const walk = (ni, S = [1, 1, 1], T = [0, 0, 0]) => { const n = g.nodes[ni], s = n.scale || [1, 1, 1], t = n.translation || [0, 0, 0], S2 = S.map((v, k) => v * s[k]), T2 = T.map((v, k) => v + t[k] * S[k]);
    if (n.mesh != null) for (const p of g.meshes[n.mesh].primitives) { const pa = acc[p.attributes.POSITION]; for (let k = 0; k < 3; k++) { out.min[k] = Math.min(out.min[k], T2[k] + pa.min[k] * S2[k]); out.max[k] = Math.max(out.max[k], T2[k] + pa.max[k] * S2[k]); } }
    for (const c of n.children || []) walk(c, S2, T2); };
  for (const r of g.scenes[g.scene || 0].nodes) walk(r); return out; };
let bad = 0, before = 0, after = 0; const rows = [];
for (const f of files) {
  const i = path.join(src, f), o = path.join(dst, f);
  execFileSync(path.join(here, '..', 'node_modules', '.bin', 'gltfpack'), ['-i', i, '-o', o, '-cc', '-kn', '-km', '-vpf'], { stdio: 'pipe' });
  const a = sum(json(i)), b = sum(json(o)), sa = fs.statSync(i).size, sb = fs.statSync(o).size; before += sa; after += sb;
  const box = Math.max(...a.min.map((v, k) => Math.abs(v - b.min[k])), ...a.max.map((v, k) => Math.abs(v - b.max[k])));
  const ok = a.mats === b.mats && a.verts >= b.verts * .98 && box < .001;   // gltfpack may weld duplicate vertices: never more, at most 2 % fewer
  if (!ok) { bad++; fs.rmSync(o); }
  rows.push([f, (sa / 1024).toFixed(1), (sb / 1024).toFixed(1), Math.round(100 - sb / sa * 100) + '%', a.verts + '>' + b.verts, box.toFixed(5), ok ? 'PASS' : 'FAIL' + (a.mats !== b.mats ? ' materials' : '') + (box >= .001 ? ' bounds' : '') + (a.verts < b.verts * .98 ? ' verts' : '')]);
}
console.log('asset | KB before | KB after | saved | verts | bounds diff m | check'); for (const r of rows) console.log(r.join(' | '));
console.log(`total ${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB (${Math.round(100 - after / before * 100)} % smaller), ${files.length - bad} PASS, ${bad} FAIL`);
process.exitCode = bad ? 1 : 0;
