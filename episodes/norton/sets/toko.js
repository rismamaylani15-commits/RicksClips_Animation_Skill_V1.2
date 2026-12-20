// A general store on Montgomery Street, 1870s: plank floor, shelves of jars, tins and sacks behind a long counter (anchor "counter"),
// a brass till (anchor "till"), a sign in the window: UANG KAISAR DITERIMA DI SINI. The Emperor's note is laid on the counter (film key "note_on": frame).
// film keys: fly, note_on.
import { makeRoom, KEEP } from './_room.js';
import { kit, makeFly } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['parquet', '#7a5a3a'], wall: ['paint', '#c8b890'], trim: '#5a3a22', outside: '#a8c8e0', shade: '#5a4a2a', windowX: -3.0, w: 10 }), D = ctx.dress, { box, cyl, Bk } = R, K = kit(THREE, scene, ctx), { B2T, relief } = ctx, pl = ctx.place || {};
  const wood = relief('wood', '#6a4428', { seed: 141 }), brass = new THREE.MeshStandardMaterial({ color: '#c8a050', metalness: .85, roughness: .35 });
  box('counter', 'wood', 3.4, .7, 1.0, [.4, 2.3, 0], wood); box('counter_top', 'wood', 3.5, .78, .05, [.4, 2.3, 1.0], relief('wood', '#4a2c18', { seed: 142 }));
  box('till', 'metal', .42, .32, .3, [1.5, 2.35, 1.05], brass); box('till_top', 'metal', .3, .2, .14, [1.5, 2.42, 1.35], brass);
  for (let s = 0; s < 4; s++) { box('shelf', 'wood', 4.6, .4, .04, [.4, Bk - .25, .5 + s * .55], wood);
    for (let i = 0; i < 14; i++) { const x = -1.7 + i * .32, kind = (i + s) % 3; if (kind === 0) cyl('jar', 'glass', .07, .07, .22, [x, Bk - .25, .54 + s * .55], ['#c8a040', '#8a3a2a', '#6a8a3a'][i % 3]);
      else if (kind === 1) cyl('tin', 'metal', .06, .06, .16, [x, Bk - .25, .54 + s * .55], ['#3a5a8a', '#b8202e', '#c8a040'][i % 3]); else box('box_goods', 'cloth', .2, .18, .2, [x, Bk - .25, .54 + s * .55], ['#e8d8a8', '#a88a5a'][i % 2]); } }
  box('shelf_back', 'wood', 4.7, .05, 2.4, [.4, Bk - .03, 0], relief('wood', '#5a3a22', { seed: 143 }));
  K.sign('sign_store', [.4, Bk - .08, 2.75], 2.8, .5, [['TOKO KELONTONG', '#2a1a1f', 54]], { post: false, bg: '#e8d8a8' });
  K.sign('sign_window', [-3.0, Bk - .14, 1.05], 1.2, .55, [['UANG KAISAR', '#1f3a7a', 44], ['DITERIMA DI SINI', '#b8202e', 32]], { post: false, bg: '#fbf4e0' });
  for (let i = 0; i < 5; i++) D.prop('sack', [-2.2 + (i % 3) * .45, 2.4 + Math.floor(i / 3) * .35, 0], { seed: 144 + i, color: '#e8dcc0' });
  for (let i = 0; i < 4; i++) D.prop('barrel', [2.6 + (i % 2) * .6, 2.6 + Math.floor(i / 2) * .6, 0], { seed: 150 + i });
  const nc = document.createElement('canvas'); nc.width = 256; nc.height = 128; const nx = nc.getContext('2d'); nx.fillStyle = '#e8e0c0'; nx.fillRect(0, 0, 256, 128); nx.strokeStyle = '#3a5a3a'; nx.lineWidth = 8; nx.strokeRect(6, 6, 244, 116);
  nx.fillStyle = '#2a3a2a'; nx.textAlign = 'center'; nx.font = '900 26px Georgia, serif'; nx.fillText('KEKAISARAN', 128, 40); nx.font = '900 40px Georgia, serif'; nx.fillText('50 SEN', 128, 86); nx.font = '700 16px Georgia, serif'; nx.fillText('NORTON I', 128, 112);
  const nt = new THREE.CanvasTexture(nc); nt.colorSpace = THREE.SRGBColorSpace;
  const note = new THREE.Mesh(new THREE.PlaneGeometry(.26, .13), new THREE.MeshStandardMaterial({ map: nt, roughness: .9 })); note.rotation.x = -Math.PI / 2; note.rotation.z = .2; note.position.copy(B2T([.55, 2.1, 1.056])); note.name = 'counter_note'; scene.add(note);
  const keep = [...KEEP, [.4, 2.3, 1.8], [-.6, 1.4, .9], [1.2, 1.4, .9], [.3, -1.0, 1.2]];
  D.scatter({ area: [-4.4, -1.4, -2.0, 1.6], n: 8, kinds: ['barrel', 'crate', 'sack', 'basket', 'broom', 'bucket', 'stool', 'boxes'], seed: 155, avoid: keep, gap: .7 });
  D.scatter({ area: [2.2, -1.4, 4.4, 1.8], n: 8, kinds: ['barrel', 'crate', 'sack', 'basket', 'jar', 'bucket', 'chair', 'boxes'], seed: 156, avoid: keep, gap: .7 });
  D.scatter({ area: [-3.6, -6, 3.6, -4.2], n: 9, kinds: ['table', 'chair', 'boxes', 'shelf', 'jar', 'rug', 'lantern', 'stool', 'barrel'], seed: 157, gap: 1.0 });
  D.wall({ from: [-4.6, 1.0], to: [-4.6, -1.0], z: 1.7, n: 2, kinds: ['frame', 'wall_clock'], face: 1, seed: 158 });
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === pl.name));
  return { anchors: { counter: [.4, 2.3, 1.05], till: [1.5, 2.35, 1.2], note: [.55, 2.1, 1.06] }, update(f) { note.visible = f >= (film.note_on ?? 1e9); fly.update(f); } };
}
