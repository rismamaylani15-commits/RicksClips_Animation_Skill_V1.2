// Leonard's wheat farm in Western Australia, later "Hutt River Province": a golden wheat field to the horizon, the farmhouse,
// two silos, the tractor, the rotting sacks of unsold wheat, the flag pole (anchor "flag"), the province's border booth with
// its sign and passport desk (anchor "booth"), a toy cannon for the "war", and the DIJUAL sign at the end (anchor "sale").
// film keys: flag [[frame, 'hidden'|'drop'|'up'|'down']] ('drop' = the hook: the pole slams in from above), sale (frame), fly.
import { kit, makeFly } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const { relief, B2T, toon } = ctx, D = ctx.dress, K = kit(THREE, scene, ctx), { box, cyl, sign } = K;
  box('ground', 'ground', 140, 60, .2, [0, 10, -.2], relief('grass', '#a89a4a', { seed: 2 }));
  box('ground_road', 'ground', 2.4, 60, .02, [-4.2, 10, 0], relief('mud', '#b89a6a', { seed: 3 }));
  box('ground_yard', 'ground', 9, 5, .02, [0, 0.6, 0], relief('mud', '#c2a676', { seed: 4 }));
  if (ctx.sky && ctx.sky.on) ctx.sky.clouds({ kind: 'clear-day' });
  // the wheat: rows of golden stalk blocks to the horizon (dark gaps between rows), ears on the near rows
  const wheat = relief('grass', '#e0b84a', { seed: 5 });
  for (let r = 0; r < 22; r++) { const y = 4 + r * 1.6, hgt = .9 + (r % 3) * .05; box('wheat_row', 'cloth', 60, 1.1, hgt, [6, y, 0], wheat); }
  for (let i = 0; i < 40; i++) cyl('wheat_ear', 'cloth', .02, .01, .14, [-6 + i * .55, 3.5 + (i % 3) * .1, .9], '#d8a63a', 5);
  // the farmhouse: weatherboard walls, a red tin roof, a porch, windows, a water tank on a stand
  const boards = relief('wood', '#e8e0cc', { seed: 6 }), tin = relief('metalsheet', '#b0473a', { seed: 7 });
  box('house_wall', 'wood', 6, 4, 2.8, [-8, 6, 0], boards); const roof = box('house_roof', 'metal', 6.8, 4.8, .2, [-8, 6, 2.8], tin);
  box('house_roof_ridge', 'metal', 6.8, .4, .6, [-8, 6, 3.0], tin);
  for (const x of [-9.6, -6.4]) box('house_window', 'glass', .9, .06, .9, [x, 3.98, 1.0], '#7fa8c8');
  box('house_door', 'wood', .9, .06, 2.0, [-8, 3.98, 0], relief('wood', '#7a4a2a', { seed: 8 }));
  box('house_porch', 'wood', 6.4, 1.4, .12, [-8, 3.3, 0], relief('parquet', '#9a7a52', { seed: 9 })); for (const x of [-10.8, -8, -5.2]) box('house_post', 'wood', .1, .1, 2.6, [x, 2.7, 0], boards);
  cyl('water_tank', 'metal', .8, .8, 1.6, [-11.6, 7.5, 1.6], relief('metalsheet', '#9aa4a8', { seed: 10 })); for (const x of [-12.2, -11]) box('tank_leg', 'wood', .1, .1, 1.6, [x, 7.5, 0], boards);
  // silos and a shed
  for (const [x, s] of [[9, 0], [11.2, 1]]) { cyl('silo', 'metal', 1.1, 1.1, 6, [x, 9, 0], relief('metalsheet', '#c8ccc8', { seed: 11 + s })); cyl('silo_cap', 'metal', 1.15, .2, 1.0, [x, 9, 6], relief('metalsheet', '#b8bcb8', { seed: 13 + s })); }
  box('shed', 'metal', 4, 3, 2.6, [7, 13, 0], relief('metalsheet', '#8a9aa0', { seed: 15 }));
  // the tractor: red body, big rear wheels, exhaust
  box('tractor_body', 'metal', 1.6, .8, .7, [-3.4, 3.2, .5], '#c0392b'); box('tractor_seat', 'metal', .4, .4, .5, [-3.9, 3.2, 1.0], '#2a2a2e');
  for (const s of [-1, 1]) { const w = cyl('tractor_wheel', 'rubber', .5, .5, .3, [-4.0, 3.2 + s * .55, .0], '#2a2a2e'); w.rotation.x = Math.PI / 2; w.position.copy(B2T([-4.0, 3.2 + s * .55, .5])); }
  for (const s of [-1, 1]) { const w = cyl('tractor_wheel', 'rubber', .28, .28, .2, [-2.8, 3.2 + s * .5, 0], '#2a2a2e'); w.rotation.x = Math.PI / 2; w.position.copy(B2T([-2.8, 3.2 + s * .5, .28])); }
  cyl('tractor_exhaust', 'metal', .04, .04, .6, [-2.9, 3.2, 1.2], '#3a3d44');
  // the unsold wheat rotting in sacks (anchor "rot"): a heap of dark, split sacks with grey mould
  for (let i = 0; i < 14; i++) D.prop('sack', [-2.4 + (i % 5) * .45, 1.1 + Math.floor(i / 5) * .35, Math.floor(i / 5) * .28], { seed: 300 + i, rot: (i % 4) * .4 });
  for (let i = 0; i < 9; i++) cyl('rot_mould', 'cloth', .1, .14, .05, [-2.4 + (i % 4) * .5, 1.0 + (i % 3) * .3, .55 + (i % 2) * .1], '#6a6a52', 8);
  // the flag pole of the new province (anchor "flag")
  const F = K.flag('flag_hutt', [1.4, 1.3, 0]);
  // the border booth: a tin hut with the province sign, a desk with the passport stamp, coins and stamps on show
  box('booth_wall', 'metal', 1.8, 1.4, 2.2, [4.8, 1.8, 0], relief('metalsheet', '#d8d0b8', { seed: 16 })); box('booth_roof', 'metal', 2.2, 1.8, .1, [4.8, 1.8, 2.2], tin);
  box('booth_desk', 'wood', 1.6, .6, .9, [4.6, .7, 0], relief('wood', '#8a5a36', { seed: 17 }));
  box('stamp_handle', 'wood', .06, .06, .12, [4.3, .7, .9], '#5a3a24'); box('stamp_base', 'rubber', .14, .1, .04, [4.3, .7, .9], '#c0392b');
  box('passport', 'cloth', .14, .2, .02, [4.7, .62, .9], '#1f4fa0'); for (let i = 0; i < 6; i++) cyl('coin_show', 'metal', .03, .03, .006, [4.95 + (i % 3) * .07, .8 + Math.floor(i / 3) * .07, .9], new THREE.MeshStandardMaterial({ color: '#e8c547', metalness: .9, roughness: .3 }));
  sign('sign_province', [4.8, 1.08, 2.35], 2.2, .55, [['PROVINSI HUTT RIVER', '#1f4fa0', 58]], { post: false });
  sign('sign_border', [6.6, 1.9, .7], .9, .45, [['PERBATASAN', '#c0392b', 64], ['TUNJUKKAN PASPOR', '#2a1a1f', 40]]);
  // the "war": a small cannon on wheels with a cannonball pile (anchor "cannon")
  cyl('cannon_barrel', 'metal', .1, .14, .9, [2.8, .2, .35], '#3a3d44').rotation.z = Math.PI / 2.6; for (const s of [-1, 1]) cyl('cannon_wheel', 'wood', .22, .22, .06, [2.8 + s * .2, .2, .0], '#6e4527').rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) cyl('cannonball', 'metal', .06, .06, .1, [3.3 + (i % 2) * .12, .1 + (i > 1 ? .1 : 0), 0], '#2a2a2e', 10);
  // the end: the DIJUAL board on the fence (anchor "sale")
  const sale = sign('sign_sale', [-1.6, .2, .6], 1.0, .6, [['DIJUAL', '#c0392b', 120], ['UNTUK BAYAR PAJAK', '#2a1a1f', 34]]); sale.visible = false;
  // dressing: fences, hay, crates, tools, a dog bowl, buckets, a mailbox, rocks and bushes along the road
  const keep = [[0, .4, 1.6], [1.4, 1.3, .5], [4.6, .7, 1.2], [0, -2.6, 2.4], [-2.2, 1.2, 1.2]];
  for (let i = 0; i < 9; i++) D.prop('fence', [-14 + i * 1.9, 2.4, 0], { seed: 120 + i });
  D.scatter({ area: [-7.5, -1.5, -2.6, 2.2], n: 12, kinds: ['haybale', 'crate', 'barrel', 'bucket', 'toolbox', 'wheel', 'tire', 'planks', 'logs', 'sack', 'bin', 'basket'], seed: 21, avoid: keep, gap: .9 });
  D.scatter({ area: [6.2, -1.5, 12, 3.5], n: 12, kinds: ['haybale', 'crate', 'barrel', 'bench', 'lantern', 'bucket', 'logs', 'sack', 'boxes', 'tire', 'sign', 'wheel'], seed: 22, avoid: keep, gap: .9 });
  D.scatter({ area: [-14, -9, 14, -4.5], n: 14, kinds: ['rock', 'bush', 'haybale', 'fence', 'rock', 'bush', 'logs', 'crate', 'barrel', 'tire', 'bucket', 'rock', 'bush', 'planks'], seed: 23, gap: 1.4 });
  D.scatter({ area: [-14, 3, -9, 12], n: 8, kinds: ['bush', 'rock', 'logs', 'haybale', 'barrel', 'crate', 'bush', 'rock'], seed: 24, gap: 1.2 });
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === 'ladang'));
  const st = f => { let s = 'up'; for (const [at, v] of film.flag || []) if (f >= at) s = v; return s; }, drop0 = ((film.flag || []).find(x => x[1] === 'drop') || [0])[0];
  return {
    anchors: { flag: [1.4, 1.3, 2.6], booth: [4.6, .7, 1.0], rot: [-1.6, 1.3, .5], cannon: [2.8, .2, .5], sale: [-1.6, .2, 1.0], house: [-8, 6, 1.5] },
    update(f, t) {
      const s = st(f), g = F.group; g.visible = s !== 'hidden'; F.wave(t);
      g.position.copy(B2T([1.4, 1.3, s === 'drop' ? Math.max(0, 3 * (1 - (f - drop0) / 6)) : 0])); g.rotation.z = s === 'down' ? -Math.min(1.35, (f - ((film.flag || []).find(x => x[1] === 'down') || [f])[0]) / 10 * 1.35) : 0;
      sale.visible = film.sale != null && f >= film.sale; fly.update(f);
    },
  };
}
