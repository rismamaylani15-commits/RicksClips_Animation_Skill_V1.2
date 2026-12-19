// node tests/occlusion_phase4.mjs: Phase 4 checks, Rigby2D cards against the three.js depth buffer.
// scenes/occlusion_test.json: one character walks behind a table with a wall 6 cm behind it, one walks in front of the
// table. Masks come from renders with things switched off: the table must hide the back character where it covers it,
// the wall just behind must hide none of it (a flat card cut in half is the classic failure), and nothing hides the
// front character. Cards are drawn flat red and objects flat green for the masks, with no bloom or haze.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { chromium } from 'playwright';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), W = 640, H = 360;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0, '127.0.0.1');
await new Promise(r => server.on('listening', r));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage({ viewport: { width: W, height: H } });
page.on('pageerror', e => console.log('page error:', String(e)));
await page.goto(`http://127.0.0.1:${server.address().port}/sculta_env/env/page.html?scene=/sculta_env/scenes/occlusion_test.json&w=${W}&h=${H}`);
await page.waitForFunction(() => window.READY || window.ERRORS, null, { timeout: 180000 });
const measure = (t) => page.evaluate(async (T) => { const THREE = window.ENV.THREE;
  const E = window.ENV, cv = E.world.renderer.domElement, ch = id => E.chars.find(c => c.spec.id === id), obj = id => E.world.objects.get(id).node;
  const shot = async (show) => { for (const c of E.chars) c.hidden = !show.includes(c.spec.id); for (const id of ['table', 'wall']) obj(id).visible = show.includes(id);
    for (const c of E.chars) { const u = c.update.bind(c); c.update = (...a) => { u(...a); c.group.visible = !c.hidden; }; }
    window.renderAt(T.t, 1 / 30); const url = cv.toDataURL(); (window.SHOTS ||= []).push(url); for (const c of E.chars) delete c.update;
    const bmp = await createImageBitmap(await (await fetch(url)).blob()), oc = new OffscreenCanvas(bmp.width, bmp.height), g = oc.getContext('2d'); g.drawImage(bmp, 0, 0); return g.getImageData(0, 0, bmp.width, bmp.height).data; };
  for (const c of E.chars) { c.mat.color.setRGB(0, 0, 0); c.mat.emissive.setRGB(1, 0, 0); c.match.amount.value = 0; }
  for (const ps of E.world.composer.passes) { if (ps.constructor.name === 'UnrealBloomPass') ps.enabled = false; const u = ps.uniforms || ps.material?.uniforms; if (u?.uMist) { u.uMist.value = 0; u.uDensity.value = 0; u.uShafts.value = 0; } }   // no glow or haze over the masks   // cards flat red, so a white face on a white wall still reads
  const diff = (a, b) => { const m = new Uint8Array(a.length / 4); for (let i = 0; i < m.length; i++) m[i] = Math.max(Math.abs(a[4 * i] - b[4 * i]), Math.abs(a[4 * i + 1] - b[4 * i + 1]), Math.abs(a[4 * i + 2] - b[4 * i + 2])) > 30 ? 1 : 0; return m; };
  const red = (a) => { const m = new Uint8Array(a.length / 4); for (let i = 0; i < m.length; i++) m[i] = a[4 * i] > 170 && a[4 * i + 1] < 90 && a[4 * i + 2] < 90 ? 1 : 0; return m; };   // card pixels (shadows are not red)
  // an object's own pixels (not its shadow): draw it flat in one colour
  const flat = async (id, rgb) => { const o = obj(id), keep = []; o.traverse(m => { if (m.isMesh) { keep.push([m, m.material]); m.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb) }); } });
    const img = await shot(['table', 'wall']); for (const [m, mt] of keep) m.material = mt; return img; };
  const green = (a) => { const m = new Uint8Array(a.length / 4); for (let i = 0; i < m.length; i++) m[i] = a[4 * i + 1] - Math.max(a[4 * i], a[4 * i + 2]) > 60 ? 1 : 0; return m; };
  const erode = (m) => { const o = new Uint8Array(m.length); for (let y = 1; y < T.h - 1; y++) for (let x = 1; x < T.w - 1; x++) { const i = y * T.w + x; o[i] = m[i] & m[i - 1] & m[i + 1] & m[i - T.w] & m[i + T.w]; } return o; };
  const table = green(await flat('table', [0, 1, 0])), wallOnly = green(await flat('wall', [0, 1, 0])).map((v, i) => v && !table[i] ? 1 : 0);
  const Ab = await shot(['table', 'wall', 'back']), Af = await shot(['table', 'wall', 'front']), Ub = await shot(['back']), Uf = await shot(['front']);
  const vb = red(Ab), vf = red(Af), ub = erode(red(Ub)), uf = erode(red(Uf));
  const share = (vis, sil, area) => { let all = 0, seen = 0; for (let i = 0; i < sil.length; i++) if (sil[i] && area[i]) { all++; if (vis[i]) seen++; } return { pixels: all, seen: all ? +(seen / all).toFixed(3) : null }; };
  const ones = new Uint8Array(table.length).fill(1);
  return { backBehindTable: share(vb, ub, table), backOverWall: share(vb, ub, wallOnly), front: share(vf, uf, ones), frontOverTable: share(vf, uf, table) };
}, { t, w: W, h: H });
const R = await measure(2.9), S = await measure(3.4);   // camera straight on; then from the side, where a camera-facing card stands at an angle to the wall
if (process.env.SAVE_SHOTS) { const urls = await page.evaluate(() => window.SHOTS); urls.forEach((u, i) => fs.writeFileSync(path.join(process.env.SAVE_SHOTS, `shot${i}.png`), Buffer.from(u.split(',')[1], 'base64'))); }
await browser.close(); server.close();
console.log('front view', JSON.stringify(R)); console.log('side view ', JSON.stringify(S));
const checks = [['the table hides the character behind it', R.backBehindTable.pixels > 50 && R.backBehindTable.seen < 0.05],
  ['a wall 6 cm behind the character hides none of it', R.backOverWall.pixels > 50 && R.backOverWall.seen > 0.97],
  ['seen from the side, the wall still hides none of it', S.backOverWall.pixels > 50 && S.backOverWall.seen > 0.97],
  ['nothing hides the character in front of the table', R.front.seen > 0.97 && R.frontOverTable.pixels > 50 && R.frontOverTable.seen > 0.97]];
for (const [n, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'} ${n}`);
const fail = checks.some(c => !c[1]); console.log(fail ? 'PHASE 4: FAIL' : 'PHASE 4: PASS'); process.exit(fail ? 1 : 0);
