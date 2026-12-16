// HDRI LIBRARY (2026-12-17, CB: "Gunakan polyheaven di github untuk HDRI"). Poly Haven's own servers are not on this network's allow list, so the
// Poly Haven HDRIs (CC0) that the three.js repository keeps on GitHub are fetched from raw.githubusercontent.com, plus the Poly Haven HDRI that ships
// with Material Maker. For each one the sun is found (the brightest point above the horizon) and written to assets/hdri/hdri.json, so the scene's
// sun light and its shadows come from the same direction as the sun in the picture.   node tools/hdri.mjs
// Scene: look.hdri = '<name>' (the sky, reflections and ambient light come from the HDRI; the sun follows it unless look.hdri_sun === false).
import fs from 'node:fs'; import path from 'node:path';
import * as THREE from 'three'; import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
const here = path.dirname(new URL(import.meta.url).pathname), DIR = path.join(here, '..', 'assets', 'hdri'); fs.mkdirSync(DIR, { recursive: true });
const RAW = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/equirectangular/';
const LIST = [   // [name, file, what it is]   all Poly Haven, CC0
  ['venice_sunset', RAW + 'venice_sunset_1k.hdr', 'city canal at sunset'], ['spruit_sunrise', RAW + 'spruit_sunrise_1k.hdr', 'open field at sunrise'],
  ['blouberg_sunrise', RAW + 'blouberg_sunrise_2_1k.hdr', 'beach at sunrise'], ['quarry', RAW + 'quarry_01_1k.hdr', 'rocky quarry, clear day'],
  ['pedestrian_overpass', RAW + 'pedestrian_overpass_1k.hdr', 'city overpass, overcast day'], ['moonless_golf', RAW + 'moonless_golf_1k.hdr', 'golf course at night'],
  ['san_giuseppe_bridge', RAW + 'san_giuseppe_bridge_2k.hdr', 'bridge under a bright sky (2k)'], ['ferndale_studio', RAW + 'ferndale_studio_04_1k.hdr', 'photo studio, soft lights'],
  ['monochrome_studio', RAW + 'monochrome_studio_02_1k.hdr', 'grey studio'],
  ['epping_forest', 'file://' + (process.env.MM || '/home/user/rodzill4/material-maker') + '/material_maker/environments/hdris/epping_forest_01_1k.hdr', 'forest clearing (from Material Maker)']];
const out = {}, loader = new HDRLoader().setDataType(THREE.FloatType);
for (const [name, url, desc] of LIST) {
  const file = name + '.hdr', dst = path.join(DIR, file);
  if (!fs.existsSync(dst)) { if (url.startsWith('file://')) { const p = url.slice(7); if (!fs.existsSync(p)) { console.log('SKIP', name, '(not found:', p + ')'); continue; } fs.copyFileSync(p, dst); }
    else { const r = await fetch(url); if (!r.ok) { console.log('FAIL', name, r.status); continue; } fs.writeFileSync(dst, Buffer.from(await r.arrayBuffer())); } }
  const buf = fs.readFileSync(dst), hdr = loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)), { width: W, height: H, data: D } = hdr;
  let best = -1, bx = 0, by = 0, sum = [0, 0, 0], n = 0;
  for (let y = 0; y < H / 2; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, L = .2126 * D[i] + .7152 * D[i + 1] + .0722 * D[i + 2]; if (L > best) { best = L; bx = x; by = y; } sum[0] += D[i]; sum[1] += D[i + 1]; sum[2] += D[i + 2]; n++; }
  // three.js equirect: u = atan(z, x) / 2pi + .5, v = asin(y) / pi + .5 (row 0 is the top of the picture)
  const u = (bx + .5) / W, v = 1 - (by + .5) / H, lat = (v - .5) * Math.PI, lon = (u - .5) * 2 * Math.PI, dx = Math.cos(lat) * Math.cos(lon), dy = Math.sin(lat), dz = Math.cos(lat) * Math.sin(lon);
  const i = (by * W + bx) * 4, m = Math.max(D[i], D[i + 1], D[i + 2]) || 1, hex = c => Math.round(Math.min(1, c) * 255).toString(16).padStart(2, '0');
  const sky = sum.map(s => s / n), skyL = .2126 * sky[0] + .7152 * sky[1] + .0722 * sky[2], sun = best > skyL * 25;   // a real sun disc is far brighter than the sky around it
  out[name] = { file, desc, source: url.startsWith('file://') ? 'Poly Haven via Material Maker (github.com/RodZill4/material-maker)' : 'Poly Haven via github.com/mrdoob/three.js', license: 'CC0 (polyhaven.com)', size: [W, H],
    sun: sun ? { elevation: +(Math.asin(dy) * 180 / Math.PI).toFixed(1), azimuth: +(Math.atan2(dx, dz) * 180 / Math.PI).toFixed(1), color: '#' + hex(D[i] / m) + hex(D[i + 1] / m) + hex(D[i + 2] / m) } : null,
    skyLuminance: +skyL.toFixed(3) };
  console.log(name.padEnd(20), W + 'x' + H, sun ? `sun el ${out[name].sun.elevation} az ${out[name].sun.azimuth} ${out[name].sun.color}` : 'no clear sun (overcast, night or studio)', 'sky', skyL.toFixed(2));
}
fs.writeFileSync(path.join(DIR, 'hdri.json'), JSON.stringify(out, null, 1)); console.log(Object.keys(out).length + ' HDRIs in assets/hdri');
