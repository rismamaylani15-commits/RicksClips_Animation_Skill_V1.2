// node tests/physics_rapier.mjs: Rapier physics in the scene engine (env/physics.js, scenes/physics_stack.json).
// A two-crate stack, a third crate thrown into it at 1 s, a barrel rolled at 0.5 s. Checks: everything comes to rest on
// the floor (none sinks), no two bodies end up inside each other, the throw hits the stack, impacts are reported as
// events, and two separate page loads give the same positions to the millimetre (the deterministic Rapier build).
import http from 'http'; import fs from 'fs'; import path from 'path'; import { chromium } from 'playwright';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0, '127.0.0.1');
await new Promise(r => server.on('listening', r));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function run(order) {
  const page = await browser.newPage({ viewport: { width: 320, height: 180 } }); page.on('pageerror', e => console.log('page error:', String(e)));
  await page.goto(`http://127.0.0.1:${server.address().port}/sculta_env/env/page.html?scene=/sculta_env/scenes/physics_stack.json&w=320&h=180`);
  await page.waitForFunction(() => window.READY || window.ERRORS, null, { timeout: 180000 }); const errs = await page.evaluate(() => window.ERRORS); if (errs) throw new Error(errs.join('\n'));
  const r = await page.evaluate((order) => { const E = window.ENV, THREE = E.THREE, P = window.ENV.world.objects, ph = window.PHYS;
    const at = (f) => { window.stepAt(f / 30, 1 / 30); return ph.bodies.map(b => { const box = new THREE.Box3().setFromObject(b.node); // lowest point of the real mesh (a turning cylinder's box pokes out of the cylinder)
      let low = Infinity; const v = new THREE.Vector3(); b.node.traverse(m => { if (!m.isMesh) return; const pa = m.geometry.attributes.position; for (let i = 0; i < pa.count; i++) low = Math.min(low, v.fromBufferAttribute(pa, i).applyMatrix4(m.matrixWorld).y); });
      return { id: b.spec.id, p: b.node.position.toArray(), min: low, box: [box.min.toArray(), box.max.toArray()] }; }); };
    const res = {}; for (const f of order) res[f] = at(f);
    // the floor top under the stack: a ray down onto the set (the paving tiles are instanced)
    const rc = new THREE.Raycaster(new THREE.Vector3(0.4, 3, 0.6), new THREE.Vector3(0, -1, 0)); const hit = rc.intersectObject(E.world.root, true).find(h => /ground/.test(h.object.name)); const floor = hit ? hit.point.y : 0;
    return { floor, res, impacts: ph.events.length, firstImpact: ph.events[0] || null }; }, order);
  await page.close(); return r;
}
const a = await run([0, 60, 120]), b = await run([120, 60, 0]);
await browser.close(); server.close();
const end = a.res[120], start = a.res[0], byId = (L, id) => L.find(x => x.id === id), mv = (id) => Math.hypot(...byId(end, id).p.map((v, i) => v - byId(start, id).p[i]));
let overlap = 0; for (let i = 0; i < end.length; i++) for (let j = i + 1; j < end.length; j++) { const A = end[i].box, B = end[j].box; const d = [0, 1, 2].map(k => Math.min(A[1][k], B[1][k]) - Math.max(A[0][k], B[0][k])); if (d.every(v => v > 0)) overlap = Math.max(overlap, Math.min(...d)); }
const diff = Math.max(...[0, 60, 120].flatMap(f => a.res[f].flatMap((x, i) => x.p.map((v, k) => Math.abs(v - b.res[f][i].p[k])))));
const info = { floor: +a.floor.toFixed(3), lowest: Math.min(...end.map(x => x.min)).toFixed(3), thrown: mv('crate_thrown').toFixed(2), topCrate: mv('crate_top').toFixed(2), barrel: mv('barrel_roll').toFixed(2), impacts: a.impacts, first: a.firstImpact, overlapCm: (overlap * 100).toFixed(1), loadsDiffer: diff };
console.log(JSON.stringify(info)); console.log('lowest point per body:', end.map(x => `${x.id} ${x.min.toFixed(3)}`).join(', '));
const checks = [['all bodies on the floor, none sunk (lowest point at most 1 cm under the floor top)', +info.lowest > info.floor - 0.01], ['the thrown crate flies and the stack is hit', +info.thrown > 1 && +info.topCrate > 0.05],
  ['the barrel rolls', +info.barrel > 0.3], ['impacts are reported as events', info.impacts > 0], ['no two bodies inside each other (boxes, rotated: under 12 cm)', overlap < 0.12],
  ['two page loads, frames in opposite order, give the same positions (under 1 mm)', diff < 0.001]];
for (const [n, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'} ${n}`);
const fail = checks.some(c => !c[1]); console.log(fail ? 'RAPIER: FAIL' : 'RAPIER: PASS'); process.exit(fail ? 1 : 0);
