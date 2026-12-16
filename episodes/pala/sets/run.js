// Run, the tiny nutmeg island in the Banda Sea, 1600s: white sand, nutmeg groves and palms, the English stockade with the
// St George flag (anchor "flag"), cannons on the wall, sacks and drying racks of nutmeg (anchor "sacks"), the merchant's scale
// where nutmeg outweighs gold (anchor "scale"), Dutch East Indiamen besieging the island (anchor "ships"), and Courthope's grave
// (anchor "grave"). film keys: run_flag [[frame, 'en'|'nl'|'hidden']], scale_tip (frame), grave (frame), today (frame: ships and
// flag gone, the island quiet), fly.
import { kit, makeFly } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const { relief, B2T, toon } = ctx, D = ctx.dress, K = kit(THREE, scene, ctx), { box, cyl, sign } = K;
  box('ground', 'ground', 120, 60, .2, [0, 8, -.2], relief('mud', '#e6d6a8', { seed: 2 }));
  box('ground_grass', 'ground', 40, 8, .04, [0, 9, 0], relief('grass', '#7a9a4a', { seed: 3 }));
  box('ground_path', 'ground', 1.8, 10, .03, [0, 4, 0], relief('mud', '#c8b48a', { seed: 4 }));
  if (ctx.sky && ctx.sky.on) ctx.sky.clouds({ kind: 'clear-day' });
  // the groves: nutmeg trees behind and beside the yard, palms by the shore
  const trees = [[-5.5, 5.5], [-8, 7.5], [-3.6, 9], [5.8, 6], [8.4, 8], [3.4, 10.5], [-10.5, 4], [10.8, 4.6], [-6.8, 12], [7, 12.5], [-12, 9.5], [12.5, 10]];
  trees.forEach(([x, y], i) => K.nutmegTree([x, y, 0], .9 + (i % 3) * .15, i + 1));
  for (const [x, y, s, l] of [[-9, 1.5, 1, .35], [9.5, 2, 1.1, -.3], [-13, 6, .9, .25], [13.5, 7, 1, -.25], [-4.5, 14, 1.1, .2], [4.8, 15, 1, -.2]]) K.palm([x, y, 0], s, l);
  // the English stockade: a log palisade behind the yard, a gate, two cannons on a platform, the flag pole (anchor "flag")
  const logs = relief('bark', '#6a4a30', { seed: 12 });
  for (let i = 0; i < 34; i++) { const x = -8.25 + i * .5; if (x > -2.6 && x < 5.2) continue; /* open to the sea in the middle: the fleet stays in view */ cyl('palisade_log', 'wood', .2, .22, 2.6 + (i % 3) * .15, [x, 4.6, 0], logs, 10); }
  box('platform', 'wood', 3.2, 1.4, .6, [3.6, 3.6, 0], relief('wood', '#7a5a3a', { seed: 13 }));
  for (const x of [2.8, 4.4]) { const c = cyl('cannon_barrel', 'metal', .1, .14, 1.0, [x, 3.4, .85], '#2f3238'); c.rotation.x = Math.PI / 2.2; cyl('cannon_wheel', 'wood', .2, .2, .06, [x - .18, 3.4, .6], '#5a3a24').rotation.z = Math.PI / 2; }
  for (let i = 0; i < 5; i++) cyl('cannonball', 'metal', .07, .07, .12, [5.2 + (i % 2) * .15, 3.2 + (i > 2 ? .15 : 0), .6], '#2a2a2e', 10);
  const F = K.flag('flag_run', [1.6, 2.2, 0], { kind: 'en', pole: 3.6 });
  // nutmeg harvest (anchor "sacks"): sacks, an open crate full of nutmegs, a drying rack with red mace
  for (let i = 0; i < 9; i++) D.prop('sack', [-3.2 + (i % 3) * .5, 1.8 + Math.floor(i / 3) * .4, Math.floor(i / 3) * .25], { seed: 400 + i, rot: i * .5 });
  box('crate_open', 'wood', .9, .6, .45, [-2.0, .9, 0], relief('wood', '#8a6a42', { seed: 14 }));
  const nm = ctx.relief('bark', '#6a4528', { seed: 41 }); for (let i = 0; i < 26; i++) { const n = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), nm); n.position.copy(B2T([-2.35 + (i % 7) * .11, .7 + Math.floor(i / 7) * .12, .47])); n.name = 'nutmeg_heap'; scene.add(n); }
  box('rack_frame', 'wood', 1.8, .6, .06, [-4.6, 2.6, .8], relief('wood', '#7a5a3a', { seed: 15 })); for (const x of [-5.4, -3.8]) box('rack_leg', 'wood', .08, .08, .8, [x, 2.6, 0], logs);
  for (let i = 0; i < 18; i++) cyl('mace_strip', 'cloth', .035, .035, .03, [-5.3 + (i % 9) * .19, 2.45 + Math.floor(i / 9) * .25, .87], '#c8302a', 8);
  // the scale (anchor "scale"): a beam on a post, gold coins on one pan, nutmegs on the other; it tips to the nutmeg side
  box('scale_table', 'wood', 1.4, .8, .8, [-1.3, .8, 0], relief('wood', '#6e4527', { seed: 16 })); cyl('scale_post', 'metal', .03, .04, .9, [-1.3, .8, .8], '#8a6a3a');
  const gold = new THREE.MeshStandardMaterial({ color: '#e0b43a', metalness: .9, roughness: .3 }), beam = new THREE.Group(); beam.position.copy(B2T([-1.3, .8, 1.7])); beam.name = 'scale_beam'; scene.add(beam);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.1, .03, .03), gold); beam.add(bar);
  const pan = (dx, fill) => { const p = new THREE.Group(); p.position.set(dx, -.3, 0); const d = new THREE.Mesh(new THREE.CylinderGeometry(.16, .12, .04, 16), gold); p.add(d);
    for (let i = 0; i < 7; i++) { const it = new THREE.Mesh(fill === 'gold' ? new THREE.CylinderGeometry(.04, .04, .012, 14) : new THREE.SphereGeometry(.045, 10, 8), fill === 'gold' ? gold : nm); it.position.set(Math.cos(i) * .07 * (i ? 1 : 0), .04 + (fill === 'gold' ? i * .012 : (i > 3 ? .06 : .02)), Math.sin(i) * .07 * (i ? 1 : 0)); p.add(it); }
    for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .3, 4), gold); c.position.set(s * .1, .15, 0); p.add(c); } beam.add(p); return p; };
  const pL = pan(-.5, 'gold'), pR = pan(.5, 'nutmeg');
  sign('sign_price', [-1.3, .38, .3], .8, .32, [['PALA > EMAS', '#c0392b', 70]], { post: false });
  // the Dutch fleet offshore (anchor "ships"), the shoreline and the grave of Courthope (anchor "grave")
  box('shore_sand', 'ground', 120, 6, .03, [0, 19, 0], relief('mud', '#efe2bc', { seed: 5 }));
  const sea = box('sea_water', 'water', 400, 300, .05, [0, 172, 0], new THREE.MeshStandardMaterial({ color: '#2f8aa8', roughness: .12, metalness: .3 })); sea.castShadow = false;   // the sea from the shore to the horizon
  const ships = [K.ship('ship_voc', [-7, 30, -.3], 1.3, 'nl', .3), K.ship('ship_voc', [3, 34, -.3], 1.5, 'nl', -.2), K.ship('ship_voc', [11, 28, -.3], 1.2, 'nl', .5), K.ship('ship_voc', [-15, 36, -.3], 1.4, 'nl', -.4)];
  const grave = new THREE.Group(); grave.name = 'grave_courthope'; grave.position.copy(B2T([3.2, 1.6, 0])); scene.add(grave);
  const mound = new THREE.Mesh(new THREE.SphereGeometry(.6, 16, 8, 0, 6.3, 0, 1.4), relief('mud', '#8a7050', { seed: 17 })); mound.scale.set(1.4, .35, .7); grave.add(mound);
  const cross = relief('wood', '#7a5a3a', { seed: 18 }); for (const [w, h, y] of [[.08, 1.0, .5], [.5, .08, .75]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(w, h, .06), cross); c.position.set(-.6, y, 0); c.castShadow = true; grave.add(c); }
  const hat = new THREE.Mesh(new THREE.ConeGeometry(.2, .12, 3), toon('#1d1a20')); hat.position.set(-.6, 1.05, 0); grave.add(hat);
  // dressing: barrels, crates, baskets, ropes, rocks and bushes in the yard and along the shore
  const keep = [[0, .4, 1.8], [-1.3, .8, 1.0], [1.6, 2.2, .6], [0, -2.6, 2.4], [3.2, 1.6, .9]];
  D.scatter({ area: [-8, -1.5, -2.6, 3.8], n: 12, kinds: ['barrel', 'crate', 'basket', 'sack', 'bucket', 'logs', 'jar', 'pot', 'planks', 'stool', 'broom', 'boxes'], seed: 31, avoid: keep, gap: .8 });
  D.scatter({ area: [2.2, -1.5, 8, 3.0], n: 10, kinds: ['barrel', 'crate', 'sack', 'basket', 'bucket', 'logs', 'jar', 'rock', 'bush', 'planks'], seed: 32, avoid: keep, gap: .8 });
  D.scatter({ area: [-14, -8, 14, -4.5], n: 14, kinds: ['rock', 'bush', 'rock', 'logs', 'basket', 'crate', 'bush', 'rock', 'barrel', 'planks', 'bush', 'rock', 'sack', 'jar'], seed: 33, gap: 1.4 });
  D.scatter({ area: [-14, 16, 14, 21], n: 12, kinds: ['rock', 'logs', 'barrel', 'crate', 'rock', 'bush', 'planks', 'basket', 'rock', 'logs', 'sack', 'rock'], seed: 34, gap: 1.6 });
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === 'run'));
  const at = (k, f) => { let s = null; for (const [a, v] of film[k] || []) if (f >= a) s = v; return s; };
  return {
    anchors: { flag: [1.6, 2.2, 2.8], scale: [-1.3, .8, 1.6], sacks: [-2.8, 2.0, .6], ships: [3, 34, 3], grave: [3.2, 1.6, .6], trees: [-5.5, 5.5, 2.2] },
    update(f, t) {
      const fs = at('run_flag', f) || 'en', today = film.today != null && f >= film.today; F.group.visible = fs !== 'hidden' && !today; if (fs !== 'hidden') F.show(fs); F.wave(t);
      const tip = film.scale_tip != null ? Math.min(1, Math.max(0, (f - film.scale_tip) / 8)) : 0, e = tip < 1 ? 1 - Math.pow(1 - tip, 3) * Math.cos(tip * 9) : 1;
      beam.rotation.z = -.32 * e; pL.rotation.z = .32 * e; pR.rotation.z = .32 * e;
      for (const s of ships) { s.visible = !today; s.position.y = -.3 * .01 + Math.sin(t * .8 + s.position.x) * .05 - .3; s.rotation.z = Math.sin(t * .6 + s.position.x) * .03; }
      grave.visible = film.grave != null && f >= film.grave; fly.update(f);
    },
  };
}
