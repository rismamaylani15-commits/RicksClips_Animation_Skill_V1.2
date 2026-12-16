// Ibu's house: a warm old kitchen and dining corner. The dining table with the birthday cake (anchor "cake"), an old phone
// on a side table (anchor "phone"), family photos on the wall, plants, a dish rack, a calendar with a circled date.
import { makeRoom } from './_room.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['tile', '#c9b48a'], wall: ['wallpaper', '#e6c98e'], trim: '#6a4a2a', outside: '#cfe4d0', shade: '#a05a2a', windowX: -2.6, w: 9 }), D = ctx.dress, { box, cyl, Bk, W } = R;
  const wood = ctx.relief('wood', '#8a5a36', { seed: 41 });
  // the dining table with a lace cloth, the birthday cake with candles, two plates, a teapot
  box('table_top', 'wood', 1.4, .9, .05, [1.2, 1.2, .74], wood); for (const x of [.56, 1.84]) for (const y of [.8, 1.6]) box('table_leg', 'wood', .06, .06, .74, [x, y, 0], wood);
  box('table_cloth', 'cloth', 1.2, .7, .008, [1.2, 1.2, .79], '#f6f0e2');
  cyl('cake_plate', 'stone', .19, .19, .015, [1.2, 1.15, .8], '#f4f0e6'); cyl('cake', 'cloth', .14, .14, .12, [1.2, 1.15, .815], '#f2d6c4'); cyl('cake_icing', 'cloth', .145, .145, .025, [1.2, 1.15, .925], '#e8889a');
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; cyl('cake_candle', 'cloth', .006, .006, .06, [1.2 + Math.cos(a) * .08, 1.15 + Math.sin(a) * .08, .95], ['#4a90d0', '#e8c547', '#e8889a'][i % 3]); }
  for (const x of [.8, 1.6]) cyl('plate', 'stone', .1, .1, .01, [x, 1.0, .8], '#f4f0e6');
  cyl('teapot', 'stone', .07, .08, .13, [1.65, 1.45, .8], '#5a8a7a');
  D.prop('chair', [1.2, .55, 0], { seed: 5 }); D.prop('chair', [1.2, 1.85, 0], { rot: Math.PI, seed: 6 });
  // the old phone on a side table by the wall
  box('side_table', 'wood', .5, .4, .7, [-1.6, 2.9, 0], wood); box('phone_body', 'stone', .2, .16, .08, [-1.6, 2.9, .7], '#7a2a2a'); box('phone_handset', 'stone', .24, .05, .05, [-1.6, 2.86, .79], '#7a2a2a');
  // kitchen run along the back wall: counter, sink, dish rack, pots, a rice cooker
  box('counter', 'wood', 2.2, .6, .9, [2.6, 3.2, 0], wood); box('counter_top', 'stone', 2.24, .64, .04, [2.6, 3.2, .9], '#e8e2d6'); box('sink', 'metal', .5, .4, .04, [2.3, 3.2, .92], '#a8b0b8');
  cyl('pot', 'metal', .12, .12, .14, [3.2, 3.25, .94], '#3a3d44'); cyl('rice_cooker', 'stone', .13, .13, .2, [2.9, 3.25, .94], '#f4f0e6');
  // family photos (Raka as a boy), a calendar, a clock; dressing
  D.wall({ from: [-3.6, Bk - .05], to: [-.4, Bk - .05], z: 1.7, n: 5, kinds: ['frame', 'frame', 'poster', 'wall_clock', 'frame'], face: -1, seed: 42 });
  D.scatter({ area: [-4.1, 1.4, -2.2, 3.3], n: 6, kinds: ['plant', 'shelf', 'basket', 'jar', 'bin', 'stool'], seed: 43, gap: .6 });
  D.scatter({ area: [2.6, -1.4, 4.2, 2.4], n: 7, kinds: ['plant', 'shelf', 'bucket', 'basket', 'bottles', 'stool', 'broom'], seed: 44, gap: .6 });
  D.scatter({ area: [-3.2, -6, 3.2, -4.4], n: 9, kinds: ['chair', 'table', 'plant', 'boxes', 'basket', 'rug', 'bin', 'lantern', 'bucket'], seed: 45, gap: 1.0 });
  D.scatter({ area: [-4.1, -4, -2.6, -2.8], n: 3, kinds: ['plant', 'basket', 'stool'], seed: 46, gap: .6 });
  return { anchors: { cake: [1.2, 1.15, .95], phone: [-1.6, 2.9, .8] } };
}
