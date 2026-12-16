// Nieuw Amsterdam on the tip of Manhattan, 1660s: a cobbled street of Dutch brick houses with stepped gables, a windmill with
// turning sails (anchor "mill"), the wooden fort wall with its flag pole (anchor "flag", Dutch until the English take it),
// a canal edge, barrels and fur bales of the trading post (anchor "post"). film keys: ams_flag [[frame, 'nl'|'en']], fly.
import { kit, makeFly } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const { relief, B2T, toon } = ctx, D = ctx.dress, K = kit(THREE, scene, ctx), { box, cyl, sign } = K;
  box('ground', 'ground', 120, 60, .2, [0, 10, -.2], relief('grass', '#7a8a4a', { seed: 2 }));
  box('ground_street', 'ground', 40, 6, .04, [0, 1.6, 0], relief('cobble', '#8a7a68', { seed: 3 }));
  if (ctx.sky && ctx.sky.on) ctx.sky.clouds({ kind: 'clear-day' });
  // the houses: brick fronts with stepped gables, white window frames, shutters, a door each
  const cols = ['#9a4a34', '#b8624a', '#7a3a2a', '#a8705a', '#8a5240', '#b05a40'];
  const house = (x, w, h, i) => { const br = relief('brick', cols[i % cols.length], { seed: 20 + i }), wh = toon('#f2ece0'), y = 5.2;
    box('house_wall', 'plaster', w, 3, h, [x, y, 0], br);
    for (let k = 0; k < 4; k++) box('house_gable', 'plaster', w * (1 - k * .22), 3, .45, [x, y, h + k * .45], br);
    box('house_door', 'wood', .8, .06, 1.9, [x, y - 1.53, 0], relief('wood', '#2f4a3a', { seed: 30 + i }));
    for (const dx of [-w / 4, w / 4]) for (const z of [h * .35, h * .7]) { if (z < 1.9 && Math.abs(dx) < .6) continue;
      box('house_window', 'glass', .55, .06, .7, [x + dx, y - 1.53, z], '#6a8aa0'); box('house_window_frame', 'wood', .65, .04, .08, [x + dx, y - 1.55, z + .7], wh); box('house_shutter', 'wood', .2, .05, .7, [x + dx - .4, y - 1.55, z], relief('wood', '#2f5a3a', { seed: 40 + i })); } };
  [[-9, 3, 5.5], [-5.8, 2.8, 6.4], [-2.8, 2.6, 5.2], [3.0, 2.8, 6.0], [6.0, 2.6, 5.4], [9.0, 3, 6.6]].forEach(([x, w, h], i) => house(x, w, h, i));
  // the windmill (anchor "mill") on the hill behind, its sails turn
  cyl('mill_tower', 'wood', 1.0, 1.5, 6, [-4, 16, 0], relief('wood', '#8a6a4a', { seed: 50 }), 8); cyl('mill_cap', 'wood', .2, 1.2, 1.2, [-4, 16, 6], relief('wood', '#5a3a24', { seed: 51 }), 8);
  const sails = new THREE.Group(); sails.position.copy(B2T([-4, 14.6, 6.1])); sails.name = 'mill_sails'; scene.add(sails);
  for (let i = 0; i < 4; i++) { const arm = new THREE.Mesh(new THREE.BoxGeometry(.25, 4.2, .05), toon('#f2ead6')); arm.position.set(0, 2.1, 0); const g = new THREE.Group(); g.rotation.z = i * Math.PI / 2; g.add(arm); sails.add(g); }
  // the fort wall at the end of the street and its flag (anchor "flag")
  const logs = relief('bark', '#6a4a30', { seed: 60 });
  for (let i = 0; i < 26; i++) cyl('fort_log', 'wood', .2, .22, 2.4 + (i % 2) * .2, [-6.2 + i * .5, 11, 0], logs, 10);
  const F = K.flag('flag_fort', [1.8, 2.3, 0], { kind: 'nl', pole: 3.6 });
  // the trading post (anchor "post"): fur bales, barrels of beaver pelts, a counting table with coins, a sign
  box('post_table', 'wood', 1.3, .7, .8, [-1.6, 1.4, 0], relief('wood', '#6e4527', { seed: 61 }));
  for (let i = 0; i < 8; i++) cyl('coin_stack', 'metal', .03, .03, .01 + (i % 3) * .02, [-2.0 + (i % 4) * .2, 1.3 + Math.floor(i / 4) * .2, .8], new THREE.MeshStandardMaterial({ color: '#e0b43a', metalness: .9, roughness: .3 }));
  for (let i = 0; i < 5; i++) box('fur_bale', 'cloth', .6, .45, .35, [-4.2 + (i % 3) * .65, 2.4, Math.floor(i / 3) * .35], relief('carpet', '#6a4a2a', { seed: 62 + i }));
  sign('sign_ams', [0, 3.4, 2.4], 2.2, .55, [['NIEUW AMSTERDAM', '#1f3f8a', 58]], { post: false });
  // the canal edge with a moored boat in front of the houses on the right
  box('canal_water', 'water', 8, 1.6, .05, [6.5, 2.9, 0], new THREE.MeshStandardMaterial({ color: '#3a6a7a', roughness: .1, metalness: .3 }));
  box('boat', 'wood', 2.4, .8, .4, [6.4, 2.9, .05], relief('wood', '#7a5a3a', { seed: 70 }));
  const keep = [[0, .4, 1.8], [-1.6, 1.4, 1.0], [1.8, 2.3, .6], [0, -2.6, 2.4]];
  D.scatter({ area: [-9, -1.2, -2.6, 3.2], n: 12, kinds: ['barrel', 'crate', 'sack', 'basket', 'bucket', 'logs', 'bench', 'lantern', 'jar', 'planks', 'broom', 'wheel'], seed: 71, avoid: keep, gap: .8 });
  D.scatter({ area: [2.6, -1.2, 9, 2.0], n: 10, kinds: ['barrel', 'crate', 'sack', 'basket', 'bucket', 'lantern', 'bench', 'logs', 'planks', 'pot'], seed: 72, avoid: keep, gap: .8 });
  D.scatter({ area: [-14, -8, 14, -4.5], n: 12, kinds: ['rock', 'bush', 'fence', 'logs', 'haybale', 'barrel', 'bush', 'rock', 'crate', 'wheel', 'bush', 'rock'], seed: 73, gap: 1.4 });
  for (let i = 0; i < 8; i++) D.prop('fence', [-14 + i * 1.9, 8.5, 0], { seed: 80 + i });
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === 'amsterdam'));
  const at = (k, f) => { let s = null; for (const [a, v] of film[k] || []) if (f >= a) s = v; return s; };
  return {
    anchors: { flag: [1.8, 2.3, 2.9], mill: [-4, 16, 5], post: [-1.6, 1.4, 1.0], street: [0, 1.6, 1] },
    update(f, t) { F.show(at('ams_flag', f) || 'nl'); F.wave(t); sails.rotation.z = -t * .6; fly.update(f); },
  };
}
