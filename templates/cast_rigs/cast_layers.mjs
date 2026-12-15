import fs from 'fs';
// A cast character in side view (facing right), cut into one SVG per body part, every part on the same 800x1300 canvas (char2d coords, ground 1010)
//   node cast_layers.mjs <sheet .mjs> <cast name> <out dir>
import { buildChar } from '../vector2d_characters/code/castkit.mjs';
import { drawCharacter, faceKit, FACES, EXT, INK } from '../vector2d_characters/code/char2d.mjs';
import '../vector2d_characters/code/kit_faces.mjs';
import path from 'path';
const [SHEET, NAME, OUT] = process.argv.slice(2), W = 800, H = 1300, CX = 400;
const { CAST } = await import(path.resolve(SHEET)); fs.mkdirSync(OUT, { recursive: true });
EXT.eye.blank = () => [];
const spec = CAST.find(c => c.name === NAME); if (!spec) throw new Error(`no cast member '${NAME}' in ${SHEET}`);
const base = () => { const S = { ...buildChar(spec, CX), view: 'side', dir: 1, noLegs: true }; S.arms = () => ({ front: [] }); delete S.props; delete S.over; return S; };
const doc = (body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${body}</svg>`;
const write = (name, svg) => fs.writeFileSync(`${OUT}/${name}.svg`, svg);
// body without its head: the head group is the last top-level group drawDharacter adds
const S0 = base(); S0.face = { expr: 'standard', eyes: 'blank', brows: null, mouth: 'none', fx: [] };
const r0 = drawCharacter(S0); const body = r0.body.replace(/<ellipse [^>]*opacity="\.18"\/>/, '');
const re = /<g transform="translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\) rotate\(([-\d.]+)\) translate\(([-\d.]+),([-\d.]+)\)">/g;
let m, last = null; while ((m = re.exec(body))) last = m;
const headTf = last[0].slice(14, -2), torso = body.slice(0, last.index), head = body.slice(last.index);
write('torso', doc(torso, r0.defs));
// head without hat and face
const S1 = base(); S1.face = S0.face; delete S1.hat; const r1 = drawCharacter(S1); const b1 = r1.body; let m1, l1; re.lastIndex = 0; while ((m1 = re.exec(b1))) l1 = m1; write('head', doc(b1.slice(l1.index), r1.defs));
// head-space pieces, drawn the way char2d draws them inside the head group (strokes thinned by sqrt(K))
const K = S0.headK ?? 1.5, thin = s => s.replace(/stroke-width="([\d.]+)"/g, (a, w) => `stroke-width="${(+w / Math.sqrt(K)).toFixed(2)}"`);
const hx = +last[1], hy = +last[2];
const R = 100, turn = 1, fx = CX + turn * R * .4, ey = hy + (S0.eyeY ?? -14), FK = S0.faceK ?? 1.2, fxs = fx - 8, fcy = ey + 18;
const inHead = parts => `<g transform="${headTf}">${thin(parts)}</g>`;
const face = F => inHead(`<g transform="translate(${fxs},${fcy}) scale(${FK}) translate(${-fxs},${-fcy})">${faceKit(F, fx, ey, turn, S0.mouthY, 'side', { cx: CX, hy }).join('')}</g>`);
write('hat', doc(inHead(spec.hat({ cx: CX, hy, R: 100, view: 'side', dir: 1, turn }).join(''))));
for (const e of ['lid', 'closed', 'half', 'happy', 'wideXL', 'angry', 'lidHalf']) write(e === 'lid' ? 'eye' : 'eye_' + e, doc(face({ eyes: e, brows: null, mouth: 'none' })));
write('brow', doc(face({ eyes: 'blank', brows: FACES.standard.brows, mouth: 'none' })));
const mouths = { mouth: 'lens', mouth_smile: 'grin', mouth_O: 'v_O', mouth_A: 'v_AI', mouth_E: 'v_E', mouth_MBP: 'v_MBP', mouth_FV: 'v_FV', mouth_U: 'v_U', mouth_L: 'v_L', mouth_gasp: 'gaspXL', mouth_frown: 'frownXL' };
for (const [n, mm] of Object.entries(mouths)) write(n, doc(face({ eyes: 'blank', brows: null, mouth: mm })));
// limbs: ink sticks, the rig's own widths and lengths (side view: hips and shoulders a little apart in depth)
const bodyTop = S0.bodyTop ?? 333, bodyBot = S0.bodyBot ?? 640, G = S0.ground ?? 1010, hipY = bodyBot - 30, legL = Math.hypot(23, (G - 7) - hipY);
const LEG = (S0.legW ?? 17) + 2, ARM = S0.armW ?? LEG, HR = (S0.handR ?? 15) + 11;
const def = buildChar(spec, CX).arms({ cx: CX, view: 'front', dir: 1 }).front, a0 = def[def.length - 1], ms = /M\s*([-\d.]+)[ ,]+([-\d.]+)/.exec(a0.d), armL = Math.hypot(a0.hand[0] - +ms[1], a0.hand[1] - +ms[2]) * 1.24, shY = +ms[2] + 35;
const line = (x0, y0, x1, y1, w, col = INK) => `<path d="M${x0},${y0} L${x1},${y1}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
for (const [side, hx2, sx] of [['l', CX - 12, CX + 2], ['r', CX + 10, CX + 14]]) {   // l = far side (his left: he faces right), r = near
  const kY = hipY + legL / 2, aY = G - 7;
  write('thigh_' + side, doc(line(hx2, hipY, hx2, kY, LEG))); write('shin_' + side, doc(line(hx2, kY, hx2, aY, LEG)));
  write('foot_' + side, doc(line(hx2, aY, hx2 + 44, aY, LEG)));
  const eY = shY + armL / 2, hY = shY + armL;
  write('upperarm_' + side, doc(line(sx, shY, sx, eY, ARM))); write('forearm_' + side, doc(line(sx, eY, sx, hY - HR * .4, ARM)));
  write('hand_' + side, doc(`<circle cx="${sx}" cy="${hY}" r="${HR}" fill="${INK}"/>`));
}
fs.writeFileSync(`${OUT}/meta.json`, JSON.stringify({ W, H, CX, G, hipY, legL, armL, shY, bodyTop, bodyBot, headCentre: [hx, hy], LEG, ARM, HR }, null, 1));
console.log('layers written', fs.readdirSync(OUT).length);
