// The coast: German defence line on the cliffs at Calais (sandbags, concrete wall, wire, crates) looking out over the Channel;
// far out at sea the landing fleet (anchor "fleet") for "Normandia". Outdoors: grass, sand, a sea plane, cloudy sky.
export function build(THREE, scene, film, ctx) {
  const { B2T, relief, toon } = ctx, D = ctx.dress, n = {};
  const add = (m, name, role, cast = true) => { n[name] = (n[name] || 0) + 1; m.name = n[name] > 1 ? `${name}_${String(n[name]).padStart(2, '0')}` : name; m.userData.role = role; m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m; };
  const box = (name, role, w, d, h, at, mat, rot = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof mat === 'string' ? toon(mat) : mat); m.position.copy(B2T([at[0], at[1], at[2] + h / 2])); m.rotation.y = rot; return add(m, name, role); };
  box('ground', 'ground', 120, 40, .2, [0, -8, -.2], relief('grass', '#7a9a5a', { seed: 2 }), 0);
  box('ground_cliff', 'ground', 120, 3, 6, [0, 13.5, -6.2], relief('concrete', '#b8ae98', { seed: 4 }));
  box('ground_beach', 'ground', 160, 30, .2, [0, 28, -6.4], relief('mud', '#d9c49a', { seed: 5 }));
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 400), toon('#3f7fa8')); sea.rotation.x = -Math.PI / 2; sea.position.copy(B2T([0, 240, -6.3])); add(sea, 'sea', 'water', false);
  if (ctx.sky && ctx.sky.on) ctx.sky.clouds({ kind: 'rain-overcast' });
  // the defence line: a long concrete wall, sandbag walls, wire on posts, an observation post
  box('wall_concrete', 'stone', 16, .5, 1.1, [0, 4.0, 0], relief('concrete', '#9a948a', { seed: 6 }));
  for (let i = 0; i < 26; i++) D.prop('sack', [-7.5 + i * .6, 3.4, i % 2 ? .45 : 0], { seed: 100 + i, rot: (i % 3) * .3 });
  for (let i = 0; i < 6; i++) D.prop('fence', [-9 + i * 1.9, 6.0, 0], { seed: 120 + i });
  box('post_roof', 'wood', 2.4, 2.0, .1, [5.6, 1.8, 2.2], relief('wood', '#6e4527', { seed: 7 })); for (const x of [4.6, 6.6]) for (const y of [1.0, 2.6]) box('post_pole', 'wood', .12, .12, 2.2, [x, y, 0], relief('wood', '#5a3a24', { seed: 8 }));
  // the landing fleet far out at sea: grey ships and small landing craft (only the silhouettes read)
  for (let i = 0; i < 14; i++) { const x = -60 + i * 9 + (i % 3) * 2, y = 70 + (i % 4) * 14, big = i % 3 === 0;
    box('fleet_hull', 'metal', big ? 7 : 2.2, big ? 1.6 : .9, big ? 1.4 : .6, [x, y, -6.3], '#6a7078'); if (big) box('fleet_tower', 'metal', 1.6, 1.0, 1.6, [x, y, -4.9], '#5a6068'); }
  // dressing around the soldiers: crates, barrels, ammunition boxes, a field kitchen, lanterns, buckets, logs, a sign, tyres
  const keep = [[0, .5, 2.4], [-1.6, .5, 1.1], [1.6, .5, 1.1], [0, -2.5, 2.3], [5.6, 1.8, 1.5]];
  D.scatter({ area: [-9, -1, -2.8, 3.0], n: 14, kinds: ['crate', 'barrel', 'boxes', 'bucket', 'logs', 'lantern', 'toolbox', 'planks', 'tire', 'sack', 'bin', 'cone', 'wheel', 'sign'], seed: 11, avoid: keep, gap: .9 });
  D.scatter({ area: [2.8, -1, 9, 3.0], n: 12, kinds: ['crate', 'barrel', 'boxes', 'stool', 'table', 'bench', 'lantern', 'bucket', 'logs', 'haybale', 'planks', 'sack'], seed: 12, avoid: keep, gap: .9 });
  D.scatter({ area: [-10, -8, 10, -4.5], n: 12, kinds: ['rock', 'bush', 'crate', 'barrel', 'logs', 'fence', 'tire', 'haybale', 'planks', 'bucket', 'rock', 'bush'], seed: 13, gap: 1.4 });
  return { anchors: { fleet: [0, 90, -5], wall: [0, 4, 1] } };
}
