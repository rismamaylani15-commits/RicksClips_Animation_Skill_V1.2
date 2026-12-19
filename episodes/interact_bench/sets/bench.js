// Interaction bench: a workshop with one low work table. The actor stands behind it at y 1.98; things lie on its back edge (y 1.78, top z .77),
// one plane with the actor so his flat card's fists reach them. A nail block (anchor "nail"), a sheet of paper (anchor "paper"), a cutting board
// with a carrot (anchor "board").
import { makeRoom } from './_room.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['parquet', '#8a6a48'], wall: ['plaster', '#c9b89a'], trim: '#4a3020', w: 9, windowX: -3.4 }), D = ctx.dress, { box, cyl } = R, { relief } = ctx;
  const wood = relief('wood', '#7a5434', { seed: 61 }), TZ = .9;   // a workbench top at 90 cm: the fists stay above its edge
  box('table_top', 'wood', 5.0, .78, .07, [.83, 1.45, TZ - .07], wood); for (const x of [-1.6, .83, 3.26]) for (const y of [1.1, 1.8]) box('table_leg', 'wood', .07, .07, TZ - .07, [x, y, 0], wood);
  box('nail_block', 'wood', .1, .1, .06, [-1.08, 1.78, TZ], relief('wood', '#c8a070', { seed: 62 })); cyl('nail', 'metal', .006, .006, .02, [-1.08, 1.78, TZ + .06], '#9aa0a8'); cyl('nail_head', 'metal', .013, .013, .005, [-1.08, 1.78, TZ + .08], '#b0b6be');
  box('paper', 'paper', .21, .15, .003, [.82, 1.76, TZ], '#f4f0e4');
  box('board', 'wood', .38, .2, .03, [1.38, 1.76, TZ], relief('wood', '#d8b080', { seed: 63 })); cyl('carrot', 'food', .016, .01, .16, [1.4, 1.81, TZ + .03], '#e07a2a').rotation.z = Math.PI / 2;
  D.scatter({ area: [-4.2, -1, -2.6, 1.0], n: 8, kinds: ['crate', 'barrel', 'shelf', 'bucket', 'broom', 'stool', 'jar', 'basket'], seed: 64, gap: .6 });
  D.scatter({ area: [3.7, -1, 4.3, 3.2], n: 8, kinds: ['crate', 'barrel', 'bottles', 'stool', 'shelf', 'bucket', 'sack', 'pot'], seed: 65, gap: .6 });
  D.scatter({ area: [-3.4, -6, 3.4, -4.2], n: 8, kinds: ['table', 'chair', 'crate', 'barrel', 'sack', 'basket', 'jar', 'stool'], seed: 66, gap: 1 });
  D.wall({ from: [-4.4, R.Bk - .05], to: [-1.4, R.Bk - .05], z: 1.6, n: 3, kinds: ['frame', 'wall_clock', 'poster'], face: -1, seed: 67 });
  D.wall({ from: [1.4, R.Bk - .05], to: [4.4, R.Bk - .05], z: 1.6, n: 3, kinds: ['frame', 'poster', 'frame'], face: -1, seed: 68 });
  return { anchors: { nail: [-1.08, 1.78, TZ + .085], paper: [.82, 1.76, TZ + .003], board: [1.4, 1.81, TZ + .046] } };
}
