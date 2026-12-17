// The dining room of Moon's Lake House, 1853: red wallpaper, dark wainscot, a parquet floor, a chandelier of candles, tables in white cloth.
// The fussy diner's table (anchor "plate") carries the plate whose food changes with the story (film key "plate": [[frame, 'fries' | 'thin' |
// 'chips' | 'empty']]), a fork (anchor "fork"), a glass and a salt cellar. film keys: plate, fly.
import { makeRoom, KEEP } from './_room.js';
import { kit, makeFly } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['parquet', '#5a3a24'], wall: ['wallpaper', '#7a2a30'], trim: '#2a1610', outside: '#9cc4e4', shade: '#d8b060', windowX: -3.0, w: 10, ceiling: '#efe6d4' }), D = ctx.dress, { box, cyl, Bk, H } = R, K = kit(THREE, scene, ctx), { B2T, relief } = ctx;
  const wood = relief('wood', '#4a2a1a', { seed: 51 }), cloth = new THREE.MeshStandardMaterial({ color: '#e6ddcc', roughness: .95 }), gold = new THREE.MeshStandardMaterial({ color: '#d8b050', metalness: .9, roughness: .3 }), silver = new THREE.MeshStandardMaterial({ color: '#dcdfe4', metalness: .9, roughness: .25 });
  box('wainscot', 'wood', 10, .06, 1.0, [0, Bk - .03, 0], wood);
  // the chandelier: a brass ring of candles over the diner's table
  cyl('chandelier_rod', 'metal', .015, .015, .7, [.4, 1.2, H - .7], gold); const ring = new THREE.Mesh(new THREE.TorusGeometry(.45, .025, 8, 32), gold); ring.rotation.x = Math.PI / 2; ring.position.copy(B2T([.4, 1.2, H - .72])); ring.name = 'chandelier_ring'; scene.add(ring);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = .4 + .45 * Math.cos(a), y = 1.2 + .45 * Math.sin(a); cyl('candle', 'cloth', .018, .018, .12, [x, y, H - .72], '#f6efe0'); }
  // the diner's table, its plate and the food (film key "plate")
  const table = (x, y, seed) => { cyl('dining_table', 'wood', .42, .42, .04, [x, y, .74], cloth); cyl('table_cloth', 'cloth', .43, .47, .7, [x, y, .04], cloth); cyl('table_foot', 'wood', .3, .3, .04, [x, y, 0], wood); };
  table(.4, 1.1, 1); cyl('plate', 'cloth', .16, .13, .025, [.4, .85, .78], '#ffffff'); cyl('plate_rim', 'cloth', .165, .165, .006, [.4, .85, .803], '#3a5aa0');
  box('fork', 'metal', .02, .17, .006, [.62, .82, .78], silver); box('knife', 'metal', .02, .18, .006, [.18, .82, .78], silver);
  cyl('glass', 'glass', .035, .03, .12, [.7, 1.1, .78], new THREE.MeshPhysicalMaterial({ color: '#e8f0f4', transmission: .8, roughness: .05, transparent: true, opacity: .5 })); cyl('salt_cellar', 'metal', .03, .025, .05, [.15, 1.15, .78], silver);
  const food = new THREE.Group(); food.position.copy(B2T([.4, .85, .81])); scene.add(food);
  const friesM = new THREE.MeshStandardMaterial({ color: '#e8b45a', roughness: .6 }), chipM = new THREE.MeshStandardMaterial({ color: '#efc25e', roughness: .45, side: THREE.DoubleSide });
  const mk = (kind) => { const g = new THREE.Group(); g.name = 'food_' + kind;
    if (kind === 'fries' || kind === 'thin') { const w = kind === 'fries' ? .03 : .015; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .11, w), friesM); m.position.set((i % 4 - 1.5) * .04, .01 + Math.floor(i / 4) * w, (Math.floor(i / 4) - 1) * .035); m.rotation.y = (i * 1.3) % .8 - .4; m.rotation.z = Math.PI / 2; g.add(m); } }
    else if (kind === 'chips') { const geo = new THREE.SphereGeometry(.035, 14, 8); geo.scale(1, .14, 1); for (let i = 0; i < 22; i++) { const m = new THREE.Mesh(geo, chipM); const a = i * 2.4, r = .025 + (i % 5) * .02; m.position.set(Math.cos(a) * r, .008 + (i % 4) * .008, Math.sin(a) * r); m.rotation.set(i * .7, i, i * .4); g.add(m); }
      for (let i = 0; i < 30; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.004, 4, 3), new THREE.MeshStandardMaterial({ color: '#ffffff' })); s.position.set(Math.cos(i * 1.7) * .08, .03, Math.sin(i * 2.3) * .08); g.add(s); } }   // salt grains
    g.visible = false; food.add(g); return g; };
  const F = { fries: mk('fries'), thin: mk('thin'), chips: mk('chips'), empty: mk('empty') };
  // the rest of the room: more set tables, chairs, palms, frames, a sideboard
  for (const [x, y] of [[-2.6, 1.8], [2.9, 1.9]]) { table(x, y, 2); for (const s of [-1, 1]) D.prop('chair', [x + s * .75, y, 0], { rot: s * Math.PI / 2, seed: x + s }); cyl('plate', 'cloth', .14, .11, .02, [x, y - .2, .78], '#ffffff'); }
  D.prop('chair', [.4, 1.75, 0], { rot: Math.PI, seed: 5 });
  box('sideboard', 'wood', 1.6, .5, .9, [-.9, Bk - .3, 0], wood); for (let i = 0; i < 4; i++) cyl('decanter', 'glass', .05, .04, .22, [-1.5 + i * .4, Bk - .3, .9], new THREE.MeshPhysicalMaterial({ color: ['#a84a2a', '#d8c070', '#6a2a3a', '#e8f0f4'][i], transmission: .6, roughness: .05, transparent: true, opacity: .7 }));
  K.sign('sign_hall', [1.6, Bk - .08, 2.4], 1.8, .42, [["MOON'S LAKE HOUSE", '#e8c870', 44]], { post: false, bg: '#2a1610' });
  // the menu board on an easel by the wall: the new star dish appears on it (film key "menu_at": frame)
  box('easel_leg', 'wood', .05, .05, 1.6, [-1.75, 2.25, 0], wood); box('easel_leg', 'wood', .05, .05, 1.6, [-1.05, 2.25, 0], wood);
  const menuOld = K.sign('menu_board', [-1.4, 2.15, .95], .9, 1.1, [['MENU', '#f2e6c8', 70], ['Oysters', '#e8dcc0', 34], ['Roast Duck', '#e8dcc0', 34], ['Fried Potatoes', '#e8dcc0', 34]], { post: false, bg: '#1e2a22' });
  const menuNew = K.sign('menu_board_new', [-1.4, 2.13, .95], .9, 1.1, [['MENU', '#f2e6c8', 70], ['Oysters', '#e8dcc0', 34], ['Roast Duck', '#e8dcc0', 34], ['SARATOGA', '#ffd23f', 50], ['CHIPS!', '#ffd23f', 58]], { post: false, bg: '#1e2a22' });
  const keep = [...KEEP, [.4, 1.1, .9], [.4, -1.0, 1.2], [-1.2, .5, .7], [1.6, .4, .7]];
  D.scatter({ area: [-4.4, -1.4, -2.2, 3.0], n: 8, kinds: ['plant', 'chair', 'flowerpot', 'stool', 'frame', 'lantern', 'basket', 'bottles'], seed: 61, avoid: keep, gap: .7 });
  D.scatter({ area: [2.2, -1.4, 4.4, 3.0], n: 8, kinds: ['plant', 'chair', 'flowerpot', 'stool', 'lantern', 'bottles', 'jar', 'rug'], seed: 62, avoid: keep, gap: .7 });
  D.scatter({ area: [-3.6, -6, 3.6, -4.2], n: 9, kinds: ['table', 'chair', 'plant', 'flowerpot', 'chair', 'lantern', 'stool', 'rug', 'jar'], seed: 63, gap: 1.0 });
  D.wall({ from: [-4.6, Bk - .05], to: [-2.2, Bk - .05], z: 1.8, n: 3, kinds: ['frame', 'wall_clock', 'frame'], face: -1, seed: 64 });
  D.wall({ from: [2.4, Bk - .05], to: [4.6, Bk - .05], z: 1.7, n: 2, kinds: ['frame', 'frame'], face: -1, seed: 65 });
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === 'ruang_makan'));
  return { anchors: { plate: [.4, .85, .82], fork: [.62, .82, .8], chandelier: [.4, 1.2, H - .7] },
    update(f) { const ma = film.menu_at ?? 1e9; menuOld.visible = f < ma; menuNew.visible = f >= ma;
      let k = 'fries'; for (const [a, v] of film.plate || []) if (f >= a) k = v; for (const [n, g] of Object.entries(F)) g.visible = n === k; fly.update(f); } };
}
