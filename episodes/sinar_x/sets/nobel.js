// The first Nobel Prize ceremony, Stockholm 1901: a gilded hall, a stage with a lectern, the gold medal on a cushion (anchor "medal"), banners with
// "NOBEL 1901", chandeliers of candles, rows of chairs, and the patent paper he will refuse (anchor "patent"). film keys: patent_torn (frame), fly.
import { makeRoom } from './_room.js';
import { kit, makeFly } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['parquet', '#7a4a2a'], wall: ['wallpaper', '#8a2a32'], trim: '#c8a050', outside: '#2a3040', shade: '#c8a050', windowX: 3.2, w: 11, h: 4.2 }), D = ctx.dress, { box, cyl, Bk } = R, K = kit(THREE, scene, ctx), { B2T, toon, relief } = ctx;
  const gold = new THREE.MeshStandardMaterial({ color: '#e0b43a', metalness: .9, roughness: .3 }), velvet = relief('carpet', '#6a1a24', { seed: 51 });
  box('stage', 'wood', 6, 2.4, .4, [0, 2.2, 0], relief('parquet', '#6a3a22', { seed: 52 })); box('stage_carpet', 'cloth', 1.4, 3.6, .02, [0, 1.2, .4], velvet);
  box('lectern', 'wood', .7, .5, 1.15, [1.4, 1.6, .4], relief('wood', '#4a2a18', { seed: 53 }));
  cyl('medal_stand', 'wood', .06, .08, 1.0, [-1.0, 1.4, .4], '#4a2a18'); box('medal_cushion', 'cloth', .4, .4, .1, [-1.0, 1.4, 1.4], velvet); const medal = cyl('medal', 'metal', .1, .1, .02, [-1.0, 1.4, 1.52], gold); medal.rotation.x = Math.PI / 2.4;
  K.sign('banner_nobel', [0, Bk - .08, 3.0], 2.6, .6, [['NOBEL 1901', '#e0b43a', 90]], { post: false, bg: '#2a1a20' });
  K.sign('banner_fisika', [0, Bk - .08, 2.3], 1.8, .4, [['FISIKA', '#f4ead2', 70]], { post: false, bg: '#5a1a24' });
  for (const x of [-2.6, 2.6]) { cyl('chandelier_rod', 'metal', .02, .02, .6, [x, .6, 3.6], gold); cyl('chandelier_ring', 'metal', .5, .5, .05, [x, .6, 3.55], gold); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; cyl('candle', 'cloth', .02, .02, .12, [x + Math.cos(a) * .48, .6 + Math.sin(a) * .48, 3.6], '#f6efe0'); } }
  // the patent paper on the lectern (anchor "patent"): "PATEN" with a seal; it tears in two on patent_torn
  const pat = K.sign('patent_paper', [1.4, 1.38, 1.6], .5, .66, [['PATEN', '#2a1a1f', 90], ['SINAR X', '#c0392b', 56]], { post: false, bg: '#f4ead2' });
  for (let r = 0; r < 4; r++) for (let x = -4; x <= 4; x += 1) D.prop('chair', [x, -1.4 - r * 1.1, 0], { seed: 60 + r * 10 + x, rot: Math.PI });
  const keep = [[0, .4, 1.6], [-1.0, 1.4, .5], [1.4, 1.6, .6], [0, -2.5, 2.2]];
  D.scatter({ area: [-5.2, -.6, -3.2, 3.0], n: 8, kinds: ['plant', 'lantern', 'chair', 'flowerpot', 'shelf', 'books', 'rug', 'frame'], seed: 61, avoid: keep, gap: .6 });
  D.scatter({ area: [3.2, -.6, 5.2, 3.0], n: 8, kinds: ['plant', 'lantern', 'chair', 'flowerpot', 'shelf', 'books', 'rug', 'stool'], seed: 62, avoid: keep, gap: .6 });
  D.wall({ from: [-5.4, Bk - .05], to: [-2.0, Bk - .05], z: 1.8, n: 3, kinds: ['frame', 'frame', 'wall_clock'], face: -1, seed: 63 });
  D.wall({ from: [2.0, Bk - .05], to: [5.4, Bk - .05], z: 1.8, n: 3, kinds: ['frame', 'poster', 'frame'], face: -1, seed: 64 });
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === 'nobel'));
  return { anchors: { medal: [-1.0, 1.4, 1.55], patent: [1.4, 1.38, 1.9], lectern: [1.4, 1.6, 1.2] },
    update(f, t) { medal.rotation.z = t * .6; pat.visible = !(film.patent_torn != null && f >= film.patent_torn); fly.update(f); } };
}
