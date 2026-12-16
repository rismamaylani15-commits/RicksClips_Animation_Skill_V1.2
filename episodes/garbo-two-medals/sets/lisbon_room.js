// Lisbon, Garbo's rented room: plaster, old floorboards, the desk with the typewriter, the guidebooks and maps, and the WALL OF 27 AGENTS
// (27 framed portraits on the left wall, anchor "agents"), a map of Britain pinned on the back wall (anchor "wallmap").
import { makeRoom } from './_room.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['wood', '#8a5a36'], wall: ['plaster', '#e3c9a0'], trim: '#5a3a24', outside: '#9cc8e8', shade: '#c49a3a', windowX: 3.0, w: 9 }), D = ctx.dress, { box, cyl, Bk, W } = R;
  const wood = ctx.relief('wood', '#7a5a3e', { seed: 13 });
  // the desk (right of the actors' mark), the typewriter, guidebooks, an open map, a coffee cup, a candle
  box('desk_top', 'wood', 1.5, .75, .06, [1.35, 1.2, .74], wood); for (const x of [.7, 2.0]) for (const y of [.9, 1.5]) box('desk_leg', 'wood', .06, .06, .74, [x, y, 0], wood);
  box('typewriter_base', 'metal', .42, .3, .1, [1.2, 1.15, .8], '#2a2a30'); box('typewriter_keys', 'metal', .38, .12, .06, [1.2, 1.05, .86], '#4a4a52'); box('typewriter_paper', 'cloth', .26, .02, .24, [1.2, 1.28, .92], '#fbf6e8');
  box('guidebook', 'cloth', .2, .14, .05, [1.75, 1.1, .8], '#c0392b'); box('guidebook', 'cloth', .2, .14, .04, [1.76, 1.12, .85], '#2e6f9e'); box('guidebook', 'cloth', .19, .13, .04, [1.73, 1.1, .89], '#d9a23a');
  box('desk_map', 'cloth', .5, .36, .01, [.95, 1.35, .8], '#e9dcb0'); cyl('desk_cup', 'stone', .04, .035, .07, [1.9, 1.4, .8], '#f4f0e6'); cyl('desk_candle', 'cloth', .025, .025, .14, [.75, 1.4, .8], '#f4efe2');
  D.prop('chair', [1.3, .55, 0], { seed: 4 });
  // the big map of Britain on the back wall (anchor "wallmap"): paper, sea, the island, red pins
  box('wallmap_paper', 'cloth', 1.6, .03, 1.1, [-.6, Bk - .03, 1.2], '#efe3c2'); box('wallmap_sea', 'cloth', 1.44, .035, .94, [-.6, Bk - .04, 1.28], '#a8c8d8');
  box('wallmap_land', 'cloth', .42, .04, .78, [-.75, Bk - .05, 1.34], '#8ab06a'); box('wallmap_land', 'cloth', .2, .04, .3, [-.98, Bk - .05, 1.62], '#8ab06a');
  for (let i = 0; i < 7; i++) box('wallmap_pin', 'metal', .03, .05, .03, [-.85 + (i % 3) * .14, Bk - .07, 1.4 + Math.floor(i / 3) * .16], '#c0392b');
  // THE WALL OF 27 AGENTS: 27 frames on the left wall, 3 rows of 9, a red string between some of them
  for (let i = 0; i < 27; i++) D.prop('frame', [-W / 2 + .06, -2.6 + (i % 9) * .62, 1.0 + Math.floor(i / 9) * .55], { rot: Math.PI / 2, seed: 40 + i, scale: .8 });
  for (let r = 0; r < 3; r++) box('agents_string', 'cloth', .01, 5.0, .01, [-W / 2 + .1, -.12, 1.15 + r * .55], '#c0392b');
  // dressing: suitcase, bed corner, wash stand, shelves, plants, bottles
  box('bed_frame', 'wood', 1.0, 2.0, .45, [3.6, -2.2, 0], wood); box('bed_blanket', 'cloth', 1.02, 1.6, .12, [3.6, -2.0, .45], '#6a7a3a'); box('bed_pillow', 'cloth', .7, .3, .12, [3.6, -3.0, .5], '#f4f0e6');
  box('suitcase', 'cloth', .7, .25, .45, [2.6, 2.9, 0], '#7a4a2a');
  D.wall({ from: [4.4, -1], to: [4.4, 3], z: 1.8, n: 3, kinds: ['poster', 'wall_clock', 'frame'], face: -1, seed: 5 });
  D.scatter({ area: [2.4, -1, 4.2, 3.2], n: 8, kinds: ['shelf', 'plant', 'bucket', 'books', 'bottles', 'basket', 'stool', 'jar'], seed: 6, avoid: [[2.6, 2.9, .5]], gap: .7 });
  D.scatter({ area: [-4.1, 2.0, -1.6, 3.3], n: 6, kinds: ['boxes', 'plant', 'shelf', 'bin', 'books', 'lantern'], seed: 7, gap: .6 });
  D.scatter({ area: [-3.2, -6, 3.2, -4.4], n: 8, kinds: ['chair', 'table', 'plant', 'boxes', 'basket', 'bucket', 'broom', 'rug'], seed: 8, gap: 1.0 });
  D.scatter({ area: [-4.1, -4, -2.6, -2.8], n: 3, kinds: ['bin', 'plant', 'stool'], seed: 9, gap: .6 });
  return { anchors: { agents: [-W / 2, -.12, 1.55], wallmap: [-.6, Bk, 1.25], desk: [1.35, 1.2, .8] } };
}
