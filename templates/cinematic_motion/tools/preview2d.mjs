// Fast 2D check of the motion (no 3D): composites the three layers per frame into a contact sheet.
// node tools/preview2d.mjs <scene module> out.png [startSec endSec everyN]
import fs from 'node:fs';
import { createCanvas } from '@napi-rs/canvas';
import { perform } from '../src/motion/solve.mjs';
import { CharacterPainter, CARD, CARD_W, CARD_H } from '../src/draw.mjs';
const [mod, out, a = 0, b = 2, every = 3] = process.argv.slice(2);
const { build } = await import(new URL(mod, `file://${process.cwd()}/`).href);
const S = build();
const frames = perform(S, { fps: 30, duration: Math.min(+b, S.duration ?? +b) });
const pick = frames.filter((f) => f.t >= +a && f.t <= +b && f.i % +every === 0);
const cols = Math.min(8, pick.length), rows = Math.ceil(pick.length / cols), s = 0.45;
const cw = CARD_W * s, chh = CARD_H * s;
const sheet = createCanvas(cols * cw, rows * chh), g = sheet.getContext('2d');
g.fillStyle = '#9cc9e8'; g.fillRect(0, 0, sheet.width, sheet.height);
const P = new CharacterPainter();
pick.forEach((fr, k) => {
  const { layers } = P.paint(fr, { x: fr.pel.x, z: 2000 });
  const x = (k % cols) * cw, y = Math.floor(k / cols) * chh;
  g.fillStyle = '#c9a26b'; g.fillRect(x, y + CARD.y1 * CARD.sc * s, cw, chh - CARD.y1 * CARD.sc * s);
  const toPx = (p) => [x + (p.x - fr.pel.x - CARD.x0) * CARD.sc * s, y + (CARD.y1 - p.y) * CARD.sc * s];
  const objs = () => {
    const b = fr.objs.ball; if (b?.visible) { const [X, Y] = toPx(b.pos); g.fillStyle = '#333'; g.beginPath(); g.arc(X, Y, 13.5 * CARD.sc * s, 0, 7); g.fill(); }
    const r = fr.objs.rod; if (r?.visible) { const [X0, Y0] = toPx(r.bottom), [X1, Y1] = toPx(r.tip); g.strokeStyle = '#8a5a2b'; g.lineWidth = 5 * s * CARD.sc; g.beginPath(); g.moveTo(X0, Y0); g.lineTo(X1, Y1); g.stroke(); }
    const [mx, my] = toPx({ x: -60, y: 78 }); g.strokeStyle = '#555'; g.lineWidth = 2; g.strokeRect(mx, my - 14, 80, 28);
  };
  g.save(); g.beginPath(); g.rect(x, y, cw, chh); g.clip();
  g.drawImage(layers[0].c, x, y, cw, chh); g.drawImage(layers[1].c, x, y, cw, chh); objs(); g.drawImage(layers[2].c, x, y, cw, chh); g.restore();
  g.fillStyle = '#000'; g.font = '16px sans-serif'; g.fillText(fr.t.toFixed(2), x + 4, y + 16);
});
fs.writeFileSync(out, sheet.toBuffer('image/png'));
console.log(pick.length, 'frames ->', out);
