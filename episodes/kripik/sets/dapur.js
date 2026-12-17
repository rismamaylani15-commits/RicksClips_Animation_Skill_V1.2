// The kitchen of Moon's Lake House, Saratoga Springs, 1853: brick walls, a stone floor, a black cast-iron range with the frying kettle of hot lard
// (anchor "kettle"), the work table with the cutting board, potatoes and the knife (anchor "board"), the slices on the board (film key "slices":
// [[frame, 0 thick | 1 thin | 2 paper-thin]]), the salt box (anchor "salt"), the pass shelf with a plate (anchor "pass"), hanging copper pans,
// sacks of potatoes. film keys: slices, fly.
import { makeRoom, KEEP } from './_room.js';
import { kit, makeFly } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const R = makeRoom(THREE, scene, ctx, { floor: ['stone', '#6e665c'], wall: ['brick', '#9a5a40'], trim: '#3a2416', outside: '#a8c8e0', shade: '#3a3a30', windowX: 3.0, w: 10 }), D = ctx.dress, { box, cyl, Bk } = R, K = kit(THREE, scene, ctx), { B2T, relief } = ctx;
  const wood = relief('wood', '#7a5434', { seed: 31 }), iron = new THREE.MeshStandardMaterial({ color: '#1c1c1e', metalness: .7, roughness: .55 }), copper = new THREE.MeshStandardMaterial({ color: '#c4703e', metalness: .9, roughness: .3 });
  // the range and the kettle of hot lard
  box('range', 'metal', 1.6, .8, .82, [-1.6, Bk - .55, 0], iron); box('range_top', 'metal', 1.7, .86, .05, [-1.6, Bk - .55, .82], iron);
  for (const x of [-2.1, -1.1]) box('range_door', 'metal', .5, .04, .36, [x, Bk - .97, .25], '#2a2a2c');
  cyl('flue_pipe', 'metal', .1, .1, 2.4, [-1.6, Bk - .3, .87], iron);
  cyl('kettle', 'metal', .26, .2, .3, [-1.3, Bk - .65, .87], iron); const lard = cyl('lard', 'glass', .245, .245, .02, [-1.3, Bk - .65, 1.14], new THREE.MeshStandardMaterial({ color: '#e8b45a', roughness: .15, emissive: '#6a3a10', emissiveIntensity: .25 }));
  cyl('flame', 'lantern', .18, .2, .04, [-1.9, Bk - .65, .87], new THREE.MeshBasicMaterial({ color: '#ff8a2a' }));   // the fire glow under the other hole
  // the work table, the board, potatoes, the knife and the slices (film key "slices")
  box('table_top', 'wood', 1.9, .9, .07, [.5, 1.25, .86], wood); for (const x of [-.35, 1.35]) for (const y of [.88, 1.62]) box('table_leg', 'wood', .07, .07, .86, [x, y, 0], wood);
  box('board', 'wood', .55, .36, .04, [.5, 1.15, .93], relief('wood', '#c8a070', { seed: 33 }));
  const potM = ctx.relief('mud', '#a07a48', { seed: 34 }); for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), potM); p.scale.set(1.3, 1, .9); p.position.copy(B2T([1.0 + (i % 3) * .1, 1.35 + Math.floor(i / 3) * .1, .97])); p.name = 'potato'; p.castShadow = true; scene.add(p); }
  box('knife_blade', 'metal', .22, .04, .006, [.4, 1.02, .95], new THREE.MeshStandardMaterial({ color: '#d8dce0', metalness: .9, roughness: .2 })); box('knife_handle', 'wood', .1, .03, .02, [.24, 1.02, .95], '#3a2416');
  const sliceM = new THREE.MeshStandardMaterial({ color: '#f2dfa8', roughness: .5 }), slices = [];
  for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 1, 16), sliceM); s.rotation.x = Math.PI / 2; s.rotation.z = .4; s.position.copy(B2T([.62 + i * .035, 1.16, .955])); s.name = 'potato_slice'; scene.add(s); slices.push(s); }
  box('salt_box', 'wood', .14, .1, .12, [1.25, 1.05, .93], '#e8e2d2'); K.sign('sign_salt', [1.25, .995, 1.0], .12, .06, [['SALT', '#2a1a1f', 60]], { post: false, bg: '#e8e2d2' });
  // the pass shelf to the dining room, with a plate waiting (anchor "pass")
  box('pass_shelf', 'wood', 1.4, .4, .05, [2.7, Bk - .3, 1.1], wood); cyl('pass_plate', 'cloth', .13, .12, .02, [2.6, Bk - .3, 1.15], '#f6f4ee');
  // hanging copper pans on a rail, sacks and barrels of potatoes
  box('pan_rail', 'metal', 2.4, .03, .03, [.4, Bk - .06, 2.2], iron); for (let i = 0; i < 6; i++) { const r = .1 + (i % 3) * .03; cyl('pan', 'metal', r, r * .9, .06, [-.6 + i * .4, Bk - .12, 1.9 - r], copper).rotation.x = Math.PI / 2; }
  for (const [x, y] of [[-3.6, 1.4], [-3.2, .8], [3.7, 1.0]]) D.prop('sack', [x, y, 0], { seed: x * 3 });
  const keep = [...KEEP, [.5, 1.9, .6], [-1.4, 2.6, 1.0], [2.6, 2.9, .6], [1.6, .2, .8], [.5, -1.0, 1.0]];
  D.scatter({ area: [-4.4, -1.2, -2.6, 3.0], n: 9, kinds: ['barrel', 'crate', 'sack', 'basket', 'bucket', 'broom', 'jar', 'shelf', 'pot'], seed: 41, avoid: keep, gap: .6 });
  D.scatter({ area: [2.4, -1.2, 4.4, 2.6], n: 8, kinds: ['crate', 'barrel', 'basket', 'jar', 'bottles', 'stool', 'shelf', 'bucket'], seed: 42, avoid: keep, gap: .6 });
  D.scatter({ area: [-3.6, -6, 3.6, -4.2], n: 9, kinds: ['table', 'chair', 'crate', 'barrel', 'sack', 'basket', 'jar', 'pot', 'stool'], seed: 43, gap: 1.0 });
  D.scatter({ area: [-.3, 1.3, 1.4, 1.65], n: 4, z: .93, kinds: ['jar', 'bottles', 'jar', 'bottles'], seed: 44, avoid: [[.5, 1.15, .4], [1.1, 1.4, .25], [1.25, 1.05, .15]], gap: .25 });
  D.wall({ from: [-4.6, Bk - .05], to: [-2.6, Bk - .05], z: 1.6, n: 3, kinds: ['frame', 'wall_clock', 'poster'], face: -1, seed: 45 });
  for (const x of [-3.0, 1.9]) { cyl('candle_stand', 'metal', .04, .06, .2, [x, Bk - .3, 1.15], copper); cyl('candle', 'cloth', .02, .02, .12, [x, Bk - .3, 1.35], '#f6efe0'); }
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === 'dapur'));
  return { anchors: { kettle: [-1.3, Bk - .65, 1.15], board: [.5, 1.15, .95], salt: [1.25, 1.05, 1.0], pass: [2.6, Bk - .3, 1.2] },
    update(f, t) { let st = 0; for (const [a, v] of film.slices || []) if (f >= a) st = v; const th = [.03, .012, .003][st];
      for (const s of slices) s.scale.set(1, th, 1); lard.material.emissiveIntensity = .25 + .1 * Math.sin(t * 9); fly.update(f); } };
}
