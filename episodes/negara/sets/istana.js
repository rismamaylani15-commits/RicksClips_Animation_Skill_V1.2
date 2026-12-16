// The "palace": the farmhouse front room made royal. A gold-and-purple throne (anchor "throne") on a red carpet, the province
// flag on the wall, a portrait of Prince Leonard, a velvet cushion where the crown rests after his death (anchor "crown").
// film keys: crown_rest (frame the crown sits alone on the cushion), fly.
import { makeRoom } from './_room.js';
import { kit, makeFly } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['parquet', '#8a5a36'], wall: ['wallpaper', '#b88a9a'], trim: '#5a2a3a', outside: '#d8e8c8', shade: '#8a3a5a', windowX: 2.8, w: 9 }), D = ctx.dress, { box, cyl, Bk } = R, K = kit(THREE, scene, ctx);
  const gold = new THREE.MeshStandardMaterial({ color: '#e0b43a', metalness: .85, roughness: .3 }), velvet = ctx.relief('carpet', '#6a2a8a', { seed: 61 });
  box('carpet_red', 'cloth', 1.4, 5, .02, [0, 0, 0], ctx.relief('carpet', '#a8242e', { seed: 62 }));
  // the throne: seat, high back with a gold frame and a star, armrests
  box('throne_seat', 'cloth', .9, .7, .5, [0, 1.3, 0], velvet); box('throne_back', 'cloth', .9, .14, 1.4, [0, 1.62, .5], velvet);
  box('throne_frame', 'metal', 1.0, .1, .1, [0, 1.6, 1.9], gold); for (const s of [-1, 1]) { box('throne_post', 'metal', .1, .14, 1.9, [s * .48, 1.62, 0], gold); box('throne_arm', 'metal', .1, .6, .1, [s * .48, 1.3, .62], gold); }
  cyl('throne_star', 'metal', .12, .12, .04, [0, 1.54, 1.75], gold).rotation.x = Math.PI / 2;
  // the crown on its cushion beside the throne (shown from crown_rest)
  const cushion = box('crown_cushion', 'cloth', .4, .4, .12, [.9, 1.2, .72], velvet); cyl('crown_stand', 'wood', .08, .1, .72, [.9, 1.2, 0], '#5a2a3a');
  const crown = new THREE.Group(); crown.name = 'crown'; const band = new THREE.Mesh(new THREE.CylinderGeometry(.11, .12, .08, 20, 1, true), gold); band.position.y = .04; crown.add(band);
  for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(.025, .09, 6), gold); const a = i / 5 * Math.PI * 2; sp.position.set(Math.cos(a) * .11, .12, Math.sin(a) * .11); crown.add(sp); const j = new THREE.Mesh(new THREE.SphereGeometry(.015, 8, 6), ctx.toon(['#c0392b', '#2a6ad0'][i % 2])); j.position.set(Math.cos(a) * .118, .05, Math.sin(a) * .118); crown.add(j); }
  crown.position.copy(ctx.B2T([.9, 1.2, .84])); scene.add(crown); crown.visible = false;
  // the flag and portrait on the back wall, candles, a gold frame of stamps and coins
  K.sign('royal_flag', [-1.4, Bk - .08, 1.4], 1.0, .66, [['★', '#ffffff', 120]], { post: false, bg: '#1f4fa0' });
  K.sign('portrait', [1.5, Bk - .08, 1.4], .7, .9, [['PANGERAN', '#e0b43a', 48], ['LEONARD', '#e0b43a', 56], ['♛', '#e0b43a', 120]], { post: false, bg: '#3a1f4a' });
  K.sign('stamp_frame', [-2.8, Bk - .08, 1.3], .9, .6, [['PERANGKO', '#2a1a1f', 44], ['& KOIN', '#2a1a1f', 44]], { post: false, bg: '#f4ead2' });
  for (const x of [-.9, .9]) { cyl('candle_stand', 'metal', .05, .08, 1.2, [x, 2.2, 0], gold); cyl('candle', 'cloth', .03, .03, .14, [x, 2.2, 1.2], '#f6efe0'); }
  const keep = [[0, .4, 1.3], [0, 1.3, .9], [0, -2.5, 2.2]];
  D.scatter({ area: [-4.2, -.6, -1.4, 3.2], n: 10, kinds: ['plant', 'shelf', 'chair', 'lantern', 'books', 'basket', 'stool', 'boxes', 'rug', 'frame'], seed: 63, avoid: keep, gap: .6 });
  D.scatter({ area: [1.4, -1.4, 4.2, 2.6], n: 9, kinds: ['plant', 'chair', 'shelf', 'lantern', 'books', 'basket', 'stool', 'table', 'bin'], seed: 64, avoid: keep, gap: .6 });
  D.scatter({ area: [-3.6, -6, 3.6, -4.2], n: 10, kinds: ['chair', 'table', 'plant', 'boxes', 'shelf', 'books', 'rug', 'lantern', 'stool', 'basket'], seed: 65, gap: 1.0 });
  D.wall({ from: [-4.2, Bk - .05], to: [-3.3, Bk - .05], z: 1.8, n: 2, kinds: ['frame', 'wall_clock'], face: -1, seed: 66 });
  D.wall({ from: [2.2, Bk - .05], to: [4.2, Bk - .05], z: 1.7, n: 3, kinds: ['frame', 'poster', 'frame'], face: -1, seed: 67 });
  D.scatter({ area: [-4.2, 2.4, -2.4, 3.4], n: 4, kinds: ['jar', 'flowerpot', 'books', 'pot'], seed: 68, avoid: keep, gap: .5 });
  D.scatter({ area: [2.2, 2.4, 4.2, 3.4], n: 4, kinds: ['flowerpot', 'umbrella', 'jar', 'bottles'], seed: 69, avoid: keep, gap: .5 });
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === 'istana'));
  return { anchors: { throne: [0, 1.3, 1.0], crown: [.9, 1.2, .9] }, update(f) { crown.visible = film.crown_rest != null && f >= film.crown_rest; crown.rotation.y = f * .01; fly.update(f); } };
}
