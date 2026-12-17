// DRESSING KIT (2026-12-15, the skill owner: "Buat setiap latar tidak kosong, setidaknya ada 60 lebih benda" = no background may be empty,
// at least 60 things in every one). ctx.dress inside a set's build(): ready-made detailed props, each a Group marked userData.item = its kind,
// so film.js can count the things in a place (CB_RULES 11i, DRESSING GATE: 60 things, 15 kinds per place).
//   ctx.dress.prop(kind, [x, y, z], { rot, scale, color, seed })            one thing; returns its Group (already in the scene)
//   ctx.dress.scatter({ area: [x0, y0, x1, y1], n, kinds, z, seed, avoid: [[x, y, r], ...], gap })   n things spread over a floor area
//   ctx.dress.wall({ from: [x, y], to: [x, y], z, n, kinds, face: 1 | -1, seed })    things hung on a wall line (posters, frames, clocks, vents, pipes)
//   ctx.dress.kinds = every kind, ctx.dress.floorKinds, ctx.dress.wallKinds
// Plan coordinates as in every set: metres, Z up, Y away from the opening camera. Materials come from the kit (relief textures and PBR metal when kit3d is on,
// the toon colours when it is off), so one set file renders both ways. Every mesh gets a name and a role for the Blender lock.
import { broadTree, bush as orgBush, rock as orgRock, lumpGeo } from './organic.mjs';   // 2026-12-17: real tree, bush and rock shapes
export function makeDress(THREE, scene, B2T, toon, relief, pbr) {
  const R = s => { let a = (s >>> 0) || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const OM = { bark: c => M('bark', c), leaves: c => M('leaves', c), rock: c => M('rock', c) };
  const mats = new Map(), M = (kind, col) => { const k = kind + col; if (!mats.has(k)) mats.set(k, kind === 'metal' ? (pbr && pbr.on ? pbr.metal('iron', { color: col }) : toon(col)) : kind === 'flat' ? toon(col) : relief(kind, col)); return mats.get(k); };
  const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
  // part helpers: local three coords (Y up), sizes in metres
  const part = (g, name, role, geo, mat, x = 0, y = 0, z = 0, o = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz;
    m.name = g.userData.item + '_' + name; m.userData.role = role; m.castShadow = o.cast ?? true; m.receiveShadow = true; g.add(m); return m; };
  const box = (g, n, role, w, h, d, mat, x, y, z, o) => part(g, n, role, new THREE.BoxGeometry(w, h, d), mat, x, y + h / 2, z, o);
  const cyl = (g, n, role, r1, r2, h, mat, x, y, z, o = {}) => part(g, n, role, new THREE.CylinderGeometry(r1, r2, h, o.seg ?? 16), mat, x, y + h / 2, z, o);
  const ball = (g, n, role, r, mat, x, y, z, o = {}) => part(g, n, role, new THREE.SphereGeometry(r, o.seg ?? 12, 8), mat, x, y, z, o);
  const WOODS = ['#8a5a36', '#a8743f', '#6e4527', '#b98a52', '#7a5a3e'], CLOTH = ['#b5a27a', '#a0864f', '#c9b48a', '#8f7a52'], PAINT = ['#c0392b', '#2e6f9e', '#3f8f5a', '#d9a23a', '#6b4f8f', '#d8d2c4'];
  const K = {
    crate: (g, r) => { const w = M('wood', pick(r, WOODS)), s = .5 + r() * .3; box(g, 'box', 'wood', s, s, s, w, 0, 0, 0); for (const y of [.05, s - .09]) for (const z of [-1, 1]) box(g, 'slat', 'wood', s + .02, .07, .03, M('wood', '#5e3c22'), 0, y, z * s / 2); },
    barrel: (g, r) => { const h = .9 + r() * .2; cyl(g, 'staves', 'wood', .3, .27, h, M('wood', pick(r, WOODS)), 0, 0, 0, { seg: 20 }); for (const y of [.12, h / 2, h - .14]) cyl(g, 'hoop', 'metal', .315, .315, .05, M('metal', '#3a3a40'), 0, y - .025, 0, { seg: 20 }); },
    sack: (g, r) => { const c = M('flat', pick(r, CLOTH)); ball(g, 'body', 'cloth', .28, c, 0, .26, 0).scale.set(1, 1.15, .85); cyl(g, 'neck', 'cloth', .07, .12, .14, c, 0, .52, 0); },
    pot: (g, r) => { const c = M('mud', pick(r, ['#b4653c', '#9e5432', '#c47a4a'])); part(g, 'body', 'stone', new THREE.LatheGeometry([[0, 0], [.16, 0], [.24, .12], [.22, .3], [.13, .42], [.15, .48]].map(p => new THREE.Vector2(...p)), 18), c); },
    jar: (g, r) => { const c = M('flat', pick(r, ['#9fc6c0', '#c9b27a', '#8fb38a'])); cyl(g, 'body', 'glass', .1, .1, .24, c, 0, 0, 0); cyl(g, 'lid', 'metal', .105, .105, .04, M('metal', '#8a7a52'), 0, .24, 0); },
    bottles: (g, r) => { for (let i = 0; i < 3 + Math.floor(r() * 3); i++) { const c = M('flat', pick(r, ['#3f6b3a', '#6b3a22', '#2d4f6b', '#a8b8a0'])), x = (r() - .5) * .3, z = (r() - .5) * .2; cyl(g, 'bottle', 'glass', .045, .045, .22, c, x, 0, z); cyl(g, 'neck', 'glass', .018, .03, .1, c, x, .22, z); } },
    books: (g, r) => { let y = 0; for (let i = 0; i < 3 + Math.floor(r() * 4); i++) { const h = .04 + r() * .04; box(g, 'book', 'cloth', .22 + r() * .08, h, .16 + r() * .05, M('flat', pick(r, PAINT)), (r() - .5) * .04, y, 0, { ry: (r() - .5) * .4 }); y += h; } },
    chair: (g, r) => { const w = M('wood', pick(r, WOODS)); box(g, 'seat', 'wood', .45, .05, .45, w, 0, .43, 0); for (const x of [-.19, .19]) for (const z of [-.19, .19]) box(g, 'leg', 'wood', .04, .43, .04, w, x, 0, z); for (const x of [-.19, .19]) box(g, 'post', 'wood', .04, .5, .04, w, x, .48, -.19); for (const y of [.6, .75, .88]) box(g, 'rail', 'wood', .38, .05, .03, w, 0, y, -.19); },
    table: (g, r) => { const w = M('wood', pick(r, WOODS)), L = .9 + r() * .5; box(g, 'top', 'wood', L, .05, .7, w, 0, .72, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) box(g, 'leg', 'wood', .06, .72, .06, w, x * (L / 2 - .06), 0, z * .29); box(g, 'apron', 'wood', L - .1, .08, .6, w, 0, .64, 0); },
    stool: (g, r) => { const w = M('wood', pick(r, WOODS)); cyl(g, 'seat', 'wood', .18, .18, .05, w, 0, .45, 0); for (let i = 0; i < 3; i++) { const a = i * 2.09; box(g, 'leg', 'wood', .035, .46, .035, w, Math.cos(a) * .12, 0, Math.sin(a) * .12, { rz: Math.cos(a) * .12, rx: -Math.sin(a) * .12 }); } },
    shelf: (g, r) => { const w = M('wood', pick(r, WOODS)), H = 1.6; for (const x of [-.45, .45]) box(g, 'side', 'wood', .04, H, .3, w, x, 0, 0); for (const y of [.05, .5, 1.0, 1.55]) box(g, 'board', 'wood', .9, .03, .3, w, 0, y, 0);
      for (const y of [.08, .53, 1.03]) for (let i = 0; i < 4; i++) { const h = .18 + r() * .14; box(g, 'thing', r() > .5 ? 'cloth' : 'glass', .1 + r() * .08, h, .16, M('flat', pick(r, PAINT)), -.33 + i * .22, y, 0); } },
    lamp_post: (g, r) => { const m = M('metal', '#2b2d3a'); cyl(g, 'post', 'metal', .05, .07, 3.2, m, 0, 0, 0); cyl(g, 'foot', 'metal', .14, .16, .2, m, 0, 0, 0); box(g, 'arm', 'metal', .4, .05, .05, m, .18, 3.1, 0); part(g, 'globe', 'lamp', new THREE.SphereGeometry(.14, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff1c2' }), .36, 2.95, 0, { cast: false }); },
    lantern: (g, r) => { const m = M('metal', '#3a3530'); box(g, 'base', 'metal', .18, .03, .18, m, 0, 0, 0); box(g, 'glass', 'lamp', .14, .2, .14, new THREE.MeshBasicMaterial({ color: '#ffd98a' }), 0, .03, 0, { cast: false }); part(g, 'roof', 'metal', new THREE.ConeGeometry(.13, .1, 4), m, 0, .28, 0, { ry: Math.PI / 4 }); },
    bucket: (g, r) => { cyl(g, 'body', 'metal', .16, .12, .3, M('metal', pick(r, ['#7a8290', '#6a5a4a'])), 0, 0, 0, { seg: 18 }); part(g, 'handle', 'metal', new THREE.TorusGeometry(.15, .008, 6, 18, Math.PI), M('metal', '#3a3a40'), 0, .3, 0); },
    broom: (g, r) => { box(g, 'stick', 'wood', .03, 1.3, .03, M('wood', '#a8743f'), 0, .25, 0, { rz: .25 }); part(g, 'brush', 'cloth', new THREE.ConeGeometry(.12, .3, 10), M('flat', '#c9a75a'), -.05, .15, 0, { rz: .25 }); },
    rock: (g, r) => { g.add(orgRock(THREE, OM, { seed: r() * 999, r: .2 + r() * .5, col: pick(r, ['#8a8478', '#7a7268', '#9a948a']), name: 'stone' })); },
    // 2026-12-17 (CB: "Bentuk pohon dan semak jangan bulat"): organic.mjs shapes with the leaves, bark and rock surfaces
    bush: (g, r) => { g.add(orgBush(THREE, OM, { seed: r() * 999, w: .7 + r() * .5 })); },
    tree: (g, r) => { g.add(broadTree(THREE, OM, { seed: r() * 999, h: 2.8 + r() * 1.6 })); },
    flowerpot: (g, r) => { K.pot(g, r); const c = M('flat', '#4f7a3a'); for (let i = 0; i < 5; i++) { const x = (r() - .5) * .2, z = (r() - .5) * .2; box(g, 'stem', 'foliage', .015, .25, .015, c, x, .45, z); ball(g, 'flower', 'foliage', .05, M('flat', pick(r, ['#e05a6a', '#f2c230', '#f4f0e6', '#c06ad0'])), x, .72, z); } },
    plant: (g, r) => { cyl(g, 'pot', 'stone', .16, .12, .3, M('mud', '#9e5432'), 0, 0, 0); const c = M('flat', pick(r, ['#3f7a3a', '#4f8a44'])); for (let i = 0; i < 7; i++) { const a = i * .9, l = part(g, 'leaf', 'foliage', new THREE.ConeGeometry(.06, .55, 6), c, Math.cos(a) * .08, .55, Math.sin(a) * .08); l.rotation.set(Math.sin(a) * .5, 0, Math.cos(a) * .5); } },
    sign: (g, r) => { const m = M('metal', '#2b2d3a'); box(g, 'post', 'metal', .06, 1.8, .06, m, 0, 0, 0); box(g, 'board', 'wood', .9, .45, .05, M('wood', pick(r, WOODS)), 0, 1.4, 0); box(g, 'paint', 'cloth', .7, .12, .01, M('flat', pick(r, PAINT)), 0, 1.55, .03); },
    poster: (g, r) => { box(g, 'paper', 'cloth', .55, .75, .01, M('flat', pick(r, ['#e9dcc0', '#d9c9a0', '#f0e6d0'])), 0, 0, 0, { cast: false }); box(g, 'print', 'cloth', .42, .3, .012, M('flat', pick(r, PAINT)), 0, .35, 0, { cast: false }); box(g, 'title', 'cloth', .4, .08, .012, M('flat', '#2a2026'), 0, .12, 0, { cast: false }); },
    frame: (g, r) => { box(g, 'frame', 'wood', .5, .4, .03, M('wood', '#6e4527'), 0, 0, 0); box(g, 'picture', 'cloth', .42, .32, .035, M('flat', pick(r, ['#7aa0c0', '#c0a060', '#7aa07a'])), 0, .04, 0); },
    wall_clock: (g, r) => { cyl(g, 'rim', 'metal', .2, .2, .05, M('metal', '#3a3530'), 0, 0, 0, { rx: Math.PI / 2, seg: 24 }); cyl(g, 'face', 'glass', .17, .17, .055, M('flat', '#f4efe2'), 0, 0, 0, { rx: Math.PI / 2, seg: 24 }); box(g, 'hand', 'metal', .02, .12, .06, M('flat', '#2a2026'), 0, 0, 0); },
    curtain: (g, r) => { const c = M('flat', pick(r, ['#8f2f3a', '#2f5f7a', '#6a7a3a'])); for (let i = 0; i < 6; i++) cyl(g, 'fold', 'cloth', .06, .07, 1.6, c, -.3 + i * .12, 0, (i % 2) * .03); box(g, 'rod', 'metal', .8, .03, .03, M('metal', '#8a7a52'), 0, 1.6, 0); },
    rug: (g, r) => { box(g, 'rug', 'cloth', 1.6, .012, 1.0, M('flat', pick(r, ['#8f2f3a', '#3f4f7a', '#7a5a2a'])), 0, 0, 0, { cast: false }); box(g, 'border', 'cloth', 1.4, .014, .8, M('flat', '#d9b87a'), 0, 0, 0, { cast: false }); box(g, 'centre', 'cloth', 1.2, .016, .6, M('flat', pick(r, ['#5a1f2a', '#2a3456'])), 0, 0, 0, { cast: false }); },
    basket: (g, r) => { cyl(g, 'weave', 'wood', .22, .17, .26, M('wood', '#c49a5a'), 0, 0, 0, { seg: 14 }); for (let i = 0; i < 4; i++) ball(g, 'fruit', 'foliage', .07, M('flat', pick(r, ['#d94a3a', '#f2a230', '#8ab83a'])), (r() - .5) * .2, .28, (r() - .5) * .2); },
    boxes: (g, r) => { let y = 0; for (let i = 0; i < 2 + Math.floor(r() * 3); i++) { const s = .35 + r() * .25; box(g, 'carton', 'cloth', s, s * .8, s, M('flat', pick(r, ['#c49a6a', '#b38a5a', '#d4aa7a'])), (r() - .5) * .1, y, (r() - .5) * .1, { ry: (r() - .5) * .5 }); y += s * .8; } },
    pipe: (g, r) => { const m = M('metal', pick(r, ['#6a7480', '#7a5a4a'])); cyl(g, 'run', 'metal', .05, .05, 2.4, m, 0, 0, 0); for (const y of [.3, 1.2, 2.1]) cyl(g, 'clamp', 'metal', .065, .065, .05, M('metal', '#3a3a40'), 0, y, 0); },
    vent: (g, r) => { box(g, 'frame', 'metal', .5, .35, .04, M('metal', '#8a9098'), 0, 0, 0); for (let i = 0; i < 5; i++) box(g, 'louvre', 'metal', .44, .02, .05, M('metal', '#5a6068'), 0, .04 + i * .06, .01); },
    toolbox: (g, r) => { box(g, 'case', 'metal', .5, .22, .24, M('metal', pick(r, ['#b8302a', '#2e5f8e'])), 0, 0, 0); box(g, 'handle', 'metal', .3, .04, .04, M('metal', '#2a2a30'), 0, .26, 0); },
    wheel: (g, r) => { const w = M('wood', '#6e4527'); part(g, 'rim', 'wood', new THREE.TorusGeometry(.45, .04, 8, 24), w, 0, .45, 0); for (let i = 0; i < 6; i++) box(g, 'spoke', 'wood', .03, .82, .03, w, 0, .04, 0, { rz: i * Math.PI / 6 }).position.y = .45; cyl(g, 'hub', 'wood', .07, .07, .1, w, 0, .4, 0, { rx: Math.PI / 2 }); },
    fence: (g, r) => { const w = M('wood', pick(r, WOODS)); for (let i = 0; i < 5; i++) box(g, 'picket', 'wood', .08, 1.0 + (i % 2) * .05, .03, w, -.8 + i * .4, 0, 0); for (const y of [.3, .75]) box(g, 'rail', 'wood', 1.8, .07, .03, w, 0, y, -.03); },
    bench: (g, r) => { const w = M('wood', pick(r, WOODS)), m = M('metal', '#2b2d3a'); box(g, 'seat', 'wood', 1.5, .06, .42, w, 0, .42, 0); box(g, 'back', 'wood', 1.5, .4, .05, w, 0, .55, -.2); for (const x of [-.65, .65]) box(g, 'leg', 'metal', .06, .42, .4, m, x, 0, 0); },
    mailbox: (g, r) => { box(g, 'post', 'wood', .08, 1.0, .08, M('wood', '#6e4527'), 0, 0, 0); box(g, 'box', 'metal', .3, .25, .45, M('metal', pick(r, ['#b8302a', '#2e5f8e', '#3f6a3a'])), 0, 1.0, 0); },
    hydrant: (g, r) => { const c = M('metal', '#c0392b'); cyl(g, 'body', 'metal', .13, .15, .55, c, 0, 0, 0); ball(g, 'cap', 'metal', .13, c, 0, .58, 0); cyl(g, 'nozzle', 'metal', .05, .05, .32, c, 0, .35, 0, { rz: Math.PI / 2 }); },
    bin: (g, r) => { cyl(g, 'can', 'metal', .25, .22, .8, M('metal', pick(r, ['#5a6a5a', '#6a7480', '#3a4a6a'])), 0, 0, 0, { seg: 18 }); cyl(g, 'lid', 'metal', .27, .27, .05, M('metal', '#3a3a40'), 0, .8, 0, { seg: 18 }); },
    logs: (g, r) => { const w = M('bark', '#6e4a2e'); for (let i = 0; i < 6; i++) { const top = i > 2, x = (i % 3 - 1) * .21 + (top ? .105 : 0); if (top && i === 5) continue; cyl(g, 'log', 'wood', .1, .1, 1.0, w, x, 0, 0, { rx: Math.PI / 2 }).position.y = .1 + (top ? .18 : 0); } },
    haybale: (g, r) => { box(g, 'bale', 'foliage', 1.0, .45, .5, M('grass', '#d9b85a'), 0, 0, 0); for (const x of [-.3, .3]) box(g, 'twine', 'cloth', .02, .46, .52, M('flat', '#8a6a3a'), x, 0, 0); },
    cone: (g, r) => { box(g, 'base', 'cloth', .36, .03, .36, M('flat', '#2a2a30'), 0, 0, 0); part(g, 'cone', 'cloth', new THREE.ConeGeometry(.14, .55, 16), M('flat', '#f06a2a'), 0, .3, 0); cyl(g, 'band', 'cloth', .085, .1, .08, M('flat', '#f4f4f4'), 0, .25, 0); },
    planks: (g, r) => { const w = M('wood', pick(r, WOODS)); for (let i = 0; i < 5; i++) box(g, 'plank', 'wood', 2.0, .04, .2, w, (r() - .5) * .2, i * .045, (i % 3 - 1) * .05, { ry: (r() - .5) * .15 }); },
    tire: (g, r) => { part(g, 'tire', 'cloth', new THREE.TorusGeometry(.3, .11, 10, 22), M('flat', '#26262a'), 0, .11, 0, { rx: Math.PI / 2 }); },
    umbrella: (g, r) => { box(g, 'pole', 'metal', .04, 2.2, .04, M('metal', '#8a8a8a'), 0, 0, 0); part(g, 'canopy', 'cloth', new THREE.ConeGeometry(1.1, .45, 12), M('flat', pick(r, PAINT)), 0, 2.2, 0); },
  };
  const FLOOR = ['crate', 'barrel', 'sack', 'pot', 'jar', 'bottles', 'books', 'chair', 'table', 'stool', 'shelf', 'lantern', 'bucket', 'broom', 'rock', 'bush', 'flowerpot', 'plant', 'sign', 'rug', 'basket', 'boxes', 'toolbox', 'wheel', 'fence', 'bench', 'mailbox', 'hydrant', 'bin', 'logs', 'haybale', 'cone', 'planks', 'tire', 'umbrella', 'lamp_post'];
  const WALL = ['poster', 'frame', 'wall_clock', 'curtain', 'pipe', 'vent'];
  // FOOTPRINTS (CB 2026-12-18: "Perbaiki letak kursi yang dekat dengan meja"): what already stands on the floor, as plan rectangles [x0, y0, x1, y1, name],
  // so a scattered thing never lands inside a table, a counter or another prop, and a chair beside a table is pulled to its edge, facing it
  const SKIP = /^(ground|floor|wall|ceiling|sky|horizon|lamp_|window|path|lake|grass|rug|carpet)/i, TABLE = /table|desk|counter/i;
  function footprints() {
    scene.updateMatrixWorld(true); const out = [], bb = new THREE.Box3();
    for (const o of scene.children) { if (!(o.isMesh || o.isGroup) || o.isInstancedMesh || SKIP.test(o.name || '') || /ground|water|sky/.test(o.userData.role || '')) continue;
      bb.setFromObject(o); if (bb.isEmpty()) continue; const x0 = bb.min.x, x1 = bb.max.x, y0 = -bb.max.z, y1 = -bb.min.z;
      if (x1 - x0 > 3 || y1 - y0 > 3 || bb.max.y < .05 || bb.min.y > 1.4) continue; out.push([x0, y0, x1, y1, o.name || o.userData.item || '']); }
    return out; }
  const inRect = (x, y, f, m) => x > f[0] - m && x < f[2] + m && y > f[1] - m && y < f[3] + m;
  const rectDist = (x, y, f) => Math.hypot(Math.max(f[0] - x, 0, x - f[2]), Math.max(f[1] - y, 0, y - f[3]));
  // a chair within 1 m of a table: its seat goes 0.22 m out from the nearest table edge, square to it, and it turns to face the table (seat front = local +z)
  function seatAtTable(x, y, fps) {
    const t = fps.filter(f => TABLE.test(f[4])).map(f => [rectDist(x, y, f), f]).sort((a, b) => a[0] - b[0])[0]; if (!t || t[0] > 1.0) return null; const f = t[1];
    const cx = (f[0] + f[2]) / 2, cy = (f[1] + f[3]) / 2, e = [[f[0] - .22, y, -1, 0], [f[2] + .22, y, 1, 0], [x, f[1] - .22, 0, -1], [x, f[3] + .22, 0, 1]].map(([px, py, nx, ny]) => [Math.hypot(px - x, py - y), Math.min(Math.max(px, f[0] - .22), f[2] + .22), Math.min(Math.max(py, f[1] - .22), f[3] + .22), nx, ny]).sort((a, b) => a[0] - b[0])[0];
    const px = e[3] ? e[1] : Math.min(Math.max(x, f[0] + .15), f[2] - .15), py = e[4] ? e[2] : Math.min(Math.max(y, f[1] + .15), f[3] - .15);
    return { at: [px, py], rot: Math.atan2(-e[3], e[4]) + Math.PI };   // + PI: the seat front faces the table, the back away from it (CB 2026-12-18: they were reversed)
  }
  function prop(kind, at, o = {}) {
    if (!K[kind]) throw new Error('dress: unknown kind "' + kind + '" (kinds: ' + Object.keys(K).join(', ') + ')');
    if (kind === 'chair' && o.fit !== false) { const fps = footprints(); if (fps.some(f => TABLE.test(f[4]) && inRect(at[0], at[1], f, .18))) { const s = seatAtTable(at[0], at[1], fps); if (s) { at = [s.at[0], s.at[1], at[2] ?? 0]; o = { ...o, rot: s.rot }; } } }   // a chair placed inside a table is pushed out to its edge
    const g = new THREE.Group(); g.userData.item = kind; g.name = kind; K[kind](g, R((o.seed ?? 1) * 7919 + kind.length * 104729));
    g.position.copy(B2T(at)); g.rotation.y = o.rot ?? 0; if (o.scale) g.scale.setScalar(o.scale); (o.parent || scene).add(g); return g;
  }
  function scatter({ area, n = 20, kinds = FLOOR, z = 0, seed = 1, avoid = [], gap = .7, rot = true } = {}) {
    const r = R(seed * 31337), out = [], placed = [], start = Math.floor(r() * kinds.length); let tries = 0;   // every kind in turn from a random start: n >= kinds.length shows them all
    while (out.length < n && tries++ < n * 60) {
      const x = area[0] + r() * (area[2] - area[0]), y = area[1] + r() * (area[3] - area[1]);
      if (avoid.some(a => Math.hypot(x - a[0], y - a[1]) < a[2]) || placed.some(p => Math.hypot(x - p[0], y - p[1]) < gap)) continue;
      const kind = kinds[(start + out.length) % kinds.length], fps = z < .05 ? footprints() : []; let at = [x, y], rr = rot ? r() * Math.PI * 2 : 0;
      if (kind === 'chair') { const s2 = seatAtTable(x, y, fps); if (s2) { at = s2.at; rr = s2.rot; } }
      if (fps.some(f => inRect(at[0], at[1], f, .22) && !(kind === 'chair' && TABLE.test(f[4]) && !inRect(at[0], at[1], f, 0)))) continue;   // never inside another thing (a chair may stand at a table's edge)
      placed.push(at); out.push(prop(kind, [at[0], at[1], z], { rot: rr, seed: seed * 100 + out.length, fit: false }));
    }
    return out;
  }
  function wall({ from, to, z = 1.2, n = 6, kinds = WALL, face = 1, seed = 1, jitter = .5 } = {}) {
    const r = R(seed * 7331), out = [], dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * face, ny = dx / L * face, ang = Math.atan2(nx, -ny);
    for (let i = 0; i < n; i++) { const t = (i + .5) / n + (r() - .5) * .3 / n, kind = kinds[i % kinds.length], low = kind === 'pipe' || kind === 'curtain';
      out.push(prop(kind, [from[0] + dx * t + nx * .03, from[1] + dy * t + ny * .03, low ? 0 : z + (r() - .5) * jitter], { rot: ang, seed: seed * 50 + i })); }
    return out;
  }
  return { prop, scatter, wall, kinds: Object.keys(K), floorKinds: FLOOR, wallKinds: WALL };
}

// DRESSING GATE: the things in a place. A dress prop counts once (its kind is its userData.item). A set's own meshes count by name
// (its first word: lamp_post + lamp_globe = a lamp), each name at most 5 times (73 sleepers are one kind of thing, not 73), structure never counts.
const STRUCTURE = /^(ground|floor|wall|walls|ceiling|roof|sky|cloud|dome|slab|road|terrain|platform_slab|track_bed|horizon|backdrop|far_)/;
// GROUND DETAIL (CB 2026-12-16 "setiap latar harus ada 60 lebih benda seperti kerikil, batu dan lain lain"): every place gets the
// small things that lie on a real floor, as instanced meshes (cheap): outdoors pebbles, stones, twigs and leaves; indoors paper scraps,
// bottle caps, screws, crumbs and coins. Spread over the floor the camera sees (x -5..5, y -2.6..5 plan metres). Returns the count.
// trash (cans, wrappers, paper balls) and cracks in every place; puddles when it rains (rain: true)
export function makeGroundDetail(THREE, scene, B2T, { outdoor = true, seed = 1, area = [-5, -2.6, 5, 5], rain = false } = {}) {
  let s = seed * 9301 + 49297; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280), [x0, y0, x1, y1] = area;
  const kinds = outdoor
    ? [['pebble', 44, new THREE.IcosahedronGeometry(1, 0), [.025, .06], ['#8a857c', '#a39b8c', '#6e6a62', '#b5a890', '#7a6a58'], [1, .6, 1]],
       ['stone', 18, lumpGeo(THREE, 21, { rough: .3, detail: 1, sharp: true, flat: .4 }), [.07, .18], ['#8f8a80', '#76716a', '#a59e90'], [1, .5, .8]],
       ['twig', 14, new THREE.CylinderGeometry(.006, .009, 1, 5), [.15, .35], ['#5a3f2a', '#6e4e34', '#4a3424'], 'twig'],
       ['leaf', 16, new THREE.CircleGeometry(1, 6), [.035, .06], ['#8a6a2a', '#a8842e', '#6e7a3a', '#9a5a2a'], 'flat'],
       ['can', 8, new THREE.CylinderGeometry(.033, .033, 1, 10), [.1, .12], ['#c0392b', '#b8bcc0', '#2f8a4a', '#e0b43a'], 'twig'],
       ['wrapper', 10, new THREE.PlaneGeometry(1, .7), [.06, .1], ['#e8e2d6', '#d84a3a', '#3a6ad0', '#f2c230'], 'flat'],
       ['crack', 12, new THREE.PlaneGeometry(.06, 1), [.25, .6], ['#3a2e24', '#2e261f'], 'crack']]
    : [['scrap', 16, new THREE.PlaneGeometry(1, 1.3), [.06, .11], ['#fbf6e8', '#f0e8d4', '#e8eef8'], 'flat'],
       ['cap', 10, new THREE.CylinderGeometry(1, 1, .4, 10), [.012, .016], ['#c0392b', '#2a6ad0', '#c8b26a', '#3a8a4a'], [1, 1, 1]],
       ['screw', 10, new THREE.CylinderGeometry(.25, .25, 1, 6), [.02, .03], ['#9aa4a8', '#b8bcc0'], 'twig'],
       ['crumb', 22, new THREE.IcosahedronGeometry(1, 0), [.01, .02], ['#c8a878', '#a88a5a', '#8a7a6a', '#d8c8a8'], [1, .6, 1]],
       ['coin', 6, new THREE.CylinderGeometry(1, 1, .12, 14), [.012, .014], ['#e0b43a', '#b8bcc0'], [1, 1, 1]],
       ['paperball', 6, new THREE.IcosahedronGeometry(1, 1), [.025, .035], ['#fbf6e8', '#eae2cc'], [1, .9, 1]],
       ['wrapper', 6, new THREE.PlaneGeometry(1, .7), [.05, .08], ['#d84a3a', '#3a6ad0', '#f2c230'], 'flat'],
       ['crack', 10, new THREE.PlaneGeometry(.06, 1), [.2, .5], ['#4a3e34', '#3a3028'], 'crack']];
  if (rain) kinds.push(['puddle', 12, new THREE.CircleGeometry(1, 24), [.3, .8], ['#7a8a9c', '#6a7a8c'], 'puddle']);   // a wet mirror: bright, smooth, metallic, it picks up the sky and the lamps
  let n = 0; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  for (const [kind, count, geo, [r0, r1], cols, shape] of kinds) {
    const metal = kind === 'coin' || kind === 'screw' || kind === 'can', wet = kind === 'puddle';
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: wet ? .02 : metal ? .35 : .9, metalness: wet ? .9 : metal ? .8 : 0, emissive: wet ? '#1c2634' : '#000000', side: THREE.DoubleSide, transparent: kind === 'crack' || wet, opacity: kind === 'crack' ? .75 : wet ? .85 : 1, depthWrite: !(kind === 'crack' || wet), polygonOffset: kind === 'crack' || wet, polygonOffsetFactor: -2 }), count);
    for (let i = 0; i < count; i++) {
      const r = r0 + (r1 - r0) * R(), x = x0 + (x1 - x0) * R(), y = y0 + (y1 - y0) * R(), p = B2T([x, y, 0]);
      let sc; if (shape === 'crack' || shape === 'puddle') { e.set(-Math.PI / 2, 0, R() * Math.PI * 2); sc = shape === 'crack' ? new THREE.Vector3(1 + R(), r, 1) : new THREE.Vector3(r * (1 + R() * .8), r, 1); p.y += shape === 'crack' ? .002 : .003; }
      else if (shape === 'twig') { e.set(Math.PI / 2, R() * Math.PI * 2, 0, 'YXZ'); sc = new THREE.Vector3(1, r, 1); p.y += .01; }
      else if (shape === 'flat') { e.set(-Math.PI / 2, 0, R() * Math.PI * 2); sc = new THREE.Vector3(r, r, r); p.y += .004 + .003 * R(); }
      else { e.set(R() * Math.PI, R() * Math.PI, 0); sc = new THREE.Vector3(r * shape[0], r * shape[1], r * shape[2]); p.y += r * shape[1] * .5; }
      m4.compose(p, q.setFromEuler(e), sc); mesh.setMatrixAt(i, m4); mesh.setColorAt(i, c.set(cols[Math.floor(R() * cols.length)]));
    }
    mesh.name = 'ground_' + kind; mesh.userData = { role: 'detail', item: kind, count, ground: true }; mesh.castShadow = kind === 'stone'; mesh.receiveShadow = true; scene.add(mesh); n += count;
  }
  return n;
}
// GRASS (2026-12-17, CB: "rumput ... lebih realistis"): instanced tufts of bent, tapered blades (dark at the root, light at the tip) wherever
// the ground under them is a grass surface (relief kind 'grass' or a mesh named *grass*). Not dressing: role 'ground', never counted.
export function makeGrass(THREE, scene, B2T, { seed = 1, area = [-12, -6, 12, 12], n = 6500 } = {}) {
  scene.updateMatrixWorld(true);   // the set has not rendered yet: without this every ground box sits at the origin and tufts grow in front of the lens
  const grounds = []; scene.traverse(o => { if (o.isMesh && o.userData.role === 'ground') grounds.push(o); }); if (!grounds.length) return 0;
  const isGrass = o => (o.material && o.material.userData && o.material.userData.k3kind === 'grass') || /grass|lawn|meadow/.test(o.name);
  let s = seed * 7919 + 17; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const P = [], C = [], base = new THREE.Color('#2a4a1c'), tip = new THREE.Color('#a8c060');
  for (let b = 0; b < 13; b++) { const a = b / 13 * 6.28 + R(), h = .14 + R() * .2, w = .01 + R() * .008, lean = .25 + R() * .45, cx = Math.cos(a), cz = Math.sin(a), ox = Math.cos(a) * .02, oz = Math.sin(a) * .02;
    const pt = (u, side) => [ox + cx * lean * h * u * u + (-cz) * w * side * (1 - u), h * u, oz + cz * lean * h * u * u + cx * w * side * (1 - u)];
    for (let k = 0; k < 3; k++) { const u0 = k / 3, u1 = (k + 1) / 3, q = [pt(u0, -1), pt(u0, 1), pt(u1, 1), pt(u1, -1)], col = [u0, u0, u1, u1].map(u => base.clone().lerp(tip, u));
      for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...q[i]); C.push(col[i].r, col[i].g, col[i].b); } } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.computeVertexNormals();
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide }), n);
  const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), [x0, y0, x1, y1] = area; let k = 0;
  const tints = ['#ffffff', '#e6f0d0', '#d6e6b8', '#f0e8b8', '#c8dcb0'];
  for (let i = 0; i < n * 3 && k < n; i++) { const x = x0 + (x1 - x0) * R(), y = y0 + (y1 - y0) * R(); ray.set(B2T([x, y, 40]), down); const hit = ray.intersectObjects(grounds, false)[0];
    if (!hit || !isGrass(hit.object)) continue; const sc = .7 + R() * .8; m4.compose(hit.point, q.setFromEuler(e.set(0, R() * 6.28, 0)), new THREE.Vector3(sc, sc * (.8 + R() * .5), sc)); mesh.setMatrixAt(k, m4); mesh.setColorAt(k++, c.set(tints[Math.floor(R() * tints.length)])); }
  mesh.count = k; mesh.name = 'grass_tufts'; mesh.userData = { role: 'ground' }; mesh.receiveShadow = true; scene.add(mesh); return k;
}
export function countDressing(scene) {
  const items = {}, names = {}; let ground = 0;
  scene.traverse(o => {
    if (o.userData && o.userData.item) { items[o.userData.item] = (items[o.userData.item] || 0) + (o.userData.count || 1); if (o.userData.ground) ground += o.userData.count || 1; return; }
    if (!o.isMesh || o.userData.noExport || /ground|roof|sky/.test(o.userData.role || '')) return;
    for (let p = o.parent; p; p = p.parent) if (p.userData && p.userData.item) return;   // part of a dress prop: already counted
    const full = (o.name || '').replace(/_\d+$/, ''), base = full.split('_')[0]; if (!base || STRUCTURE.test(full) || STRUCTURE.test(base)) return; names[base] = (names[base] || 0) + 1;   // lamp_post, lamp_arm, lamp_globe = the lamp
  });
  for (const [k, v] of Object.entries(names)) items[k] = (items[k] || 0) + Math.min(5, v);
  const things = Object.values(items).reduce((a, b) => a + b, 0);
  return { things, kinds: Object.keys(items).length, list: items, ground };
}
