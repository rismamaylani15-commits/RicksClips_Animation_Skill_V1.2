// The peace of Breda, 1667: a panelled hall, a long table with a green cloth, the big map with RUN and MANHATTAN on it
// (anchor "map"), two deeds and a quill (anchor "deeds"), candles, both flags on the wall. film keys: fly.
import { makeRoom } from './_room.js';
import { kit, makeFly } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['parquet', '#6a4a32'], wall: ['wood', '#7a5236'], trim: '#3a2418', outside: '#b8c8d8', shade: '#3a2a1a', windowX: 3.0, w: 9 }), D = ctx.dress, { box, cyl, Bk } = R, K = kit(THREE, scene, ctx);
  const cloth = ctx.relief('carpet', '#2f5a3a', { seed: 81 }), gold = new THREE.MeshStandardMaterial({ color: '#d8a83a', metalness: .85, roughness: .3 });
  box('table_top', 'cloth', 3.0, 1.1, .08, [0, 1.1, .78], cloth); for (const x of [-1.35, 1.35]) for (const y of [.65, 1.55]) box('table_leg', 'wood', .1, .1, .78, [x, y, 0], ctx.relief('wood', '#4a2e1c', { seed: 82 }));
  // the map on the wall (anchor "map"): two islands joined by a swap arrow
  K.sign('map_swap', [0, Bk - .08, 1.5], 2.4, 1.3, [['RUN', '#c8302a', 90], ['⇅', '#2a1a1f', 110], ['MANHATTAN', '#1f3f8a', 80]], { post: false, bg: '#efe2bc' });
  // the deeds and the quill (anchor "deeds")
  const deedTex = lines => { const c = document.createElement('canvas'); c.width = 300; c.height = 400; const x = c.getContext('2d'); x.fillStyle = '#fbf6e8'; x.fillRect(0, 0, 300, 400);
    x.textAlign = 'center'; lines.forEach(([t, col, sz, y]) => { x.fillStyle = col; x.font = `900 ${sz}px Georgia, serif`; x.fillText(t, 150, y); });
    x.strokeStyle = '#6a5a4a'; x.lineWidth = 3; for (let y = 250; y < 330; y += 18) { x.beginPath(); x.moveTo(40, y); x.lineTo(260, y); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  for (const [x, r, l] of [[-.5, .1, [['RUN', '#c8302a', 70, 120], ['untuk', '#2a1a1f', 30, 170], ['BELANDA', '#e8762a', 44, 215]]], [.5, -.12, [['MANHATTAN', '#1f3f8a', 40, 120], ['untuk', '#2a1a1f', 30, 170], ['INGGRIS', '#c8302a', 44, 215]]]]) {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(.42, .56), new THREE.MeshStandardMaterial({ map: deedTex(l), roughness: .9 })); d.rotation.set(-Math.PI / 2, 0, r); d.position.copy(ctx.B2T([x, 1.05, .865])); d.name = 'deed'; d.receiveShadow = true; scene.add(d);
    box('deed_seal', 'cloth', .08, .08, .015, [x + .12, .85, .868], '#b0242e'); }
  cyl('inkpot', 'glass', .05, .06, .09, [0, 1.35, .86], '#1d1a20'); box('quill', 'cloth', .02, .32, .02, [.06, 1.3, 1.0], '#f2ead6').rotation.z = .5;
  for (const x of [-1.1, 1.1]) { cyl('candle_stand', 'metal', .05, .07, .26, [x, 1.25, .86], gold); cyl('candle', 'cloth', .025, .025, .14, [x, 1.25, 1.12], '#f6efe0'); }
  for (const [x, k] of [[-2.8, 'nl'], [2.8, 'en']]) { const f = K.flag('flag_' + k, [x, Bk - .5, 0], { kind: k, pole: 2.6, w: .9, h: .6 }); }
  for (const x of [-1.6, 1.6]) for (const y of [.4]) D.prop('chair', [x, y, 0], { seed: 90 + x, rot: x < 0 ? .4 : -.4 });
  const keep = [[0, .4, 1.6], [0, 1.1, 1.6], [0, -2.5, 2.2], [-1.6, .4, .8], [1.6, .4, .8]];
  D.scatter({ area: [-4.2, -.8, -2.0, 3.2], n: 9, kinds: ['shelf', 'chair', 'books', 'lantern', 'basket', 'stool', 'boxes', 'plant', 'rug'], seed: 91, avoid: keep, gap: .6 });
  D.scatter({ area: [2.0, -.8, 4.2, 3.2], n: 9, kinds: ['shelf', 'chair', 'books', 'lantern', 'jar', 'stool', 'bottles', 'plant', 'boxes'], seed: 92, avoid: keep, gap: .6 });
  D.scatter({ area: [-3.6, -6, 3.6, -4.2], n: 10, kinds: ['chair', 'table', 'plant', 'boxes', 'shelf', 'books', 'rug', 'lantern', 'stool', 'basket'], seed: 93, gap: 1.0 });
  D.wall({ from: [-4.2, Bk - .05], to: [-1.6, Bk - .05], z: 1.8, n: 3, kinds: ['frame', 'wall_clock', 'frame'], face: -1, seed: 94 });
  D.wall({ from: [1.6, Bk - .05], to: [4.2, Bk - .05], z: 1.8, n: 2, kinds: ['frame', 'poster'], face: -1, seed: 95 });
  D.scatter({ area: [-1.4, .8, 1.4, 1.5], n: 6, z: .86, kinds: ['books', 'jar', 'bottles', 'books', 'jar', 'pot'], seed: 96, avoid: [[0, 1.1, .55], [-.5, 1.05, .3], [.5, 1.05, .3], [-1.1, 1.25, .2], [1.1, 1.25, .2]], gap: .3 });
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === 'perjanjian'));
  return { anchors: { map: [0, Bk - .1, 2.1], deeds: [0, 1.05, .85], table: [0, 1.1, .8] }, update(f) { fly.update(f); } };
}
