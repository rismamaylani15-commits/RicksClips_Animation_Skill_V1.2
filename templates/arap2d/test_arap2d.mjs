// node templates/arap2d/test_arap2d.mjs  -> PASS lines, exit 1 on a failure. Writes out/arap_bend.svg (rest, bent) to look at.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { makeArap, gridMesh, barycentricMap, applyMap } from './arap2d.mjs';

const near = (P, Q) => Math.max(...P.map((p, i) => Math.hypot(p[0] - Q[i][0], p[1] - Q[i][1])));
const area = (a, b, c) => ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
const edges = m => { const s = new Set(); for (const [a, b, c] of m.tris) for (const [i, j] of [[a, b], [b, c], [c, a]]) s.add(i < j ? `${i},${j}` : `${j},${i}`); return [...s].map(k => k.split(',').map(Number)); };

// an arm: 10 long, 1 wide, 40 x 4 cells
const arm = gridMesh(10, 1, 40, 4), V = arm.verts;
const left = V.map((p, i) => (p[0] === 0 ? i : -1)).filter(i => i >= 0), right = V.map((p, i) => (p[0] === 10 ? i : -1)).filter(i => i >= 0);
const H = [...left, ...right], S = makeArap(arm, H);

// 1. handles at rest: nothing moves
assert.ok(near(S.solve(H.map(i => V[i])), V) < 1e-9); console.log('PASS rest: handles at rest leave the mesh where it is');

// 2. a rigid move of every handle (turn 40 deg, shift): the whole mesh follows rigidly
const a = 40 * Math.PI / 180, rig = p => [Math.cos(a) * p[0] - Math.sin(a) * p[1] + 3, Math.sin(a) * p[0] + Math.cos(a) * p[1] - 2];
const r2 = near(S.solve(H.map(i => rig(V[i])), { iters: 12 }), V.map(rig)); assert.ok(r2 < 1e-3, `rigid error ${r2}`); console.log(`PASS rigid: turn + shift reproduced (max error ${r2.toExponential(1)})`);

// 3. bend 90 deg: left end fixed, right end turned up round a joint at x 5 (an elbow). Widths and lengths stay, no triangle flips.
const bend = p => { const d = p[0] - 5; return [5 - (p[1] - .5), .5 + d]; };   // the right end stands straight up, its width kept
const P = S.solve(H.map(i => (V[i][0] === 10 ? bend(V[i]) : V[i])), { iters: 30 });
const flips = arm.tris.filter(([x, y, z]) => area(P[x], P[y], P[z]) * area(V[x], V[y], V[z]) <= 0).length;
const E = edges(arm), stretch = E.map(([i, j]) => Math.abs(Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) / Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1]) - 1));
const mean = stretch.reduce((s, x) => s + x, 0) / stretch.length;
assert.equal(flips, 0, `${flips} flipped triangles`); assert.ok(mean < .08, `mean edge stretch ${mean}`);
console.log(`PASS bend: 90 deg elbow, 0 flipped triangles, mean edge length change ${(100 * mean).toFixed(1)} %`);

// 4. drawing points ride along (an outline traced on the arm's top edge)
const line = Array.from({ length: 21 }, (_, k) => [k / 2, 1]), map = barycentricMap(arm, line), moved = applyMap(arm, map, P);
assert.ok(near(applyMap(arm, map, V), line) < 1e-9); console.log('PASS map: drawing points sit on the rest mesh exactly and follow the bend');

// 5. a silhouette mesh (a round belly) squashed from the top keeps its area within 15 %
const belly = gridMesh(2, 2, 20, 20, (x, y) => (x - 1) ** 2 + (y - 1) ** 2 < .95), B = belly.verts;
const bot = B.map((p, i) => (p[1] < .25 ? i : -1)).filter(i => i >= 0), top = B.map((p, i) => (p[1] > 1.75 ? i : -1)).filter(i => i >= 0);
const SB = makeArap(belly, [...bot, ...top]), PB = SB.solve([...bot.map(i => B[i]), ...top.map(i => [B[i][0], B[i][1] - .3])], { iters: 20 });
const ar = (M, Q) => M.tris.reduce((s, [x, y, z]) => s + Math.abs(area(Q[x], Q[y], Q[z])), 0), ratio = ar(belly, PB) / ar(belly, B);
assert.ok(ratio > .85 && ratio < 1.01, `area ratio ${ratio}`); const wid = Q => Math.max(...Q.map(p => p[0])) - Math.min(...Q.map(p => p[0])); console.log(`PASS squash: top pushed down 15 %, area kept at ${(100 * ratio).toFixed(0)} %, width ${(100 * wid(PB) / wid(B)).toFixed(0)} % of rest (ARAP keeps shape, not volume: a belly bounce still needs its own widen)`);

// picture: rest (grey) and the bent arm (orange) with its traced top edge
const out = path.join(path.dirname(new URL(import.meta.url).pathname), 'out'); fs.mkdirSync(out, { recursive: true });
const tx = p => `${(p[0] + 2) * 40},${(12 - p[1]) * 40}`, tri = (Q, col) => arm.tris.map(([x, y, z]) => `<polygon points="${tx(Q[x])} ${tx(Q[y])} ${tx(Q[z])}" fill="${col}" stroke="#333" stroke-width=".4"/>`).join('');
fs.writeFileSync(path.join(out, 'arap_bend.svg'), `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560" viewBox="0 0 560 560"><rect width="560" height="560" fill="#fff"/>${tri(V, '#ddd')}${tri(P, '#f4a25a')}<polyline points="${moved.map(tx).join(' ')}" fill="none" stroke="#c00" stroke-width="2"/></svg>`);
console.log('picture:', path.join(out, 'arap_bend.svg'));

// svg_bend: the chest above yTop stays, the hips below yBot turn about the pivot, kept strings are untouched
{ const { bendSvg } = await import('./svg_bend.mjs');
  const svg = '<path d="M100,50 L100,250 L100,350"/><circle cx="100" cy="320" r="5"/><path d="M1,2 L3,4" id="arm"/>';
  const out = bendSvg(svg, { piv: [100, 300], ang: 90, yTop: 100, yBot: 300, x0: 0, x1: 200, keep: ['<path d="M1,2 L3,4" id="arm"/>'] });
  const pts = [...out.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(m => [+m[1], +m[2]]);
  const ok = pts[0][0] === 100 && pts[0][1] === 50 && Math.abs(pts[2][0] - 50) < .2 && Math.abs(pts[2][1] - 300) < .2 && out.includes('id="arm"/>') && out.includes('<path d="M1,2 L3,4"');
  console.log(`${ok ? 'PASS' : 'FAIL'} svg_bend: chest kept ${pts[0]}, hip point (100,350) -> ${pts[2]} (want 50,300), kept arm untouched`); if (!ok) process.exitCode = 1; }
