// Preview: plays animations from a .rigby with the Rigby2D runtime (Pose.apply + IK) and draws every region with its posed affine.
//   node preview.mjs garbo.rigby out_dir anim1,anim2 [fps]   -> out_dir/<anim>.mp4 + <anim>_sheet.png + foot report (slide while planted)
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const RB = '/home/user/rismamaylani15-commits/rigby2d/src/';
const { Skeleton, Pose } = await import(RB + 'core/index.js'); const { unzip } = await import(RB + 'editor/zip.js');
const require = createRequire('/home/user/ricksclips_animation_skill_v1.2/templates/threejs_film/package.json'); const { chromium } = require('playwright');
const [file, out, list, fpsA] = process.argv.slice(2), fps = +(fpsA || 30); fs.mkdirSync(out, { recursive: true });
const files = unzip(new Uint8Array(fs.readFileSync(file))), sk = Skeleton.fromJson(new TextDecoder().decode(files.get('project.json')));
const imgs = {}; for (const [p, b] of files) if (p.startsWith('images/')) imgs[p.slice(7, -4)] = 'data:image/png;base64,' + Buffer.from(b).toString('base64');
const W = 720, H = 900, S = 0.62, ox = W / 2, oy = H - 70;
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: W, height: H } });
await page.setContent(`<canvas id=c width=${W} height=${H}></canvas>`);
await page.evaluate(async im => { window.I = {}; for (const [k, v] of Object.entries(im)) { const i = new Image(); i.src = v; await i.decode(); window.I[k] = i; } }, imgs);
const report = [];
for (const name of list.split(',')) {
  const a = sk.animations.find(x => x.name === name); if (!a) { console.log('no animation', name); continue; }
  const n = Math.max(1, Math.round(a.duration * fps)), dir = path.join(out, name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
  const P = new Pose(sk), feet = { l: [], r: [] };
  for (let f = 0; f <= n; f++) { const t = f / fps; P.reset(sk); P.apply(sk, a, t, 1); P.updateWorld(sk);
    const q = P.quads(sk).filter(x => x.kind === 'region').map(x => ({ img: x.image, p: x.positions }));
    for (const s of ['l', 'r']) { const w = P.world[sk.bones.findIndex(b => b.name === 'foot_' + s)]; feet[s].push([w.tx, w.ty]); }
    const root = P.world[0], hipW = P.world[sk.bones.findIndex(b => b.name === 'hip')], camX = name === 'falling' ? Math.min(root.tx, hipW.tx - 330) : root.tx;   // falling: follow the body, not the root
    await page.evaluate(({ q, W, H, S, ox, oy, rootX, stool }) => { const c = document.getElementById('c').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#e8e4dc'; c.fillRect(0, 0, W, H);
      c.strokeStyle = '#8a8478'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, oy); c.lineTo(W, oy); c.stroke();
      for (let x = -20; x < 40; x++) { const gx = ox + (x * 60 - rootX) * S; c.beginPath(); c.moveTo(gx, oy); c.lineTo(gx - 8, oy + 10); c.stroke(); }   // ground ticks: show sliding against the floor
      if (stool) { c.fillStyle = '#7a5434'; c.strokeStyle = '#2a1c12'; c.lineWidth = 4; const X = x => ox + (x - rootX) * S, Y = y => oy - y * S;   // stool the seat lands on (hip at -95, seat top 150)
        c.fillRect(X(-200), Y(150), 210 * S, 22 * S); c.strokeRect(X(-200), Y(150), 210 * S, 22 * S); for (const lx of [-185, -20]) { c.fillRect(X(lx), Y(128), 16 * S, 128 * S); c.strokeRect(X(lx), Y(128), 16 * S, 128 * S); } }
      for (const { img, p } of q) { const i = window.I[img], m = (u, v) => [p[0][0] + (p[1][0] - p[0][0]) * u + (p[3][0] - p[0][0]) * v, p[0][1] + (p[1][1] - p[0][1]) * u + (p[3][1] - p[0][1]) * v];
        const [x0, y0] = m(0, 0), [x1, y1] = m(1, 0), [x2, y2] = m(0, 1);
        c.setTransform(S * (x1 - x0) / i.width, -S * (y1 - y0) / i.width, S * (x2 - x0) / i.height, -S * (y2 - y0) / i.height, ox + (x0 - rootX) * S, oy - y0 * S); c.drawImage(i, 0, 0); } },
      { q, W, H, S, ox, oy, rootX: camX, stool: /sit|standing/.test(name) });
    await page.locator('#c').screenshot({ path: path.join(dir, `f_${String(f).padStart(4, '0')}.png`) }); }
  // foot slide: while a foot is down (within 6 px of its lowest), how far does it move per frame in x
  let slide = 0; for (const s of ['l', 'r']) { const ys = feet[s].map(p => p[1]), low = Math.min(...ys); for (let f = 1; f < feet[s].length; f++) if (ys[f] - low < 6 && ys[f - 1] - low < 6) slide = Math.max(slide, Math.abs(feet[s][f][0] - feet[s][f - 1][0])); }
  report.push({ name, frames: n + 1, maxPlantedSlidePx: +slide.toFixed(2) });
  require('child_process').spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', path.join(dir, 'f_%04d.png'), '-pix_fmt', 'yuv420p', '-vf', 'scale=480:-2', path.join(out, name + '.mp4')]);
  const k = Math.max(1, Math.floor(n / 9)); require('child_process').spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(dir, 'f_%04d.png'), '-vf', `select='not(mod(n\\,${k}))',scale=180:-1,tile=10x1`, '-frames:v', '1', path.join(out, name + '_sheet.png')]);
}
await browser.close(); console.log(JSON.stringify(report));
