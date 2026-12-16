// Berlin, the dictator's office (no party or state symbols anywhere): parquet, grey-green paint, a big desk, the war map table.
import { makeRoom, KEEP } from './_room.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['parquet', '#8a5a36'], wall: ['paint', '#6f7a6a'], trim: '#3a2618', outside: '#b8c4cc', shade: '#3a3a30', w: 11 }), D = ctx.dress, { box, cyl, Bk } = R;
  const wood = ctx.relief('wood', '#5a3a24', { seed: 11 }), green = ctx.toon('#3f5a3a'), paper = ctx.toon('#e9dcc0');
  // the big desk at the back (with a lamp, phone, papers, an ink stand)
  box('desk_top', 'wood', 2.2, 1.0, .07, [2.4, 2.4, .74], wood); for (const x of [1.45, 3.35]) box('desk_side', 'wood', .3, .9, .74, [x, 2.4, 0], wood);
  box('desk_papers', 'cloth', .5, .35, .03, [2.1, 2.3, .81], paper); box('desk_phone', 'metal', .22, .18, .1, [2.9, 2.2, .81], '#1d1a20'); cyl('desk_inkstand', 'metal', .06, .07, .08, [2.6, 2.6, .81], '#2a2a30');
  D.prop('chair', [2.4, 3.1, 0], { rot: Math.PI, seed: 3 }); D.prop('lantern', [3.2, 2.6, .81], { seed: 4 });
  // THE MAP TABLE (anchor "map"): a green cloth map with a coastline, red and blue blocks, three toy boats
  box('maptable_top', 'wood', 2.0, 1.3, .08, [-.2, 1.7, .82], wood); for (const x of [-1.1, .7]) for (const y of [1.15, 2.25]) box('maptable_leg', 'wood', .08, .08, .82, [x, y, 0], wood);
  box('maptable_map', 'cloth', 1.84, 1.14, .01, [-.2, 1.7, .9], green); box('maptable_sea', 'cloth', 1.84, .42, .012, [-.2, 2.06, .9], ctx.toon('#3f6f9a'));
  for (let i = 0; i < 9; i++) box('maptable_block', 'wood', .07, .07, .05, [-.95 + (i % 5) * .18, 1.45 + Math.floor(i / 5) * .14, .91], ctx.toon(i < 6 ? '#b8302a' : '#2e5f8e'));
  for (let i = 0; i < 3; i++) box('maptable_boat', 'wood', .14, .05, .04, [-.6 + i * .3, 2.0 + (i % 2) * .08, .92], ctx.toon('#d8d2c4'));
  // filing cabinets, a globe on a stand, a radio, a gramophone
  for (let i = 0; i < 3; i++) { box('cabinet', 'metal', .5, .6, 1.3, [-5.1 + .1, -1.6 + i * .65, 0], '#5a6058'); for (let k = 0; k < 3; k++) box('cabinet_drawer', 'metal', .02, .5, .3, [-4.84, -1.6 + i * .65, .2 + k * .4], '#7a8078'); }
  cyl('globe_stand', 'wood', .05, .12, .8, [4.6, -.8, 0], wood); const gl = new THREE.Mesh(new THREE.SphereGeometry(.28, 20, 14), ctx.toon('#4f7fa8')); gl.position.copy(ctx.B2T([4.6, -.8, 1.08])); R.add(gl, 'globe', 'cloth');
  box('radio', 'wood', .55, .3, .4, [4.7, 1.6, .9], wood); box('radio_grille', 'cloth', .4, .02, .22, [4.7, 1.44, 1.0], '#c9b48a');
  // dressing: shelves and cabinets along the walls, wall frames, a clock, a rug, plants, chairs
  D.wall({ from: [-1, 3.5], to: [5, 3.5], z: 1.8, n: 5, kinds: ['frame', 'wall_clock', 'frame', 'vent', 'frame'], face: -1, seed: 2 });
  D.wall({ from: [5.4, -3], to: [5.4, 3], z: 1.7, n: 4, kinds: ['frame', 'poster', 'frame', 'pipe'], face: -1, seed: 3 });
  D.wall({ from: [-5.4, 3], to: [-5.4, -3], z: 1.9, n: 3, kinds: ['frame', 'wall_clock', 'frame'], face: -1, seed: 4 });
  D.prop('rug', [0, .3, .0], { seed: 5, scale: 1.8 });
  D.scatter({ area: [-5, 2.4, -1.6, 3.4], n: 6, kinds: ['shelf', 'plant', 'boxes', 'bin', 'shelf', 'stool'], seed: 6, gap: .9 });
  D.scatter({ area: [3.6, -3.5, 5.1, 3.3], n: 9, kinds: ['shelf', 'chair', 'plant', 'books', 'bottles', 'boxes', 'bin', 'basket', 'lantern'], seed: 7, avoid: [[4.6, -.8, .5], [4.7, 1.6, .5]], gap: .75 });
  D.scatter({ area: [-5, -4, -3.4, 2.2], n: 8, kinds: ['chair', 'plant', 'books', 'boxes', 'jar', 'bucket', 'toolbox', 'stool'], seed: 8, avoid: [[-4.9, -.95, 1.1]], gap: .7 });
  D.scatter({ area: [-3.4, -6, 3.4, -4.6], n: 8, kinds: ['chair', 'table', 'plant', 'bin', 'shelf', 'boxes', 'stool', 'umbrella'], seed: 9, gap: 1.0 });
  for (let i = 0; i < 6; i++) D.prop('books', [1.6 + i * .13, 2.3, .81], { seed: 20 + i, scale: .6 });
  return { anchors: { map: [-.2, 1.7, .95], desk: [2.4, 2.4, .8] } };
}
