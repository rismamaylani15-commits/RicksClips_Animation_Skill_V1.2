// node tests/card_phase1.mjs [rig url]: Phase 1 checks of the Rigby2D adapter and card renderer in a real browser.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { chromium } from 'playwright';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.rigby': 'application/octet-stream' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0, '127.0.0.1');
await new Promise(r => server.on('listening', r));
const browser = await chromium.launch(), page = await browser.newPage(); page.on('pageerror', e => console.log('page error:', String(e)));
const rig = process.argv[2] ? `?rig=${encodeURIComponent(process.argv[2])}` : '';
await page.goto(`http://127.0.0.1:${server.address().port}/sculta_env/tests/card_phase1.html${rig}`);
await page.waitForFunction(() => window.RESULT, null, { timeout: 120000 }); const R = await page.evaluate(() => window.RESULT);
await browser.close(); server.close();
for (const c of R.checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name} ${JSON.stringify(c.info)}`);
if (R.error) console.log('ERROR', R.error);
const fail = R.error || R.checks.some(c => !c.pass); console.log(fail ? 'PHASE 1: FAIL' : `PHASE 1: PASS (${R.checks.length} checks)`); process.exit(fail ? 1 : 0);
