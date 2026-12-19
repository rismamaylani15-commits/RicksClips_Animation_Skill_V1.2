// node tests/world_phase7.mjs [scene]: Phase 7 checks, a Rigby2D character inside a full 3D world (FastNoiseLite terrain,
// Sculta assets optimised with meshoptimizer, Material Maker materials; default scenes/valley.json: 882 objects).
// Runs the scene's quality gate (env/qc.js) over every frame: textures, scale, objects on the terrain, shadows, the
// character's planted feet on the ground, smooth camera, nothing inside anything. Overlaps between scattered trees and
// the resolution of this small test render may WARN; every other row must PASS.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { chromium } from 'playwright';
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '../..'), W = 270, H = 480;
const scene = process.argv[2] || 'scenes/valley.json', rel = '/sculta_env/' + path.relative(path.join(HERE, '..'), path.resolve(path.join(HERE, '..'), scene));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.hdr': 'application/octet-stream' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0, '127.0.0.1');
await new Promise(r => server.on('listening', r));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage({ viewport: { width: W, height: H } });
page.on('pageerror', e => console.log('page error:', String(e)));
await page.goto(`http://127.0.0.1:${server.address().port}/sculta_env/env/page.html?scene=${encodeURIComponent(rel)}&w=${W}&h=${H}`);
await page.waitForFunction(() => window.READY || window.ERRORS, null, { timeout: 300000 });
const rows = await page.evaluate(() => window.runQC({ fps: 30 }));
await browser.close(); server.close();
const MAY_WARN = new Set(['objects through each other', 'resolution']); let fail = 0;
for (const r of rows) { const ok = r.status === 'PASS' || (r.status === 'WARN' && MAY_WARN.has(r.check)); if (!ok) fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${r.check}: ${r.status} ${r.detail}`.slice(0, 200)); }
const hasChar = rows.find(r => r.check === 'feet on the ground'); if (!hasChar || /no characters/.test(hasChar.detail)) { fail++; console.log('FAIL the scene has no character'); }
console.log(fail ? `PHASE 7: FAIL (${fail})` : 'PHASE 7: PASS'); process.exit(fail ? 1 : 0);
