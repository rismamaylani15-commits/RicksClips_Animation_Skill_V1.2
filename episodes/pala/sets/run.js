// Run, the tiny nutmeg island in the Banda Sea, 1600s, as a Maluku beach village (CB 2026-12-17: "latar pedesaan di pantai dengan rumah panggung khas
// maluku"): white sand, stilt houses with sago-thatch roofs on the shore and over the water on a jetty, outrigger canoes, coconut palms, a nutmeg
// grove, the English outpost with the St George flag (anchor "flag"), cannons on the wall, sacks and drying racks of nutmeg (anchor "sacks"), the merchant's scale
// where nutmeg outweighs gold (anchor "scale"), Dutch East Indiamen besieging the island (anchor "ships"), and Courthope's grave
// (anchor "grave"). film keys: run_flag [[frame, 'en'|'nl'|'hidden']], scale_tip (frame), grave (frame), today (frame: ships and
// flag gone, the island quiet), fly.
import { kit, makeFly } from './_kit.js';
export function build(THREE, scene, film, ctx) {
  const { relief, B2T, toon } = ctx, D = ctx.dress, K = kit(THREE, scene, ctx), { box, cyl, sign } = K;
  box('ground', 'ground', 120, 60, .2, [0, 8, -.2], relief('sand', '#eadcb4', { seed: 2 }));
  for (const [x0, x1] of [[-17, -2.6], [6.4, 17]]) box('ground_grass', 'ground', x1 - x0, 11, .03, [(x0 + x1) / 2, 8.5, 0], relief('grass', '#86a04e', { seed: 3 }));   // the village yards: grass under the houses and the grove
  box('ground_path', 'ground', 1.6, 12, .04, [0, 9, 0], relief('sand', '#d8c49a', { seed: 4 }));
  if (ctx.sky && ctx.sky.on) ctx.sky.clouds({ kind: 'clear-day' });
  scene.userData.seaY = 22;   // the far world lays the open sea from here (horizon.mjs)
  // the village: stilt houses on the yards, more on posts out over the water with a plank jetty from the beach
  [[[-8, 6.5, 0], .15], [[-12.6, 5.8, 0], .3], [[-10.2, 11.2, 0], .05], [[-15.2, 9.4, 0], .35], [[8.6, 6.6, 0], -.15], [[12.6, 6, 0], -.3], [[10.6, 11.4, 0], -.05], [[15.4, 10, 0], -.35]]
    .forEach(([at, rot], i) => K.stiltHouse('rumah_panggung', at, { rot, seed: i + 1, w: 4 + (i % 3) * .4, wall: ['#b89a6a', '#a8885a', '#c4a676', '#9a7a52'][i % 4] }));
  [[[-11, 26, 0], .1], [[-5.6, 27.5, 0], -.1], [[9.6, 26.5, 0], .15], [[14.4, 25, 0], -.2]].forEach(([at, rot], i) => K.stiltHouse('rumah_air', at, { rot, seed: 20 + i, h: 2.6, w: 4.2 }));
  const plank = relief('wood', '#8a6a46', { seed: 21 });
  for (const [x, y0, y1] of [[-8.4, 19, 25], [12, 19, 24]]) { box('jetty_deck', 'wood', 1.4, y1 - y0, .1, [x, (y0 + y1) / 2, 1.1], plank); for (let y = y0; y <= y1; y += 1.5) for (const sd of [-.6, .6]) cyl('jetty_post', 'wood', .07, .08, 1.3, [x + sd, y, -.2], relief('bark', '#5a4232', { seed: 22 }), 8); }
  // the nutmeg grove beside the path (real tree shapes, yellow fruits and red mace among the leaves), coconut palms along the shore
  const fruit = new THREE.MeshStandardMaterial({ color: '#e8c25a', roughness: .5 }), mace = toon('#c8302a');
  [[-4.2, 4.8], [-3.0, 8.4], [-5.4, 10.6], [-6.2, 3.4], [5.8, 4.4], [6.4, 9.6]].forEach(([x, y], i) => { D.prop('tree', [x, y, 0], { seed: 300 + i });
    for (let k = 0; k < 10; k++) { const a = k * 2.4 + i, r = .8 + (k % 3) * .25, f = new THREE.Mesh(new THREE.SphereGeometry(.065, 10, 8), k % 4 ? fruit : mace); f.position.copy(B2T([x + Math.cos(a) * r, y + Math.sin(a) * r * .8, 2.2 + (k % 4) * .35])); f.name = 'nutmeg_fruit'; scene.add(f); } });
  for (const [x, y, s, l] of [[-9.5, 17, 1, .35], [-4.6, 18.4, 1.1, .25], [6.2, 17.6, 1, -.3], [11.4, 18.2, 1.1, -.25], [-14, 16.4, .9, .3], [15.6, 16.2, 1, -.3], [-1.8, 15.6, .9, .2], [3.6, 16.4, .95, -.2]]) K.palm([x, y, 0], s, l);
  // the outrigger canoes pulled up on the sand, one out on the water
  K.canoe('perahu', [-3.4, 19.4, 0], .25); K.canoe('perahu', [4.8, 19.8, 0], -.35, '#8a5a32'); K.canoe('perahu', [8.6, 20.6, 0], .5, '#6a4a2a'); K.canoe('perahu', [1.2, 27, -.15], .1);
  // the English outpost: a short palisade behind the cannon platform, two cannons, the flag pole (anchor "flag")
  const logs = relief('bark', '#6a4a30', { seed: 12 });
  for (let i = 0; i < 9; i++) cyl('palisade_log', 'wood', .18, .2, 2.4 + (i % 3) * .15, [2.4 + i * .45, 4.8, 0], logs, 10);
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
  const ships = [K.ship('ship_voc', [-7, 36, -.3], 1.3, 'nl', .3), K.ship('ship_voc', [3, 38, -.3], 1.5, 'nl', -.2), K.ship('ship_voc', [12, 35, -.3], 1.2, 'nl', .5), K.ship('ship_voc', [-16, 40, -.3], 1.4, 'nl', -.4)];
  const grave = new THREE.Group(); grave.name = 'grave_courthope'; grave.position.copy(B2T([3.2, 1.6, 0])); scene.add(grave);
  const mound = new THREE.Mesh(new THREE.SphereGeometry(.6, 16, 8, 0, 6.3, 0, 1.4), relief('mud', '#8a7050', { seed: 17 })); mound.scale.set(1.4, .35, .7); grave.add(mound);
  const cross = relief('wood', '#7a5a3a', { seed: 18 }); for (const [w, h, y] of [[.08, 1.0, .5], [.5, .08, .75]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(w, h, .06), cross); c.position.set(-.6, y, 0); c.castShadow = true; grave.add(c); }
  const hat = new THREE.Mesh(new THREE.ConeGeometry(.2, .12, 3), toon('#1d1a20')); hat.position.set(-.6, 1.05, 0); grave.add(hat);
  // dressing: village life in the yards and on the beach (baskets, jars, drying fish racks are crates and planks, firewood, nets on poles)
  const keep = [[0, .4, 1.8], [-1.3, .8, 1.0], [1.6, 2.2, .6], [0, -2.6, 2.4], [3.2, 1.6, .9], [-0.2, -1.6, 1.2]];
  D.scatter({ area: [-8, -1.5, -2.6, 3.8], n: 12, kinds: ['basket', 'jar', 'pot', 'sack', 'barrel', 'crate', 'logs', 'bucket', 'broom', 'planks', 'stool', 'bush'], seed: 31, avoid: keep, gap: .8 });
  D.scatter({ area: [2.2, -1.5, 8, 3.0], n: 10, kinds: ['basket', 'jar', 'barrel', 'crate', 'sack', 'logs', 'bucket', 'rock', 'bush', 'planks'], seed: 32, avoid: keep, gap: .8 });
  D.scatter({ area: [-14, -8, 14, -4.5], n: 14, kinds: ['rock', 'bush', 'rock', 'logs', 'basket', 'crate', 'bush', 'rock', 'barrel', 'planks', 'bush', 'rock', 'sack', 'jar'], seed: 33, gap: 1.4 });
  D.scatter({ area: [-14, 16, 14, 21.5], n: 14, kinds: ['rock', 'logs', 'basket', 'barrel', 'rock', 'planks', 'rock', 'logs', 'sack', 'rock', 'basket', 'jar', 'crate', 'bucket'], seed: 34, gap: 1.6 });
  D.scatter({ area: [-16, 3, -7, 14], n: 10, kinds: ['basket', 'jar', 'pot', 'logs', 'bush', 'bucket', 'stool', 'planks', 'barrel', 'broom'], seed: 35, gap: 1.2 });
  D.scatter({ area: [7, 3, 16, 14], n: 10, kinds: ['basket', 'jar', 'pot', 'logs', 'bush', 'bucket', 'stool', 'planks', 'barrel', 'sack'], seed: 36, gap: 1.2 });
  for (const [x, y] of [[-6.4, 15.4], [9.4, 15.2]]) { for (const sd of [-1, 1]) cyl('net_pole', 'wood', .04, .05, 1.8, [x + sd * 1.1, y, 0], logs, 8); const net = box('fishing_net', 'cloth', 2.2, .04, 1.1, [x, y, .6], new THREE.MeshStandardMaterial({ color: '#6a7a6a', roughness: .9, transparent: true, opacity: .75 })); }
  const fly = makeFly(THREE, scene, ctx, (film.fly || []).filter(b => b.place === 'run'));
  const at = (k, f) => { let s = null; for (const [a, v] of film[k] || []) if (f >= a) s = v; return s; };
  return {
    anchors: { flag: [1.6, 2.2, 2.8], scale: [-1.3, .8, 1.6], sacks: [-2.8, 2.0, .6], ships: [3, 34, 3], grave: [3.2, 1.6, .6], trees: [-5.5, 5.5, 2.2], village: [-8, 6.5, 2.5] },
    update(f, t) {
      const fs = at('run_flag', f) || 'en', today = film.today != null && f >= film.today; F.group.visible = fs !== 'hidden' && !today; if (fs !== 'hidden') F.show(fs); F.wave(t);
      const tip = film.scale_tip != null ? Math.min(1, Math.max(0, (f - film.scale_tip) / 8)) : 0, e = tip < 1 ? 1 - Math.pow(1 - tip, 3) * Math.cos(tip * 9) : 1;
      beam.rotation.z = -.32 * e; pL.rotation.z = .32 * e; pR.rotation.z = .32 * e;
      for (const s of ships) { s.visible = !today; s.position.y = -.3 * .01 + Math.sin(t * .8 + s.position.x) * .05 - .3; s.rotation.z = Math.sin(t * .6 + s.position.x) * .03; }
      grave.visible = film.grave != null && f >= film.grave; fly.update(f);
    },
  };
}
