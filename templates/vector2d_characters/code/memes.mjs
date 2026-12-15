// MEME-LEVEL EXPRESSIONS (CB 20:47: "more unique, more bigger, almost every expression is like a meme").
// Each face is its own drawing: features can break the head outline, the head can tilt / squash / change colour.
// Head space: centre (cx, hy), R = 100 (the whole head group is scaled 1.5 by the character code).
import { INK, brush, headPts, smooth, inkRing } from './char2d.mjs';

export const PINK = '#c94a5f', BLUE = '#8fd3f4', RED = '#e0453a', GOLD = '#ffd23f', GREEN = '#3fae5a';
export const f1 = v => (+v).toFixed(1);
export const ell = (x, y, rx, ry, f, st = '', sw = 0) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${f}"${st ? ` stroke="${st}" stroke-width="${sw}"` : ''}/>`;
export const P = (d, f = INK, st = INK, sw = 3) => `<path d="${d}" fill="${f}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const L = (d, w = 5, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const drop = (x, y, sz, col = BLUE) => `<path d="M${f1(x)},${f1(y - sz * 1.5)} Q${f1(x + sz)},${f1(y - sz * .2)} ${f1(x + sz)},${f1(y + sz * .35)} A${f1(sz)},${f1(sz)} 0 0,1 ${f1(x - sz)},${f1(y + sz * .35)} Q${f1(x - sz)},${f1(y - sz * .2)} ${f1(x)},${f1(y - sz * 1.5)} Z" fill="${col}" stroke="${INK}" stroke-width="3"/><path d="M${f1(x - sz * .45)},${f1(y + sz * .1)} q0,${f1(sz * .45)} ${f1(sz * .3)},${f1(sz * .6)}" fill="none" stroke="#fff" stroke-width="${Math.max(1.6, sz * .22).toFixed(1)}" stroke-linecap="round"/>`;
export const star4 = (x, y, r, col = GOLD) => P(`M${x},${y - r} Q${x + r * .18},${y - r * .18} ${x + r},${y} Q${x + r * .18},${y + r * .18} ${x},${y + r} Q${x - r * .18},${y + r * .18} ${x - r},${y} Q${x - r * .18},${y - r * .18} ${x},${y - r} Z`, col, INK, 2.6);
export const star5 = (x, y, r, col = GOLD) => { let d = ''; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; d += (k ? 'L' : 'M') + f1(x + Math.cos(a) * rr) + ',' + f1(y + Math.sin(a) * rr); } return P(d + 'Z', col, INK, 3.4); };
export const heart = (x, y, r, col = '#f05a78') => P(`M${x},${y + r * .9} C${x - r * 1.5},${y - r * .1} ${x - r * .9},${y - r * 1.25} ${x},${y - r * .45} C${x + r * .9},${y - r * 1.25} ${x + r * 1.5},${y - r * .1} ${x},${y + r * .9} Z`, col, INK, 3.4) + L(`M${x - r * .7},${y - r * .45} q${r * .15},-${r * .3} ${r * .45},-${r * .25}`, 2.6, '#fff');
export const brow = (x0, y0, qx, qy, x1, y1, w = 9) => brush(x0, y0, qx, qy, x1, y1, w, { bias: .4, tip: .3 });
export const teethRow = (x0, x1, y0, y1, n) => { let o = ''; for (let k = 1; k < n; k++) { const x = x0 + (x1 - x0) * k / n; o += L(`M${f1(x)},${f1(y0)} L${f1(x)},${f1(y1)}`, 2.4); } return o; };

// ---------- SKIN TONES (gradients defined by memeDefs) ----------
export const memeDefs = () => `
<radialGradient id="sk" cx=".32" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#f9f4f2"/><stop offset="1" stop-color="#d9d2e3"/></radialGradient>
<radialGradient id="skRed" cx=".4" cy=".55" r=".75"><stop offset="0" stop-color="#ff9a8a"/><stop offset=".55" stop-color="#f0604f"/><stop offset="1" stop-color="#c8372f"/></radialGradient>
<linearGradient id="skBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa6e6"/><stop offset=".55" stop-color="#d6dbf7"/><stop offset="1" stop-color="#f3f1fa"/></linearGradient>
<linearGradient id="skGreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f4ee"/><stop offset=".35" stop-color="#cfe6b4"/><stop offset="1" stop-color="#94c97a"/></linearGradient>
<linearGradient id="skShadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2850"/><stop offset=".48" stop-color="#5c4a78"/><stop offset=".62" stop-color="#e9e3ef"/><stop offset="1" stop-color="#f6f2f6"/></linearGradient>
<linearGradient id="skPale" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7ecef"/><stop offset="1" stop-color="#c7cfd8"/></linearGradient>`;

// ---------- THE 28 MEME FACES ----------
// each returns { skin, rot, sx, sy, under: [], over: [] } ; under = drawn before the head (e.g. jaw, cheeks), over = face
// MEME FACES REMOVED (2026-12-15): every face is a kit face (char2d FACES) chosen by the Rigby2D rig. Old names map in kit_faces.mjs LEGACY.

// ---------- shared effect helpers ----------
export function veins(x, y, k = 1) { const a = (dx1, dy1, dx2, dy2) => L(`M${f1(x + dx1 * k)},${f1(y + dy1 * k)} Q${f1(x + (dx1 + dx2) * .2 * k)},${f1(y + (dy1 + dy2) * .2 * k)} ${f1(x + dx2 * k)},${f1(y + dy2 * k)}`, 5.5 * k, RED); return [a(-4, -14, -4, -4), a(-14, -4, -4, -4), a(4, -14, 4, -4), a(14, -4, 4, -4), a(-4, 14, -4, 4), a(-14, 4, -4, 4), a(4, 14, 4, 4), a(14, 4, 4, 4)]; }
export function steamBurst(cx, hy, k = 1) {
  const puff = (x, y, s) => P(smooth([[x - 18 * s, y + 4 * s], [x - 14 * s, y - 10 * s], [x - 2 * s, y - 15 * s], [x + 12 * s, y - 12 * s], [x + 19 * s, y - 1 * s], [x + 12 * s, y + 11 * s], [x - 3 * s, y + 13 * s], [x - 14 * s, y + 11 * s]]), '#eeeaf2', INK, 3.4);
  return [puff(cx - 118, hy - 4, 1.2 * k), puff(cx - 146, hy - 36, .8 * k), puff(cx - 160, hy - 66, .55 * k), puff(cx + 118, hy - 4, 1.2 * k), puff(cx + 146, hy - 36, .8 * k), puff(cx + 160, hy - 66, .55 * k), puff(cx - 20, hy - 124, .9 * k), puff(cx + 26, hy - 140, .7 * k)];
}
export function blush(cx, hy, k = 1) { return [-1, 1].flatMap(s => [ell(cx + s * 56, hy + 14, 18 * k, 9 * k, '#f39aac'), ...[-7, 0, 7].map(t => L(`M${cx + s * 56 + t - 2},${hy + 18} l4,-8`, 2.2, '#e0607a'))]); }
export function bird(x, y) { return P(`M${x - 10},${y} Q${x},${y - 12} ${x + 10},${y} Q${x},${y + 10} ${x - 10},${y} Z`, '#ffe066', INK, 2.6) + P(`M${x + 9},${y - 2} l7,2 l-7,3 Z`, '#f08a2a', INK, 1.6) + ell(x + 3, y - 3, 1.6, 1.6, INK); }

// full meme head (shape + skin + ink + face), ready to drop into the head group (R = 100 space)

