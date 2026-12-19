// node tests/frameqc_phase8.mjs: Phase 8 checks of the per-frame character QC (env/frameqc.js).
// Clean scenes give no FAIL; each planted fault is found, named, and timed: a too-tight follow shot without framing (a
// body part cut by the frame edge), a character popping in mid-shot, an alpha-blended card (sorting / halo), and root
// motion that runs ahead of the steps (a planted foot sliding).
import http from 'http'; import fs from 'fs'; import path from 'path'; import { chromium } from 'playwright';
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '../..'), W = 270, H = 480;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.hdr': 'application/octet-stream' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0, '127.0.0.1');
await new Promise(r => server.on('listening', r));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function run(sceneDoc, fault) {
  const f = path.join(HERE, '../scenes/_fq.json'); fs.writeFileSync(f, JSON.stringify(sceneDoc));
  const page = await browser.newPage({ viewport: { width: W, height: H } }); page.on('pageerror', e => console.log('page error:', String(e)));
  await page.goto(`http://127.0.0.1:${server.address().port}/sculta_env/env/page.html?scene=/sculta_env/scenes/_fq.json&w=${W}&h=${H}`);
  await page.waitForFunction(() => window.READY || window.ERRORS, null, { timeout: 300000 });
  const r = await page.evaluate(async (fault) => { const c = window.ENV.chars[0];
    if (fault === 'alpha') { c.mat.transparent = true; c.mat.alphaTest = 0; }
    if (fault === 'slide') { const lock = c.foot.lock.bind(c.foot); c.foot.lock = (t) => lock(t) + t * 0.9; }   // root runs 0.9 m/s ahead of the feet
    return (await window.runFrameQC({ fps: 30 })).summary; }, fault);
  await page.close(); fs.unlinkSync(f); return r;
}
const load = (n) => JSON.parse(fs.readFileSync(path.join(HERE, `../scenes/${n}.json`)));
const cases = [];
cases.push(['clean: tight follow shot with framing', load('frame_test'), null, s => s.fails === 0]);
cases.push(['clean: valley (terrain, 882 assets)', load('valley'), null, s => s.fails === 0]);
{ const d = load('frame_test'); d.camera.shots[0].frame = false; cases.push(['finds a body part cut by the frame edge', d, null, s => s.byType['cut by the frame edge']?.FAIL > 0]); }
{ const d = load('shadow_test'); d.characters[0].show = [1, 6]; cases.push(['finds a character popping in mid-shot', d, null, s => s.byType.flicker?.FAIL > 0 && s.byType.flicker.first[0] === 1]); }
cases.push(['finds an alpha-blended card', load('shadow_test'), 'alpha', s => s.byType['alpha edges']?.FAIL > 0]);
cases.push(['finds a planted foot sliding', load('shadow_test'), 'slide', s => s.byType['movement sync']?.FAIL > 0]);
let fails = 0;
for (const [name, doc, fault, ok] of cases) { const s = await run(doc, fault), pass = ok(s); if (!pass) fails++;
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}: ${s.fails} fail, ${s.warns} warn ${JSON.stringify(Object.fromEntries(Object.entries(s.byType).map(([k, v]) => [k, `${v.FAIL}F/${v.WARN}W @${v.first[0]}s`])))}`); }
await browser.close(); server.close();
console.log(fails ? `PHASE 8: FAIL (${fails})` : 'PHASE 8: PASS'); process.exit(fails ? 1 : 0);
