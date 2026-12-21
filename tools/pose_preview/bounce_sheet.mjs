// BOUNCY HEAD + SIT / CROUCH CHECK (CB 2026-12-16): plays a short test acting line through the real Rigby2D layer (rigby.mjs makeRigby) and the real
// puppet drawing (puppets.mjs svgFor, char2d), with no browser, and writes the card SVGs of chosen frames plus a JSON of the head squash per frame.
//   node tools/pose_preview/bounce_sheet.mjs <outdir> [form]      then: python3 tools/pose_preview/sheet.py <outdir>  (writes <outdir>/lembar_gerak.png)   (needs librsvg + cairo, PIL)
// The test line (30 fps): stand, face -> happy, blink, face -> surprised, walk 2 s, stop, sit down, stand up, crouch, stand up.
// Rough check of the motion only: flat cards on white, no 3D set, no light; NOT a film render.
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('.', import.meta.url)), T = here + '../../templates/', C = T + 'vector2d_characters/code/';
const out = process.argv[2] || 'bounce_out', form = process.argv[3] || 'standard'; mkdirSync(out, { recursive: true });
const imp = n => import(C + n + '.mjs').catch(() => null);
const [char2d, memes, memes2, memes3, bodies, cast, grips] = await Promise.all(['char2d', 'memes', 'memes2', 'memes3', 'bodies', 'cast', 'grips'].map(imp));
const P = await import(T + 'threejs_film/puppets.mjs'), { makeRigby } = await import(T + 'threejs_film/rigby.mjs'), { dropOf } = await import(T + 'threejs_film/poses.mjs');
P.initPuppets({ char2d, memes, memes2, memes3, bodies, cast: cast || {}, castkit: null, castIndex: {}, motion: null, grips, epFaces: null, held3d: [] });
const fps = 30, entry = { puppet: 'form:' + form, height: 1.7 }, base = { view: '34', dir: 1, pose: 'stand', face: 'standard', mouth: null, blink: null, prop: null, hand: null, visible: true, pos: [0, 0, 0] };
const plan = [[0, {}], [30, { face: 'happy' }], [75, { face: 'surprised' }], [100, { face: 'standard', walk: 1 }], [160, {}], [190, { pose: 'sit' }], [250, { pose: 'stand' }], [290, { pose: 'crouch' }], [345, { pose: 'stand' }]];
const end = 390, runs = []; let st = { ...base }, x = 0;
for (let f = 0; f <= end; f++) { const step = plan.find(p => p[0] === f); if (step) { const { walk, ...rest } = step[1]; st = { ...st, ...rest, walk: !!walk }; }
  if (st.walk) x += 1.2 / fps; runs.push({ f0: f, f1: f, state: { ...st, pos: [x, 0, 0] } }); }
const perfAt = (r, f) => r[Math.max(0, Math.min(r.length - 1, f))].state, mt = P.metrics(entry);
const R = makeRigby({ dropOf, perfAt, perf: { hero: runs }, end, fps, film: { fps }, cast: {}, metricsOf: () => ({ px_per_m: mt.px / 1.7 }), faces: char2d.FACES, mapFace: P.noMeme });
const rows = []; for (let f = 0; f <= end; f++) { const r = R.at('hero', f); rows.push({ f, sy: +r.hsq[1].toFixed(4), sx: +r.hsq[0].toFixed(4), dy: +r.dy.toFixed(1), expr: r.faceRig.expr, eyes: r.faceRig.eyes || '', pose: runs[f].state.pose, walk: runs[f].state.walk ? 1 : 0 }); }
writeFileSync(out + '/bounce.json', JSON.stringify(rows));
// the pose tween as film.js plays it (8 frames, ease in-out): from the previous pose to the new one
const want = (process.env.FRAMES || '28,31,34,37,41,46,52,74,77,80,84,104,108,112,116,120,124,188,191,194,197,200,204,210,248,251,254,257,262,288,291,294,297,301,306,343,346,350,356').split(',').map(Number);
const prevPose = f => { let p = 'stand'; for (const [g, s] of plan) if (g < f && s.pose) p = s.pose; return p; };
for (const f of want) { const s = runs[f].state, r = R.at('hero', f), chg = plan.filter(p => p[0] <= f && p[1].pose).pop(), d = chg ? f - chg[0] : 99;
  let stt = { ...s, rig: r, rigKey: R.key('hero', f), face: 'k:' + r.faceRig.expr, faceRig: r.faceRig, blink: null };
  if (chg && d < 8) { const from = prevPose(chg[0]), u = (d + 1) / 9, e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; stt = { ...stt, tw: { pose: from, prop: null, hand: null }, u: e }; }
  writeFileSync(`${out}/f${String(f).padStart(3, '0')}.svg`, P.svgFor(entry, stt)); }
console.log('frames', want.length, 'head squash range', Math.min(...rows.map(r => r.sy)).toFixed(3), Math.max(...rows.map(r => r.sy)).toFixed(3));
