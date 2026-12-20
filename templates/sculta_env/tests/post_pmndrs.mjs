// node tests/post_pmndrs.mjs: pmndrs postprocessing in the scene chain (env/world.js, look.post).
// The same frame without and with SMAA: along the character card's silhouette (alpha-tested, so hard and stepped) SMAA must
// add in-between pixels, leave the rest of the picture almost untouched, and repeat as exactly as the chain without it.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { chromium } from 'playwright';
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '../..'), W = 480, H = 270;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0, '127.0.0.1');
await new Promise(r => server.on('listening', r));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const base = JSON.parse(fs.readFileSync(path.join(HERE, '../scenes/shadow_test.json')));
async function shot(post, mask = false) {
  const doc = structuredClone(base); doc.look.post = post; const f = path.join(HERE, '../scenes/_post.json'); fs.writeFileSync(f, JSON.stringify(doc));
  const page = await browser.newPage({ viewport: { width: W, height: H } }); page.on('pageerror', e => console.log('page error:', String(e)));
  await page.goto(`http://127.0.0.1:${server.address().port}/sculta_env/env/page.html?scene=/sculta_env/scenes/_post.json&w=${W}&h=${H}`);
  await page.waitForFunction(() => window.READY || window.ERRORS, null, { timeout: 180000 });
  const px = await page.evaluate(async ({ mask, w, h }) => { const c = window.ENV.chars[0]; if (mask) { c.match.amount.value = 0; c.mat.color.setRGB(0, 0, 0); c.mat.emissive.setRGB(1, 0, 0); }
    window.frameAt(30, 30); const bmp = await createImageBitmap(await (await fetch(window.ENV.world.renderer.domElement.toDataURL())).blob()), oc = new OffscreenCanvas(w, h), g = oc.getContext('2d'); g.drawImage(bmp, 0, 0);
    return Array.from(g.getImageData(0, 0, w, h).data); }, { mask, w: W, h: H });
  await page.close(); fs.unlinkSync(f); return px;
}
const off = await shot({ smaa: false }), off2 = await shot({ smaa: false }), on = await shot({}), on2 = await shot({}), m = await shot({ smaa: false }, true);
const dd = (a, b) => { let n = 0, mx = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d) n++; mx = Math.max(mx, d); } return [n, mx]; }; console.log('repeat without SMAA (changed values, max):', dd(off, off2), 'with SMAA:', dd(on, on2));
await browser.close(); server.close();
const L = (a, i) => 0.2126 * a[4 * i] + 0.7152 * a[4 * i + 1] + 0.0722 * a[4 * i + 2], red = (i) => m[4 * i] > 170 && m[4 * i + 1] < 90 && m[4 * i + 2] < 90;
// the silhouette band: card pixels next to a non-card pixel, and the other way round
const band = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, r = red(i); if ([i - 1, i + 1, i - W, i + W].some(j => red(j) !== r)) band.push(i); }
const between = (a) => band.filter(i => { const n = [i - 1, i + 1, i - W, i + W, i - W - 1, i - W + 1, i + W - 1, i + W + 1].map(j => L(a, j)), lo = Math.min(...n), hi = Math.max(...n), v = L(a, i); return hi - lo > 30 && v > lo + 0.15 * (hi - lo) && v < hi - 0.15 * (hi - lo); }).length / band.length;
let rest = 0, n = 0; const inBand = new Set(band); for (let i = 0; i < W * H; i++) if (!inBand.has(i)) { rest += Math.abs(L(off, i) - L(on, i)); n++; }
const same = dd(on, on2)[1] <= 3;   // swiftshader / GTAO already vary by up to 3/255 between two loads, with or without SMAA
const R = { band: band.length, inBetweenOff: +between(off).toFixed(3), inBetweenOn: +between(on).toFixed(3), restMeanDiff: +(rest / n).toFixed(2), deterministic: same };
console.log(JSON.stringify(R));
const checks = [['SMAA adds in-between pixels along the card silhouette (at least 1.3x)', R.inBetweenOn >= R.inBetweenOff * 1.3], ['the rest of the picture is almost unchanged (mean under 1.5 of 255)', R.restMeanDiff < 1.5], ['the same frame comes out the same twice (within 3/255, as without SMAA)', same]];
for (const [c, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'} ${c}`);
const fail = checks.some(c => !c[1]); console.log(fail ? 'POSTPROCESSING: FAIL' : 'POSTPROCESSING: PASS'); process.exit(fail ? 1 : 0);
