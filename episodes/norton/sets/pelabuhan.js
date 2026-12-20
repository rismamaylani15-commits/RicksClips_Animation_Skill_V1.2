// San Francisco, 1850s: the rice wharf. A plank wharf over the bay, brick warehouses (NORTON & CO., GUDANG BERAS), the town sign (anchor "sign"),
// Norton's rice stacked in labelled crates (anchor "rice", film key "rice": [[frame, n crates shown]]), the price board (anchor "price",
// film key "price": [[frame, 'high'|'low']]), one ship at the wharf and three more rice ships sailing in (film key "ships_in": [f0, f1]).
// film keys: fly, rice, price, ships_in.
import { kit, makeFly } from './_kit.js';
import { outKit } from './_out.js';
export function build(THREE, scene, film, ctx) {
  const { B2T, relief } = ctx, D = ctx.dress, K = kit(THREE, scene, ctx), O = outKit(THREE, scene, ctx), { box } = K, pl = ctx.place || {};
  box('quay', 'ground', 40, 14, .1, [0, 0, -.1], relief('paving', '#8a8070', { seed: 41 }));
  O.wharf('wharf', -12, 12, 7, 10, .3); O.sea('harbour', 10, '#1d6aa0');
  const brick = relief('brick', '#8a4a34', { seed: 42 }), brick2 = relief('brick', '#9a5a3c', { seed: 43 }), roof = relief('stone', '#4a4448', { seed: 44 });
  for (const [x, w, b, label] of [[-7.5, 5, brick, 'NORTON & CO.'], [7.8, 5.4, brick2, 'GUDANG BERAS']]) {
    box('warehouse', 'brick', w, 4, 5, [x, 4, 0], b); box('warehouse_roof', 'stone', w + .4, 4.4, .3, [x, 4, 5], roof);
    box('warehouse_door', 'wood', 1.4, .06, 2.4, [x, 1.97, 0], relief('wood', '#4a3424', { seed: x }));
    for (const s of [-1, 1]) { box('warehouse_window', 'glass', .9, .06, 1.1, [x + s * 1.6, 1.97, 2.8], new THREE.MeshStandardMaterial({ color: '#6a8aa0', roughness: .1, metalness: .2 })); box('window_frame', 'wood', 1.05, .05, 1.25, [x + s * 1.6, 1.99, 2.72], '#e8e0d0'); }
    K.sign('sign_' + label.toLowerCase().replace(/[ .&]+/g, '_'), [x, 1.9, 3.9], 2.8, .5, [[label, '#2a1a1f', 50]], { post: false, bg: '#e8d8a8' }); }
  K.sign('sign_town', [-2.4, 1.0, 0], 1.9, .75, [['SAN FRANCISCO', '#2a1a1f', 40], ['CALIFORNIA', '#3a3a6a', 32], ['1850-an', '#8a2a1a', 52]], {});
  // the price board: chalk on black, the price drops when the other ships land
  const pc = document.createElement('canvas'); pc.width = 512; pc.height = 360; const px = pc.getContext('2d'), ptex = new THREE.CanvasTexture(pc); ptex.colorSpace = THREE.SRGBColorSpace;
  const drawPrice = k => { px.fillStyle = '#1f2a22'; px.fillRect(0, 0, 512, 360); px.strokeStyle = '#8a6a3a'; px.lineWidth = 22; px.strokeRect(11, 11, 490, 338); px.textAlign = 'center'; px.textBaseline = 'middle';
    px.fillStyle = '#f2efe6'; px.font = '900 50px Arial Black, Arial'; px.fillText('HARGA BERAS', 256, 80); px.font = '700 30px Georgia, serif'; px.fillText('per karung', 256, 130);
    if (k === 'low') { px.fillStyle = '#9a9a92'; px.font = '900 90px Arial Black, Arial'; px.fillText('$32', 256, 225); px.strokeStyle = '#e84a3a'; px.lineWidth = 12; px.beginPath(); px.moveTo(150, 260); px.lineTo(362, 190); px.stroke();
      px.fillStyle = '#ff5a4f'; px.font = '900 110px Arial Black, Arial'; px.save(); px.translate(380, 290); px.rotate(-.12); px.fillText('$3', 0, 0); px.restore(); }
    else { px.fillStyle = '#ffd23f'; px.font = '900 120px Arial Black, Arial'; px.fillText('$32', 256, 240); }
    ptex.needsUpdate = true; };
  drawPrice('high');
  const pg = new THREE.Group(); pg.position.copy(B2T([2.9, 2.2, 0])); pg.rotation.y = -.35; pg.name = 'price_board'; scene.add(pg);
  const pb = new THREE.Mesh(new THREE.BoxGeometry(1.3, .92, .06), [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ color: '#5a3a22' })).concat([new THREE.MeshStandardMaterial({ map: ptex, roughness: .9 }), new THREE.MeshStandardMaterial({ color: '#5a3a22' })]));
  pb.position.y = 1.55; pb.castShadow = true; pb.name = 'price_panel'; pg.add(pb);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.07, 2.0, .07), relief('wood', '#4a3020', { seed: 47 })); p.position.set(s * .55, 1.0, -.05); p.castShadow = true; p.name = 'price_post'; pg.add(p); }
  // ships: Norton's at the wharf, three more sailing in from the right
  const ship0 = K.ship('ship_norton', [-3.5, 11.5, 0], 1.25, 'us', 0);
  const arriving = [[2.5, 14.5, 1.1], [7.5, 17, 1.0], [12.5, 20, .95]].map(([x, y, s], i) => ({ g: K.ship('ship_rice', [x, y, 0], s, 'us', 0), x, y, i }));
  // Norton's rice: crates labelled BERAS, stacked as he buys
  const rice = []; for (let i = 0; i < 12; i++) { const lay = Math.floor(i / 6), j = i % 6; rice.push(O.crate('crate_rice', [.5 + (j % 3) * .64 - .1 * lay, 3.4 + Math.floor(j / 3) * .64, lay * .62], .62, 'BERAS\nNORTON')); }
  for (let i = 0; i < 6; i++) D.prop('sack', [1.95 + (i % 2) * .45, 3.6 + Math.floor(i / 2) * .4, 0], { seed: 50 + i, color: '#e8dcc0' });   // beside the crates, never between the lens and Norton
  for (const [x, y] of [[4.5, 5.5], [5.2, 5.6], [-4.6, 5.4]]) O.crate('crate_stack', [x, y, 0], .7, '');
  for (const s of [-1, 1]) D.prop('lamp_post', [s * 3.8, 1.4, 0], { seed: s + 9 });
  D.scatter({ area: [-6, 2.4, -2.9, 6.6], n: 12, kinds: ['barrel', 'sack', 'crate', 'basket', 'bucket', 'barrel', 'logs', 'wheel', 'sack', 'broom'], seed: 45, avoid: [[-2.4, 1.0, .9], [-.6, .6, 1.3], [0, -2.5, 2.2]], gap: .8 });
  D.scatter({ area: [3.8, 2.4, 9, 6.6], n: 12, kinds: ['barrel', 'sack', 'crate', 'basket', 'bucket', 'barrel', 'logs', 'pot', 'sack', 'haybale'], seed: 46, avoid: [[2.9, 2.2, 1.0], [.8, .6, 1.3], [0, -2.5, 2.2]], gap: .8 });
  D.scatter({ area: [-9, -5, 9, -2.6], n: 9, kinds: ['barrel', 'crate', 'sack', 'bench', 'basket', 'bucket'], seed: 47, avoid: [[0, -3.5, 2.6]], gap: 1.0 });
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === pl.name));
  let shown = 'high';
  return { anchors: { sign: [-2.4, 1.0, 1.0], ship: [-3.5, 11.5, 2.5], ships: [7, 16, 2.5], rice: [1.0, 3.7, .7], price: [2.9, 2.2, 1.55] }, update(f) {
    let n = 12; for (const [a, v] of film.rice || []) if (f >= a) n = v; rice.forEach((m, i) => { m.visible = i < n; });
    let k = 'high'; for (const [a, v] of film.price || []) if (f >= a) k = v; if (k !== shown) { drawPrice(k); shown = k; }
    const [s0, s1] = film.ships_in || [1e9, 1e9], u = Math.max(0, Math.min(1, (f - s0) / (s1 - s0))), e = 1 - (1 - u) ** 3;
    for (const a of arriving) { a.g.position.copy(B2T([a.x + (1 - e) * (34 + a.i * 8), a.y, Math.sin(f / 30 * 1.1 + a.i) * .05])); a.g.visible = f >= s0 - 1; }
    ship0.position.y = B2T([0, 0, Math.sin(f / 30 * 1.2) * .04]).y; fly.update(f); } };
}
