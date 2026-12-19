// node tests/color_phase6.mjs: Phase 6 checks, a Rigby2D character's colour against its world under several lights.
// For each look (warm sunrise HDRI, overcast HDRI, night HDRI, studio HDRI, and the default sky) the cowboy is rendered
// three ways: normal, hidden, and flat red (to know its pixels), next to a matte white ball (albedo 0.9) in the same light:
// the ball is how a white 3D thing standing there looks. Measured: how many of the character's pixels clip to white (the
// glowing-sticker look), how bright its white face is against the ball's lit side, and whether the face takes the colour
// of the ball's lit side (the light's colour: warm sunrise, cool overcast, night), not the colour of the ground.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { chromium } from 'playwright';
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '../..'), W = 480, H = 270;
const LOOKS = { sunrise: 'spruit_sunrise', overcast: 'pedestrian_overpass', night: 'moonless_golf', studio: 'monochrome_studio', sky: null };
const base = JSON.parse(fs.readFileSync(path.join(HERE, '../scenes/shadow_test.json')));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0, '127.0.0.1');
await new Promise(r => server.on('listening', r));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const out = {};
for (const [name, hdri] of Object.entries(LOOKS)) {
  const doc = structuredClone(base); doc.name = 'c6_' + name; if (hdri) doc.look.hdri = hdri; else delete doc.look.hdri;
  const f = path.join(HERE, `../scenes/_c6_${name}.json`); fs.writeFileSync(f, JSON.stringify(doc));
  const page = await browser.newPage({ viewport: { width: W, height: H } }); page.on('pageerror', e => console.log('page error:', String(e)));
  await page.goto(`http://127.0.0.1:${server.address().port}/sculta_env/env/page.html?scene=/sculta_env/scenes/_c6_${name}.json&w=${W}&h=${H}`);
  await page.waitForFunction(() => window.READY || window.ERRORS, null, { timeout: 180000 });
  out[name] = await page.evaluate(async ({ w, h }) => {
    const E = window.ENV, THREE = E.THREE, cv = E.world.renderer.domElement, c = E.chars[0];
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 48, 24), new THREE.MeshStandardMaterial({ color: new THREE.Color(0.9, 0.9, 0.9), roughness: 1, metalness: 0 }));
    ball.castShadow = ball.receiveShadow = true; E.world.scene.add(ball); window.renderAt(1.0, 1 / 30);
    const side = new THREE.Vector3(1, 0, 0).applyQuaternion(E.world.camera.quaternion).setY(0).normalize(); ball.position.copy(c.position).addScaledVector(side, 0.55).setY(c.position.y + 1.25);
    const shot = async (hide) => { const u = c.update.bind(c); c.update = (...a) => { u(...a); c.group.visible = !hide; }; window.renderAt(1.0, 1 / 30); delete c.update;
      const bmp = await createImageBitmap(await (await fetch(cv.toDataURL())).blob()), oc = new OffscreenCanvas(w, h), g = oc.getContext('2d'); g.drawImage(bmp, 0, 0); return g.getImageData(0, 0, w, h).data; };
    ball.visible = false; const A0 = await shot(false); ball.visible = true; const A = await shot(false), N = await shot(true), col = c.mat.color.clone(), em = c.mat.emissive.clone(), amt = c.match?.amount.value; c.mat.color.setRGB(0, 0, 0); c.mat.emissive.setRGB(1, 0, 0); if (c.match) c.match.amount.value = 0;
    for (const ps of E.world.composer.passes) if (ps.constructor.name === 'UnrealBloomPass') ps._on = ps.enabled, ps.enabled = false;
    const M = await shot(false);
    // the drawn colours themselves (unlit, no glow): its white parts are where the albedo is white
    c.mat.emissive.setRGB(1, 1, 1); c.mat.emissiveMap = c.mat.map; c.mat.needsUpdate = true; const Alb = await shot(false); c.mat.emissiveMap = null; c.mat.needsUpdate = true; c.mat.color.copy(col); c.mat.emissive.copy(em); if (c.match) c.match.amount.value = amt; for (const ps of E.world.composer.passes) if ('_on' in ps) ps.enabled = ps._on;
    const lum = (a, i) => (0.2126 * a[4 * i] + 0.7152 * a[4 * i + 1] + 0.0722 * a[4 * i + 2]) / 255;
    let n = 0, clip = 0, cl = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; const card = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) if (M[4 * i] > 170 && M[4 * i + 1] < 90 && M[4 * i + 2] < 90) { card[i] = 1; n++; cl += lum(A, i); if (A[4 * i] >= 250 && A[4 * i + 1] >= 250 && A[4 * i + 2] >= 250) clip++;
      const x = i % w, y = Math.floor(i / w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    // the world right around it: the card's box grown by half its height, card pixels left out (taken from the render without it)
    const pad = Math.round((y1 - y0) / 2); let bl = 0, bn = 0;
    for (let y = Math.max(0, y0 - pad); y < Math.min(h, y1 + pad); y++) for (let x = Math.max(0, x0 - pad); x < Math.min(w, x1 + pad); x++) { const i = y * w + x; if (!card[i]) { bl += lum(N, i); bn++; } }
    // the face: the card's white parts (white in the unlit render); warmth = red / blue
    const top = []; for (let i = 0; i < w * h; i++) if (card[i] && Alb[4 * i] > 215 && Alb[4 * i + 1] > 215 && Alb[4 * i + 2] > 215) top.push(i); if (!top.length) throw new Error('no white parts found');
    const avg = (arr, img, k) => arr.reduce((s, i) => s + img[4 * i + k], 0) / arr.length;
    const bg = []; for (let y = Math.max(0, y0 - pad); y < Math.min(h, y1 + pad); y++) for (let x = Math.max(0, x0 - pad); x < Math.min(w, x1 + pad); x++) bg.push(y * w + x);
    // the ball's pixels: where the picture changes when it is taken away
    const bl2 = []; for (let i = 0; i < w * h; i++) if (!card[i] && Math.abs(A[4 * i] - A0[4 * i]) + Math.abs(A[4 * i + 1] - A0[4 * i + 1]) + Math.abs(A[4 * i + 2] - A0[4 * i + 2]) > 30) bl2.push(i);
    // its lit side: the brightest tenth of the ball, in the same part of the tone curve as the white face
    bl2.sort((a, b) => lum(A, b) - lum(A, a)); const lit = bl2.slice(0, Math.max(1, Math.round(bl2.length / 10)));
    const ballLum = lit.reduce((s, i) => s + lum(A, i), 0) / lit.length, faceLum = top.reduce((s, i) => s + lum(A, i), 0) / top.length;
    // its colour where it is as bright as the face (the same part of the tone curve, which bleaches near white)
    let same = []; for (const d of [0.04, 0.08, 0.15]) { same = bl2.filter(i => Math.abs(lum(A, i) - faceLum) < d); if (same.length >= 20) break; } if (!same.length) same = lit;
    return { ballPixels: bl2.length, faceLum: +faceLum.toFixed(3), ballLum: +ballLum.toFixed(3), ballWarmth: +((avg(same, A, 0) + 1) / (avg(same, A, 2) + 1)).toFixed(3), cardPixels: n, clipped: +(clip / n).toFixed(3), cardLum: +(cl / n).toFixed(3), worldLum: +(bl / bn).toFixed(3),
      faceWarmth: +(((avg(top, A, 0) + 1) / (avg(top, A, 2) + 1)) / ((avg(top, Alb, 0) + 1) / (avg(top, Alb, 2) + 1))).toFixed(3), worldWarmth: +((avg(bg, N, 0) + 1) / (avg(bg, N, 2) + 1)).toFixed(3) };
  }, { w: W, h: H });
  if (process.env.SAVE_C6) fs.writeFileSync(`${process.env.SAVE_C6}/${name}.png`, Buffer.from((await page.evaluate(() => { window.renderAt(1.0, 1 / 30); return window.ENV.world.renderer.domElement.toDataURL(); })).split(',')[1], 'base64'));
  await page.close(); fs.unlinkSync(f);
  console.log(name.padEnd(9), JSON.stringify(out[name]));
}
await browser.close(); server.close();
const L = Object.values(out);
const checks = [['at most 1 % of the character clips to white in every light', L.every(r => r.clipped <= 0.01)],
  ['its white face is 0.8x to 1.1x as bright as the lit side of the white ball in every light', L.every(r => r.faceLum / r.ballLum >= 0.8 && r.faceLum / r.ballLum <= 1.1)],
  // 10 %: the ball's own colour changes about 5 % across its surface (ground bounce below, sky above)
  ['its white face takes the light colour of the ball where it is as bright (red/blue within 10 %) in every light', L.every(r => Math.abs(r.faceWarmth / r.ballWarmth - 1) <= 0.10)]];
for (const [c, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'} ${c}`);
const fail = checks.some(c => !c[1]); console.log(fail ? 'PHASE 6: FAIL' : 'PHASE 6: PASS'); process.exit(fail ? 1 : 0);
