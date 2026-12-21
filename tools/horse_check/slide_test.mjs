// HORSE FOOT-SLIDE TEST (CB 2026-12-18): no browser. For every gait, while a hoof is on the ground its WORLD x must stay put.
//   node tools/horse_check/slide_test.mjs        -> prints the worst slide per gait (metres per stance) and PASS / FAIL (limit 2 cm)
// Also runs gaitTrack on a path that speeds up from a stand to a gallop and back, and checks the gait order.
import { GAITS, _pose, gaitTrack } from '../../templates/motion_styles/moves/horse_draw.mjs';
let ok = true;
for (const g of ['walk', 'trot', 'canter', 'gallop']) { const G = GAITS[g], N = 400; let worst = 0;
  for (const k of ['LF', 'RF', 'LH', 'RH']) { let start = null;
    for (let i = 0; i <= N; i++) { const ph = i / N, bodyX = ph * G.stride, h = _pose(g, ph, 0, {}).hooves[k], wx = bodyX + h[0];
      if (h[1] === 0) { if (start === null) start = wx; worst = Math.max(worst, Math.abs(wx - start)); } else start = null; } }
  const pass = worst < .02; ok &&= pass; console.log(g.padEnd(7), 'speed', (G.hz * G.stride).toFixed(1), 'm/s  worst hoof slide', worst.toFixed(4), 'm', pass ? 'PASS' : 'FAIL'); }
const fps = 30, pos = []; let x = 0; for (let f = 0; f < 300; f++) { const t = f / fps, v = t < 1 ? 0 : t < 5 ? (t - 1) / 4 * 10 : Math.max(0, 10 - (t - 5) * 4); x += v / fps; pos.push([x, 0, 0]); }
const seq = gaitTrack(pos, fps).map(r => r.gait).filter((g, i, a) => g !== a[i - 1]);
const want = 'stand walk trot canter gallop canter trot walk stand', pass2 = seq.join(' ') === want; ok &&= pass2;
console.log('gait order', seq.join(' '), pass2 ? 'PASS' : 'FAIL (want ' + want + ')');
process.exit(ok ? 0 : 1);
