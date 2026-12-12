// DEMO SET: a railway platform. Simple toon set for the storyboard / animatic stage (no textures, no final look).
// A set module exports build(THREE, scene, film, ctx) and may return { update(f, t), anchors: { name: [x, y, z] | f => [x, y, z] } }.
// Coordinates are the plan's: metres, Z up, Y away from the opening camera. ctx.B2T converts, ctx.toon(colour) is the shared toon material.
// Every mesh gets a NAME and a ROLE (ground, wood, metal, cloth, glass, stone, brick, plaster, roof, water, foliage, lamp), or an exact
// library material with { mat: 'wood_grain' }. --export-lock writes both into the .glb, so the Blender look pass knows what each surface is.
export function build(THREE, scene, film, ctx) {
  const { B2T, toon } = ctx, n = {};
  const add = (m, name, role, o = {}) => { n[name] = (n[name] || 0) + 1; m.name = n[name] > 1 ? `${name}_${String(n[name]).padStart(2, '0')}` : name; m.userData.role = role; if (o.mat) m.userData.mat = o.mat; m.castShadow = o.cast ?? true; m.receiveShadow = true; (o.parent || scene).add(m); return m; };
  const box = (name, role, w, d, h, at, col, o = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(col)); m.position.copy(B2T([at[0], at[1], at[2] + h / 2])); if (o.rot) m.rotation.y = o.rot; return add(m, name, role, o); };
  const cyl = (name, role, r, h, at, col, o = {}) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg ?? 16), toon(col)); m.position.copy(B2T([at[0], at[1], at[2] + h / 2])); return add(m, name, role, o); };
  const flat = (name, role, geo, col, at, o = {}) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col })); if (at) m.position.copy(at); return add(m, name, role, { cast: false, ...o }); };
  // ground far below, platform slab (top at z = 0), yellow safety line, track bed, rails, sleepers
  box('ground_far', 'ground', 400, 400, .2, [0, 100, -1.3], '#9aa58a', { cast: false, mat: 'turf' });
  box('platform_slab', 'stone', 120, 14, 1.1, [0, -4.2, -1.1], '#cfc6b4', { cast: false, mat: 'cobble' });
  box('platform_safety_line', 'stone', 120, .22, .012, [0, 2.2, 0], '#e9c53a', { cast: false, mat: 'matte' }); box('platform_edge', 'stone', 120, .5, .1, [0, 2.6, -.1], '#a79d8c', { cast: false });
  box('track_bed', 'ground', 120, 3.4, .25, [0, 4.4, -1.1], '#6f6a66', { cast: false, mat: 'gravel' });
  for (const y of [3.7, 5.1]) box('rail', 'metal', 120, .1, .14, [0, y, -.85], '#4a4a52', { mat: 'metal' });
  for (let x = -40; x <= 40; x += 1.1) box('sleeper', 'wood', .28, 2.2, .1, [x, 4.4, -.86], '#7a5a3e', { cast: false });
  // the train: a boxy engine and two carriages standing on the track
  const car = (x, len, col) => { box('carriage_body', 'metal', len, 2.3, 2.5, [x, 4.4, -.45], col); box('carriage_roof', 'metal', len + .1, 2.4, .25, [x, 4.4, 2.05], '#2c2f3a'); box('carriage_frame', 'metal', len, 2.34, .35, [x, 4.4, -.7], '#2a2a30');
    for (let k = -len / 2 + .9; k < len / 2 - .4; k += 1.5) box('carriage_window', 'glass', .9, .06, .8, [x + k, 3.22, .9], '#bfe3f2', { cast: false });
    for (const k of [-len / 2 + 1, len / 2 - 1]) for (const y of [3.5, 5.3]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .16, 16), toon('#22222a')); w.rotation.x = Math.PI / 2; w.position.copy(B2T([x + k, y, -.42])); add(w, 'wheel', 'metal', { mat: 'metal' }); } };
  car(-9.4, 8.6, '#a8323a'); car(-.2, 8.6, '#a8323a');
  box('engine_body', 'metal', 6.2, 2.3, 2.1, [8, 4.4, -.45], '#2f4f3f'); cyl('engine_boiler', 'metal', .95, 4.4, [9.6, 4.4, .55], '#2f4f3f').rotation.z = Math.PI / 2; cyl('engine_chimney', 'metal', .28, 1.0, [10.9, 4.4, 2.0], '#22222a'); box('engine_cab', 'metal', 2.2, 2.4, 1.3, [5.9, 4.4, 1.65], '#3b6350'); box('engine_window', 'glass', .9, .06, .7, [5.9, 3.2, 2.0], '#bfe3f2', { cast: false });
  // far side: a low wall, houses and trees so every sweep of the camera has a background
  box('far_wall', 'brick', 120, .3, 1.6, [0, 7.4, -1.1], '#b7ab98');
  const cols = ['#d9b08c', '#c9d6c2', '#e3c9a0', '#b9c4d6', '#d8a7a0'];
  for (let i = -9; i <= 9; i++) { const h = 4 + ((i * 7 + 13) % 5) * 1.3, x = i * 6.5 + ((i * 3) % 2); box('house', 'plaster', 5.2, 5, h, [x, 14 + (i % 3) * 2, -1.1], cols[(i + 9) % 5], { cast: false }); const roof = new THREE.Mesh(new THREE.ConeGeometry(4, 1.8, 4), toon('#8a4b3c')); roof.rotation.y = Math.PI / 4; roof.position.copy(B2T([x, 14 + (i % 3) * 2, h - .2])); add(roof, 'house_roof', 'roof', { cast: false }); }
  // trees behind the far wall. kit3d trees on (film.json "kit3d": {"trees": true}): real leafy trees that bend in the wind, 3D grass, one breeze
  const T3 = ctx.trees && ctx.trees.on, poles = []; for (let x = -59.5; x <= 60; x += 3.5) poles.push([x, 8.4, .3]);
  if (T3) {
    ctx.trees.wind({ strength: .9, dir: 15 });
    for (let i = -6; i <= 6; i++) ctx.trees.tree({ kind: i % 2 ? 'blossom' : 'olive', at: [i * 7.3 + 3, 9.5, -1.1], height: 4.2 + (i % 3) * .4, seed: 40 + i });
    for (let i = -8; i <= 8; i++) ctx.trees.tree({ kind: i % 3 ? 'oak' : 'cypress', at: [i * 7 + 1.5, 10.5, -1.1], height: 6.5 + (i * 5 % 3 + 3) % 3, seed: 70 + i });
    const trunks = [...Array(13)].map((_, i) => [(i - 6) * 7.3 + 3, 9.5, .5]).concat([...Array(17)].map((_, i) => [(i - 8) * 7 + 1.5, 10.5, .6]));
    ctx.trees.grass({ area: [-60, 6.15, 60, 7.25], z: -1.1, density: 380, height: .38, seed: 3 });              // the verge between the track bed and the far wall
    ctx.trees.grass({ area: [-60, 7.6, 60, 13], z: -1.1, density: 110, height: .5, seed: 4, avoid: [...poles, ...trunks] });   // the meadow behind the wall, round poles and trunks
    ctx.trees.grass({ area: [-30, 2.32, 30, 2.85], z: 0, density: 160, height: .22, clump: .85, color: '#5a7a3a', color2: '#a0a85a', seed: 5 });   // weeds in the platform edge, in front of the train: the grass the camera sees
  } else {
    for (let i = -6; i <= 6; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(1.5 + (i % 3) * .3, 10, 8), toon('#6f9a5a')); t.position.copy(B2T([i * 7.3 + 3, 9.5, 1.6])); add(t, 'tree_crown', 'foliage', { cast: false }); cyl('tree_trunk', 'wood', .16, 2.6, [i * 7.3 + 3, 9.5, -1.1], '#6a4a35'); }
    for (let i = -8; i <= 8; i++) { const x = i * 7 + 1.5, z = 3.5 + (i * 5 % 3 + 3) % 3; cyl('tall_tree_trunk', 'wood', .2, z, [x, 10.5, -1.1], '#6a4a35'); flat('tall_tree_crown', 'foliage', new THREE.SphereGeometry(2 + (i % 2) * .4, 12, 8), '#5f8a4e', B2T([x, 10.5, z + 1.2])); }
  }
  // platform dressing: lamps, benches, crates, a trunk, a sign. Kept off the camera arc and off the actors' marks.
  for (const x of [-7.5, -3.6, 4.6, 8.6]) { cyl('lamp_post', 'metal', .06, 3.2, [x, 1.7, 0], '#2b2d3a'); box('lamp_arm', 'metal', .5, .16, .05, [x, 1.5, 3.15], '#2b2d3a'); flat('lamp_globe', 'lamp', new THREE.SphereGeometry(.16, 12, 8), '#fff1c2', B2T([x, 1.3, 3.05])); }
  for (const x of [-5.4, 6.4]) { box('bench_seat', 'wood', 1.6, .45, .08, [x, 1.5, .42], '#7a5a3e'); box('bench_back', 'wood', 1.6, .08, .5, [x, 1.72, .5], '#7a5a3e'); for (const k of [-.7, .7]) box('bench_leg', 'metal', .08, .4, .42, [x + k, 1.5, 0], '#2b2d3a'); }
  box('crate', 'wood', .8, .6, .6, [3.3, 1.3, 0], '#b98a52', { rot: .3, mat: 'plywood' }); box('crate', 'wood', .6, .5, .5, [3.9, 1.0, 0], '#a87a45', { rot: -.2, mat: 'plywood' }); box('crate', 'wood', .55, .45, .45, [3.4, 1.3, .6], '#c79a62', { rot: .5, mat: 'plywood' });
  box('trunk', 'cloth', .9, .45, .5, [-3.3, 1.2, 0], '#5a3a2a', { rot: .15 }); cyl('milk_churn', 'metal', .3, .8, [-4.2, 1.9, 0], '#6d7b8a', { mat: 'metal' });
  cyl('sign_post', 'metal', .05, 2.5, [-6.6, 1.9, 0], '#2b2d3a'); box('sign_board', 'metal', 1.5, .06, .45, [-6.6, 1.88, 2.15], '#26356a');
  // BACKGROUND DENSITY (CB 2026-12-12: "latar tidak boleh kosong, usahakan ada lebih dari 60 benda"; check: render.mjs --bg-count). Close shots see the
  // carriage side, the platform behind the actors and a strip of town, so the detail goes there: in clusters, seeded, off the actors' marks.
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
  const inst = (name, role, geo, col, list) => { const m = new THREE.InstancedMesh(geo, toon(col), list.length), o = new THREE.Object3D(); list.forEach((p, i) => { o.position.copy(B2T(p.at)); o.rotation.set(0, p.rot || 0, 0); o.scale.setScalar(p.s || 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); return add(m, name, role, { cast: false }); };
  for (const [cx, len] of [[-9.4, 8.6], [-.2, 8.6]]) {                       // carriage side: frames, passengers, doors, steps, plates, vents, rivets
    for (let k = -len / 2 + .9; k < len / 2 - .4; k += 1.5) { box('carriage_window_frame', 'wood', 1.04, .02, .96, [cx + k, 3.245, .82], '#5a1c22', { cast: false }); if (rnd() < .7) { const hd = flat('passenger_head', 'cloth', new THREE.CircleGeometry(.15, 16), pick(['#f1d2b6', '#c99a74', '#8a5a3c']), B2T([cx + k + (rnd() - .5) * .4, 3.18, 1.0])); if (rnd() < .5) flat('passenger_hat', 'cloth', new THREE.PlaneGeometry(.3, .1), pick(['#2a2a30', '#5a3a2a', '#26356a']), null, { parent: hd }).position.set(0, .13, .002); } }
    for (const s of [-1, 1]) { const dx = cx + s * (len / 2 - .45); box('carriage_door', 'metal', .7, .05, 1.8, [dx, 3.21, -.3], '#8f2a32', { cast: false }); box('door_handle', 'metal', .04, .05, .22, [dx + .22 * s, 3.17, .5], '#d4b46a', { cast: false }); box('carriage_step', 'metal', .7, .3, .05, [dx, 3.05, -.62], '#2a2a30', { cast: false }); cyl('carriage_lamp', 'lamp', .07, .16, [dx - .5 * s, 3.18, 1.75], '#ffe6a0', { cast: false }); }
    box('carriage_plate', 'metal', .7, .04, .22, [cx, 3.2, 1.6], '#e9d9a8', { cast: false, mat: 'enamel' });
    for (let k = -3; k <= 3; k += 2) box('roof_vent', 'metal', .35, .35, .18, [cx + k, 4.4, 2.2], '#3a3d48');
    const rv = []; for (let k = -len / 2 + .2; k < len / 2; k += .45) for (const z of [-.05, 1.85]) rv.push({ at: [cx + k, 3.24, z] }); inst('carriage_rivet', 'metal', new THREE.SphereGeometry(.05, 6, 4), '#2a2a30', rv);
  }
  const lug = [];                                                           // platform behind the actors: luggage piles, sacks, barrels, a bin, tubs, pigeons
  for (const [x, y] of [[-2.2, 1.7], [2.6, 1.8], [-6.2, 1.2], [5.8, 1.1], [-9.6, 1.6], [9.8, 1.4]]) {
    for (let k = 0; k < 4; k++) box('suitcase', 'cloth', .55 + rnd() * .2, .22, .38, [x + (rnd() - .5) * .9, y + (rnd() - .5) * .4, 0], pick(['#6b3a2a', '#2f4a6a', '#8a6a3a', '#4a5a3a']), { rot: (rnd() - .5) * .8 });
    cyl('sack', 'cloth', .2, .5, [x + .7, y + .2, 0], '#c8b48a'); cyl('barrel', 'wood', .25, .65, [x - .7, y + .1, 0], '#7a5230');
  }
  for (const x of [-8.4, -1.2, 3.8, 7.4]) { cyl('flower_tub', 'wood', .3, .35, [x, 2.0, 0], '#5a3a2a'); flat('flowers', 'foliage', new THREE.SphereGeometry(.32, 10, 6), pick(['#d8506a', '#e8c040', '#c070d0']), B2T([x, 2.0, .5])); }
  cyl('bin', 'metal', .22, .7, [1.0, 2.0, 0], '#2f4f3f'); box('parcel_trolley', 'wood', 1.4, .7, .12, [-.9, 1.9, .3], '#7a5a3e'); for (const k of [-.55, .55]) cyl('trolley_wheel', 'metal', .14, .08, [-.9 + k, 1.9, 0], '#22222a', { r2: .14 });
  for (let k = 0; k < 8; k++) lug.push({ at: [(rnd() - .5) * 14, 1.2 + rnd() * .8, 0], rot: rnd() * 6 }); inst('pigeon', 'cloth', new THREE.SphereGeometry(.09, 8, 6).scale(1.4, 1, 1).translate(0, .09, 0), '#8a8f9a', lug);
  // beyond the train: telegraph poles with insulators, house windows, doors and chimneys, a wooded hill, birds
  for (let x = -59.5; x <= 60; x += 3.5) { cyl('telegraph_pole', 'wood', .1, 7, [x, 8.4, -1.1], '#5a4030'); box('pole_crossarm', 'wood', 1.4, .1, .1, [x, 8.4, 5.6], '#5a4030'); for (const k of [-.55, -.2, .2, .55]) cyl('insulator', 'glass', .04, .12, [x + k, 8.4, 5.66], '#9fd0c8'); }
  for (let i = -9; i <= 9; i++) { const h = 4 + ((i * 7 + 13) % 5) * 1.3, x = i * 6.5 + ((i * 3) % 2), fy = 14 + (i % 3) * 2 - 2.52;
    for (let fl = 0; fl < Math.floor((h - 1) / 1.6); fl++) for (const k of [-1.6, 0, 1.6]) { if (fl === 0 && k === 0) { box('house_door', 'wood', .9, .05, 1.8, [x, fy, -1.1], '#5a3a2a', { cast: false }); continue; } box('house_window', 'glass', .8, .05, .9, [x + k, fy, .1 + fl * 1.6], pick(['#bfe3f2', '#e8f0f4', '#f6e2a8']), { cast: false }); box('window_sill', 'stone', .95, .12, .06, [x + k, fy - .05, .05 + fl * 1.6], '#e8e0d0', { cast: false }); }
    box('chimney', 'brick', .5, .5, 1.2, [x + 1.2, 14 + (i % 3) * 2, h - .2], '#8a5040', { cast: false }); }
  const hm = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), toon('#7fa36a')); hm.scale.set(90, 12, 14); hm.position.copy(B2T([0, 34, -8])); add(hm, 'far_hill', 'ground', { cast: false });
  const hillZ = (x, y) => -8 + 12 * Math.sqrt(Math.max(0, 1 - (x / 90) ** 2 - ((y - 34) / 14) ** 2)) - .3;   // standing on the hill's surface
  const hill = []; for (let k = 0; k < 260; k++) { const x = (rnd() - .5) * 140, y = 22 + rnd() * 12; if (hillZ(x, y) > -1) hill.push({ at: [x, y, hillZ(x, y)], s: .8 + rnd() * .9 }); } inst('hill_tree', 'foliage', new THREE.ConeGeometry(1.1, 3.2, 8).translate(0, 1.6, 0), '#4f7a48', hill);
  const birds = []; for (let k = 0; k < 40; k++) birds.push({ at: [(rnd() - .5) * 60, 14 + rnd() * 20, 7 + rnd() * 7], rot: rnd() * 6 }); inst('bird', 'cloth', new THREE.ConeGeometry(.06, .3, 4).rotateZ(Math.PI / 2), '#4a4a55', birds);
  // the platform canopy behind the actors (fills the sky above the train in low shots): columns, brackets, roof, hanging lamps, a sign, bunting
  box('canopy_roof', 'roof', 60, 1.6, .18, [0, 2.6, 4.25], '#3b4a5a', { cast: false }); box('canopy_valance', 'wood', 60, .05, .35, [0, 1.8, 3.95], '#e8e0d0', { cast: false });
  for (let x = -28; x <= 28; x += 4) { cyl('canopy_column', 'metal', .08, 4.25, [x, 2.45, 0], '#2b2d3a'); cyl('column_base', 'metal', .14, .3, [x, 2.45, 0], '#2b2d3a'); box('canopy_bracket', 'metal', .08, .9, .08, [x, 2.1, 3.85], '#2b2d3a'); cyl('hanging_lamp', 'lamp', .12, .25, [x + 2, 2.2, 3.3], '#fff1c2', { cast: false }); cyl('lamp_rod', 'metal', .015, .7, [x + 2, 2.2, 3.55], '#2b2d3a', { cast: false }); }
  for (let x = -28; x <= 28; x += 4) { box('column_poster', 'cloth', .55, .03, .75, [x, 2.36, 1.3], pick(['#e8c070', '#d86a50', '#7ab0d0', '#e8e0d0']), { cast: false, mat: 'paper' }); cyl('hanging_basket', 'wood', .2, .18, [x, 2.32, 2.75], '#5a3a2a', { cast: false }); flat('basket_flowers', 'foliage', new THREE.SphereGeometry(.24, 10, 6), pick(['#d8506a', '#e8c040', '#c070d0']), B2T([x, 2.32, 2.95])); }
  { const lit = []; for (let k = 0; k < 70; k++) lit.push({ at: [(rnd() - .5) * 24, .6 + rnd() * 1.9, .006], rot: rnd() * 6, s: .8 + rnd() * .6 }); inst('platform_litter', 'cloth', new THREE.PlaneGeometry(.16, .11).rotateX(-Math.PI / 2), '#e6d8b8', lit); }
  box('station_sign', 'metal', 2.2, .06, .5, [-3, 2.3, 3.35], '#26356a', { cast: false, mat: 'enamel' }); box('station_sign_border', 'metal', 2.3, .05, .6, [-3, 2.33, 3.35], '#e8e0d0', { cast: false });
  const pen = [], penCol = ['#d8404a', '#e8c040', '#3a8ad8', '#f2f2f2', '#40a860'];
  const bunting = (x0, x1, y, z0, sag, gap) => { for (let x = x0 + gap / 2; x < x1; x += gap) { const u = (x - x0) / (x1 - x0); pen.push({ at: [x, y, z0 - sag * 4 * u * (1 - u)], c: penCol[pen.length % 5] }); } };
  for (let x = -28; x < 28; x += 4) bunting(x, x + 4, 2.4, 3.75, .35, .26);
  for (let x = -59.5; x < 60; x += 3.5) bunting(x, x + 3.5, 8.4, 5.5, .5, .25);
  { const m = new THREE.InstancedMesh(new THREE.ConeGeometry(.09, .22, 3).rotateX(Math.PI).translate(0, -.11, 0), new THREE.MeshToonMaterial({ color: '#ffffff' }), pen.length), o = new THREE.Object3D(), c = new THREE.Color();
    pen.forEach((p, i) => { o.position.copy(B2T(p.at)); o.rotation.set(0, i * .7, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(p.c)); }); add(m, 'bunting_flag', 'cloth', { cast: false }); }
  // the post clock (hero prop): two faces, hands that the film can stop
  const cp = (film.props && film.props.clock && film.props.clock.pos) || [1.5, .6, 0], hands = [];
  cyl('clock_post', 'metal', .09, 2.1, cp, '#2b2d3a'); cyl('clock_foot', 'metal', .16, .14, cp, '#2b2d3a'); box('clock_neck', 'metal', .34, .34, .12, [cp[0], cp[1], 2.02], '#2b2d3a');
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(.52, .52, .26, 28), toon('#2b2d3a')); drum.rotation.x = Math.PI / 2; drum.position.copy(B2T([cp[0], cp[1], 2.62])); add(drum, 'clock_drum', 'metal');
  for (const s of [-1, 1]) {
    const d = flat('clock_face', 'glass', new THREE.CircleGeometry(.45, 28), '#fbf6e8', B2T([cp[0], cp[1] + s * .135, 2.62]), { mat: 'clock_face' }); if (s > 0) d.rotation.y = Math.PI;
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, t = flat('clock_tick', 'metal', new THREE.PlaneGeometry(.03, k % 3 ? .06 : .11), '#2a1a1f', null, { parent: d, mat: 'ink_flat' }); t.position.set(Math.sin(a) * .37, Math.cos(a) * .37, .002); t.rotation.z = -a; }
    const hg = new THREE.PlaneGeometry(.045, .24); hg.translate(0, .1, 0); const hh = flat('clock_hand_hour', 'metal', hg, '#2a1a1f', null, { parent: d, mat: 'ink_flat' }); hh.position.z = .004; hh.rotation.z = -1.0;
    const mg = new THREE.PlaneGeometry(.03, .36); mg.translate(0, .16, 0); const mh = flat('clock_hand_minute', 'metal', mg, '#2a1a1f', null, { parent: d, mat: 'ink_flat' }); mh.position.z = .006; hands.push(mh);
  }
  return {
    anchors: { clock: [cp[0], cp[1], 2.62], train: [-.2, 3.2, 1.2] },
    update: (f, t) => { for (const m of hands) m.rotation.z = -t * .9; },      // something always moves in the set (secondary motion)
  };
}
