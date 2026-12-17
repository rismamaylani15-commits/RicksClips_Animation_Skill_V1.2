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
  box('table_top', 'wood', 1.9, .9, .07, [.5, 1.45, .7], wood); for (const x of [-.35, 1.35]) for (const y of [1.08, 1.82]) box('table_leg', 'wood', .07, .07, .7, [x, y, 0], wood);   /* a low work table: the hands and tools on it stay in view over its edge */
  box('board', 'wood', .55, .28, .04, [.5, 1.76, .77], relief('wood', '#c8a070', { seed: 33 }));
  const potM = ctx.relief('mud', '#a07a48', { seed: 34 }); for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), potM); p.scale.set(1.3, 1, .9); p.position.copy(B2T([1.0 + (i % 3) * .1, 1.45 + Math.floor(i / 3) * .1, .81])); p.name = 'potato'; p.castShadow = true; scene.add(p); }
  const knife = new THREE.Group(); knife.position.copy(B2T([.45, 1.66, .8])); knife.name = 'knife'; scene.add(knife);   // film key "chop": [[f0, f1]] the knife chops up and down
  { const bl = new THREE.Mesh(new THREE.BoxGeometry(.22, .006, .04), new THREE.MeshStandardMaterial({ color: '#d8dce0', metalness: .9, roughness: .2 })); bl.position.x = .05; const hd = new THREE.Mesh(new THREE.BoxGeometry(.1, .02, .03), ctx.toon('#3a2416')); hd.position.x = -.12; knife.add(bl, hd); bl.castShadow = hd.castShadow = true; }
  const sliceM = new THREE.MeshStandardMaterial({ color: '#f2dfa8', roughness: .5 }), slices = [];
  for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 1, 16), sliceM); s.rotation.x = Math.PI / 2; s.rotation.z = .4; s.position.copy(B2T([.62 + i * .035, 1.77, .795])); s.name = 'potato_slice'; scene.add(s); slices.push(s); }
  box('salt_box', 'wood', .14, .1, .12, [1.25, 1.3, .77], '#e8e2d2'); K.sign('sign_salt', [1.25, 1.245, .84], .12, .06, [['SALT', '#2a1a1f', 60]], { post: false, bg: '#e8e2d2' });
  // the pass shelf to the dining room, with a plate waiting (anchor "pass")
  box('pass_shelf', 'wood', 1.4, .4, .05, [2.7, Bk - .3, 1.1], wood); cyl('pass_plate', 'cloth', .13, .12, .02, [2.6, Bk - .3, 1.15], '#f6f4ee');
  const silver = new THREE.MeshStandardMaterial({ color: '#dcdfe4', metalness: .9, roughness: .25 }), fork = new THREE.Group(); fork.name = 'fork'; scene.add(fork);   // film key "fork_stab": frame - Crum's fork tries a paper-thin chip on the board and bounces off
  { const h = new THREE.Mesh(new THREE.BoxGeometry(.02, .006, .13), silver); h.position.z = .04; fork.add(h); for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(.003, .004, .05), silver); p.position.set(-.007 + i * .0047, 0, -.05); fork.add(p); } }
  const hard = new THREE.Mesh((() => { const g = new THREE.SphereGeometry(.045, 14, 8); g.scale(1, .14, 1); return g; })(), new THREE.MeshStandardMaterial({ color: '#e0a23a', roughness: .35, side: THREE.DoubleSide })); hard.position.copy(B2T([.45, 1.76, .8])); hard.name = 'hard_chip'; scene.add(hard);
  const pass = {}, fM = new THREE.MeshStandardMaterial({ color: '#e8b45a', roughness: .6 }), cM = new THREE.MeshStandardMaterial({ color: '#efc25e', roughness: .45, side: THREE.DoubleSide }), cG = new THREE.SphereGeometry(.03, 12, 6); cG.scale(1, .14, 1);
  for (const k of ['fries', 'chips']) { const g = new THREE.Group(); g.position.copy(B2T([2.6, Bk - .3, 1.18])); g.visible = false; scene.add(g); pass[k] = g;   // film key "pass": [[frame, 'fries' | 'chips' | 'none']]
    for (let i = 0; i < 14; i++) { const m = k === 'fries' ? new THREE.Mesh(new THREE.BoxGeometry(.025, .025, .1), fM) : new THREE.Mesh(cG, cM); m.position.set((i % 4 - 1.5) * .035, .01 + Math.floor(i / 7) * .015, (Math.floor(i / 4) - 1.5) * .03); m.rotation.set(i, k === 'fries' ? 0 : i * .7, i * .3); g.add(m); } }
  // frying: bubbles rise in the lard and chips float in it (film key "frying": [[f0, f1]])
  const fry = new THREE.Group(); fry.position.copy(B2T([-1.3, Bk - .65, 1.14])); scene.add(fry); fry.visible = false; const bubM = new THREE.MeshStandardMaterial({ color: '#fff0c0', roughness: .1, transparent: true, opacity: .75 }), bubs = [];
  for (let i = 0; i < 16; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.012 + (i % 3) * .006, 8, 6), bubM); fry.add(b); bubs.push(b); }
  for (let i = 0; i < 10; i++) { const c = new THREE.Mesh(cG, cM); const a = i * 2.3, r = .05 + (i % 4) * .04; c.position.set(Math.cos(a) * r, .012, Math.sin(a) * r); c.rotation.set(0, i, .1); fry.add(c); }
  // hanging copper pans on a rail, sacks and barrels of potatoes
  box('pan_rail', 'metal', 2.4, .03, .03, [.4, Bk - .06, 2.2], iron); for (let i = 0; i < 6; i++) { const r = .1 + (i % 3) * .03; cyl('pan', 'metal', r, r * .9, .06, [-.6 + i * .4, Bk - .12, 1.9 - r], copper).rotation.x = Math.PI / 2; }
  for (const [x, y] of [[-3.6, 1.4], [-3.2, .8], [3.7, 1.0]]) D.prop('sack', [x, y, 0], { seed: x * 3 });
  const keep = [...KEEP, [.5, 1.9, .6], [-1.4, 2.6, 1.0], [2.6, 2.9, .6], [1.6, .2, .8], [.5, -1.0, 1.0]];
  D.scatter({ area: [-4.4, -1.2, -2.6, 3.0], n: 9, kinds: ['barrel', 'crate', 'sack', 'basket', 'bucket', 'broom', 'jar', 'shelf', 'pot'], seed: 41, avoid: keep, gap: .6 });
  D.scatter({ area: [2.4, -1.2, 4.4, 2.6], n: 8, kinds: ['crate', 'barrel', 'basket', 'jar', 'bottles', 'stool', 'shelf', 'bucket'], seed: 42, avoid: keep, gap: .6 });
  D.scatter({ area: [-3.6, -6, 3.6, -4.2], n: 9, kinds: ['table', 'chair', 'crate', 'barrel', 'sack', 'basket', 'jar', 'pot', 'stool'], seed: 43, gap: 1.0 });
  D.scatter({ area: [-.3, 1.05, .05, 1.85], n: 3, z: .77, kinds: ['jar', 'bottles', 'jar'], seed: 44, gap: .2 });   /* small things at the table's left end only: the front stays clear for the board */
  D.wall({ from: [-4.6, Bk - .05], to: [-2.6, Bk - .05], z: 1.6, n: 3, kinds: ['frame', 'wall_clock', 'poster'], face: -1, seed: 45 });
  for (const x of [-3.0, 1.9]) { cyl('candle_stand', 'metal', .04, .06, .2, [x, Bk - .3, 1.15], copper); cyl('candle', 'cloth', .02, .02, .12, [x, Bk - .3, 1.35], '#f6efe0'); }
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === 'dapur'));
  return { anchors: { kettle: [-1.3, Bk - .65, 1.15], board: [.5, 1.76, .8], salt: [1.25, 1.3, .85], pass: [2.6, Bk - .3, 1.2] },
    update(f, t) { let st = 0; for (const [a, v] of film.slices || []) if (f >= a) st = v; const th = [.03, .012, .003][st];
      for (const s of slices) s.scale.set(1, th, 1); lard.material.emissiveIntensity = .25 + .1 * Math.sin(t * 9);
      let pk = 'none'; for (const [a, v] of film.pass || []) if (f >= a) pk = v; for (const [k, g] of Object.entries(pass)) g.visible = k === pk;
      const chop = (film.chop || []).some(([a, b]) => f >= a && f <= b); knife.position.copy(B2T([.45, 1.66, .8])); knife.rotation.z = 0; knife.visible = !(film.chop || []).some(([a, b]) => f >= a - 6 && f <= b + 6);   // while chopping the knife is in Crum's hand (held3d)
      fry.visible = (film.frying || []).some(([a, b]) => f >= a && f <= b);
      { const d = film.fork_stab == null ? -1 : f - film.fork_stab, on = d >= 0 && d <= 45, z = !on ? .96 : d < 12 ? 1.1 - .14 * (d / 12) : d < 16 ? .96 + .05 * Math.sin(Math.PI * (d - 12) / 4) : .975;   // lift, stab, bounce
        fork.position.copy(B2T([.95, 1.3, .8])); fork.rotation.set(0, 0, .6); fork.visible = !on; }   // while Crum tests the chip the fork is in his hand (held3d)
      if (fry.visible) bubs.forEach((b, i) => { const u = (t * 1.6 + i * .37) % 1, a = i * 2.1; b.position.set(Math.cos(a) * .17 * (.3 + (i % 5) * .15), .01 + .02 * u, Math.sin(a) * .17 * (.3 + (i % 5) * .15)); b.scale.setScalar(.5 + u); });
      fly.update(f); } };
}
