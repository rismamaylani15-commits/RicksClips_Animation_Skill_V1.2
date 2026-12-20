// Shared pieces for "Dexter" (copied from "Kripik", which came from "Sinar X" and "Pala"; adds the 1790s US flag 'us'): named mesh helpers, painted signs, waving flags (Dutch, English), nutmeg trees, palms, sailing ships
// and the FLYING THINGS (coins, nutmegs, papers, dust puffs) that burst on story words. Plan coordinates: metres, Z up, Y away from the camera.
export function kit(THREE, scene, ctx) {
  const { B2T, toon } = ctx, n = {};
  const add = (m, name, role, cast = true) => { n[name] = (n[name] || 0) + 1; m.name = n[name] > 1 ? `${name}_${String(n[name]).padStart(2, '0')}` : name; m.userData.role = role; m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m; };
  const mat = m => typeof m === 'string' ? toon(m) : m;
  const box = (name, role, w, d, h, at, m, rot = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(m)); o.position.copy(B2T([at[0], at[1], at[2] + h / 2])); o.rotation.y = rot; return add(o, name, role); };
  const cyl = (name, role, r1, r2, h, at, m, seg = 20) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat(m)); o.position.copy(B2T([at[0], at[1], at[2] + h / 2])); return add(o, name, role); };
  // a painted board: canvas text on a plank, facing the camera (-Y). lines: [[text, colour, size px]]
  const sign = (name, at, w, h, lines, { bg = '#f4ead2', edge = '#2a1a1f', rot = 0, post = true } = {}) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const x = c.getContext('2d');
    x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = edge; x.lineWidth = 14; x.strokeRect(7, 7, c.width - 14, c.height - 14);
    x.textAlign = 'center'; x.textBaseline = 'middle'; const step = c.height / (lines.length + 1);
    lines.forEach(([t, col, sz], i) => { x.fillStyle = col; x.font = `900 ${sz}px Arial Black, Arial`; x.fillText(t, c.width / 2, step * (i + 1)); });
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.Group(); g.position.copy(B2T(at)); g.rotation.y = rot;
    const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, .05), [toon('#6e4527'), toon('#6e4527'), toon('#6e4527'), toon('#6e4527'), new THREE.MeshBasicMaterial({ map: tex }), toon('#6e4527')]);
    board.position.y = h / 2; board.castShadow = true; g.add(board);
    if (post) for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.07, at[2] + .02, .07), toon('#5a3a24')); p.position.set(s * (w / 2 - .1), -at[2] / 2, -.04); p.castShadow = true; g.add(p); }
    return add(g, name, 'wood');
  };
  // flags: 'nl' the Dutch tricolour of the 1600s (orange, white, blue) with the VOC mark, 'en' the English St George cross
  const flagTex = kind => { const c = document.createElement('canvas'); c.width = 384; c.height = 256; const x = c.getContext('2d');
    if (kind === 'us') { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#b8202e'; x.fillRect(0, i * 256 / 13, 384, 256 / 13 + 1); }   // 1790s: 13 stripes, a blue canton with a ring of stars
      x.fillStyle = '#1f3a7a'; x.fillRect(0, 0, 170, 138); x.fillStyle = '#ffffff'; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.28; x.beginPath(); x.arc(85 + Math.cos(a) * 44, 69 + Math.sin(a) * 44, 7, 0, 7); x.fill(); } }
    else if (kind === 'en') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, 384, 256); x.fillStyle = '#c8202e'; x.fillRect(160, 0, 64, 256); x.fillRect(0, 96, 384, 64); }
    else { x.fillStyle = '#e8762a'; x.fillRect(0, 0, 384, 86); x.fillStyle = '#ffffff'; x.fillRect(0, 86, 384, 86); x.fillStyle = '#1f3f8a'; x.fillRect(0, 172, 384, 84);
      x.fillStyle = '#1d1d24'; x.font = '900 54px Arial Black, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('VOC', 192, 130); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const flag = (name, at, { pole = 3.2, w = 1.2, h = .8, kind = 'nl' } = {}) => {
    const g = new THREE.Group(); g.position.copy(B2T(at));
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.035, .045, pole, 12), toon('#d8d2c4')); p.position.y = pole / 2; p.castShadow = true; g.add(p);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8), toon('#e8c547')); knob.position.y = pole + .05; g.add(knob);
    const geo = new THREE.PlaneGeometry(w, h, 16, 6), base = geo.attributes.position.array.slice();
    const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: flagTex(kind), side: THREE.DoubleSide, roughness: .85 })); cloth.position.set(w / 2 + .04, pole - h / 2 - .05, 0); cloth.castShadow = true; g.add(cloth);
    add(g, name, 'cloth');
    const wave = t => { const a = geo.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const u = (base[i] + w / 2) / w; a[i + 2] = Math.sin(base[i] * 5 - t * 7) * .09 * u + Math.sin(base[i + 1] * 4 + t * 3) * .03 * u; } geo.attributes.position.needsUpdate = true; };
    const show = k => { cloth.material.map = tex[k] || (tex[k] = flagTex(k)); cloth.material.needsUpdate = true; }, tex = { [kind]: cloth.material.map };
    return { group: g, wave, pole, show };
  };
  // a nutmeg tree: a short trunk, a dark glossy crown of leaf balls and yellow fruits, some split to show the red mace
  const nutmegTree = (at, s = 1, seed = 1) => { const g = new THREE.Group(); g.position.copy(B2T(at)); const r = i => { const v = Math.sin(seed * 91.7 + i * 37.3) * 4375.5; return v - Math.floor(v); };
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.09 * s, .14 * s, 1.6 * s, 10), ctx.relief('bark', '#5a4030', { seed })); trunk.position.y = .8 * s; trunk.castShadow = true; g.add(trunk);
    const leaf = new THREE.MeshStandardMaterial({ color: '#2f6a32', roughness: .55 }), fruit = new THREE.MeshStandardMaterial({ color: '#e8c25a', roughness: .5 }), mace = toon('#c8302a');
    for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry((.55 + r(i) * .3) * s, 14, 10), leaf); b.position.set((r(i + 9) - .5) * 1.3 * s, (1.9 + r(i + 19) * 1.3) * s, (r(i + 29) - .5) * 1.1 * s); b.castShadow = true; g.add(b); }
    for (let i = 0; i < 14; i++) { const fr = new THREE.Mesh(new THREE.SphereGeometry(.06 * s, 10, 8), i % 4 ? fruit : mace); const a = r(i + 40) * 6.28; fr.position.set(Math.cos(a) * .9 * s, (1.7 + r(i + 50) * 1.4) * s, Math.sin(a) * .7 * s - .2); g.add(fr); }
    return add(g, 'nutmeg_tree', 'tree'); };
  // a coconut palm: a curved trunk of rings and a crown of drooping fronds
  const palm = (at, s = 1, lean = .3) => { const g = new THREE.Group(); g.position.copy(B2T(at)); const bark = ctx.relief('bark', '#8a7050', { seed: 7 });
    for (let i = 0; i < 8; i++) { const seg = new THREE.Mesh(new THREE.CylinderGeometry(.11 * s, .14 * s, .6 * s, 10), bark); seg.position.set(lean * s * (i / 8) ** 2 * 2, (.3 + i * .58) * s, 0); seg.rotation.z = -lean * i / 8; seg.castShadow = true; g.add(seg); }
    const top = new THREE.Vector3(lean * s * 2 * .77, 4.7 * s, 0), fr = new THREE.MeshStandardMaterial({ color: '#3f8a3a', roughness: .6, side: THREE.DoubleSide });
    for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(.35 * s, 1.9 * s), fr); f.position.copy(top); f.rotation.set(0, i / 8 * 6.28, 0); f.rotateX(1.1); f.translateY(.9 * s); f.castShadow = true; g.add(f); }
    for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(.1 * s, 8, 6), toon('#6a4a2a')); c.position.copy(top).add(new THREE.Vector3(Math.cos(i * 1.6) * .15, -.15, Math.sin(i * 1.6) * .15)); g.add(c); }
    return add(g, 'palm', 'tree'); };
  // a three-masted sailing ship (Dutch East Indiaman or English): hull, gun ports, masts, square sails, a flag at the stern
  const ship = (name, at, s = 1, kind = 'nl', rot = 0) => { const g = new THREE.Group(); g.position.copy(B2T(at)); g.rotation.y = rot;
    const wood = ctx.relief('wood', '#5a3a22', { seed: 31 }), hull = new THREE.Mesh(new THREE.BoxGeometry(6 * s, 1.4 * s, 1.8 * s), wood); hull.position.y = .5 * s; hull.castShadow = true; g.add(hull);
    const stern = new THREE.Mesh(new THREE.BoxGeometry(1.4 * s, 1.2 * s, 1.8 * s), wood); stern.position.set(-2.4 * s, 1.6 * s, 0); g.add(stern);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(6.05 * s, .12 * s, 1.85 * s), toon('#d8b04a')); stripe.position.y = .95 * s; g.add(stripe);
    for (let i = 0; i < 6; i++) for (const z of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.2 * s, .18 * s, .05), toon('#1d1a20')); p.position.set((-1.8 + i * .75) * s, .62 * s, z * .92 * s); g.add(p); }
    const sail = new THREE.MeshStandardMaterial({ color: '#f2ead6', roughness: .9, side: THREE.DoubleSide });
    for (const [x, hm] of [[-1.4, 4.2], [.4, 5.2], [2.1, 3.8]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.06 * s, .08 * s, hm * s, 8), wood); m.position.set(x * s, (1.2 + hm / 2) * s, 0); g.add(m);
      for (const [y, w] of [[.45, 1.9], [.75, 1.5]]) { const sl = new THREE.Mesh(new THREE.PlaneGeometry(w * s, hm * .26 * s, 6, 3), sail); sl.position.set(x * s, (1.2 + hm * y) * s, .1); sl.rotation.y = Math.PI / 2 - .6; /* yards braced round: the sails read from the side too */ sl.castShadow = true; g.add(sl); } }
    const f = new THREE.Mesh(new THREE.PlaneGeometry(.9 * s, .6 * s), new THREE.MeshStandardMaterial({ map: flagTex(kind), side: THREE.DoubleSide })); f.position.set(-3 * s, 2.8 * s, 0); f.rotation.y = Math.PI / 2; g.add(f);
    return add(g, name, 'wood'); };
  // RUMAH PANGGUNG (Maluku stilt house): posts, a plank floor high off the ground, plank walls, shuttered windows, a front porch with a railing,
  // a wooden ladder, and a steep gable roof of sago thatch (atap rumbia) with a thick overhang and a ridge cap. at = [x, y, ground z]; rot = facing (0 = toward -Y)
  const stiltHouse = (name, at, { w = 4.4, d = 3.6, h = 1.8, rot = 0, wall = '#b89a6a', seed = 1 } = {}) => {
    const g = new THREE.Group(); g.position.copy(B2T(at)); g.rotation.y = rot; g.name = name; scene.add(g);
    const R = (() => { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); })();
    const plank = ctx.relief('wood', wall, { seed: 30 + seed }), post = ctx.relief('bark', '#5a4232', { seed: 40 + seed }), floor = ctx.relief('wood', '#7a5a3a', { seed: 50 + seed }), thatch = ctx.relief('grass', '#8a7448', { seed: 60 + seed });
    const put = (geo, mat, x, y, z, nm, role, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.rotation.z = rz; m.name = nm; m.userData.role = role; m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    for (let i = 0; i <= 3; i++) for (let j = 0; j <= 2; j++) put(new THREE.CylinderGeometry(.08, .1, h + .1, 8), post, -w / 2 + i * w / 3, (h + .1) / 2 - .05, -d / 2 + j * d / 2, 'stilt_post', 'wood');
    put(new THREE.BoxGeometry(w + 1.4, .12, d + .2), floor, .0, h, -.6, 'stilt_floor', 'wood');   // the floor runs out in front: the porch
    put(new THREE.BoxGeometry(w, 2.2, d), plank, 0, h + 1.16, 0, 'stilt_wall', 'wood');
    for (const x of [-w / 3, w / 3]) { put(new THREE.BoxGeometry(.7, .6, .06), toon('#2a2018'), x, h + 1.3, -d / 2 - .02, 'stilt_window', 'glass'); for (const sd of [-1, 1]) put(new THREE.BoxGeometry(.36, .62, .04), ctx.relief('wood', '#5a7a5a', { seed: 70 + seed }), x + sd * .55, h + 1.3, -d / 2 - .05, 'stilt_shutter', 'wood', 0, sd * .08); }
    put(new THREE.BoxGeometry(.85, 1.7, .06), ctx.relief('wood', '#6a4a2a', { seed: 80 + seed }), 0, h + .95, -d / 2 - .02, 'stilt_door', 'wood');
    for (let x = -w / 2 - .6; x <= w / 2 + .6; x += .35) if (Math.abs(x) > .55) put(new THREE.BoxGeometry(.05, .75, .05), floor, x, h + .43, -d / 2 - 1.25, 'porch_rail', 'wood');
    put(new THREE.BoxGeometry(w + 1.3, .06, .08), floor, 0, h + .8, -d / 2 - 1.25, 'porch_rail', 'wood');
    const L = Math.hypot(h, 1.4), la = Math.atan2(1.4, h);   // the ladder from the porch down to the sand
    for (const sd of [-1, 1]) { const r = put(new THREE.BoxGeometry(.07, L, .07), post, sd * .32, h / 2, -d / 2 - 1.3 - .7, 'ladder_rail', 'wood'); r.rotation.x = -la; }
    for (let k = 1; k < 6; k++) { const t = k / 6; put(new THREE.BoxGeometry(.64, .04, .1), floor, 0, h * t, -d / 2 - 1.3 - 1.4 * (1 - t), 'ladder_rung', 'wood'); }
    const rh = 1.9 + R() * .4, rw = Math.hypot(w / 2 + .6, rh), ra = Math.atan2(rh, w / 2 + .6);   // steep gable of thatch, overhanging all round
    for (const sd of [-1, 1]) { const r = put(new THREE.BoxGeometry(rw + .2, .32, d + 1.6), thatch, sd * (w / 4 + .3), h + 2.26 + rh / 2, -.3, 'roof_thatch', 'cloth'); r.rotation.z = -sd * ra; }
    put(new THREE.CylinderGeometry(.14, .14, d + 1.7, 8), ctx.relief('grass', '#6a5a38', { seed: 90 + seed }), 0, h + 2.32 + rh, -.3, 'roof_ridge', 'cloth').rotation.x = Math.PI / 2;
    const gab = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, rh)]);
    for (const z of [-d / 2 - .01, d / 2 + .01]) put(new THREE.ShapeGeometry(gab), new THREE.MeshStandardMaterial({ map: plank.map, color: '#ffffff', side: THREE.DoubleSide, roughness: .85 }), 0, h + 2.26, z, 'stilt_gable', 'wood');
    return g; };
  // PERAHU (an outrigger canoe): a dug-out hull, two booms and a float on one side; rests on the sand or floats
  const canoe = (name, at, rot = 0, col = '#7a5a3a') => { const g = new THREE.Group(); g.position.copy(B2T(at)); g.rotation.y = rot; g.name = name; scene.add(g); const wd = ctx.relief('wood', col, { seed: 95 });
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 4.2, 10, 1, false, 0, Math.PI), wd); hull.rotation.z = Math.PI / 2; hull.rotation.x = Math.PI; hull.position.y = .32; hull.scale.set(1, 1, .9); hull.name = 'canoe_hull'; hull.castShadow = true; g.add(hull);
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 3.2, 8), wd); fl.rotation.z = Math.PI / 2; fl.position.set(0, .1, 1.4); fl.name = 'canoe_float'; g.add(fl);
    for (const x of [-.9, .9]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, 1.6), wd); b.position.set(x, .42, .75); b.name = 'canoe_boom'; g.add(b); }
    const paddle = new THREE.Mesh(new THREE.BoxGeometry(1.4, .03, .14), wd); paddle.position.set(.3, .45, -.05); paddle.rotation.y = .3; paddle.name = 'canoe_paddle'; g.add(paddle); return g; };
  return { add, box, cyl, sign, flag, mat, nutmegTree, palm, ship, stiltHouse, canoe };
}

// FLYING THINGS. bursts: [{ at (frame), kind: coin|bill|paper|dust|wheat|lens, from: [x,y,z], n, dur (frames), spread, up, to? }]
// coins arc and spin, banknotes and papers flutter down, dust puffs swell and fade, 'lens' is one big paper flying to a point.
export function makeFly(THREE, scene, ctx, bursts) {
  const { B2T, toon } = ctx, h = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
  const billTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#8fc47a'; x.fillRect(0, 0, 128, 64); x.strokeStyle = '#3f6a35'; x.lineWidth = 6; x.strokeRect(4, 4, 120, 56); x.fillStyle = '#3f6a35'; x.beginPath(); x.arc(64, 32, 16, 0, 7); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  // 'lens': one big card flying onto the lens; its lines come from the burst ([[text, colour, size px]])
  const lensTex = lines => { const c = document.createElement('canvas'); c.width = 512; c.height = 720; const x = c.getContext('2d'); x.fillStyle = '#fbf6e8'; x.fillRect(0, 0, 512, 720); x.strokeStyle = '#2a1a1f'; x.lineWidth = 16; x.strokeRect(8, 8, 496, 704);
    x.textAlign = 'center'; x.textBaseline = 'middle'; const step = 720 / (lines.length + 1); lines.forEach(([t, col, sz], i) => { x.fillStyle = col; x.font = `900 ${sz}px Arial Black, Arial`; x.fillText(t, 256, step * (i + 1)); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const geo = { nutmeg: new THREE.SphereGeometry(.028, 10, 8), coin: new THREE.CylinderGeometry(.03, .03, .006, 16), bill: new THREE.PlaneGeometry(.12, .06), paper: new THREE.PlaneGeometry(.16, .21), wheat: new THREE.CylinderGeometry(.005, .005, .08, 5), dust: new THREE.SphereGeometry(.12, 10, 8), chip: (() => { const g = new THREE.SphereGeometry(.035, 14, 8); g.scale(1, 1, .14); const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) + .012 * Math.sin(P.getX(i) * 60) * Math.cos(P.getY(i) * 40)); g.computeVertexNormals(); return g; })(), salt: new THREE.SphereGeometry(.006, 5, 4) };   // a wavy golden chip, a salt grain
  const mats = { nutmeg: ctx.relief('bark', '#6a4528', { seed: 41 }), coin: new THREE.MeshStandardMaterial({ color: '#e8c547', metalness: .9, roughness: .3 }), bill: new THREE.MeshStandardMaterial({ map: billTex, side: THREE.DoubleSide }), paper: toon('#fbf6e8'), wheat: toon('#e2bd52'), chip: new THREE.MeshStandardMaterial({ color: '#e9b24a', roughness: .45, side: THREE.DoubleSide }), salt: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .3 }) };
  mats.paper.side = THREE.DoubleSide;
  const items = [];
  for (const [bi, b] of bursts.entries()) {
    if (b.kind === 'lens') { const m = new THREE.Mesh(new THREE.PlaneGeometry(.34, .48), new THREE.MeshBasicMaterial({ map: lensTex(b.lines || [['?', '#2a1a1f', 120]]), side: THREE.DoubleSide })); m.name = 'lens_bill'; m.visible = false; scene.add(m); items.push({ b, m, i: 0, bi }); continue; }
    const N = b.n ?? 16; for (let i = 0; i < N; i++) {
      const m = b.kind === 'dust' ? new THREE.Mesh(geo.dust, new THREE.MeshStandardMaterial({ color: b.col || '#b89a6a', transparent: true, opacity: .55, roughness: 1, depthWrite: false })) : new THREE.Mesh(geo[b.kind], mats[b.kind]);
      m.name = 'fly_' + b.kind; m.visible = false; m.castShadow = b.kind !== 'dust'; scene.add(m); items.push({ b, m, i, bi });
    }
  }
  const update = f => {
    for (const it of items) {
      const { b, m, i, bi } = it, dur = b.dur ?? 60, q = b.kind === 'lens' ? Math.min(1, (f - b.at) / dur) : (f - b.at) / dur; m.visible = q >= 0 && q <= 1; if (!m.visible) continue;   // the bill stays on the lens
      if (b.kind === 'lens') { const e = 1 - Math.pow(1 - q, 3), a = b.from, z = b.to, p = [a[0] + (z[0] - a[0]) * e, a[1] + (z[1] - a[1]) * e, a[2] + (z[2] - a[2]) * e + .3 * Math.sin(Math.PI * e)];
        m.position.copy(B2T(p)); m.rotation.set(0, 0, (1 - e) * 2.4); m.visible = f >= b.at; continue; }
      const t = q * dur / 30, sp = b.spread ?? 1.2, up = b.up ?? 2.2, ang = h(i + bi * 31, 1) * Math.PI * 2, r = sp * (.4 + .6 * h(i + bi * 31, 2)), vz = up * (.6 + .6 * h(i + bi * 31, 3));
      if (b.kind === 'dust') { const s = .6 + 3 * q, d = .7 * r * Math.sqrt(q); m.position.copy(B2T([b.from[0] + Math.cos(ang) * d, b.from[1] + Math.sin(ang) * d * .6, b.from[2] + .25 * q + .05 * i % 3]));
        m.scale.setScalar(s); m.material.opacity = .55 * (1 - q) * (1 - q); continue; }
      const flutter = b.kind === 'coin' || b.kind === 'nutmeg' || b.kind === 'salt' ? 0 : 1, g = flutter ? 1.2 : 9.8, drag = flutter ? .55 : 1;
      let z = b.from[2] + vz * t * drag - .5 * g * t * t; if (flutter) z = Math.max(z, b.from[2] + vz * .35 - .55 * t * t * .5 - .3 * t);   // papers float down slowly
      const x = b.from[0] + Math.cos(ang) * r * t * drag + flutter * .12 * Math.sin(t * 5 + i), y = b.from[1] + Math.sin(ang) * r * t * .6 * drag;
      m.position.copy(B2T([x, y, Math.max(.01, z)])); m.rotation.set(t * (flutter ? 3 : 12) + i, t * 4 + i, flutter ? Math.sin(t * 6 + i) : t * 9);
    }
  };
  update(0); return { update };
}
