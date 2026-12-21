// Motion prototype: a workshop 9 m wide. The actor's lane runs along y .8 (left to right, across the lens); the work table stands at the
// lane's right end with its back edge at y .62, one plane with the actor, so his flat card's fists reach the nail block (Hard rule: targets
// in the card's plane). A nail block takes three hammer blows (impact events from interact.mjs drive the nail 6.5 mm each).
import { makeRoom } from './_room.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['parquet', '#c89a5e'], wall: ['plaster', '#f0d9a8'], trim: '#8a4a22', w: 9, windowX: -2.2, outside: '#7cc8f0', shade: '#d9452f' }), D = ctx.dress, { box, cyl } = R, { relief } = ctx;
  const wood = relief('wood', '#d49a5a', { seed: 71 }), TZ = .9;
  box('table_top', 'wood', 1.6, .62, .07, [2.3, .31, TZ - .07], wood); for (const x of [1.58, 3.02]) for (const y of [.05, .57]) box('table_leg', 'wood', .07, .07, TZ - .07, [x, y, 0], wood);
  box('nail_block', 'wood', .1, .1, .06, [2.12, .6, TZ], relief('wood', '#e8b878', { seed: 72 }));
  const nail = [cyl('nail', 'metal', .006, .006, .02, [2.12, .6, TZ + .06], '#9aa0a8'), cyl('nail_head', 'metal', .013, .013, .005, [2.12, .6, TZ + .08], '#b0b6be')], nail0 = nail.map(m => m.position.y);
  const hits = (film._iev || []).filter(e => e.type === 'impact' && e.obj === 'hammer' && typeof e.f === 'number');
  const update = f => { let k = 0; for (const e of hits) if (f >= e.f) k++; nail.forEach((m, i) => { m.position.y = nail0[i] - .0065 * Math.min(3, k); }); };
  update(0);
  D.scatter({ area: [-4.2, 1.6, 1.2, 3.2], n: 9, kinds: ['crate', 'barrel', 'shelf', 'bucket', 'broom', 'stool', 'jar', 'basket', 'sack'], seed: 74, gap: .6 });
  D.scatter({ area: [3.5, 1.4, 4.3, 3.2], n: 5, kinds: ['crate', 'barrel', 'bottles', 'stool', 'pot'], seed: 75, gap: .6 });
  D.scatter({ area: [-3.4, -6, 3.4, -4.2], n: 8, kinds: ['table', 'chair', 'crate', 'barrel', 'sack', 'basket', 'jar', 'stool'], seed: 76, gap: 1 });
  D.wall({ from: [-4.4, R.Bk - .05], to: [-1.0, R.Bk - .05], z: 1.6, n: 3, kinds: ['frame', 'wall_clock', 'poster'], face: -1, seed: 77 });
  D.wall({ from: [0.6, R.Bk - .05], to: [4.4, R.Bk - .05], z: 1.6, n: 3, kinds: ['frame', 'poster', 'frame'], face: -1, seed: 78 });
  return { anchors: { nail: [2.12, .6, TZ + .085] }, update };
}
export const KEEP = [[-1, .8, 3.6], [2.3, .3, 1.0], [0, -2.5, 2.4]];
