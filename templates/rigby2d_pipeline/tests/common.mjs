import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const loadShot = (f = 'shots/mammoth_test.json') => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
export const rel = (p) => path.join(ROOT, p);
export function savePNG(file, w, h, rgba) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const png = new PNG({ width: w, height: h }); png.data = Buffer.from(rgba.buffer, rgba.byteOffset, rgba.byteLength);
  fs.writeFileSync(file, PNG.sync.write(png));
}
export function check(results, name, ok, detail) { results.push({ name, ok: !!ok, detail }); return ok; }
/** Box-downscales RGBA frames by `k` and tiles them in `cols` columns. */
export function sheet(file, frames, w, h, k = 4, cols = 4) {
  const tw = Math.floor(w / k), th = Math.floor(h / k), rows = Math.ceil(frames.length / cols);
  const out = new Uint8Array(tw * cols * th * rows * 4).fill(255);
  frames.forEach((f, idx) => {
    const ox = (idx % cols) * tw, oy = Math.floor(idx / cols) * th;
    for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
      const acc = [0, 0, 0, 0];
      for (let dy = 0; dy < k; dy++) for (let dx = 0; dx < k; dx++) { const i = ((y * k + dy) * w + x * k + dx) * 4; for (let c = 0; c < 4; c++) acc[c] += f[i + c]; }
      const o = ((oy + y) * tw * cols + ox + x) * 4; for (let c = 0; c < 3; c++) out[o + c] = acc[c] / (k * k); out[o + 3] = 255;
    }
  });
  savePNG(file, tw * cols, th * rows, out);
}
/** NDC of a world point. */
export const ndc = (v, cam) => v.clone().project(cam);
