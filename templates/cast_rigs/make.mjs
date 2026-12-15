// A skill cast character -> a Rigby2D rig with the nine moves (idle, walk, run, talk, pointing, surprised, sitting,
// standing_up, falling), the same skeleton and animations as the Garbo rig.
//   node make.mjs <cast name> [out dir]      (finds the name in vector2d_characters/code/sheets/*.mjs)
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { createRequire } from 'module';
const HERE = path.dirname(new URL(import.meta.url).pathname), SHEETS = path.join(HERE, '../vector2d_characters/code/sheets');
const require = createRequire(path.join(HERE, '../sculta_env/package.json')); const { chromium } = require('playwright');
const [name, outArg] = process.argv.slice(2); if (!name) { console.log('usage: node make.mjs <cast name> [out dir]'); process.exit(2); }
const sheet = fs.readdirSync(SHEETS).filter(f => /^sheet\d+\.mjs$/.test(f)).map(f => path.join(SHEETS, f)).find(f => fs.readFileSync(f, 'utf8').includes(`name: '${name}'`));
if (!sheet) { console.log(`no cast member '${name}' in ${SHEETS}`); process.exit(1); }
const LAY = path.join(HERE, 'out', name), OUT = outArg || path.join(HERE, '../sculta_env/characters'), rig = path.join(OUT, name + '.rigby');
const RB = process.env.RIGBY_CLI || '/home/user/rismamaylani15-commits/rigby2d/bin/rigby.js', run = (cmd, args) => execFileSync(cmd, args, { cwd: HERE, encoding: 'utf8' });
fs.mkdirSync(OUT, { recursive: true }); console.log(run('node', ['cast_layers.mjs', sheet, name, LAY]).trim());
// rasterize every part SVG to PNG at canvas size
const svgs = Object.fromEntries(fs.readdirSync(LAY).filter(f => f.endsWith('.svg')).map(f => [f.slice(0, -4), fs.readFileSync(path.join(LAY, f), 'utf8')]));
const browser = await chromium.launch(), page = await browser.newPage();
const pngs = await page.evaluate(async (layers) => { const out = {};
  for (const [n, s] of Object.entries(layers)) { const img = new Image(); img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(s))); await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0); out[n] = c.toDataURL('image/png').split(',')[1]; }
  return out; }, svgs);
await browser.close();
for (const [n, b] of Object.entries(pngs)) fs.writeFileSync(path.join(LAY, n + '.png'), Buffer.from(b, 'base64'));
console.log(run('node', ['build_rig.mjs', LAY, rig]).trim());
for (const s of ['l', 'r']) {
  run('node', [RB, 'call', 'add_constraint', '--path', rig, '--type', 'ik', '--name', 'ik_foot_' + s, '--bones', JSON.stringify(['thigh_' + s, 'shin_' + s]), '--target', 'ik_foot_' + s, '--settings', '{"bendPositive":false,"softness":6}']);
  run('node', [RB, 'call', 'add_constraint', '--path', rig, '--type', 'ik', '--name', 'ik_hand_' + s, '--bones', JSON.stringify(['upperarm_' + s, 'forearm_' + s]), '--target', 'ik_hand_' + s, '--settings', '{"softness":6}']);
}
console.log(run('node', ['anims.mjs', rig]).trim()); console.log(run('node', [RB, 'validate', rig]).split('\n')[0]);
