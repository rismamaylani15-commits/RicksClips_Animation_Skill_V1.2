// San Francisco, 1860s-1880: Montgomery Street. A dirt and cobble street running away from the lens to the bay, plank sidewalks, rows of
// two-storey wooden false-front shops and one brick bank on both sides (painted signs), gas lamps, the Emperor's notice board (anchor "board")
// where each decree is pinned over the last one (film key "orders": [[frame, 'none'|'kaisar'|'kongres'|'frisco'|'jembatan']]).
// places.<p>.funeral = true: black bunting, a glass hearse with the coffin (anchor "hearse") and a crowd of mourner cards along the street.
// film keys: fly, orders.
import { kit, makeFly } from './_kit.js';
import { outKit } from './_out.js';
export function build(THREE, scene, film, ctx) {
  const { B2T, relief } = ctx, D = ctx.dress, K = kit(THREE, scene, ctx), O = outKit(THREE, scene, ctx), { box, cyl } = K, pl = ctx.place || {};
  box('street', 'ground', 7, 80, .1, [0, 30, -.1], relief('earth', '#9a8468', { seed: 61 }));
  for (const s of [-1, 1]) { box('sidewalk', 'wood', 1.3, 80, .16, [s * 4.1, 30, 0], relief('wood', '#7a5a3a', { seed: 63 + s })); box('kerb', 'wood', .12, 80, .2, [s * 3.45, 30, 0], relief('wood', '#5a3a22', { seed: 65 })); }
  // shopfronts: [name on the board, colour, brick?]
  const fronts = [['DAILY BULLETIN', '#8a6a4a'], ['TOKO KELONTONG', '#6a7a5a'], ['BANK', '#8a4a34', 1], ['SALOON', '#7a3a2a'], ['HOTEL', '#5a6a7a'], ['TUKANG CUKUR', '#8a7a5a'], ['APOTEK', '#5a5a7a'], ['PENJAHIT', '#7a6a4a']];
  const glass = new THREE.MeshStandardMaterial({ color: '#4a6a80', roughness: .08, metalness: .3 }), trim = relief('wood', '#e8e0d0', { seed: 66 });
  const front = (side, y, i) => { const [label, col, brick] = fronts[i % fronts.length], x = side * 6.6, rot = side > 0 ? -Math.PI / 2 : Math.PI / 2, fx = side * 4.78, h = 6.2 + (i % 3) * .6;
    const wall = brick ? relief('brick', col, { seed: 70 + i }) : relief('wood', col, { seed: 70 + i });
    box('shop', brick ? 'brick' : 'wood', 3.6, 5.6, h, [x, y, 0], wall); box('shop_cornice', 'wood', .3, 5.8, .3, [fx - side * .1, y, h - .3], trim);
    box('shop_door', 'wood', .08, 1.2, 2.3, [fx, y - 1.4, .16], relief('wood', '#3a2618', { seed: 80 + i }));
    for (const dy of [.2, 1.8]) { box('shop_window', 'glass', .06, 1.3, 1.6, [fx, y + dy, .7], glass); box('window_frame', 'wood', .05, 1.45, 1.75, [fx + side * .02, y + dy, .62], trim); }
    for (const dy of [-1.6, 0, 1.6]) { box('upper_window', 'glass', .06, .9, 1.3, [fx, y + dy, 3.5], glass); box('window_frame', 'wood', .05, 1.02, 1.42, [fx + side * .02, y + dy, 3.44], trim); }
    box('awning', 'wood', 1.4, 5.6, .08, [side * 4.1, y, 2.95], relief('wood', '#5a3a22', { seed: 90 + i }));
    for (const dy of [-2.6, 2.6]) cyl('awning_post', 'wood', .06, .07, 2.95, [side * 3.55, y + dy, .16], relief('wood', '#4a3020', { seed: 91 }));
    K.sign('sign_' + label.toLowerCase().replace(/ /g, '_'), [fx + side * .06, y, h - 1.4], 3.6, .7, [[label, '#2a1a1f', label.length > 10 ? 52 : 70]], { post: false, bg: '#efe0b8', rot }); };
  for (const side of [-1, 1]) for (let k = 0; k < 12; k++) front(side, -4 + k * 5.8, k * 2 + (side > 0 ? 1 : 0));
  // the street end is closed by a row of buildings facing the lens (QC 2026-12-20: an open end read as a grey void)
  for (const [i, x] of [-5.2, 0, 5.2].entries()) { const h = 7.4 + (i % 2) * 1.2, col = ['#7a4a34', '#8a7a5a', '#6a5a4a'][i], fy = 64.6;
    box('end_house', i === 0 ? 'brick' : 'wood', 5.2, 4, h, [x, 66.6, 0], i === 0 ? relief('brick', col, { seed: 140 + i }) : relief('wood', col, { seed: 140 + i }));
    box('end_cornice', 'wood', 5.4, .3, .3, [x, fy - .1, h - .3], trim); box('end_door', 'wood', 1.2, .08, 2.3, [x, fy, .16], relief('wood', '#3a2618', { seed: 150 + i }));
    for (const dx of [-1.6, 1.6]) { box('end_window', 'glass', 1.3, .06, 1.6, [x + dx, fy, .7], glass); box('end_window', 'glass', .9, .06, 1.3, [x + dx, fy, 3.5], glass); }
    K.sign('sign_end_' + i, [x, fy - .06, h - 1.4], 3.6, .7, [[['GUDANG', 'BALAI KOTA', 'KANTOR POS'][i], '#2a1a1f', 64]], { post: false, bg: '#efe0b8', rot: 0 }); }
  for (let y = -2; y < 62; y += 7) for (const s of [-1, 1]) D.prop('lamp_post', [s * 3.3, y, 0], { seed: y + s });
  for (const s of [-1, 1]) { const f = K.flag('flag_us', [s * 4.9, 12 + s * 3, 6.4], { kind: 'us', pole: 2.2, w: 1.1, h: .7 }); (scene.userData.flags ||= []).push(f); }
  // the notice board: each decree pinned over the last (canvas redrawn on change)
  const ORD = { kaisar: ['PROKLAMASI', 'NORTON I', 'KAISAR AMERIKA SERIKAT', '#1f3a7a'], kongres: ['DEKRIT KAISAR', 'KONGRES', 'DIBUBARKAN!', '#b8202e'],
    frisco: ['DILARANG', 'BILANG "FRISCO"', 'DENDA $25', '#b8202e'], jembatan: ['PERINTAH:', 'BANGUN JEMBATAN', 'MENYEBERANGI TELUK!', '#1f6a3a'] };
  const bc = document.createElement('canvas'); bc.width = 512; bc.height = 400; const bx = bc.getContext('2d'), btex = new THREE.CanvasTexture(bc); btex.colorSpace = THREE.SRGBColorSpace;
  const drawBoard = k => { bx.fillStyle = '#6a4a2a'; bx.fillRect(0, 0, 512, 400); bx.strokeStyle = '#3a2414'; bx.lineWidth = 18; bx.strokeRect(9, 9, 494, 382);
    const keys = ['kaisar', 'kongres', 'frisco', 'jembatan'], n = keys.indexOf(k) + 1;
    keys.slice(0, n).forEach((key, i) => { const [a, b, c, col] = ORD[key]; bx.save(); bx.translate(256 + (i % 2 ? 14 : -14) * (i ? 1 : 0), 200 + (i - n + 1) * 6); bx.rotate((i % 2 ? .05 : -.04) * (i < n - 1 ? 1.6 : 1));
      bx.fillStyle = '#f4ecd6'; bx.fillRect(-200, -160, 400, 320); bx.strokeStyle = '#2a1a1f'; bx.lineWidth = 4; bx.strokeRect(-188, -148, 376, 296);
      bx.textAlign = 'center'; bx.textBaseline = 'middle'; bx.fillStyle = '#2a1a1f'; bx.font = '900 34px Georgia, serif'; bx.fillText(a, 0, -95);
      bx.fillStyle = col; bx.font = `900 ${b.length > 12 ? 40 : 54}px Arial Black, Arial`; bx.fillText(b, 0, -10); bx.font = `900 ${c.length > 14 ? 28 : 40}px Arial Black, Arial`; bx.fillText(c, 0, 70);
      bx.fillStyle = '#c8302e'; for (const [px, py] of [[-170, -135], [170, -135]]) { bx.beginPath(); bx.arc(px, py, 9, 0, 7); bx.fill(); } bx.restore(); });
    btex.needsUpdate = true; };
  drawBoard('none');
  const board = new THREE.Group(); board.position.copy(B2T([-1.9, 3.05, 0])); board.rotation.y = .32; board.name = 'notice_board'; scene.add(board);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.17, .06), [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ color: '#4a3020' })).concat([new THREE.MeshStandardMaterial({ map: btex, roughness: .8 }), new THREE.MeshStandardMaterial({ color: '#4a3020' })]));
  panel.position.y = 1.75; panel.castShadow = true; panel.name = 'notice_panel'; board.add(panel);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.08, 2.4, .08), relief('wood', '#4a3020', { seed: 99 })); p.position.set(s * .66, 1.2, -.05); p.castShadow = true; p.name = 'notice_post'; board.add(p); }
  const roofB = new THREE.Mesh(new THREE.BoxGeometry(1.8, .08, .4), relief('wood', '#3a2414', { seed: 98 })); roofB.position.set(0, 2.42, 0); roofB.rotation.x = .2; roofB.name = 'notice_roof'; board.add(roofB);
  // street life: hitching rails, barrels, crates, a cart, sacks
  for (const s of [-1, 1]) for (const y of [6, 18, 30, 42, 54]) { box('hitch_rail', 'wood', .08, 2.2, .08, [s * 3.3, y, .95], relief('wood', '#5a3a22', { seed: 100 })); for (const dy of [-1, 1]) box('hitch_post', 'wood', .1, .1, 1, [s * 3.3, y + dy, 0], relief('wood', '#4a3020', { seed: 101 })); }
  const keep = [[0, 2.5, 2.2], [-1.2, 2, 1.2], [1.2, 2, 1.2], [0, -2.5, 2.2], [-1.9, 3.05, 1.0]];
  D.scatter({ area: [-4.6, -3, -3.4, 40], n: 18, kinds: ['barrel', 'crate', 'sack', 'bench', 'basket', 'bucket', 'broom', 'barrel', 'boxes', 'pot'], seed: 102, avoid: keep, gap: 1.2 });
  D.scatter({ area: [3.4, -3, 4.6, 40], n: 18, kinds: ['barrel', 'crate', 'sack', 'bench', 'basket', 'bucket', 'broom', 'wheel', 'logs', 'bin'], seed: 103, avoid: keep, gap: 1.2 });
  D.scatter({ area: [-2.8, 8, 2.8, 40], n: 8, kinds: ['haybale', 'wheel', 'barrel', 'crate', 'logs'], seed: 104, avoid: keep, gap: 3 });
  // FUNERAL: black bunting on every shop, the hearse, the mourners
  const extra = {};
  if (pl.funeral) {
    const black = new THREE.MeshStandardMaterial({ color: '#141418', roughness: .9, side: THREE.DoubleSide });
    for (const s of [-1, 1]) for (let k = 0; k < 12; k++) { const y = -4 + k * 5.8; for (let j = 0; j < 3; j++) { const sw = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .05, 16, 1, true, 0, Math.PI), black); sw.rotation.set(0, s > 0 ? 0 : Math.PI, Math.PI / 2); sw.position.copy(B2T([s * 4.74, y - 1.8 + j * 1.8, 2.75])); sw.scale.set(1, 1, .35); sw.name = 'bunting'; scene.add(sw); } }
    const hz = 0, hy = 7.5, hg = new THREE.Group(); hg.position.copy(B2T([0, hy, hz])); hg.name = 'hearse'; scene.add(hg);
    const hb = (w, h, d, x, y, z, m, nm) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; o.name = nm; hg.add(o); return o; };
    const lac = new THREE.MeshStandardMaterial({ color: '#101014', roughness: .25, metalness: .4 }), gold = new THREE.MeshStandardMaterial({ color: '#c8a050', metalness: .85, roughness: .3 });
    hb(1.5, .12, 3, 0, .8, 0, lac, 'hearse_floor'); hb(1.6, .12, 3.2, 0, 2.3, 0, lac, 'hearse_roof'); for (const x of [-.75, .75]) for (const z of [-1.5, 1.5]) hb(.08, 1.5, .08, x, 1.55, z, gold, 'hearse_post');
    for (const x of [-.74, .74]) hb(.02, 1.36, 2.9, x, 1.55, 0, new THREE.MeshStandardMaterial({ color: '#8aa0b0', roughness: .05, metalness: .2, transparent: true, opacity: .25 }), 'hearse_glass');
    hb(.8, .45, 2.2, 0, 1.1, 0, relief('wood', '#3a2016', { seed: 110 }), 'coffin'); hb(.82, .05, 2.22, 0, 1.35, 0, gold, 'coffin_trim');
    for (const x of [-.8, .8]) for (const z of [-1.1, 1.1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(.42, .05, 8, 24), lac); w.position.set(x, .45, z); w.rotation.y = Math.PI / 2; w.name = 'hearse_wheel'; hg.add(w); }
    for (const x of [-.4, .4]) { const pm = new THREE.Mesh(new THREE.ConeGeometry(.12, .5, 8), black); pm.position.set(x, 2.6, 0); pm.name = 'hearse_plume'; hg.add(pm); }
    for (let i = 0; i < 9; i++) D.prop('flowerpot', [-.6 + (i % 3) * .6, hy - 2.1 + Math.floor(i / 3) * .25, .1], { seed: 120 + i });
    // the crowd: one drawn mourner sheet (round heads, hats, dark coats, the stick-figure look of the cast) on instanced cards facing the lens
    const mc = document.createElement('canvas'); mc.width = 512; mc.height = 512; const mx = mc.getContext('2d');
    const person = (x, y, s, coat, hat) => { mx.lineWidth = 7; mx.strokeStyle = '#1a1418'; mx.fillStyle = coat; mx.beginPath(); mx.moveTo(x - 34 * s, y + 210 * s); mx.lineTo(x - 26 * s, y + 70 * s); mx.quadraticCurveTo(x, y + 52 * s, x + 26 * s, y + 70 * s); mx.lineTo(x + 34 * s, y + 210 * s); mx.closePath(); mx.fill(); mx.stroke();
      mx.fillStyle = '#f6f2ea'; mx.beginPath(); mx.arc(x, y + 20 * s, 34 * s, 0, 7); mx.fill(); mx.stroke(); mx.fillStyle = '#1a1418'; mx.beginPath(); mx.arc(x - 11 * s, y + 18 * s, 3.5 * s, 0, 7); mx.arc(x + 11 * s, y + 18 * s, 3.5 * s, 0, 7); mx.fill();
      mx.beginPath(); mx.arc(x, y + 40 * s, 8 * s, 3.6, 5.8); mx.stroke();
      if (hat) { mx.fillStyle = '#16141a'; mx.fillRect(x - 24 * s, y - 40 * s, 48 * s, 34 * s); mx.fillRect(x - 38 * s, y - 8 * s, 76 * s, 8 * s); } };
    const coats = ['#22222a', '#2a2a34', '#3a2a2a', '#1e2630', '#2a2420', '#34303a'];
    for (let i = 0; i < 6; i++) person(46 + (i % 3) * 170 + (i > 2 ? 85 : 0), 40 + (i > 2 ? 250 : 0), .95, coats[i], i % 2 === 0);
    const mt = new THREE.CanvasTexture(mc); mt.colorSpace = THREE.SRGBColorSpace;
    const spots = [], R = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
    for (let i = 0; i < 520; i++) { const side = i % 2 ? 1 : -1, row = Math.floor(R(i) * 4), y = 2 + R(i + 9) * 40, x = side * (2.3 + row * .55 + (y > 10 ? 0 : 1.2)); if (Math.abs(x) < 2.1) continue; spots.push([x, y]); }
    for (let i = 0; i < 160; i++) spots.push([(R(i + 700) - .5) * 4.4, 13 + R(i + 900) * 30]);   // the street behind the hearse full of people
    const cardG = new THREE.PlaneGeometry(1.2, 1.2); cardG.translate(0, .6, 0);
    const crowd = new THREE.InstancedMesh(cardG, new THREE.MeshStandardMaterial({ map: mt, transparent: true, alphaTest: .5, side: THREE.DoubleSide, roughness: .9 }), spots.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    spots.forEach(([x, y], i) => { const h = .92 + R(i + 300) * .2; m4.compose(B2T([x, y, .1]), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), (R(i + 500) - .5) * .3), sc.set(R(i + 400) > .5 ? h : -h, h, 1)); crowd.setMatrixAt(i, m4); });
    crowd.name = 'mourners'; crowd.castShadow = true; scene.add(crowd);
    extra.hearse = [0, hy, 1.4];
  }
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === pl.name));
  let shown = null;
  return { anchors: { board: [-1.9, 3.05, 1.75], bay: [0, 60, 2], ...extra }, update(f) {
    let k = 'none'; for (const [a, v] of film.orders || []) if (f >= a) k = v; if (k !== shown && !pl.funeral) { drawBoard(k); shown = k; }
    for (const fl of scene.userData.flags || []) fl.wave(f / 30); fly.update(f); } };
}
