// node tests/shadow_phase5.mjs: Phase 5 checks of a Rigby2D character's shadows (scenes/shadow_test.json).
// Renders with and without the character (drawn flat red so its own pixels are known): its silhouette shadow is on the
// floor, falls away from the sun, is a shadow and not a black hole (floor at least 25 % as bright as unshadowed), and
// each planted foot has a contact shadow right under it. The 2D card casts the shadow of its silhouette (a shadow map
// from an invisible card in the body plane) plus two small contact shadows: not a volumetric shadow.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { chromium } from 'playwright';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), W = 640, H = 360;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0, '127.0.0.1');
await new Promise(r => server.on('listening', r));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage({ viewport: { width: W, height: H } });
page.on('pageerror', e => console.log('page error:', String(e)));
await page.goto(`http://127.0.0.1:${server.address().port}/sculta_env/env/page.html?scene=/sculta_env/scenes/shadow_test.json&w=${W}&h=${H}`);
await page.waitForFunction(() => window.READY || window.ERRORS, null, { timeout: 180000 });
const R = await page.evaluate(async ({ t, w, h }) => {
  const E = window.ENV, THREE = E.THREE, cv = E.world.renderer.domElement, c = E.chars[0];
  for (const ps of E.world.composer.passes) { if (ps.constructor.name === 'UnrealBloomPass') ps.enabled = false; const u = ps.uniforms || ps.material?.uniforms; if (u?.uMist) { u.uMist.value = 0; u.uDensity.value = 0; u.uShafts.value = 0; } }
  c.mat.color.setRGB(0, 0, 0); c.mat.emissive.setRGB(1, 0, 0); c.match.amount.value = 0;
  const shot = async (hide) => { const u = c.update.bind(c); c.update = (...a) => { u(...a); c.group.visible = !hide; }; window.renderAt(t, 1 / 30); delete c.update;
    const bmp = await createImageBitmap(await (await fetch(cv.toDataURL())).blob()), oc = new OffscreenCanvas(w, h), g = oc.getContext('2d'); g.drawImage(bmp, 0, 0); return g.getImageData(0, 0, w, h).data; };
  const A = await shot(false), N = await shot(true), lum = (a, i) => 0.3 * a[4 * i] + 0.59 * a[4 * i + 1] + 0.11 * a[4 * i + 2];
  let n = 0, sx = 0, sy = 0, darkest = 1; const shade = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { const red = A[4 * i] > 170 && A[4 * i + 1] < 90 && A[4 * i + 2] < 90; if (red) continue; const r = lum(A, i) / Math.max(1, lum(N, i)); shade[i] = r;
    if (r < 0.85) { n++; sx += i % w; sy += Math.floor(i / w); darkest = Math.min(darkest, r); } }
  // projected positions: the character's feet (where the card draws them) and the direction the sun's shadow falls
  c.update(t, 1 / 30, E.world.camera, E.world.sunDir); E.world.camera.updateMatrixWorld();
  const px = (v) => { const p = v.clone().project(E.world.camera); return [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h]; };
  const ax = new THREE.Vector3(1, 0, 0).applyQuaternion(c.card.quaternion).multiplyScalar(c.flip);
  const feet = c.foot.at(t).feet.filter(f => f.planted).map(f => px(c.position.clone().addScaledVector(ax, f.x * c.mpu)));
  const root = px(c.position), away = px(c.position.clone().addScaledVector(new THREE.Vector3(-E.world.sunDir.x, 0, -E.world.sunDir.z).normalize(), 1));
  const sd = [away[0] - root[0], away[1] - root[1]], cd = [sx / Math.max(1, n) - root[0], sy / Math.max(1, n) - root[1]];
  const cos = (sd[0] * cd[0] + sd[1] * cd[1]) / (Math.hypot(...sd) * Math.hypot(...cd) || 1);
  const under = feet.map(([x, y]) => { let m = 1; for (let dy = 0; dy <= 6; dy++) for (let dx = -8; dx <= 8; dx++) { const i = Math.round(y + dy) * w + Math.round(x + dx); if (i >= 0 && i < w * h && shade[i] > 0) m = Math.min(m, shade[i]); } return +m.toFixed(2); });
  return { shadowPixels: n, darkest: +darkest.toFixed(2), directionCos: +cos.toFixed(2), feet: feet.length, underFeet: under };
}, { t: 1.0, w: W, h: H });
await browser.close(); server.close();
console.log(JSON.stringify(R));
const checks = [['the character casts a silhouette shadow on the floor', R.shadowPixels > 400],
  ['the shadow falls away from the sun', R.directionCos > 0.8], ['the shadow is a shadow, not a black hole (floor >= 25 % lit)', R.darkest >= 0.25],
  ['each planted foot has a contact shadow under it', R.feet > 0 && R.underFeet.every(v => v < 0.85)]];
for (const [n, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'} ${n}`);
const fail = checks.some(c => !c[1]); console.log(fail ? 'PHASE 5 SHADOW: FAIL' : 'PHASE 5 SHADOW: PASS'); process.exit(fail ? 1 : 0);
