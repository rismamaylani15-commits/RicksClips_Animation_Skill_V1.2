// London, the intelligence office: wallpaper, a red carpet, a big desk, shelves of files, a window on a grey sky.
import { makeRoom } from './_room.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['carpet', '#7a2a2e'], wall: ['wallpaper', '#cdb892'], trim: '#3a2416', outside: '#a8b0b8', shade: '#6a5a3a', windowX: 2.8 }), D = ctx.dress, { box, cyl } = R;
  const wood = ctx.relief('wood', '#6e4527', { seed: 12 });
  // desk at the back right, files and a stamp on it, a tea set
  box('desk_top', 'wood', 1.9, .9, .07, [1.6, 2.2, .74], wood); for (const x of [.8, 2.4]) box('desk_side', 'wood', .26, .8, .74, [x, 2.2, 0], wood);
  for (let i = 0; i < 4; i++) box('desk_file', 'cloth', .34, .26, .04, [1.0 + i * .12, 2.1, .81 + i * .04], ctx.toon(['#c9a86a', '#a0864f', '#d9c49a', '#b38a5a'][i]));
  box('desk_stamp', 'wood', .08, .08, .12, [2.1, 2.0, .81], '#3a2416'); cyl('desk_teapot', 'stone', .09, .1, .14, [2.4, 2.3, .81], '#e9e5da'); cyl('desk_cup', 'stone', .04, .035, .06, [2.25, 2.1, .81], '#e9e5da');
  D.prop('chair', [1.6, 3.0, 0], { rot: Math.PI, seed: 2 });
  // a wall of files: three shelves at the left back, a coat stand, an umbrella stand by the door
  for (let i = 0; i < 3; i++) D.prop('shelf', [-4.4 + i * 1.0, 3.3, 0], { seed: 10 + i });
  cyl('coatstand', 'wood', .03, .03, 1.8, [-4.6, 1.2, 0], wood); for (let k = 0; k < 4; k++) box('coatstand_hook', 'wood', .25, .03, .03, [-4.6 + (k % 2 ? .12 : -.12), 1.2, 1.75], wood);
  D.wall({ from: [-1, 3.5], to: [1.2, 3.5], z: 1.9, n: 2, kinds: ['frame', 'wall_clock'], face: -1, seed: 3 });
  D.wall({ from: [4.9, -3.5], to: [4.9, 3], z: 1.7, n: 5, kinds: ['frame', 'poster', 'frame', 'frame', 'vent'], face: -1, seed: 4 });
  D.wall({ from: [-4.9, 3], to: [-4.9, -3.5], z: 1.7, n: 4, kinds: ['frame', 'poster', 'frame', 'pipe'], face: -1, seed: 5 });
  D.scatter({ area: [3.2, -4, 4.7, 3.2], n: 9, kinds: ['plant', 'boxes', 'books', 'chair', 'bin', 'shelf', 'basket', 'stool', 'toolbox'], seed: 6, gap: .75 });
  D.scatter({ area: [-4.7, -4, -3.3, 2.2], n: 9, kinds: ['boxes', 'books', 'bin', 'plant', 'chair', 'umbrella', 'jar', 'bottles', 'stool'], seed: 7, avoid: [[-4.6, 1.2, .4]], gap: .7 });
  D.scatter({ area: [-3.2, -6, 3.2, -4.6], n: 8, kinds: ['table', 'chair', 'plant', 'shelf', 'bin', 'boxes', 'lantern', 'books'], seed: 8, gap: 1.0 });
  D.scatter({ area: [-2.6, 2.6, -.4, 3.3], n: 3, kinds: ['plant', 'boxes', 'bin'], seed: 9, gap: .6 });
  return { anchors: { desk: [1.6, 2.2, .8] } };
}
