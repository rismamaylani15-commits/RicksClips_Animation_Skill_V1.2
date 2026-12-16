// Ibu's bedroom: soft light, the bed (Ibu lies there, still), a chair beside it for Raka, the bedside table with flowers,
// and the full jar on the bedside table (anchor "jar"); its lid comes off on "membuka" (film.jar_open: frame).
import { makeRoom } from './_room.js';
import { makeJar } from './_jar.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['wood', '#9a7050'], wall: ['paint', '#d9c4b0'], trim: '#6a4a3a', outside: '#f4e6c8', shade: '#c9a26a', windowX: 2.8, w: 9 }), D = ctx.dress, { box, cyl, Bk, W } = R;
  const wood = ctx.relief('wood', '#7a5236', { seed: 51 });
  // the bed along the back wall (head at the right, by the bedside table), a batik blanket, a pillow
  box('bed_frame', 'wood', 2.1, 1.1, .42, [-.6, 1.35, 0], wood); box('bed_head', 'wood', .08, 1.1, .9, [.42, 1.35, 0], wood);
  box('bed_mattress', 'cloth', 2.0, 1.0, .14, [-.6, 1.35, .42], '#f4f0e6'); box('bed_blanket', 'cloth', 1.55, 1.06, .34, [-.9, 1.35, .56], '#7a4a3a'); box('bed_blanket_fold', 'cloth', .12, 1.08, .36, [-.1, 1.35, .56], '#f6f0e2');   // a thick quilt over her up to the shoulders box('bed_pillow', 'cloth', .4, .7, .12, [.15, 1.35, .56], '#f6f0e2');
  // the bedside table: flowers in a vase, a glass of water, a small photo frame; THE JAR, full
  box('bedside', 'wood', .5, .45, .6, [1.0, 1.6, 0], wood); cyl('vase', 'stone', .05, .06, .2, [1.12, 1.72, .6], '#6a8aa8');
  for (let i = 0; i < 5; i++) cyl('flower', 'cloth', .03, .03, .03, [1.12 + (i - 2) * .035, 1.72, .82 + (i % 2) * .04], ['#f6f0e2', '#e8c547', '#e8889a'][i % 3]);
  cyl('water_glass', 'glass', .03, .03, .1, [.85, 1.5, .6], '#dff1f4');
  const jar = makeJar(THREE, ctx, [.95, 1.62, .6], { scale: 1.4, slips: () => 60, lidOpen: f => film.jar_open ? Math.min(1, Math.max(0, (f - film.jar_open) / 12)) : 0, burst: film.jar_open ? film.jar_open + 12 : null }); scene.add(jar.group);
  // THE LAST SURPRISE: a second jar on a stool right by the lens, labelled for the viewer (seen when the camera pulls back at the end)
  const yours = makeJar(THREE, ctx, [0.2, -1.75, .5], { scale: 1.6, slips: () => 9, label: 'KAMU' }); scene.add(yours.group); box('stool_top', 'wood', .32, .32, .04, [0.2, -1.75, .46], wood); for (const x of [.08, .32]) for (const y of [-1.87, -1.63]) box('stool_leg', 'wood', .03, .03, .46, [x, y, 0], wood);
  // the chair beside the bed where Raka sits
  D.prop('chair', [2.1, .3, 0], { rot: -Math.PI / 4, seed: 7 });
  // dressing: wardrobe, prayer mat rolled, mirror, photos, plants, a fan, a sewing basket
  box('wardrobe', 'wood', 1.1, .55, 2.0, [3.4, 2.9, 0], wood);
  D.wall({ from: [-3.8, Bk - .05], to: [-1.9, Bk - .05], z: 1.6, n: 3, kinds: ['frame', 'wall_clock', 'frame'], face: -1, seed: 52 });
  D.scatter({ area: [-4.1, 1.8, -2.0, 3.3], n: 6, kinds: ['plant', 'shelf', 'basket', 'books', 'stool', 'flowerpot'], seed: 53, gap: .6 });
  D.scatter({ area: [2.2, -1.2, 4.2, 2.2], n: 7, kinds: ['plant', 'shelf', 'basket', 'bottles', 'stool', 'frame', 'boxes'], seed: 54, gap: .6 });
  D.scatter({ area: [-3.2, -6, 3.2, -4.4], n: 12, kinds: ['chair', 'table', 'plant', 'boxes', 'basket', 'rug', 'bin', 'lantern', 'crate', 'jar', 'bucket', 'books'], seed: 55, gap: .9 });
  D.scatter({ area: [-4.1, -4, -2.6, -2.8], n: 4, kinds: ['plant', 'basket', 'stool', 'flowerpot'], seed: 56, gap: .55 });
  return { anchors: { jar: [.95, 1.62, .85], bed: [-.6, 1.35, .6], jar_you: [0.2, -1.75, .7] }, update: f => { jar.update(f); yours.update(f); } };
}
