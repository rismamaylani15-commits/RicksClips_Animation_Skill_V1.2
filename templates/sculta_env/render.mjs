// Render a Sculta environment scene to a video, a still or a contact sheet (headless Chromium + WebGL).
//   node render.mjs scenes/street.json --out out/street.mp4 [--size 720x1280] [--fps 30] [--dur 6]
//   node render.mjs scenes/bank.json --still 2.5 --out out/bank.png
// Prints build stats (objects, instanced, LODs, draw calls, triangles, ms per frame) and any page errors.
import fs from 'fs'; import path from 'path'; import http from 'http'; import { spawn } from 'child_process'; import { chromium } from 'playwright';
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '..');   // serves templates/: sculta_env + rigby2d_core
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const scene = args[0]; if (!scene || !fs.existsSync(scene)) { console.log('usage: node render.mjs <scene.json> --out <file.mp4|.png> [--size WxH] [--fps 30] [--dur s] [--still t] [--frames 3,9,10]'); process.exit(2); }
// PBR texture sets are generated, not stored: make them once if missing (deterministic, ~10 s)
if (!fs.existsSync(path.join(HERE, 'assets/textures/sets.json'))) { console.log('making PBR textures...'); const r = (await import('child_process')).spawnSync('python3', [path.join(HERE, 'assets/make_textures.py')], { stdio: 'inherit' }); if (r.status) process.exit(1); }
const [W, H] = opt('size', '720x1280').split('x').map(Number), fps = +opt('fps', 30), still = opt('still'), out = path.resolve(opt('out', still !== undefined ? 'out/still.png' : 'out/scene.mp4'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.hdr': 'application/octet-stream', '.rigby': 'application/octet-stream' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise(r => server.on('listening', r));
const url = `http://127.0.0.1:${server.address().port}/sculta_env/env/page.html?scene=${encodeURIComponent('/' + path.relative(ROOT, path.resolve(scene)).split(path.sep).join('/'))}&w=${W}&h=${H}`;
// --gpu: use the machine's graphics card (on a PC with a GPU); default is the software WebGL that runs anywhere
const browser = await chromium.launch({ args: args.includes('--gpu') ? ['--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: W, height: H } }); const logs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.text()); }); page.on('pageerror', e => logs.push(String(e)));
await page.goto(url); try { await page.waitForFunction(() => window.READY || window.ERRORS, null, { timeout: 180000 }); } catch { logs.push('timeout waiting for the scene'); }
const errs = await page.evaluate(() => window.ERRORS || []); if (errs.length || !(await page.evaluate(() => window.READY))) { console.log('SCENE FAILED\n' + [...errs, ...logs].join('\n')); await browser.close(); server.close(); process.exit(1); }
const stats = await page.evaluate(() => window.ENV.stats), dur = +opt('dur', await page.evaluate(() => window.DURATION));
// QUALITY GATE before a video (env/qc.js): --no-qc skips it, --force renders after a FAIL, --final demands 1920x1080; every video needs 30+ fps (CB 2026-12-17)
if (still === undefined && !args.includes('--no-qc')) {
  const tm = Date.now(); for (const t of [0, dur / 2]) await page.evaluate(([t, dt]) => window.renderAt(t, dt), [t, 1 / fps]); const renderMs = (Date.now() - tm) / 2;
  const rows = await page.evaluate(o => window.runQC(o), { fps, final: args.includes('--final'), renderMs }); console.log('QUALITY GATE');
  for (const r of rows) console.log(`  ${r.status.padEnd(4)} ${r.check.padEnd(26)} ${r.detail}`);
  const fails = rows.filter(r => r.status === 'FAIL'); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out.replace(/\.[^.]+$/, '') + '.qc.json', JSON.stringify(rows, null, 1));
  if (fails.length && !args.includes('--force')) { console.log(`QUALITY GATE FAIL (${fails.length}): fix the scene, or --force to render anyway`); await browser.close(); server.close(); process.exit(1); }
  // FRAME QC (env/frameqc.js): the ten character checks on every frame, with timestamps; FAIL stops unless --force
  const fq = await page.evaluate(o => window.runFrameQC(o), { fps }); fs.writeFileSync(out.replace(/\.[^.]+$/, '') + '.frameqc.json', JSON.stringify(fq, null, 1));
  console.log(`FRAME QC: ${fq.summary.fails} FAIL, ${fq.summary.warns} WARN`); for (const [k, v] of Object.entries(fq.summary.byType)) console.log(`  ${(v.FAIL ? 'FAIL' : 'WARN').padEnd(4)} ${k.padEnd(22)} ${v.FAIL} fail, ${v.WARN} warn, first at ${v.first.map(t => t.toFixed(2) + ' s').join(', ')}`);
  if (fq.summary.fails && !args.includes('--force')) { console.log(`FRAME QC FAIL: fix and render again; the frames: --frames ${fq.summary.badFrames.slice(0, 40).join(',')}`); await browser.close(); server.close(); process.exit(1); }
  await page.evaluate(() => window.stepAt(0, 0));   // back to the start
}
fs.mkdirSync(path.dirname(out), { recursive: true }); const canvas = await page.$('canvas'), t0 = Date.now(); let fr = {};
const only = opt('frames');   // --frames 12,40,41: render just those frames as PNGs (re-render the frames the frame QC flagged after a fix)
if (only && still === undefined) { const dir = out.replace(/\.[^.]+$/, '') + '_frames', want = new Set(only.split(',').map(Number)), last = Math.max(...want); fs.mkdirSync(dir, { recursive: true });
  for (let f = 0; f <= last; f++) { if (!want.has(f)) { await page.evaluate(([t, dt]) => window.stepAt(t, dt), [f / fps, 1 / fps]); continue; }
    fr = await page.evaluate(([t, dt]) => window.renderAt(t, dt), [f / fps, 1 / fps]); await canvas.screenshot({ path: path.join(dir, `f_${String(f).padStart(5, '0')}.png`) }); }
  console.log(`rendered ${want.size} frames into ${path.relative(process.cwd(), dir)}`); await browser.close(); server.close(); process.exit(0); }
if (still !== undefined) {   // warm the follow/spring state up to the still's time, then shoot it
  for (let t = 0; t < +still; t += 1 / fps) await page.evaluate(([t, dt]) => window.stepAt(t, dt), [t, 1 / fps]);
  fr = await page.evaluate(([t, dt]) => window.renderAt(t, dt), [+still, 1 / fps]); await canvas.screenshot({ path: out });
} else {
  await page.evaluate(() => { window.EVENTS = []; });   // the foot events of this render only
  const n = Math.round(dur * fps), ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', out]);
  for (let f = 0; f < n; f++) { fr = await page.evaluate(([t, dt]) => window.renderAt(t, dt), [f / fps, 1 / fps]); ff.stdin.write(await canvas.screenshot()); if (f % 24 === 0) process.stdout.write(`\r${f}/${n}`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); process.stdout.write('\r');
  fs.writeFileSync(out.replace(/\.[^.]+$/, '') + '.events.json', JSON.stringify(await page.evaluate(() => window.EVENTS)));   // foot landings and lifts, with time and place: the footstep sounds
}
const ms = Math.round((Date.now() - t0) / (still !== undefined ? 1 : Math.max(1, Math.round(dur * fps))));
console.log(JSON.stringify({ out: path.relative(process.cwd(), out), ...stats, drawCalls: fr.calls, triangles: fr.triangles, msPerFrame: ms }));
if (logs.length) console.log('page warnings:\n' + [...new Set(logs)].slice(0, 10).join('\n'));
await browser.close(); server.close();
