// HAIR LAYERS + BABY HEAD SHAPE. The female / baby / elder meme faces, the meme lip-sync mouths and blinks were removed
// on 2026-12-15 (faces are kit faces chosen by the Rigby2D rig; lip-sync mouths: kit_faces.mjs).
// Rick refs: his women = same face kit + a hair helmet (side part, bun/ponytail); his elders = bald dome with
// white cloud tufts at the sides. No babies in his clips, so the baby set is our own design in the same ink style.
import { INK, brush, headPts, smooth, inkRing, faceKit } from './char2d.mjs';
import { PINK, BLUE, RED, GOLD, GREEN, f1, ell, P, L, drop, star4, star5, heart, brow, teethRow, veins, steamBurst, blush, bird, memeDefs } from './memes.mjs';

export const LIP = '#d9576b', LIPD = '#a8344a', CHEEK = '#f6a8b8', MASC = '#2b2433';

// ---------- HAIR LAYERS ----------
// woman: side-part bob down to the cheeks + top bun (Rick's women: hair helmet, part, bun/ponytail). col / lite / dark
function bob(cx, hy, shape, col = '#7a4a2e', lite = '#b07a4f', dark = '#4f2c1a', tie = '#e8668a') {
  const H = headPts(cx, hy, 100, shape), sc = ([x, y], k) => [cx + (x - cx) * k, hy + (y - hy) * k];
  const outer = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 0, 1].map(i => sc(H[i], 1.06));
  const inner = [[cx + 84, hy + 30], [cx + 82, hy - 4], [cx + 72, hy - 38], [cx + 44, hy - 60], [cx + 4, hy - 68], [cx - 32, hy - 84], [cx - 60, hy - 64], [cx - 78, hy - 30], [cx - 84, hy + 28]];
  const back = [ell(cx + 6, hy - 132, 34, 32, col, INK, 5), L(`M${cx - 10},${hy - 140} q14,-14 30,-2 q8,10 -4,18`, 3.4, dark), brush(cx - 14, hy - 148, cx, hy - 160, cx + 22, hy - 152, 6, { col: lite, tip: .3 })];
  const front = [P(smooth([...outer, ...inner]), col, INK, 5),
    brush(cx + 6, hy - 92, cx + 40, hy - 100, cx + 70, hy - 66, 7, { col: lite, tip: .25 }), brush(cx - 70, hy - 66, cx - 58, hy - 92, cx - 38, hy - 100, 5, { col: lite, tip: .25 }),
    L(`M${cx - 32},${hy - 84} Q${cx - 30},${hy - 96} ${cx - 20},${hy - 106}`, 3.6, dark), L(`M${cx + 14},${hy - 72} Q${cx + 44},${hy - 66} ${cx + 62},${hy - 44}`, 3, dark),
    ell(cx + 6, hy - 108, 19, 7, tie, INK, 3)];
  return { back, front };
}
// cloud = circles stroked, then the same circles filled on top: one clean bumpy outline
const cloud = (cs, col = '#f3f1f6', sw = 4.6) => cs.map(([x, y, r]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${col}" stroke="${INK}" stroke-width="${sw}"/>`).join('') + cs.map(([x, y, r]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r - sw / 2 + .2}" fill="${col}"/>`).join('');
function granny(cx, hy) { // tight grey perm of curls over the top of the head + a pearl hair clip
  const cs = [];
  for (let k = 0; k <= 10; k++) { const a = Math.PI * (1.08 + k * .084); cs.push([cx + Math.cos(a) * 98, hy + Math.sin(a) * 96 - 4, 21]); }
  for (let k = 0; k <= 6; k++) { const a = Math.PI * (1.2 + k * .1); cs.push([cx + Math.cos(a) * 72, hy + Math.sin(a) * 70 - 6, 20]); }
  const curls = cs.filter((_, i) => i % 2 === 0).map(([x, y]) => L(`M${f1(x + 6)},${f1(y - 4)} a6,6 0 1,0 0,8`, 2.6, '#a39cb0')).join('');
  return { back: [], front: [cloud(cs, '#dedae6'), curls, ell(cx + 62, hy - 74, 9, 9, '#fff', INK, 3), L(`M${cx + 58},${hy - 78} q3,-3 6,-2`, 2, '#c9c3d4')] };
}
const curl = (cx, hy) => ({ back: [], front: [L(`M${cx + 2},${hy - 101} C${cx - 10},${hy - 124} ${cx + 22},${hy - 142} ${cx + 28},${hy - 122} C${cx + 32},${hy - 108} ${cx + 12},${hy - 106} ${cx + 13},${hy - 118}`, 6), L(`M${cx - 14},${hy - 99} q-6,-10 -2,-18`, 3.6), L(`M${cx + 18},${hy - 100} q8,-6 14,-4`, 3.6)] });
function gramps(cx, hy) {
  const puff = s => cloud([[84, -30, 15], [102, -24, 17], [112, -4, 16], [106, 16, 15], [92, 28, 12], [86, 6, 15]].map(([dx, dy, r]) => [cx + s * dx, hy + dy, r])) + L(`M${cx + s * 100},${hy - 22} q${s * 8},4 ${s * 8},12 M${cx + s * 102},${hy + 8} q${s * 6},4 ${s * 4},12`, 2.6, '#a9a3b5');
  return { back: [], front: [puff(-1), puff(1), L(`M${cx - 36},${hy - 98} Q${cx - 4},${hy - 124} ${cx + 34},${hy - 100}`, 3), L(`M${cx - 24},${hy - 101} Q${cx + 6},${hy - 130} ${cx + 44},${hy - 96}`, 2.6), ell(cx + 46, hy - 70, 7, 5, '#e8d9cf')] };
}

export const memes2Defs = () => memeDefs() + `
<radialGradient id="skPink" cx=".5" cy=".55" r=".75"><stop offset="0" stop-color="#ffd0cc"/><stop offset=".6" stop-color="#f7a39b"/><stop offset="1" stop-color="#e57c75"/></radialGradient>
<linearGradient id="skSepia" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5ead6"/><stop offset="1" stop-color="#dcc6a2"/></linearGradient>`;



// baby head shape (castkit, bodies)
export const BABY_HEAD = { egg: -.13, aspect: 1.06, tilt: -3, lumps: [[2, .014, 1.0], [3, .018, 2.2]] };



const HAIR = { bob: (cx, hy, sh) => bob(cx, hy, sh), granny: (cx, hy) => granny(cx, hy), gramps: (cx, hy) => gramps(cx, hy), curl: (cx, hy) => curl(cx, hy) };


// hair layers for use on full characters (bodies.mjs): returns { back, front }
export const hairFor = (key, cx, hy, shape) => HAIR[key](cx, hy, shape);
