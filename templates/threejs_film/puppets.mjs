// PUPPET ADAPTER: film state -> one SVG card, using the character package exactly as it is (never edited from here).
// The package is injected (initPuppets) so its folder is one config value: film.json "puppet_pkg" or --puppets.
// A new character = a new export in the package's cast.mjs, or a body form; nothing changes in this file.
import { applyPose } from './poses.mjs';
export const CARD = { W: 800, H: 1500, CX: 400, GY: 1440 };      // card canvas in rig pixels; GY = the ground line (feet), kept explicit so cards stand on the floor
let M = null;
export function initPuppets(mods) {                              // { char2d, memes, memes2, bodies, cast, castkit?, castIndex?, grips?, kitFaces, rigby, rigFiles?, rigLocked? }
  if (!mods.rigby || !mods.kitFaces) throw new Error('puppets.mjs: every character move and face goes through Rigby2D: initPuppets needs rigby (templates/rigby_rig/rig.mjs) and kitFaces (kit_faces.mjs)');
  M = mods; RIGS.clear(); }

const DROP_PROPS = { stationmaster: true };                      // its props() bakes an arm holding the watch; poses redraw arm + watch
const warned = new Set(); const warn = m => { if (!warned.has(m)) { warned.add(m); console.warn('puppets.mjs: ' + m); } };

// a big-bellied body (size 'fat' or a fat form): its belly bounces like the head (film.js out.pb)
const FAT_FORMS = /^(chad|bigboi|brute)$/;
function isFat(entry) { const p = entry.puppet || ''; const spec = p.startsWith('cast:') && M.castIndex ? M.castIndex[p.slice(5)] : null;
  return !!(spec ? spec.size === 'fat' || FAT_FORMS.test(spec.form || '') : FAT_FORMS.test(p.replace(/^form:/, ''))); }
function baseS(entry, view, dir) {
  const p = entry.puppet || 'form:standard'; let S, form = null;
  let spec = null;
  if (p.startsWith('cast:') && M.castkit && M.castIndex && M.castIndex[p.slice(5)]) { spec = M.castIndex[p.slice(5)]; S = M.castkit.buildChar({ ...spec, face: 'standard' }, CARD.CX); }   // hat, hair, costume and props from the sheet; the face is set per frame in svgFor
  else if (p.startsWith('form:') && M.bodies.FORMS[p.slice(5)]) { form = p.slice(5); S = M.bodies.formChar(form, CARD.CX, view, dir); }
  else if (M.cast && typeof M.cast[p] === 'function') S = M.cast[p](CARD.CX, view, dir, 'standard');
  else { warn('unknown puppet "' + p + '", using form:standard'); S = M.bodies.formChar('standard', CARD.CX, view, dir); }
  S = { ...S, x: CARD.CX, view, dir }; S.dy = CARD.GY - (S.ground ?? 900);       // feet always on the card's ground line
  // NO SHADOW ON FACES (CB 2026-11-15, lightning spear final v1): char2d draws a grey face shadow unless S.faceShadow === false. castkit.buildChar used to drop
  // spec.faceShadow, so a sheet's switch never reached the drawing. Off when film.json "face_shadow": false (whole cast), the cast entry's "face_shadow": false,
  // or the sheet spec's faceShadow: false. Default (none of these) = unchanged, the template's own face shadow stays.
  if (M.faceShadow === false || entry.face_shadow === false || (spec && spec.faceShadow === false)) S.faceShadow = false;
  return { S, form, name: p, spec };
}
export const stateKey = (who, st) => (st.camsafe ? 'cs|' : '') + [who, st.view, st.dir, st.pose, st.face, st.mouth, st.blink, st.prop, st.hand, st.tw ? st.tw.pose + '>' + st.tw.prop + '>' + st.tw.hand + '>' + st.u : '', st.idle || '', st.mt ?? '', st.fw ? (st.fw.face || '') + '>' + st.fu : '', st.lie_art || '', st.tgt ? st.tgt.join(',') : '', st.pop || '', st.fa || '', st.mf || '', st.br || '', st.am || '', st.wd ?? '', st.ht || '', st.pb || '', st.sp ?? '', st.mb ? st.mb.pose + '@' + st.mb.mt + '>' + st.mb.u : ''].join('|') + (st.h3 || st.hat ? '|h3:' + (st.h3 || '') + ':' + (st.hat ? ['R', 'L'].map(k => st.hat[k] ? st.hat[k].join(',') : '').join(';') : '') : '');   // fireworks kit_patch: hand target + head pop; kit 2026-11-13: a 3D held prop on this card (h3) and prop-driven fists (hat) are their own drawings, no h3 = the same key as before

// character height in rig pixels (ground to top of the bare head), so a card can be sized in metres
const customCard = entry => { const p = entry.puppet || ''; const sp = p.startsWith('cast:') && M.castIndex && M.castIndex[p.slice(5)]; return sp && sp.card ? sp : null; };   // kit_patch (character-artist 2026-11-13): a cast spec with its own card drawer (the cat: a new body form, spec.card = { svg(st, CARD), metrics })
export function metrics(entry) {
  { const cc = customCard(entry); if (cc) return { ...cc.card.metrics, hy: cc.card.metrics.hy }; }
  const { S } = baseS(entry, 'front', 1), K = S.headK ?? 1.5, bodyTop = S.bodyTop ?? 333, hy = bodyTop - 100 * K * .78;
  const top = Math.min(...M.char2d.headPts(CARD.CX, hy, 100, S.head || 'rick').map(p => hy + (p[1] - hy) * K));
  return { px: (S.ground ?? 900) - top, headPx: 200 * K, hy: hy + S.dy };
}

// A cast character (castkit spec). Its sheet gives the hat, hair, beard, costume and held things; the film gives the face, mouth, blink and pose.
// "standard" (or no face) = the character's own face from its sheet. With pose "stand" it keeps its own arms, so a sword or a staff stays in the hand it was drawn in.
// 3/4 (CB 2026-11-10 03:22): head, hair and body stay exactly as in the front view; only eyes, brows and mouth shift. The rig slides the whole
// drawn-face layer, so hair that lives in that layer is wrapped in the inverse of that slide and stays where the front view has it.
const unslide = (parts, cx, view, dir) => { if (view !== '34' || !parts.length) return parts; const t = M.char2d.VIEWS['34'] * dir, k = 1 - .22 * Math.abs(t), sl = t * 100 * .42;
  return [`<g transform="translate(${cx},0) scale(${(1 / k).toFixed(4)},1) translate(${-cx},0) translate(${(-sl).toFixed(1)},0)">${parts.join('')}</g>`]; };
// TURNED HAIR (CB 2026-11-10: "the hair needs to cover the side view ... in 3/4 the head stays front, only the eyes point to the side"):
// in the SIDE view the hair is redrawn round the BACK of the head (it does not slide with the face). 3/4 keeps the front head (CB 03:22).
// soft shaded hair colour (CB 2026-11-11: turned and back hair need the graded hair colour): lighter crown, mid, darker ends; smooth, not banded
let HGID = 0;
const softHair = (c0, col, y0, y1) => { if (!c0.defs) return col; const C = M.char2d, id = 'hs' + (HGID++);
  c0.defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1}"><stop offset="0" stop-color="${C.tint(col, .28)}"/><stop offset=".45" stop-color="${col}"/><stop offset="1" stop-color="${C.shade(col, .62)}"/></linearGradient>`); return `url(#${id})`; };
function turnedHair(key, shape, view, dir) {
  return (c0) => { const { cx, hy } = c0, C = M.char2d, h = M.memes2.hairFor(key, cx, hy, shape), all = h.back.join('') + h.front.join(''), col = (all.match(/fill="(#[0-9a-fA-F]{6})"/) || [])[1], side = view === 'side';
    const hf = () => col;   // CB 2026-11-11: same hair colour as front and 3/4 (flat colour + light highlight strokes + dark lines), not a gradient
    const LITE = '#b07a4f', DARK = '#4f2c1a', TIE = '#e8668a';   // CB 2026-11-11: turned hair keeps the shaded hair colour (light / mid / dark bands), like the front
    if (!col) return h.front;
    if (key !== 'bob') return [...h.front.join('').matchAll(/<circle cx="([-\d.]+)"[^>]*\/>/g)].filter(m => (parseFloat(m[1]) - cx) * dir < (side ? 10 : 60)).map(m => m[0]);   // tufts: only the ones on the back half
    const X = u => cx + dir * u, a0 = -46, a1 = 124;   // CB 2026-11-10 03:29: the women's side hair = the shape first drawn for 3/4 (more face, hair round the back)
    const HP = C.headPts(cx, hy, 100, typeof shape === 'string' ? shape : 'egg', dir < 0).map(([x, y]) => [cx + (x - cx) * 1.06, hy + (y - hy) * 1.06]);
    const A = ([x, y]) => { const a = Math.atan2(y - hy, (x - cx) * dir) * 180 / Math.PI; return a <= 0 ? a : a - 360; };       // 0 = the way the face looks, -90 = top, -180 = back of the head
    const rim = HP.map(p => [A(p), p]).filter(([a]) => a <= a0 && a >= a1 - 360).sort((p, q) => q[0] - p[0]).map(([, p]) => p);
    const line = [[X(-58), hy + 52], [X(-50), hy + 6], [X(-34), hy - 40], [X(-2), hy - 66], [X(40), hy - 70]];
    const bun = `<ellipse cx="${X(-26)}" cy="${hy - 124}" rx="34" ry="32" fill="${hf(hy - 156, hy - 92)}" stroke="${C.INK}" stroke-width="5"/>`;
    const shine = [C.brush(X(-62), hy - 40, X(-50), hy - 84, X(-10), hy - 92, 7, { col: LITE, tip: .25 }), C.brush(X(-30), hy - 128, X(-22), hy - 144, X(-6), hy - 138, 6, { col: LITE, tip: .3 }),
      `<path d="M${X(-40)},${hy - 128} q${dir * 12},-14 ${dir * 28},-2" fill="none" stroke="${DARK}" stroke-width="3.4" stroke-linecap="round"/>`,
      `<ellipse cx="${X(-26)}" cy="${hy - 94}" rx="18" ry="7" fill="${TIE}" stroke="${C.INK}" stroke-width="3"/>`].join('');
    const strands = [0, 1, 2].map(i => `<path d="M${X(-30 - i * 22)},${hy - 78 + i * 16} q${-dir * (10 + i * 4)},40 ${-dir * (2 - i * 4)},${86 - i * 14}" fill="none" stroke="${DARK}" stroke-width="3.4" stroke-linecap="round"/>`);
    return [bun, `<path d="${C.smooth([...rim, ...line])}" fill="${hf(hy - 110, hy + 60)}" stroke="${C.INK}" stroke-width="5" stroke-linejoin="round"/>`, shine, ...strands]; };
}
// BACK VIEW (2026-11-10, CB: full silhouette from front, 3/4, side or back): from behind the head is covered by its hair, never bald,
// and face parts (beards, moustaches) go UNDER the head so only the ends that stick out past it show.
function backHair(key, shape) {
  return (c0) => { const { cx, hy } = c0, h = M.memes2.hairFor(key, cx, hy, shape), col = ((h.back.join('') + h.front.join('')).match(/fill="(#[0-9a-fA-F]{6})"/) || [])[1];
    if (key !== 'bob' || !col) return h.front;                  // side tufts and a baby curl read the same from behind
    const C = M.char2d, HP = C.headPts(cx, hy, 100, typeof shape === 'string' ? shape : 'egg').map(([x, y]) => [cx + (x - cx) * 1.05, Math.min(hy + (y - hy) * 1.05, hy + 58 + 9 * Math.cos((x - cx) / 16))]);
    const strands = [-44, -14, 18, 46].map((dx, i) => `<path d="M${cx + dx},${hy - 70 + (i % 2) * 14} q${6 - i * 3},48 ${-4 + i * 2},${96 - (i % 2) * 10}" fill="none" stroke="#4f2c1a" stroke-width="3.4" stroke-linecap="round"/>`);
    const hf = col, LITE = '#b07a4f', TIE = '#e8668a';   // CB 2026-11-11: same colour, highlights, lines and pink tie as the front
    const extra = [C.brush(cx - 70, hy - 50, cx - 50, hy - 92, cx - 6, hy - 100, 7, { col: LITE, tip: .25 }), C.brush(cx + 14, hy - 98, cx + 46, hy - 96, cx + 70, hy - 62, 6, { col: LITE, tip: .25 }),
      `<ellipse cx="${cx + 6}" cy="${hy - 104}" rx="19" ry="7" fill="${TIE}" stroke="${C.INK}" stroke-width="3"/>`];
    return [`<path d="${C.smooth(HP)}" fill="${hf}" stroke="${C.INK}" stroke-width="5" stroke-linejoin="round"/>`, ...strands, ...extra]; };
}

// ---- MOTION LIBRARY BRIDGE (2026-11-11). A pose "m:<id>[@offset | @=frozen time][+props]" plays a move from templates/motion_styles on ANY puppet (cast or form):
// <id> = a library id (hammer/A, sleep/B, walk/A ...) or "<module>[#export]/<style>". The move gives view, body lean, planted bending legs, hands and head tilt;
// the film keeps the face (CB: faces change on the word). The move's own drawn props (post, chair, hammer) are left out unless "+props": the film's props are 3D.
// Same drawing rules as motion_styles/rig.mjs drawPose, but on the film's character and in card pixels.
const MG = 1010, CENTRE = /^(walk|run|crawl|sneak|carry|push|bike|dragged|queue)\b/;
const rotP = (p, deg, c) => { const r = deg * Math.PI / 180, s = Math.sin(r), k = Math.cos(r), dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * k - dy * s, c[1] + dx * s + dy * k]; };
const chNums = new Map();
function chOf(entry) {
  const k = entry.puppet || 'form:standard'; if (chNums.has(k)) return chNums.get(k);
  const { S } = baseS(entry, 'front', 1), bodyTop = S.bodyTop ?? 333, bodyBot = S.bodyBot ?? 640, ground = S.ground ?? 900, K = S.headK ?? 1.5, hipY = bodyBot - 30, legL = Math.hypot(23, (ground - 7) - hipY);
  const fr = S.arms({ cx: CARD.CX, view: 'front', dir: 1, turn: 0 }).front, a = fr[fr.length - 1], m = /M\s*([-\d.]+)[ ,]+([-\d.]+)/.exec(a.d), sh = [Math.abs(+m[1] - CARD.CX), +m[2]], armL = (a.len0 ?? Math.hypot(a.hand[0] - +m[1], a.hand[1] - +m[2])) * 1.24;   /* len0: cast-size arms are drawn long now (bodies.mjs castArms); film length unchanged */   // CB 2026-11-15 (gold mine clip): arms a little LONGER, a hanging hand almost at the body's bottom edge (was x1.06)
  const ch = { form: 'cast', bodyTop, bodyBot, ground, K, hipY, legL, sh, armL, handX: Math.abs(a.hand[0] - CARD.CX), hy: bodyTop - 100 * K * .78, hipW: S.hipW ?? 13 }; chNums.set(k, ch); return ch;
}
function moveOf(entry, st) {
  if (!M.motion || !/^m:/.test(st.pose || '')) return null;
  const m = /^m:([^@+]+)(?:@(=?)([-\d.]+))?(\+props)?/.exec(st.pose), id = m[1], e = M.motion.LIB.find(x => x.id === id), k = id.lastIndexOf('/');
  const [mn, ex = 'default'] = (e ? e.module : id.slice(0, k)).split('#'), style = e ? e.style : id.slice(k + 1), mod = M.motion.mods[mn]; if (!mod) { warn('move "' + id + '" not loaded'); return null; }
  const cs = !!st.camsafe, want = st.view || 'front';   // CAMERA-SAFE (2026-11-16, film.json "camsafe": true): the drawing follows the view the camera asks for (below)
  const frontal = want === 'front' || want === '34' || (cs && want === 'back');
  let v = mod[ex]; if (frontal) v = (ex === 'default' ? mod.front || (M.motion.mods[mn + '_front'] || {}).default : mod[ex.replace(/Side$/, '') + 'Front']) || v;
  const sty = (v && v.styles && v.styles.find(s => s.key === style)) || (mod[ex] && mod[ex].styles && mod[ex].styles.find(s => s.key === style)); if (!sty)   /* a style with no front version (walk/D) is drawn from the side */ { warn('move "' + id + '" has no style ' + style); return null; }
  const ch0 = chOf(entry), t = st.wd != null && sty.speed ? st.wd / sty.speed : m[2] ? +m[3] : (st.mt || 0) + (m[3] ? +m[3] : 0),   /* PHASE 4: st.wd = card px walked in the world -> the cycle time, so planted feet do not slide */ flipT = (st.dir || 1) === -1, ch = st.tgt ? { ...ch0, tgt: flipT ? [-st.tgt[0], st.tgt[1]] : st.tgt } : ch0; let P = sty.pose(t, ch);   /* kit_patch: ch.tgt = film.json hand_at, projected on the card (mirrored when the card is) */ const lag = M.motion.cloth && !m[2] ? M.motion.cloth.clothLag(u => sty.pose(u, ch), t, ch) : [0, 0]; /* LIVE CLOTH 2026-11-12: follow-through of long cloth and capes (a frozen pose has none) */ const extra = P.poses ? P : null; if (P.poses) P = P.poses[0];
  if (cs && P && !P.poses) P = camsafeView(P, want, mod);
  const view = P.view || 'side'; if (st.tgt && flipT && (view === 'front' || view === 'back')) { P = sty.pose(t, { ...ch0, tgt: st.tgt }); if (P.poses) P = P.poses[0]; }
  // PHASE 6 BLEND: st.mb = { pose, mt, u } the move this one blends out of; that move keeps playing under it while the new one fades in
  const prev = st.mb ? moveOf(entry, { ...st, pose: st.mb.pose, mt: st.mb.mt, wd: st.mb.wd, mb: null }) : null;
  const P0 = P, rig = rigMove(entry, 'move/' + [id, want, st.dir || 1, cs ? 'cs' : '', st.tgt ? st.tgt.map(v => Math.round(v)).join(',') : ''].join('|'), t, P0, ch, st, prev ? { name: prev.rigName, t: prev.rigT, u: st.mb.u, geo: prev.rigGeo } : null); P = rig.P;   // RIGBY2D: the body, arms, legs, head and view of this frame
  return { P, ch, rigName: rig.name, rigT: rig.t, rigGeo: rig.geo, lag, dark: !!st.dark, lit: !!st.lit, ht: st.ht || 0, pb: (st.pb || '0,0').split(',').map(Number), fat: isFat(entry), pop: (st.pop || '0,0,0').split(',').map(Number), fa: (st.fa || '0,0,0').split(',').map(Number), br: (st.br || '0,0').split(',').map(Number), am: st.am ? st.am.split(',').map(Number) : null, centre: CENTRE.test(e ? e.action : mn) || !!(prev && prev.centre),   /* a blend out of a travelling move stays centred on its own x */ props: !!m[4], back: (extra || P0).back, front: (extra || P0).front, mirror: rig.mirror };
}
// CAMERA-SAFE VIEW (2026-11-16, CB thread "Build camera-safe 2.5D character rig"; only with film.json "camsafe": true, so older films draw as before).
// Most library moves have a side and a front drawing only. Before this, a move seen from BEHIND drew its side drawing (face, moustache and all: the
// turntable showed his face from 135 and 180 deg), and a move seen at 3/4 drew the full front. Now:
//  - back wanted: the move's FRONT drawing with the BACK of the character (hair over the head, back clothing). Same limbs, seen from behind.
//  - 3/4 wanted, move has front only: the front drawing turned to 3/4 (the template's 3/4 = the front with the face parts moved, VIEW RULE 2).
//  - a move whose legs are 3D (legs3d: sit_chair, sit_floor) has no legs on the card, so its body takes any of the four views.
// A side wanted from a move with a front drawing only cannot be fixed here: tools/camsafe/validate.mjs reports it (VIEW_MISMATCH).
function camsafeView(P, want, mod) {
  const v = P.view || 'side'; if (v === want) return P;
  if (mod && mod.legs3d) return { ...P, view: want, dir: 1 };
  if (want === 'back' && v === 'front') return { ...P, view: 'back' };
  if (want === '34' && v === 'front') return { ...P, view: '34', dir: 1 };
  return P;
}
// what the drawing on the card really is (view, mirrored, a move or a plain pose), for the camera-safe checks
export function drawnView(entry, st) {
  let mv; try { mv = moveOf(entry, st); } catch (e) { return { view: st.view || 'front', mirror: false, move: st.pose, legs3d: false, seat: null, face: 'kit', error: String(e.message || e) }; }   // this preset cannot play the move at all
  if (mv) { const id = /^m:([^@+]+)/.exec(st.pose)[1], e = M.motion.LIB.find(x => x.id === id), mn = (e ? e.module : id.slice(0, id.lastIndexOf('/'))).split('#')[0], mod = M.motion.mods[mn] || {};
    const v = mv.P.view || 'side'; return { view: v, mirror: mv.mirror, move: id, legs3d: !!mod.legs3d, seat: mod.chair3d ? mod.chair3d.seat : mod.legs3d ? .04 : null, face: faceMode(entry, { ...st, view: v }) }; }
  return { view: st.view || 'front', mirror: (st.dir || 1) === -1 && st.view !== 'front' && st.view !== 'back', move: null, legs3d: false, seat: null, face: faceMode(entry, st) };
}
// which face the drawing uses: 'kit' (a kit face from the Rigby2D rig: a true 3/4 and a true profile), 'none' (back view), 'own' (a cast spec with its own card drawer).
// Meme faces were removed 2026-12-15, so 'meme' never comes back.
function faceMode(entry, st) {
  const view = st.view || 'front'; if (view === 'back') return 'none'; if (customCard(entry)) return 'own';
  return 'kit';
}
function moveArms(P, ch, xo, am = null) {   // am: PHASE 3 micro (micro.mjs arms), null = the move as authored
  const view = P.view || 'side', dir = P.dir || 1, side = view === 'side', x = (P.x || 0) - xo, y = P.y || 0, rot = P.rot || 0, piv = P.pivot ? [P.pivot[0] - xo, P.pivot[1]] : [x, ch.hipY + y];
  const toLocal = w => { const q = rotP([w[0] - xo, w[1]], -rot, piv); return [q[0] - x, q[1] - y]; }, toW = p => rotP([p[0] + x, p[1] + y], rot, piv);
  const shg = (Array.isArray(P.shrug) ? P.shrug : [P.shrug || 0, P.shrug || 0]).map((v, i) => v + (am ? am[i] : 0)), shY = [ch.sh[1] - shg[0], ch.sh[1] - shg[1]];   /* animator fix 6: P.shrug = shoulders hunched up (card units, one or per hand), e.g. fists on the ears */
  const near34 = view === '34' ? (dir === 1 ? 0 : 1) : -1;   // CB 2026-11-15: 3/4 facing right = the screen-RIGHT arm goes behind the body and the screen-LEFT (near) arm hangs from the MIDDLE of the body; facing left mirrored
  const shL = side ? [[dir * 8, shY[0] + 35], [dir * 8, shY[1] + 35]]   /* CB 2026-11-15 era preview: side shoulder lower, clear of the head */ : [[-ch.sh[0], shY[0]], [ch.sh[0], shY[1]]];
  const W34 = (ch.handX ?? 120) - 14;   /* body half width */
  if (near34 >= 0) shL[near34] = [-dir * ch.sh[0], shY[near34] + 35];   // CB 2026-11-15: "a little bit more down, not too close to the head"
  const restH = side ? [[dir * 16, ch.bodyBot - 22], [dir * 16, ch.bodyBot - 22]] : [[-110, ch.bodyBot - 22], [110, ch.bodyBot - 22]]; if (near34 >= 0) { restH[near34] = [-dir * .85 * W34, ch.bodyBot - 22]; restH[1 - near34] = [dir * (W34 + 14), ch.bodyBot - 22]; }   /* CB 2026-11-15: arms on the side, not the middle */ const f = v => (+v + 0).toFixed(1), cx = CARD.CX;
  const H = (P.hands || [null, null]).map((h, i) => {
    const sh = [...shL[i]], s = side ? dir : (i ? 1 : -1), L = ch.armL; let hand = restH[i];
    if (h && h.wx != null) hand = toLocal([h.wx, h.wy]); else if (h && h.lx != null) hand = [h.lx, h.ly]; else if (h) hand = [sh[0] + s * h.f * L, sh[1] + h.d * L];
    if (am) { const k = h ? (h.wx != null || h.over ? 0 : .4) : 1;   // a hand on a target or a held thing stays put; a posed hand moves less than a hanging one
      sh[1] -= Math.max(0, sh[1] - hand[1]) * .06;   // the shoulder lifts as the hand goes above it
      hand = [hand[0] + am[2 + 2 * i] * k, hand[1] + am[3 + 2 * i] * k]; }
    const bias = h && h.bias ? h.bias : side ? [-dir * .8, .6] : [s, .6], bow = (h && h.bow != null ? h.bow : .5) + (am ? am[6 + i] : 0);
    let dx = hand[0] - sh[0], dy = hand[1] - sh[1]; const d = Math.hypot(dx, dy) || 1; if (d > L) { hand = [sh[0] + dx * L / d, sh[1] + dy * L / d]; }
    const dd = Math.min(d, L), off = Math.max(.10 * L, Math.sqrt(Math.max(0, (L / 2) ** 2 - (dd / 2) ** 2)) * 1.25) * bow * 2;
    let nx = -dy / d, ny = dx / d; if (nx * bias[0] + ny * bias[1] < 0) { nx = -nx; ny = -ny; }
    const sag = Math.min(.22 * dd, Math.max(.06 * dd, off * .5)), hh = sag / .75, ddx = hand[0] - sh[0], ddy = hand[1] - sh[1];   // CB 2026-11-16: one slight smooth curve, never a triangle (was a quadratic whose tip read as a V)
    return { d: `M${f(sh[0] + cx)},${f(sh[1])} C${f(sh[0] + ddx / 3 + nx * hh + cx)},${f(sh[1] + ddy / 3 + ny * hh)} ${f(sh[0] + ddx * 2 / 3 + nx * hh + cx)},${f(sh[1] + ddy * 2 / 3 + ny * hh)} ${f(hand[0] + cx)},${f(hand[1])}`, hand: [+f(hand[0] + cx), +f(hand[1])], world: toW(hand), over: !!(h && h.over), behind: !!(h && h.behind), sh: [sh[0] + cx, sh[1]], loc: { s: sh, e: mid3(sh, [sh[0] + ddx / 3 + nx * hh, sh[1] + ddy / 3 + ny * hh], [sh[0] + ddx * 2 / 3 + nx * hh, sh[1] + ddy * 2 / 3 + ny * hh], hand), h: hand } };
  });
  if (P.arms) { H.length = 0; P.arms.forEach(a => { const s0 = toLocal(a.s), c0 = toLocal(a.c), h0 = toLocal(a.h);   // CB 2026-11-15: editor arms (shoulder, curve control, hand; world)
    H.push({ d: `M${f(s0[0] + cx)},${f(s0[1])} Q${f(c0[0] + cx)},${f(c0[1])} ${f(h0[0] + cx)},${f(h0[1])}`, hand: [+f(h0[0] + cx), +f(h0[1])], world: toW(h0), over: a.over ?? !a.behind, behind: !!a.behind, loc: { s: s0, e: [(s0[0] + 2 * c0[0] + h0[0]) / 4, (s0[1] + 2 * c0[1] + h0[1]) / 4], h: h0 } }); }); }
  return { H, x, y, rot, piv, toW, side, dir, view };
}
// ---- RIGBY2D (2026-12-15, CB: every movement and every facial expression of a character goes through Rigby2D, no exceptions).
// Each film character has one Rigby2D rig (templates/rigby_rig/rig.mjs; saved by render.mjs as <episode>/rigby/<who>.rigby).
// Every frame reads the rig: moves, plain poses, faces, lip-sync mouths and blinks are its animations, played by the Rigby2D runtime.
// What the rig lacks is seeded once from the motion library, the pose table or the kit face table, then read back from the rig.
// film.json "rigby_locked": true (or a list of animation names) = never add keys to those animations (keep an editor edit exactly as it is).
const RIGS = new Map();
function rigOf(entry) {
  const who = entry._who || entry.puppet || 'form:standard'; let rp = RIGS.get(who); if (rp) return rp;
  const R = M.rigby, json = M.rigFiles && M.rigFiles[who];
  let ch = {}; try { ch = chOf(entry); } catch (e) { }   // body numbers for the rest pose; a sheet drawn without arms (own drawer) keeps the defaults
  const sk = json ? R.loadRig(json) : R.createRig(who, CARD, { ...ch, ground: MG });
  rp = new R.RigPlayer(sk); rp.who = who; RIGS.set(who, rp); return rp;
}
const locked = name => M.rigLocked === true || (Array.isArray(M.rigLocked) && M.rigLocked.includes(name));
const mayWrite = (rp, name, t) => !rp.has(name, t) && !(locked(name) && rp.anim(name));
export function rigbyRigs() { return [...RIGS.values()].map(rp => ({ who: rp.who, seeded: rp.seeded, json: M.rigby.saveRig(rp.sk) })); }
const MSPACE = { CX: 0, GY: MG };                                // move-world space of the library (ground line MG), stored in the rig with y up
const mid3 = (s, c1, c2, h) => [(s[0] + 3 * c1[0] + 3 * c2[0] + h[0]) / 8, (s[1] + 3 * c1[1] + 3 * c2[1] + h[1]) / 8];
// one leg of a move in world points (hip, knee, ankle, toe), as moveDraw draws it (CB 2026-11-15 leg rules)
function legGeo(P, ch, i, ft, xo = 0) {
  const view = P.view || 'side', dir = P.dir || 1, side = view === 'side', x = (P.x || 0) - xo, y = P.y || 0, rot = P.rot || 0, piv = P.pivot ? [P.pivot[0] - xo, P.pivot[1]] : [x, ch.hipY + y], toW = p => rotP([p[0] + x, p[1] + y], rot, piv);
  const hipW = ch.hipW ?? 13, HIPW = hipW * 2.4, spreadD = HIPW - hipW, hp = toW(side ? (i ? [10 * dir, ch.hipY] : [-12 * dir, ch.hipY]) : [i ? HIPW : -HIPW, ch.hipY]);
  if (ft.pts) { const pts = ft.pts.map(q => [q[0] - xo, q[1]]); return [pts[0], pts[1] || pts[0], pts[2] || pts[pts.length - 1], pts[3] || pts[2] || pts[pts.length - 1]]; }
  let Aa = [ft.x - xo + (side ? 0 : (i ? 1 : -1) * spreadD), MG - 7 - (ft.lift || 0)], dx = Aa[0] - hp[0], dy = Aa[1] - hp[1], d = Math.hypot(dx, dy) || 1; const L = ch.legL * (ft.len || 1);
  if (d > L) { Aa = [hp[0] + dx * L / d, hp[1] + dy * L / d]; dx = Aa[0] - hp[0]; dy = Aa[1] - hp[1]; d = L; }
  const sd = side ? dir : (i ? 1 : -1), kd = side ? dir * (ft.knee || 1) : sd * (ft.knee || 1);
  let nx = -dy / d, ny = dx / d; if (nx * kd < 0) { nx = -nx; ny = -ny; }
  const off = Math.max(7, Math.sqrt(Math.max(0, (L / 2) ** 2 - (d / 2) ** 2)) * (ft.kneeK ?? 1)); let K = ft.kneeAt ? [ft.kneeAt[0] - xo, ft.kneeAt[1]] : [(hp[0] + Aa[0]) / 2 + nx * off, (hp[1] + Aa[1]) / 2 + ny * off];
  if (ft.thigh != null) { const a = ft.thigh * Math.PI / 180, kd2 = side ? dir : sd, K2 = [hp[0] + kd2 * L / 2 * Math.cos(a), hp[1] + L / 2 * Math.sin(a)], vx = Aa[0] - K2[0], vy = Aa[1] - K2[1], vl = Math.hypot(vx, vy) || 1, A2 = [K2[0] + vx / vl * L / 2, K2[1] + vy / vl * L / 2], mx = ft.mix ?? 1, L2 = (p, q) => p + (q - p) * mx;
    K = [L2(K[0], K2[0]), L2(K[1], K2[1])]; Aa = [L2(Aa[0], A2[0]), L2(Aa[1], A2[1])]; }
  const fdir = side ? dir : view === '34' ? (sd === dir ? dir : sd * .6) : sd, fl = side ? 44 : view === '34' && sd === dir ? 40 : 28, ta = (ft.toe ?? (side ? 0 : -25)) * Math.PI / 180;
  return [hp, K, Aa, [Aa[0] + fdir * fl * Math.cos(ta), Aa[1] - fl * Math.sin(ta)]];
}
// a library pose P -> rig geometry (move-world px): arms in the body frame, legs in the world, and the layer each limb is drawn on
function seedGeo(P, ch, st) {
  const A = moveArms(P, ch, 0), { view, dir, side } = A, farIdx = side ? 0 : view === '34' ? (dir === 1 ? 1 : 0) : -1, legFarIdx = side ? 1 : view === '34' ? (dir === 1 ? 1 : 0) : -1;
  const behind = A.H.some(a => a.behind) ? A.H.filter(a => a.behind) : farIdx >= 0 && A.H[farIdx] && !A.H[farIdx].over && !P.farArmFront ? [A.H[farIdx]] : [];
  const arms = A.H.map(a => ({ s: a.loc.s, e: a.loc.e, h: a.loc.h, layer: behind.includes(a) ? 'behind' : a.over ? 'over' : 'front' }));
  const legs = (P.feet || []).map((ft, i) => { const far = (ft.far ?? i === legFarIdx) && !ft.ink && legFarIdx >= 0, over = !!(ft.over || (legFarIdx >= 0 && !far && !P.legsBehind && !ft.behind));
    return { pts: legGeo(P, ch, i, ft), layer: (over ? 'front' : 'back') + (far ? '_far' : '') }; });
  return { view, dir, mirror: (st.dir || 1) === -1 && view !== 'front' && view !== 'back', piv: P.pivot || [P.x || 0, ch.hipY + (P.y || 0)], rot: P.rot || 0, t: [P.x || 0, P.y || 0], head: P.head || 0, arms, legs };
}
// rig geometry -> the pose the drawing reads (editor arms and exact legs; held things, props and cloth data stay from the library pose)
function pFromGeo(P0, g) {
  const toW = p => rotP([p[0] + g.t[0], p[1] + g.t[1]], g.rot, g.piv);
  const arms = g.arms.map(a => ({ s: toW(a.s), c: toW([2 * a.e[0] - (a.s[0] + a.h[0]) / 2, 2 * a.e[1] - (a.s[1] + a.h[1]) / 2]), h: toW(a.h), over: a.layer === 'over', behind: a.layer === 'behind' }));
  const feet = g.legs.map((l, i) => { const f0 = (P0.feet || [])[i] || {}, A = l.pts[2];
    return { pts: l.pts, curve: true, x: A[0], lift: Math.max(0, MG - 7 - A[1]), far: l.layer.endsWith('_far'), over: l.layer.startsWith('front'), behind: !l.layer.startsWith('front'), pinned0: !!f0.pts, seated0: f0.thigh != null && (f0.mix ?? 1) > .5 }; });
  return { ...P0, view: g.view, dir: g.dir, x: g.t[0], y: g.t[1], rot: g.rot, pivot: g.piv, head: g.head, arms, feet, farArmFront: true, legsBehind: false, hands: g.arms.map(() => null) };
}
function rigMove(entry, name, t, P, ch, st, from = null) {
  const rp = rigOf(entry), g0 = seedGeo(P, ch, st);
  if (from && from.geo && mayWrite(rp, from.name, from.t)) M.rigby.writeMove(rp, from.name, from.t, MSPACE, from.geo);   // a walk it blends out of was not keyed (below)
  // a walk's time comes from the distance walked and never repeats: one key per frame filled the rigs and ran the page out of memory (Norton 2026-12-20,
  // 30 walkers). A walk the editor has no key for is drawn straight from the library; it is keyed only while it blends.
  if (st.wd != null && !from && !locked(name) && !rp.has(name, t)) return { P: pFromGeo(P, g0), mirror: g0.mirror, name, t, geo: g0 };
  if (mayWrite(rp, name, t)) M.rigby.writeMove(rp, name, t, MSPACE, g0);
  const g = M.rigby.readMove(rp, name, t, MSPACE, from);
  return { P: pFromGeo(P, g), mirror: g.mirror, name, t, geo: g0 };
}
// a plain pose: the key holds everything that changes its numbers (not the face)
const poseKey = st => 'pose/' + [st.pose || 'stand', st.view || 'front', st.dir || 1, st.prop || '', st.hand || '', st.grip ? JSON.stringify(st.grip) : '', st.tw ? [st.tw.pose, st.tw.prop, st.tw.hand, st.u].join('>') : '', st.idle || '', st.hat ? JSON.stringify(st.hat) : '', st.lie_art || ''].join('|');
function poseEnv(entry, st, env) {
  const name = poseKey(st);
  if (st.tw) return { ...env, rig: q => q };   // a pose-to-pose tween is a new pose every frame (st.u in its key): drawn, never stored in the rig (same memory leak as walks)
  return { ...env, rig: q => { const rp = rigOf(entry); if (mayWrite(rp, name, 0)) M.rigby.writePose(rp, name, CARD, q); return M.rigby.readPose(rp, name, CARD); } };
}
// MICRO (film.js st.mf = 'gx,gy,bL,bR'): the pupils look where micro.mjs says, the brows move a little, each on its own
function microFace(F, st) {
  if (!st.mf || !F) return F; const [gx, gy, bL, bR] = st.mf.split(',').map(Number);
  return { ...F, gaze: [gx, gy], brows: F.brows && F.brows.map((b, i) => b && [b[0] + (i ? bL : bR), ...b.slice(1)]) };
}
// the face of this frame, all from the rig: the face it blends from (st.fw, st.fu), the face, then the lip-sync mouth and the blink on top
function rigFace(entry, st, ownFace) {
  const own = (ownFace && ownFace.expr) || 'standard', ownF = ownFace && typeof ownFace === 'object' ? ownFace : null;   // the character's own face (its sheet can hide the mouth under a moustache, ...)
  const rp = rigOf(entry), F = { ...M.char2d.FACES, ...(M.epFaces || {}) }, K = M.kitFaces, nm = f => { const n = String(f || '').replace(/^k:/, ''); return !f || f === 'standard' || f === 'own' ? own : F[n] ? n : K.kitName(f); };
  if (st.face && !K.isKnownFace(st.face) && !(M.epFaces && M.epFaces[String(st.face).replace(/^k:/, '')])) warn('unknown face "' + st.face + '", using standard');
  const face = name => { const a = 'face/' + name; if (mayWrite(rp, a, 0)) M.rigby.writeFace(rp, a, { ...(F[name] || F.standard), ...(name === own && ownF ? ownF : {}), expr: name }); return a; };
  const list = [], cur = nm(st.face), u = st.fu ?? 1;
  if (st.fw && u < 1) list.push([face(nm(st.fw.face)), 0, 1], [face(cur), 0, u]); else list.push([face(cur), 0, 1]);
  if (st.mouth) { const a = 'mouth/' + st.mouth; if (K.VISEME_NAMES.includes(st.mouth)) { if (mayWrite(rp, a, 0)) M.rigby.writePart(rp, a, 'mouth', 'mouth:v_' + st.mouth); list.push([a, 0, 1]); } else warn('unknown mouth "' + st.mouth + '"'); }
  if (st.blink) { const a = 'blink/' + (st.blink === 'half' ? 'half' : 'closed'); if (mayWrite(rp, a, 0)) M.rigby.writePart(rp, a, 'eyes', 'eyes:' + (st.blink === 'half' ? 'half' : 'closed')); list.push([a, 0, 1]); }
  return M.rigby.readFace(rp, list, F);
}
// hands of a move in CARD pixels (after lean and mirror) + the angle the move holds its tool at: the film's 3D held prop follows these (ep_kit "hand")
// kit 2026-11-16 (frame_checks "slide"): the move's feet in CARD pixels, with their lift (0 = the foot is down on this frame). Data only.
export function moveFeet(entry, st) {
  const mv = moveOf(entry, st); if (!mv || !mv.P.feet) return null; const xo = mv.centre ? (mv.P.x || 0) : 0;
  return mv.P.feet.map(ft => ({ x: mv.mirror ? CARD.CX - (ft.x - xo) : CARD.CX + (ft.x - xo), lift: ft.lift || 0, pinned: ft.pinned0 ?? !!ft.pts, seated: ft.seated0 ?? (ft.thigh != null && (ft.mix ?? 1) > .5) }));   // seated: the move bends this leg on a seat (rig.mjs ft.thigh)
}
export function moveHands(entry, st) {
  const mv = moveOf(entry, st); if (!mv) return null; const xo = mv.centre ? (mv.P.x || 0) : 0, A = moveArms(mv.P, mv.ch, xo, mv.am), oy = CARD.GY - MG;
  const hs = (mv.P.held || [])[0], am = hs ? /rotate\(([-\d.]+)\)/.exec(hs.svg(0, 0)) : null;
  const obj = mv.props ? (mv.P.held || []).find(x => x.obj) : null;   // kit_patch: a held 3D object (film.json held3d): which hand, lid, flame
  return { hands: A.H.map(h => [mv.mirror ? CARD.CX - h.world[0] : CARD.CX + h.world[0], h.world[1] + oy]), ang: am ? +am[1] * (mv.mirror ? -1 : 1) : 0, mirror: mv.mirror, held_hand: hs ? hs.hand : 1, obj: obj ? { obj: obj.obj, hand: obj.hand, lid: obj.lid ?? 0, fl: obj.fl ?? 0 } : null, view: A.view, handR: 15 };   // kit 2026-11-13: + view, fist radius (data only)
}
// kit 2026-11-13 HELD 3D, generic (props-hero): both fists of a PLAIN pose in CARD px, exactly where svgFor draws them (same applyPose, then the pose's lean and drop),
// with their shoulders, the far-hand flags (that fist is behind the body), the side a held thing points to and the fist radius. null for moves (use moveHands) and own-drawer cast.
export function poseHands(entry, st) {
  if (customCard(entry) || /^m:/.test(st.pose || '')) return null;
  const view = st.view || 'front', dir = st.dir || 1, { S, name } = baseS(entry, view, dir), K = S.headK ?? 1.5, hy = (S.bodyTop ?? 333) - 100 * K * .78;
  const pose = applyPose(S, { ...st, view, dir }, poseEnv(entry, { ...st, view, dir }, { INK: M.char2d.INK, headK: K, hy, dropProps: !!DROP_PROPS[name], grip: M.grips && M.grips.grip })); if (!pose.hands) return null;
  const tf = q => { const a = [q[0], q[1] + (S.dy || 0)], b = pose.rot ? rotP(a, pose.rot, [CARD.CX, CARD.GY]) : a; return [b[0], b[1] + (pose.dy || 0)]; };
  return { hands: { R: tf(pose.hands.R), L: tf(pose.hands.L) }, sh: { R: tf(pose.sh.R), L: tf(pose.sh.L) }, far: pose.far, gdir: pose.gdir, handR: pose.handR, view, dir };
}
function moveDraw(S, mv) {
  const C = M.char2d, { P: Pm, ch } = mv, xo = mv.centre ? (Pm.x || 0) : 0;
  // PHASE 4: the weight shift moves the PELVIS over the planted feet (legs re-solve their knees by IK) and settles it a little lower
  const P = mv.br[1] ? { ...Pm, x: (Pm.x || 0) + mv.br[1], y: (Pm.y || 0) + Math.abs(mv.br[1]) * .5 } : Pm, A = moveArms(P, ch, xo, mv.am), { H, x, y, rot, piv, toW, side, dir, view } = A, cx = CARD.CX, oy = CARD.GY - MG, f = v => (+v + 0).toFixed(1), f3 = v => (+v).toFixed(4);   // PHASE 2: breath scales the upper body from the hip, hipX moves it over the weight leg
  S.view = view; S.dir = dir; S.noLegs = true; S.legPose = null; S.dy = oy; if (mv.ht) S.turn = (M.char2d.VIEWS[view] ?? 0) + mv.ht * dir;   /* LISTENING: the head turns toward the speaker */ S.headTilt = (P.head || 0) + mv.fa[0]; S.headDy = (S.headDy || 0) + mv.fa[1]; if (mv.pop[0] || mv.pop[1] || mv.pop[2]) { S.headW = (S.headW ?? 1.1) * (1 + mv.pop[0]) / (1 + mv.pop[1]); S.headDy = (S.headDy || 0) - 100 * (S.headK ?? 1.5) * (.45 * mv.pop[1] + (mv.pop[2] || 0)); S.headK = (S.headK ?? 1.5) * (1 + mv.pop[1]); }   // the hop lifts the head off its neck   // the head sits on its neck: a squash drops it, a stretch lifts it   // kit_patch: HEAD WOBBLE, a quick head-size pop on a face change (CB_RULES s5)
  const armW = S.armW ?? (S.legW ?? 17) + 2, handR = (S.handR ?? 15) + 11, armSvg = a => `<path d="${a.d}" fill="none" stroke="${C.INK}" stroke-width="${armW}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${a.hand[0]}" cy="${a.hand[1]}" r="${handR}" fill="${C.INK}"/>`;
  const heldSvg = mv.props ? (P.held || []).map(h => h.obj && (M.held3d || []).includes(h.obj) ? { ...h, svg: () => '' } : h).map(h => ({ over: H[h.hand].over, s: M.grips && M.grips.heldSvg ? M.grips.heldSvg(h, H, S.handR ?? 15, C.INK) : h.svg(H[h.hand].hand[0], H[h.hand].hand[1]) })) : [];   // grips.mjs: held.wrap / held.grip close the fist round the tool
  // CB 2026-11-15 (references/rick_pose_traces): the limb AWAY from the lens = index farIdx (side 0; 3/4 the screen side behind the facing). The far arm goes
  // BEHIND the body in side and 3/4 (P.farArmFront keeps it in front); hand.behind / P.arms behind still choose it by hand (animator fix 7).
  const farIdx = side ? 0 : view === '34' ? (dir === 1 ? 1 : 0) : -1, overs = H.filter(a => a.over && !a.behind), ownProps = S.props;
  const behindArms = H.some(a => a.behind) ? H.filter(a => a.behind) : farIdx >= 0 && H[farIdx] && !H[farIdx].over && !P.farArmFront ? [H[farIdx]] : [];
  const frontArms = H.filter(a => !behindArms.includes(a)), extraBack = behindArms.slice(1);   /* animator fix 7: hand.behind = the arm goes BEHIND body + head (its held fist still draws over), e.g. a fist on the far side of a big head */   /* animator fix 7: hand.behind = the arm goes BEHIND body + head (its held fist still draws over), e.g. a fist on the far side of a big head */
  S.arms = () => ({ back: behindArms[0], front: frontArms.filter(a => !a.over) });
  S.over = () => [...overs.map(armSvg), ...heldSvg.filter(h => h.over).map(h => h.s)];
  S.props = () => heldSvg.filter(h => !h.over).map(h => h.s);
  // CB 2026-11-15: "when he looks to the right side, the left leg is the one at the front, the right leg behind the body": side = feet[0] (the rear hip) is the NEAR leg,
  // feet[1] the far one; 3/4 facing right = the screen-left leg near (mirrored facing left). Arms keep farIdx. Leg points: legGeo (the rig's legs arrive as exact points).
  const legFarIdx = side ? 1 : view === '34' ? (dir === 1 ? 1 : 0) : -1;
  const LEG = P.legW ?? S.legW ?? 17, legs = [], legsF = [], legsW = [], FAR = '#544656';   // FAR: the far leg one tone lighter when lit (Rick: near ~7 %, far ~19 % lightness)
  (P.feet || []).forEach((ft, i) => {
    const pts = ft.pts ? ft.pts.map(q => [q[0] - xo, q[1]]) : legGeo(P, ch, i, ft, xo), curve = ft.pts ? !!ft.curve : true;
    legsW.push({ H: pts[0], K: pts[1] || pts[0], A: pts[2] || pts[pts.length - 1] });
    const line = curve ? C.smooth(pts.slice(0, 3), false, .55) + pts.slice(3).map(q => ` L${f(q[0])},${f(q[1])}`).join('') : 'M' + pts.map(q => `${f(q[0])},${f(q[1])}`).join(' L'), join = curve ? 'miter' : 'round';
    // CB 2026-11-15: side and 3/4 = the NEAR leg OVER the body, the FAR leg behind it, lighter when lit, ink when dark (P.dark or film.json act "dark")
    const far = ft.far ?? i === legFarIdx, overBody = !S.skirt && (ft.over || (legFarIdx >= 0 && !far && !P.legsBehind && !ft.behind)), col = legFarIdx < 0 || ft.ink ? C.INK : far && (P.lit || mv.lit) && !(P.dark || mv.dark) ? FAR : C.INK;   // CB 2026-11-15: lighter far leg ONLY with a light source (move P.lit or film.json act "lit": true)
    (overBody ? legsF : legs).push(`<path d="${line}" fill="none" stroke="${col}" stroke-width="${LEG}" stroke-linecap="round" stroke-linejoin="${join}" stroke-miterlimit="4"/>`);
  });
  // LIVE CLOTH (2026-11-12): long cloth and capes follow the move's legs, gravity and follow-through (motion_styles/cloth_live.mjs + char2d S.legsLive)
  if (M.motion.cloth) { const toLocal = w => { const q = rotP(w, -rot, piv); return [q[0] - x, q[1] - y]; }; legsW.legL = ch.legL; M.motion.cloth.applyLive(S, legsW, toLocal, rot, MG, mv.lag || [0, 0], cx); }
  const r = C.drawCharacter(S); let body = r.body.replace(/<ellipse [^>]*opacity="\.18"\/>/, '');
  // ARAP SPINE BEND (2026-12-21, film.json tween.bend, default 0.5, 0 = off): a lean curves the spine. The chest keeps the lean (head, shoulders, arms, held things unchanged),
  // the hips turn back by bend x lean about the hip pivot, ARAP fills the belly. Arms and held things are left as drawn so hands stay on their targets.
  if (M.bend && rot) { const pre = `<g transform="translate(0,${S.dy})">`, wrap = body.startsWith(pre) && body.endsWith('</g>'), inner = wrap ? body.slice(pre.length, -4) : body, dy0 = wrap ? 0 : S.dy;
    const esc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), keep = [...H.map(a => (new RegExp(`<path d="${esc(a.d)}"[^>]*/><circle[^>]*/>`).exec(inner) || [])[0]), ...heldSvg.map(h => h.s)];
    const pv = [piv[0] + cx - x, piv[1] - y + dy0], yT = ch.sh[1] + (side ? 35 : 0) + dy0;
    body = (wrap ? pre : '') + M.arapBend(inner, { piv: pv, ang: -M.bend * rot, yTop: yT, yBot: pv[1], x0: pv[0] - 300, x1: pv[0] + 300, keep }) + (wrap ? '</g>' : ''); }
  const W2C = `translate(${cx},${oy})`, shiftX = xo ? `translate(${-xo},0)` : '';
  const inner = `${mv.props && mv.back ? `<g transform="${W2C} ${shiftX}">${mv.back}</g>` : ''}<g transform="${W2C}">${legs.join('')}</g><g transform="rotate(${f(rot + mv.fa[2])},${f(piv[0] + cx)},${f(piv[1] + oy)}) translate(${f(piv[0] + cx)},${f(piv[1] + oy)}) scale(${f3((1 - .006 * mv.br[0]) * (1 + (mv.fat ? mv.pb[0] : 0)))},${f3((1 + .016 * mv.br[0]) * (1 + (mv.fat ? mv.pb[1] : 0)))}) translate(${f(-piv[0] - cx)},${f(-piv[1] - oy)}) translate(${f(x)},${f(y)})">${extraBack.length ? `<g transform="translate(0,${f(oy)})">${extraBack.map(armSvg).join('')}</g>` : ''}${body}${P.arms && view === 'back' ? `<g transform="translate(0,${f(oy)})">${H.filter(a => a.over && !a.behind).map(armSvg).join('')}</g>` : ''}</g><g transform="${W2C}">${legsF.join('')}</g>${mv.props && mv.front ? `<g transform="${W2C} ${shiftX}">${mv.front}</g>` : ''}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD.W}" height="${CARD.H}" viewBox="0 0 ${CARD.W} ${CARD.H}"><defs>${r.defs}</defs>${mv.mirror ? `<g transform="translate(${2 * cx},0) scale(-1,1)">${inner}</g>` : inner}</svg>`;
}
// A cast character (castkit spec). Its sheet gives the hat, hair, beard, costume and held things; the rig gives the face, mouth, blink and pose.
// "standard" (or no face) = the character's own kit face from its sheet. With pose "stand" it keeps its own arms, so a sword or a staff stays in the hand it was drawn in.
function castSvg(entry, st, S, spec, name) {
  S.face = microFace(rigFace(entry, st, S.face), st); S.steamT = st.sp;
  const shape = S.head, V = c => ({ cx: c.cx, hy: c.hy, R: 100, view: c.view, dir: c.dir, turn: c.turn }), tv = spec.hair && st.view === 'side', th = tv ? turnedHair(spec.hair, shape, st.view, st.dir || 1) : null;
  S.slideExtras = true;
  S.hairBack = c => [...(spec.headBack ? spec.headBack(V(c)) : []), ...(spec.hair && !tv ? M.memes2.hairFor(spec.hair, c.cx, c.hy, shape).back : [])];
  S.faceExtras = c => [...(tv ? th(c) : spec.hair ? unslide(M.memes2.hairFor(spec.hair, c.cx, c.hy, shape).front, c.cx, st.view, st.dir || 1) : []), ...(spec.faceTop ? spec.faceTop(V(c)) : [])];
  if (st.view === 'back' && !spec.views) {                     // a sheet that is not view-aware: hair covers the head, face parts sit under it
    const V2 = c => ({ cx: c.cx, hy: c.hy, R: 100, view: 'back', dir: c.dir, turn: 0 });
    S.face = { expr: 'standard' };
    S.hairBack = c => [...(spec.faceTop ? spec.faceTop(V2(c)) : []), ...(spec.headBack ? spec.headBack(V2(c)) : []), ...(spec.hair ? M.memes2.hairFor(spec.hair, c.cx, c.hy, shape).back : [])];
    S.faceExtras = spec.hair ? backHair(spec.hair, shape) : () => [];
    S.details = S.behind || (() => []);                       // chest details are hidden; what hangs on the back (cape, pack) is also drawn across the body
  }
  if (!spec.views && S.hat && st.view === 'side') { const h0 = S.hat, dx = -(st.dir || 1) * 16; S.hat = c => [`<g transform="translate(${dx},0)">${h0(c).join('')}</g>`]; }   // a hat that is not view-aware sits a little back on a turned head
  if (st._mv) return moveDraw(S, st._mv);
  const K = S.headK ?? 1.5, hy = (S.bodyTop ?? 333) - 100 * K * .78, ownArms = S.arms, ownProps = S.props, pose0 = !st.pose || st.pose === 'stand' || st.pose === 'own';
  const fa = (st.fa || '0,0,0').split(',').map(Number); S.headTilt = (S.headTilt || 0) + fa[0]; S.headDy = (S.headDy || 0) + fa[1];   // FACE-CHANGE ACCENT (film.js)
  { const pp = (st.pop || '0,0,0').split(',').map(Number); if (pp[0] || pp[1] || pp[2]) { S.headW = (S.headW ?? 1.1) * (1 + pp[0]) / (1 + pp[1]); S.headDy = (S.headDy || 0) - 100 * (S.headK ?? 1.5) * (.45 * pp[1] + (pp[2] || 0)); S.headK = (S.headK ?? 1.5) * (1 + pp[1]); } }   // HEAD BOUNCE (film.js)
  const pose = applyPose(S, st, poseEnv(entry, st, { INK: M.char2d.INK, headK: K, hy, dropProps: false, grip: M.grips && M.grips.grip }));
  if (fa[2]) { pose.rot = (pose.rot || 0) + fa[2] * (st.dir || 1); pose.dy = pose.dy || 0; }
  if (pose0 && !st.prop && !st.hat) { S.arms = ownArms; S.props = ownProps; }   // a hand target (hat: a held 3D prop, a reach) needs the solved arms, not the sheet's
  const r = M.char2d.drawCharacter(S), body = r.body.replace(/<ellipse [^>]*opacity="\.18"\/>/, '');
  const over = pose.over.length && !(pose0 && !st.prop && !st.hat) ? `<g transform="translate(0,${S.dy})">${pose.over.join('')}</g>` : '';
  const tf = pose.rot || pose.dy ? ` transform="translate(0,${pose.dy}) rotate(${pose.rot},${CARD.CX},${CARD.GY})"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD.W}" height="${CARD.H}" viewBox="0 0 ${CARD.W} ${CARD.H}"><defs>${r.defs}</defs><g${tf}>${pose.under && pose.under.length ? `<g transform="translate(0,${S.dy || 0})">${pose.under.join('')}</g>` : ''}${body}${over}</g></svg>`;
}
export function svgFor(entry, st) {
  { const cc = customCard(entry); if (cc) return cc.card.svg(st, CARD); }
  { const mv = moveOf(entry, st); if (mv) st = { ...st, view: mv.P.view || 'side', dir: mv.P.dir || 1, tw: undefined, _mv: mv }; }
  const view = st.view || 'front', dir = st.dir || 1, { S, name, spec } = baseS(entry, view, dir);
  if (spec) return castSvg(entry, st, S, spec, name);
  S.face = microFace(rigFace(entry, st, S.face), st); S.steamT = st.sp;
  const key = S.hairKey, shape = S.head;                       // a body form with its own hair (lady, elder, baby): turned in the side view, over the head from behind
  if (key && view === 'side') S.faceExtras = turnedHair(key, shape, view, dir);
  if (key && view === 'back') { S.face = { expr: 'standard' }; S.hairBack = q => M.memes2.hairFor(key, q.cx, q.hy, shape).back; S.faceExtras = backHair(key, shape); }
  S.extraDefs = M.memes2.memes2Defs();
  if (st._mv) return moveDraw(S, st._mv);
  const K = S.headK ?? 1.5, hy = (S.bodyTop ?? 333) - 100 * K * .78;
  const fa = (st.fa || '0,0,0').split(',').map(Number); S.headTilt = (S.headTilt || 0) + fa[0]; S.headDy = (S.headDy || 0) + fa[1];   // FACE-CHANGE ACCENT (film.js)
  { const pp = (st.pop || '0,0,0').split(',').map(Number); if (pp[0] || pp[1] || pp[2]) { S.headW = (S.headW ?? 1.1) * (1 + pp[0]) / (1 + pp[1]); S.headDy = (S.headDy || 0) - 100 * (S.headK ?? 1.5) * (.45 * pp[1] + (pp[2] || 0)); S.headK = (S.headK ?? 1.5) * (1 + pp[1]); } }   // HEAD BOUNCE (film.js)
  const pose = applyPose(S, st, poseEnv(entry, st, { INK: M.char2d.INK, headK: K, hy, dropProps: !!DROP_PROPS[name], grip: M.grips && M.grips.grip }));
  if (fa[2]) { pose.rot = (pose.rot || 0) + fa[2] * (st.dir || 1); pose.dy = pose.dy || 0; }
  const r = M.char2d.drawCharacter(S);
  const body = r.body.replace(/<ellipse [^>]*opacity="\.18"\/>/, '');                             // the rig's flat floor shadow: the 3D scene casts a real one
  const over = pose.over.length ? `<g transform="translate(0,${S.dy})">${pose.over.join('')}</g>` : '';
  const tf = pose.rot || pose.dy ? ` transform="translate(0,${pose.dy}) rotate(${pose.rot},${CARD.CX},${CARD.GY})"` : '';   // lean and bob about the feet
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD.W}" height="${CARD.H}" viewBox="0 0 ${CARD.W} ${CARD.H}"><defs>${r.defs}</defs><g${tf}>${pose.under && pose.under.length ? `<g transform="translate(0,${S.dy || 0})">${pose.under.join('')}</g>` : ''}${body}${over}</g></svg>`;
}
