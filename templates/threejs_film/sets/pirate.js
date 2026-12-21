// SET: `pirate` (CB 2026-12-21 "Buat skill seperti ini", Ricks Clips "Levels of Pirate Cannonballs").
// ONE connected sea world, like airfield.js: every place of film.json names it ("set": "pirate") and differs in light, camera and what is switched on.
//   open sea to the sky (moving waves, white wave marks), rock-pillar islands with green tops, arches and waterfalls, a palm island,
//   a navy frigate (hero, deck you can stand on), a pirate ship, an ironclad (off by default), a stone fort with a Rodman gun, a tripod gun crane
//   with a hanging ball, a brick HOT SHOT furnace, cannons on carriages, barrels, labelled crates, ball pyramids, rope coils, lanterns, flags.
// Plan coordinates: metres, Z up, water line z = 0. Ship frames: bow +x, the yaw turns it. Labels and flags are DataTextures (no canvas): they look
// the same in the browser and in the node preview.
//
// film.json places.<name> (all optional):
//   "world": { "navy": [x, y, yawDeg] | false, "pirate": [...] | false, "ironclad": [...] | false, "fort": [x, y, yawDeg] | false, "islands": true }
//            defaults: navy [0, 0, 0], pirate [4, 62, 180], ironclad false, fort [-95, 18, 20]. The ironclad usually takes the pirate's or navy's spot.
//   "labels": { "crate_a": "CARCASS", "barrel_a": "LANGRAGE", "barrel_b": "GARBAGE", ... }   words on the hero crates and barrels (A-Z 0-9 . - space)
//   "shots":  [{ "at": <film time>, "gun": "navy_gun_P2" | [x, y, z], "to": "pirate_hull" | [x, y, z], "ammo": "round|langrage|hot|carcass|heavy|shell",
//               "hit": "splinters|splash|fire|lantern|boom|bounce|none", "flight": 1.4, "size": 1 }]
//            at = a frame, ["word", n, frames] or { "s": seconds } (film.js time rule). lantern = the target ship glows from inside, then burns.
//            "cam": "ride" = the camera leaves its planned path, rides behind the ball to the hit, then eases back (Rick's ball cam, a transition with no cut);
//            "cam": "watch" = the camera stays where it is and turns to follow the ball to the hit. (film.js asks the set with camOver after update.)
//   "crane":  [[<film time>, height_m], ...]   the crane ball's height above the fort floor, eased between keys (default 0.6 = resting on the floor)
//   "rock":   0.0-1.0  how much the ships roll on the swell (default .6; the hero deck never moves under the cast unless "rock_hero": true)
// Anchors (plan metres, for cast "pos", camera aims and shots): <ship>_deck, <ship>_bow, <ship>_stern, <ship>_hull (the side facing the other ship),
//   <ship>_gun_<P|S><n> (muzzle), <ship>_wheel, fort_gun (muzzle), fort_floor, crane_ball, furnace_mouth, furnace_sign, hero crates/barrels by name.

const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const sm = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), cl = (v, a, b) => Math.max(a, Math.min(b, v));
const FONT = { A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31], M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16], Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17], Y: [17, 17, 17, 10, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14],
  7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12], '.': [0, 0, 0, 0, 0, 12, 12], '-': [0, 0, 0, 31, 0, 0, 0], ' ': [0, 0, 0, 0, 0, 0, 0] };

export function build(THREE, scene, film, ctx) {
  const pl = ctx.place || {}, W0 = pl.world || {}, PI = Math.PI, R = rng(2026), rr = (a, b) => a + R() * (b - a), fps = film.fps || 30;
  const fr = ctx.fr || (t => typeof t === 'number' ? Math.round(t) : t && t.s != null ? Math.round(t.s * fps) : 0);
  const V = (x, y, z) => new THREE.Vector3(x, z, -y), cnt = { n: 0 }, anchors = {}, movers = [], ports = {}, ships = {};
  const toon = (c, o) => ctx.toon ? ctx.toon(c, o) : new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });
  const MC = new Map(), mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!MC.has(k)) MC.set(k, toon(c, o)); return MC.get(k); };
  const add = (m, name, role, parent = scene, o = {}) => { m.name = name; m.userData.role = role; if (o.mat) m.userData.mat = o.mat; m.castShadow = o.cast ?? true; m.receiveShadow = true; parent.add(m); cnt.n++; return m; };
  const mesh = (geo, c, at, name, role, parent, o = {}) => { const m = new THREE.Mesh(geo, o.material || mat(c, o.mo || {})); if (at) m.position.copy(V(...at)); return add(m, name, role, parent, o); };
  const box = (w, d, h, at, c, name, role, parent, o = {}) => { const m = mesh(new THREE.BoxGeometry(w, h, d), c, [at[0], at[1], at[2] + h / 2], name, role, parent, o); if (o.yaw) m.rotation.y = o.yaw; return m; };
  const cyl = (r, h, at, c, name, role, parent, o = {}) => mesh(new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg ?? 14), c, [at[0], at[1], at[2] + h / 2], name, role, parent, o);
  const line = (pts, c, name, parent) => { const g = new THREE.BufferGeometry().setFromPoints(pts.map(p => V(...p))); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: c })); l.name = name; l.userData.role = 'rope'; parent.add(l); cnt.n++; return l; };
  const world = (o, p) => { const v = o.localToWorld(V(...p)); return [v.x, -v.z, v.y]; };   // a local plan point of a placed group -> world plan metres

  // ---------- pictures with no canvas: DataTextures ----------
  const TX = new Map();
  const dtex = (key, w, h, px, rep) => { if (TX.has(key)) return TX.get(key); const d = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = px(x, y), i = ((h - 1 - y) * w + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = c[3] ?? 255; }
    const t = new THREE.DataTexture(d, w, h), pot = !(w & (w - 1)) && !(h & (h - 1)); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = pot ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = pot; t.anisotropy = 8;   // labels are any size: no mipmaps then (WebGL1 needs power-of-two for them)
    if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.needsUpdate = true; TX.set(key, t); return t; };
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const noise = (x, y, s) => { const n = Math.sin(x * 12.9898 + y * 78.233 + s * 37.719) * 43758.5453; return n - Math.floor(n); };
  const planks = (base, key) => dtex('planks' + base + key, 256, 256, (x, y) => { const b = hex(base), row = Math.floor(y / 32), seam = y % 32 < 4, cut = (x + row * 97) % 128 < 3, g = noise(Math.floor(x / 6), row, 1) * .12 + Math.sin(x * .07 + row * 3) * .03;
    return seam || cut ? mix(b, [40, 24, 14], .55) : mix(b, row % 2 ? [255, 230, 190] : [60, 35, 20], .08 + g); }, true);
  const stone = (base, key) => dtex('stone' + base + key, 256, 256, (x, y) => { const b = hex(base), row = Math.floor(y / 40), xo = (x + (row % 2) * 48) % 96, j = y % 40 < 3 || xo < 3, g = noise(Math.floor((x + (row % 2) * 48) / 96), row, 2) * .16;
    return j ? mix(b, [60, 50, 40], .45) : mix(b, [255, 245, 220], g - .05); }, true);
  const brick = (base, key) => dtex('brick' + base + key, 256, 256, (x, y) => { const b = hex(base), row = Math.floor(y / 24), xo = (x + (row % 2) * 32) % 64, j = y % 24 < 3 || xo < 3, g = noise(Math.floor((x + (row % 2) * 32) / 64), row, 3);
    return j ? [228, 214, 196] : mix(b, g > .5 ? [255, 190, 150] : [90, 30, 20], Math.abs(g - .5) * .5); }, true);
  const label = (text, o = {}) => { text = String(text).toUpperCase().replace(/[^A-Z0-9 .|\-]/g, ' '); const lines = text.split('|'), n = Math.max(...lines.map(l => l.length)), S = 10, pad = 14,
    w = Math.max(64, n * 6 * S + pad * 2), h = lines.length * 9 * S + pad * 2, ink = hex(o.ink || '#2b1a12'), bg = hex(o.bg || '#d9b27a');
    return dtex('lbl' + text + (o.bg || '') + (o.ink || ''), w, h, (x, y) => { const border = x < 7 || y < 7 || x > w - 8 || y > h - 8, li = Math.floor((y - pad) / (9 * S)), ln = lines[li];
      if (border) return mix(bg, ink, .55); if (ln == null || y < pad) return mix(bg, [255, 255, 255], noise(x >> 3, y >> 3, 4) * .08);
      const lx0 = (w - ln.length * 6 * S) / 2, cx = Math.floor((x - lx0) / S), cy = Math.floor((y - pad - li * 9 * S) / S) - 1, ch = Math.floor(cx / 6), col = cx % 6, g = FONT[ln[ch]];
      const on = g && col < 5 && cy >= 0 && cy < 7 && x >= lx0 && (g[cy] >> (4 - col)) & 1, wear = noise(x >> 2, y >> 2, 5) < .12;
      return on && !wear ? ink : mix(bg, [255, 255, 255], noise(x >> 3, y >> 3, 4) * .08); }); };
  const flagTex = kind => dtex('flag' + kind, 256, 128, (x, y) => {
    if (kind === 'jolly') { const dx = x - 128, dy = y - 56, skull = Math.hypot(dx, dy * 1.1) < 26 || (Math.abs(dx) < 16 && dy > 10 && dy < 34), eye = Math.hypot(Math.abs(dx) - 10, dy + 2) < 7, nose = Math.abs(dx) < 3 && dy > 8 && dy < 14;
      const bone = [[-1, 1], [1, 1]].some(([a]) => Math.abs((dx * a + (dy - 60) * 1.0)) < 6 && Math.abs(dx) < 46 && Math.abs(dy - 60) < 40) && dy > 34;
      return (skull && !eye && !nose) || bone ? [240, 236, 224] : [22, 20, 24]; }
    if (x < 112 && y < 70) { const st = (x % 14 - 7) ** 2 + (y % 14 - 7) ** 2 < 6; return st ? [250, 250, 250] : [40, 58, 120]; }
    return Math.floor(y / (128 / 13)) % 2 ? [245, 245, 245] : [190, 34, 44]; });

  // ---------- the sea ----------
  const SEA = { deep: hex(pl.sea_deep || '#0f6f9e'), lite: hex(pl.sea_lite || '#2fb3d6') }, N = 140, SZ = 360;
  const sg = new THREE.PlaneGeometry(SZ, SZ, N, N); sg.rotateX(-PI / 2); const sp = sg.attributes.position, scol = new Float32Array(sp.count * 3); sg.setAttribute('color', new THREE.BufferAttribute(scol, 3));
  const sea = mesh(sg, '#ffffff', null, 'sea_near', 'water', scene, { cast: false, mo: { vertexColors: true, roughness: .28, metalness: 0 } });
  const far = mesh(new THREE.PlaneGeometry(6000, 6000).rotateX(-PI / 2), '#' + SEA.deep.map(v => Math.round(v * .92).toString(16).padStart(2, '0')).join(''), [0, 0, -.25], 'sea_far', 'water', scene, { cast: false, mo: { roughness: .3 } });
  const waveH = (x, y, t) => .22 * Math.sin(x * .21 + t * 1.3) + .16 * Math.sin(y * .27 - t * 1.1 + x * .05) + .07 * Math.sin((x + y) * .9 + t * 2.4);
  const seaAt = t => { for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), y = -sp.getZ(i), r = Math.hypot(x, y), fade = 1 - sm((r - SZ * .36) / (SZ * .14)), h = waveH(x, y, t) * fade;
      sp.setY(i, h); const k = cl(.45 + h * 1.6, 0, 1); scol[i * 3] = (SEA.deep[0] + (SEA.lite[0] - SEA.deep[0]) * k) / 255; scol[i * 3 + 1] = (SEA.deep[1] + (SEA.lite[1] - SEA.deep[1]) * k) / 255; scol[i * 3 + 2] = (SEA.deep[2] + (SEA.lite[2] - SEA.deep[2]) * k) / 255; }
    for (let i = 0; i < scol.length; i++) scol[i] = Math.pow(scol[i], 2.2);   // vertex colours are linear
    sp.needsUpdate = true; sg.attributes.color.needsUpdate = true; sg.computeVertexNormals(); };
  seaAt(0);
  // white wave marks (Rick's little white squiggles on the water)
  const markG = new THREE.TorusGeometry(.9, .07, 4, 12, PI * .7); markG.rotateX(-PI / 2); const MK = 260, marks = new THREE.InstancedMesh(markG, mat('#f4fbff', { roughness: .5 }), MK), mk = [];
  for (let i = 0; i < MK; i++) { const r = 8 + Math.pow(R(), 1.4) * 150, a = R() * PI * 2; mk.push([Math.cos(a) * r, Math.sin(a) * r, R() * PI * 2, .6 + R() * 1.1, R() * 6]); }
  add(marks, 'wave_marks', 'water', scene, { cast: false });
  const markAt = t => { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(); mk.forEach(([x, y, a, k, ph], i) => { const p = V(x + Math.sin(t * .3 + ph) * .6, y, waveH(x, y, t) + .05), life = .55 + .45 * Math.sin(t * .8 + ph);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a); s.set(k * life, 1, k * life); m4.compose(p, q, s); marks.setMatrixAt(i, m4); }); marks.instanceMatrix.needsUpdate = true; };
  markAt(0);
  scene.userData.theme = 'sea'; scene.userData.horizon = true; scene.userData.seaY = -9999;   // the set makes its own horizon: sea to 6 km and islands

  // ---------- islands: rock pillars with green tops, arches, waterfalls; a palm island ----------
  const SPHc = new THREE.SphereGeometry(1, 12, 9);
  const rockC = ['#e6cfa0', '#dcc08c', '#f0dcb4', '#cfb184'], green = ['#5fa64a', '#4e9440', '#76b858'];
  const pillar = (x, y, h, r, parent = scene) => { const g = new THREE.CylinderGeometry(r * .82, r * 1.08, h, 11, 10), p = g.attributes.position, col = new Float32Array(p.count * 3), base = hex(rockC[Math.floor(R() * 4)]), s0 = R() * 99;
      for (let i = 0; i < p.count; i++) { const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i), a = Math.atan2(vz, vx), j = 1 + .16 * Math.sin(a * 3 + vy * .2 + s0) + .1 * Math.sin(a * 7 + vy * .5); p.setX(i, vx * j); p.setZ(i, vz * j);
        const band = Math.floor((vy + h / 2) / (h / 7)) % 2, sh = band ? .92 : 1.04, c = mix(base, [120, 90, 60], (1 - (vy + h / 2) / h) * .18); for (let k = 0; k < 3; k++) col[i * 3 + k] = Math.pow(cl(c[k] * sh, 0, 255) / 255, 2.2); }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
      const m = mesh(g, '#ffffff', [x, y, h / 2 - 1], 'rock_pillar', 'stone', parent, { mo: { vertexColors: true, roughness: .95 }, cast: false });
      for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2 + R(), rad = r * (.4 + R() * .5); mesh(new THREE.SphereGeometry(r * (.45 + R() * .25), 9, 6), green[k % 3], [x + Math.cos(a) * rad * .6, y + Math.sin(a) * rad * .6, h - 1 + r * .1], 'pillar_top', 'foliage', parent, { cast: false }).scale.y = .45; }
      for (let k = 0; k < 3; k++) { const a = R() * PI * 2, vl = mesh(new THREE.PlaneGeometry(r * .5, h * (.15 + R() * .25)), '#4a8e3c', null, 'vine', 'foliage', parent, { cast: false, mo: { side: THREE.DoubleSide } }); vl.position.copy(V(x + Math.cos(a) * r * .95, y + Math.sin(a) * r * .95, h - 1 - h * .12)); vl.rotation.y = -a + PI / 2; }
      return m; };
  const waterfall = (x, y, h, w) => { mesh(new THREE.PlaneGeometry(w, h), '#dff6ff', [x, y, h / 2 - .5], 'waterfall', 'water', scene, { cast: false, mo: { emissive: '#7fc9e6', emissiveIntensity: .25, side: THREE.DoubleSide } });
    for (let k = 0; k < 6; k++) mesh(new THREE.SphereGeometry(w * .35, 8, 6), '#ffffff', [x + rr(-w, w) * .6, y + rr(-1, 1), .2], 'waterfall_foam', 'water', scene, { cast: false }).scale.y = .5; };
  if (W0.islands !== false) {
    const near = new THREE.Box2(new THREE.Vector2(-140, -40), new THREE.Vector2(60, 110));
    for (let i = 0; i < 46; i++) { const a = R() * PI * 2, d = 150 + Math.pow(R(), .8) * 420, x = Math.cos(a) * d, y = Math.sin(a) * d; if (near.containsPoint(new THREE.Vector2(x, y))) continue;
      const cl3 = 1 + Math.floor(R() * 3); for (let k = 0; k < cl3; k++) { const h = rr(28, 70) * (d > 400 ? 1.4 : 1), r = rr(5, 11); pillar(x + rr(-14, 14), y + rr(-14, 14), h, r); if (R() < .28) waterfall(x + r * .9, y - r * .9, h * .7, r * .5); }
      if (R() < .25) { const ar = mesh(new THREE.TorusGeometry(rr(14, 24), rr(3, 5), 7, 18, PI), rockC[1], null, 'rock_arch', 'stone', scene, { cast: false }); ar.position.copy(V(x, y, rr(18, 34))); ar.rotation.y = R() * PI; } }
  }
  // cartoon clouds: white puff clusters far out (Rick's sky always has a few)
  if (pl.clouds !== false) for (let i = 0; i < 26; i++) { const a = R() * PI * 2, d = 380 + R() * 700, cx = Math.cos(a) * d, cy = Math.sin(a) * d, cz = 70 + R() * 130, k = 14 + R() * 22, cg = new THREE.Group(); cg.name = 'cloud'; scene.add(cg);
    for (let j = 0; j < 7; j++) { const m = mesh(SPHc, '#ffffff', null, 'cloud_puff', 'sky', cg, { cast: false, mo: { roughness: 1, emissive: '#dfe9f5', emissiveIntensity: .35 } }); m.position.copy(V(cx + (j - 3) * k * .55, cy + rr(-.2, .2) * k, cz + Math.sin(j / 6 * PI) * k * .45)); m.scale.set(k * rr(.5, .75), k * rr(.4, .6), k * rr(.5, .7)); } }
  const palm = (x, y, z, h, parent = scene) => { let px = x, pz = z; const lean = rr(-.25, .25); for (let k = 0; k < 6; k++) { cyl(.22 - k * .02, h / 6 + .05, [px, y, pz], '#8a6a44', 'palm_trunk', 'wood', parent, { r2: .2 - k * .02, seg: 7 }); px += lean * h / 6 * .4; pz += h / 6; }
    for (let k = 0; k < 7; k++) { const lf = mesh(new THREE.ConeGeometry(.5, 3.6, 4), green[k % 3], [px, y, pz], 'palm_leaf', 'foliage', parent); lf.rotation.set(PI / 2.3, k / 7 * PI * 2, 0, 'YXZ'); lf.scale.z = .25; } };

  // ---------- reusable props ----------
  const ironC = '#2c2d33', woodC = '#7a4e2e';
  function cannon(parent, at, yaw, o = {}) {   // a cannon on a carriage, barrel along local +x; returns { group, barrel, muzzle (local plan) }
    const s = o.scale || 1, g = new THREE.Group(); g.position.copy(V(...at)); g.rotation.y = yaw; g.name = o.name || 'cannon'; parent.add(g);
    const pts = [[0, -1.25], [.16, -1.25], [.2, -1.15], [.34, -1.1], [.38, -.95], [.37, -.45], [.33, -.4], [.33, .2], [.29, .25], [.27, 1.05], [.3, 1.1], [.3, 1.2], [.16, 1.2], [.16, 1.12], [0, 1.12]].map(([r, y]) => new THREE.Vector2(r * s, y * s));
    const bg = new THREE.LatheGeometry(pts, 22); bg.rotateZ(-PI / 2); const barrel = new THREE.Group(); barrel.position.copy(V(0, 0, .72 * s)); g.add(barrel);
    add(new THREE.Mesh(bg, mat(ironC, { metalness: .6, roughness: .45 })), 'cannon_barrel', 'metal', barrel); add(new THREE.Mesh(new THREE.SphereGeometry(.13 * s, 10, 8), mat(ironC, { metalness: .6, roughness: .45 })), 'cannon_knob', 'metal', barrel).position.set(-1.33 * s, 0, 0);
    const bore = add(new THREE.Mesh(new THREE.CircleGeometry(.15 * s, 16), mat('#08080a')), 'cannon_bore', 'metal', barrel, { cast: false }); bore.rotation.y = PI / 2; bore.position.set(1.2 * s + .002, 0, 0);
    if (o.carriage !== false) { const c = o.carriage === 'fort' ? '#5a5f66' : o.color || '#8a3b2a';
      for (const sd of [-1, 1]) { const ch = box(1.7 * s, .12 * s, .7 * s, [-.35 * s, sd * .3 * s, .18 * s], c, 'carriage_cheek', 'wood', g); }
      box(1.2 * s, .5 * s, .12 * s, [-.3 * s, 0, .2 * s], c, 'carriage_bed', 'wood', g);
      for (const x of [-.9, .3]) for (const sd of [-1, 1]) { const w = mesh(new THREE.CylinderGeometry(.24 * s, .24 * s, .1 * s, 16), '#5b3a22', [x * s, sd * .42 * s, .24 * s], 'carriage_wheel', 'wood', g); w.rotation.x = PI / 2; mesh(new THREE.CylinderGeometry(.06 * s, .06 * s, .12 * s, 8), ironC, [x * s, sd * .42 * s, .24 * s], 'wheel_hub', 'metal', g).rotation.x = PI / 2; } }
    return { group: g, barrel, muzzle: [1.25 * s, 0, .72 * s], s };
  }
  const barrelP = (parent, at, o = {}) => { const s = o.scale || 1, pts = [[0, 0], [.3, 0], [.36, .2], [.39, .45], [.36, .7], [.3, .9], [0, .9]].map(([r, y]) => new THREE.Vector2(r * s, y * s));
    const g = new THREE.Group(); g.position.copy(V(...at)); parent.add(g); g.name = o.name || 'barrel'; add(new THREE.Mesh(new THREE.LatheGeometry(pts, 18), mat(o.color || '#9a6a3c')), 'barrel_body', 'wood', g, { mat: 'wood_grain' });
    for (const y of [.12, .32, .58, .78]) { const hp = add(new THREE.Mesh(new THREE.TorusGeometry((.35 + .04 * Math.sin(y * PI)) * s, .022 * s, 5, 22), mat('#3a3a40', { metalness: .5 })), 'barrel_hoop', 'metal', g); hp.rotation.x = PI / 2; hp.position.y = y * s; }
    if (o.label) { const t = label(o.label, { bg: '#c9a26a' }), lb = add(new THREE.Mesh(new THREE.PlaneGeometry(.62 * s, .62 * s * t.image.height / t.image.width), new THREE.MeshStandardMaterial({ map: t, roughness: .9 })), 'barrel_label', 'paper', g, { cast: false }); lb.position.set(0, .47 * s, .395 * s); }
    return g; };
  const crate = (parent, at, o = {}) => { const s = o.scale || 1, g = new THREE.Group(); g.position.copy(V(...at)); g.rotation.y = o.yaw || 0; parent.add(g); g.name = o.name || 'crate';
    const wood = new THREE.MeshStandardMaterial({ color: '#ffffff', map: planks(o.color || '#b88a54', 'c'), roughness: .85 }); wood.map.repeat.set(.6, .6);
    add(new THREE.Mesh(new THREE.BoxGeometry(1.1 * s, .8 * s, .8 * s), wood), 'crate_body', 'wood', g).position.y = .4 * s;
    for (const y of [.06, .74]) for (const z of [-.41, .41]) add(new THREE.Mesh(new THREE.BoxGeometry(1.14 * s, .08 * s, .03 * s), mat('#6a4628')), 'crate_batten', 'wood', g).position.set(0, y * s, z * s);
    if (o.label) { const t = label(o.label, { bg: o.bg || '#d7b47e' }), ww = .95 * s, lb = add(new THREE.Mesh(new THREE.PlaneGeometry(ww, Math.min(.55 * s, ww * t.image.height / t.image.width)), new THREE.MeshStandardMaterial({ map: t, roughness: .9 })), 'crate_label', 'paper', g, { cast: false }); lb.position.set(0, .4 * s, .43 * s); }
    if (o.straw) for (let k = 0; k < 14; k++) { const st = add(new THREE.Mesh(new THREE.BoxGeometry(.5 * s, .02, .02), mat('#e7c66a')), 'straw', 'cloth', g); st.position.set(rr(-.4, .4) * s, .82 * s, rr(-.3, .3) * s); st.rotation.set(rr(-.4, .4), R() * PI, rr(-.3, .3)); }
    return g; };
  const ballPile = (parent, at, o = {}) => { const r = o.r || .14, pts = []; for (let l = 0; l < 4; l++) { const n = 4 - l; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) pts.push([(i - (n - 1) / 2) * 2 * r, (j - (n - 1) / 2) * 2 * r, r + l * r * 1.42]); }
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 12, 9), mat(o.color || '#1c1c22', { metalness: .5, roughness: .4, ...(o.glow ? { emissive: '#ff5a10', emissiveIntensity: 1.6 } : {}) }), pts.length), m4 = new THREE.Matrix4();
    pts.forEach((p, i) => { const v = V(at[0] + p[0], at[1] + p[1], at[2] + p[2]); m4.makeTranslation(v.x, v.y, v.z); im.setMatrixAt(i, m4); }); return add(im, 'cannonball_pile', 'metal', parent); };
  const rope = (parent, at) => { for (let k = 0; k < 5; k++) { const t = add(new THREE.Mesh(new THREE.TorusGeometry(.36 - k * .03, .045, 6, 20), mat('#c9a46a')), 'rope_coil', 'rope', parent); t.rotation.x = PI / 2; t.position.copy(V(at[0], at[1], at[2] + .05 + k * .08)); } };
  const lantern = (parent, at) => { const g = new THREE.Group(); g.position.copy(V(...at)); parent.add(g); add(new THREE.Mesh(new THREE.BoxGeometry(.22, .3, .22), mat('#ffd27a', { emissive: '#ffb648', emissiveIntensity: 1.4 })), 'lantern_glass', 'lamp', g, { cast: false });
    add(new THREE.Mesh(new THREE.ConeGeometry(.17, .14, 4), mat('#2b2622')), 'lantern_cap', 'metal', g).position.y = .22; return g; };
  const flag = (parent, at, kind, w = 2.6) => { const g = new THREE.PlaneGeometry(w, w * .66, 10, 4), p = g.attributes.position; const f = add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: flagTex(kind), side: THREE.DoubleSide, roughness: .9 })), 'flag_' + kind, 'cloth', parent, { cast: false });
    f.position.copy(V(at[0] - w / 2, at[1], at[2])); movers.push(t => { for (let i = 0; i < p.count; i++) { const x = p.getX(i) + w / 2; p.setZ(i, Math.sin(x * 2.2 - t * 6) * .12 * x / w); } p.needsUpdate = true; }); return f; };

  // ---------- ships ----------
  function ship(id, at, kind) {   // kind: 'navy' | 'pirate' | 'ironclad'
    const iron = kind === 'ironclad', L = iron ? 40 : 36, B = iron ? 10 : 9.4, D = 3.2, deckZ = iron ? 1.6 : 2.6, g = new THREE.Group(), PAL = {
      navy: { low: '#4a2a1c', main: '#7a3f26', wale: '#1d1a1c', trim: '#e2b44a', rail: '#5e3320' }, pirate: { low: '#2a1c16', main: '#5a3a26', wale: '#151214', trim: '#9a2a22', rail: '#3d2618' },
      ironclad: { low: '#2a2c30', main: '#4c535c', wale: '#30343a', trim: '#6a727c', rail: '#3a3f46' } }[kind];
    g.name = 'ship_' + id; g.position.copy(V(at[0], at[1], 0)); g.rotation.y = (at[2] || 0) * PI / 180; scene.add(g);
    const w = u => B / 2 * (u < 0 ? 1 - .2 * u * u : Math.sqrt(Math.max(0, 1 - Math.pow(u, iron ? 3 : 2.3)))), top = u => deckZ + (iron ? .55 : 1.05) + (iron ? .2 : .9) * u * u * (u > 0 ? 1.3 : 1), keel = u => -D * (1 - Math.max(0, u - .6) / .4 * .7);
    const NS = 40, NM = 9, pos = [], col = [], idx = [], C = Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, hex(v)]));
    for (let i = 0; i <= NS; i++) { const u = -1 + 2 * i / NS, x = u * L / 2; for (let j = -NM; j <= NM; j++) { const s = 1 - Math.abs(j) / NM, y = Math.sign(j) * w(u) * Math.sqrt(Math.max(0, 1 - s * s * s)), z = top(u) - (top(u) - keel(u)) * s;   // j = 0 is the keel, j = +-NM the rail tops
      pos.push(x, z, -y); let c = z < .35 ? C.low : z > top(u) - .22 ? C.trim : (z > deckZ - .95 && z < deckZ - .55) ? C.wale : C.main; if (!iron && c === C.main && Math.floor(z / .3) % 2) c = mix(c, [0, 0, 0], .12);
      if (iron && c === C.main && (Math.floor(x / 2.2) + Math.floor(z / .8)) % 2) c = mix(c, [0, 0, 0], .1); col.push(...c.map(v => Math.pow(v / 255, 2.2))); } }
    const RW = 2 * NM + 1; for (let i = 0; i < NS; i++) for (let j = 0; j < RW - 1; j++) { const a = i * RW + j, b = a + RW; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    for (let j = 0; j < RW - 1; j++) idx.push(NM, j + 1, j);   // stern transom: a fan from the keel point
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); hg.setIndex(idx); hg.computeVertexNormals();
    add(new THREE.Mesh(hg, mat('#ffffff', { vertexColors: true, roughness: .8, side: THREE.DoubleSide, ...(iron ? { metalness: .35 } : {}) })), id + '_hull', iron ? 'metal' : 'wood', g, { mat: iron ? 'metal' : 'wood_planks' });
    // deck: planks you can stand on
    const sh = new THREE.Shape(), DS = 26; for (let i = 0; i <= DS; i++) { const u = -.98 + 1.94 * i / DS; sh[i ? 'lineTo' : 'moveTo'](u * L / 2, Math.max(.05, w(u) - .22)); } for (let i = DS; i >= 0; i--) { const u = -.98 + 1.94 * i / DS; sh.lineTo(u * L / 2, -Math.max(.05, w(u) - .22)); }
    const dg = new THREE.ShapeGeometry(sh); dg.rotateX(-PI / 2); const dt = iron ? stone('#6a7078', 'd') : planks(kind === 'pirate' ? '#9a6e44' : '#b6844e', 'd'), dm = new THREE.MeshStandardMaterial({ map: dt, roughness: .85 }); dt.repeat.set(1, 1);
    { const uv = dg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4, uv.getY(i) / 4); }
    const deck = add(new THREE.Mesh(dg, dm), id + '_deck', iron ? 'metal' : 'wood', g, { cast: false, mat: 'wood_planks' }); deck.position.y = deckZ;
    // rail cap along the bulwark
    for (const sd of [-1, 1]) { const pts = []; for (let i = 0; i <= 30; i++) { const u = -1 + 2 * i / 30; pts.push(V(u * L / 2, sd * w(u), top(u) + .04)); } const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .09, 6); add(new THREE.Mesh(tg, mat(PAL.rail)), id + '_rail', 'wood', g); }
    const portList = ports[id] = [], A = { deck: [0, 0, deckZ], bow: [L / 2 - 4, 0, deckZ], stern: [-L / 2 + 5, 0, deckZ] }, side = sd => sd > 0 ? 'P' : 'S';
    // gun ports in the bulwark with deck guns behind them, and the lower row of ports (they glow when the ship burns from inside)
    const gunU = iron ? [-.2, .15] : [-.55, -.3, -.05, .2, .45], guns = {};
    for (const sd of [-1, 1]) gunU.forEach((u, i) => { const x = u * L / 2, y = sd * (w(u) - .05), pz = deckZ + .25;
      const pm = box(.75, .08, .6, [x, y, pz], '#140e0c', id + '_port', 'wood', g, { cast: false }); pm.rotation.y = 0;
      const c = cannon(g, [x, sd * (w(u) - 1.75), deckZ], sd > 0 ? PI / 2 : -PI / 2, { name: id + '_gun', scale: iron ? 1.15 : 1, color: kind === 'pirate' ? '#5a3a26' : '#8a3b2a' });
      guns[side(sd) + (i + 1)] = c; c.group.userData.solid = true; });
    if (!iron) for (const sd of [-1, 1]) for (let u = -.7; u <= .62; u += .16) { const x = u * L / 2, y = sd * (w(u) + .02); const p2 = box(.55, .06, .5, [x, y, deckZ - 1.55], '#17100d', id + '_lower_port', 'wood', g, { cast: false, mo: { emissive: '#ff7a1a', emissiveIntensity: 0 } });
      p2.material = p2.material.clone(); portList.push(p2); }
    if (!iron) {
      // quarterdeck at the stern, ship's wheel, capstan, hatch, masts, sails, rigging, flag
      const qd = box(L * .2, w(-.75) * 2 - .5, .9, [-L / 2 + L * .1 + .3, 0, deckZ], '#a8784a', id + '_quarterdeck', 'wood', g, { material: new THREE.MeshStandardMaterial({ map: planks('#b88a54', 'q'), roughness: .85 }) });
      box(.6, 2.2, .9, [-L / 2 + L * .2 + .6, w(-.6) - 1.6, deckZ], '#8a5c34', id + '_stairs', 'wood', g);
      const wh = new THREE.Group(); wh.position.copy(V(-L / 2 + 4.6, 0, deckZ + .9 + 1.0)); wh.rotation.y = PI / 2; g.add(wh); add(new THREE.Mesh(new THREE.TorusGeometry(.55, .05, 6, 20), mat('#6a4022')), id + '_wheel_rim', 'wood', wh);
      for (let k = 0; k < 8; k++) { const sp2 = add(new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.5, 5), mat('#6a4022')), 'wheel_spoke', 'wood', wh); sp2.rotation.z = k / 8 * PI; } box(.2, .2, 1.0, [-L / 2 + 4.6, 0, deckZ + .9], '#6a4022', 'wheel_post', 'wood', g);
      A.wheel = [-L / 2 + 4.6, 0, deckZ + .9]; cyl(.45, .9, [L * .12, 0, deckZ], '#8a5c34', id + '_capstan', 'wood', g, { seg: 10 });
      const hatch = box(2.2, 1.8, .18, [L * .3, 0, deckZ], '#5a3a22', id + '_hatch', 'wood', g); for (let k = -3; k <= 3; k++) box(2.1, .06, .2, [L * .3, k * .25, deckZ], '#3a2414', 'hatch_grate', 'wood', g);
      const BR = (pl.brace ?? 34) * PI / 180;   // yards braced round (degrees): the sails show their faces from the side, as in Rick's ships
      const masts = [[-.42, 17], [.02, 23], [.44, 20]], sailC = kind === 'pirate' ? '#d8c8a4' : '#f1e6cc';
      masts.forEach(([u, h], mi) => { const x = u * L / 2; cyl(.32, h, [x, 0, deckZ], '#8a5a32', id + '_mast', 'wood', g, { r2: .2, seg: 10 }); cyl(.7, .25, [x, 0, deckZ + h * .62], '#6a4022', 'crows_nest', 'wood', g, { seg: 10 });
        [[.3, .5, 1], [.55, .72, .82], [.76, .9, .62]].forEach(([a, b, k]) => { const sw = B * 1.35 * k * (mi === 1 ? 1.1 : .95), shh = (b - a) * h; const yd = cyl(.1, sw + .6, [x + .25, 0, deckZ + b * h], '#6a4022', 'yard', 'wood', g, { seg: 6 }); yd.rotation.set(PI / 2, 0, BR, 'YZX'); yd.rotation.order = 'YXZ'; yd.rotation.set(PI / 2, BR, 0);
          const sgeo = new THREE.PlaneGeometry(sw, shh, 10, 6), spp = sgeo.attributes.position; for (let i = 0; i < spp.count; i++) { const sx = spp.getX(i) / sw + .5, sy = spp.getY(i) / shh + .5; spp.setZ(i, Math.sin(sx * PI) * Math.sin(sy * PI) * sw * .1); }
          sgeo.computeVertexNormals(); const sl = add(new THREE.Mesh(sgeo, mat(sailC, { side: THREE.DoubleSide, roughness: .95 })), id + '_sail', 'cloth', g); sl.position.copy(V(x + .55, 0, deckZ + (a + b) / 2 * h)); sl.rotation.y = PI / 2 + BR; });
        const shroud = []; for (const sd of [-1, 1]) for (let k = -2; k <= 2; k++) shroud.push([x, 0, deckZ + h * .95], [x + k * .55, sd * (w(u) - .05), top(u)]); line(shroud, '#2a1e16', id + '_shrouds', g);
        if (mi < 2) line([[x, 0, deckZ + h], [masts[mi + 1][0] * L / 2, 0, deckZ + masts[mi + 1][1] * .98]], '#2a1e16', 'stay', g); });
      const bs = cyl(.2, 11, [L / 2 - 1, 0, top(1) - .6], '#8a5a32', id + '_bowsprit', 'wood', g, { r2: .1, seg: 8 }); bs.rotation.z = -PI / 2.6; bs.position.copy(V(L / 2 + 2.2, 0, top(1) + 1.2));
      line([[L / 2 + 6.5, 0, top(1) + 3.3], [.44 * L / 2, 0, deckZ + 19.5]], '#2a1e16', 'jib_stay', g);
      flag(g, [.02 * L / 2, 0, deckZ + 23 + 1.0], kind === 'pirate' ? 'jolly' : 'us', 3.2); flag(g, [-L / 2 + .6, 0, top(-1) + 2.6], kind === 'pirate' ? 'jolly' : 'us', 2.2); cyl(.06, 3.2, [-L / 2 + .6, 0, top(-1)], '#4a3020', 'ensign_staff', 'wood', g);
      // deck dressing: barrels, ball pyramids, rope, buckets, lanterns, powder kegs
      const LB = pl.labels || {}, hero = kind === (pl.hero_ship || 'navy');
      barrelP(g, [L * .05, w(.05) - 2.6, deckZ], { name: id + '_barrel_a', label: hero ? LB.barrel_a : null }); barrelP(g, [L * .05 + .8, w(.05) - 2.9, deckZ], { name: id + '_barrel_b', label: hero ? LB.barrel_b : null }); barrelP(g, [L * .05 + .4, w(.05) - 2.0, deckZ], { name: id + '_barrel_c', scale: .9 });
      crate(g, [-L * .12, -w(-.1) + 2.4, deckZ], { name: id + '_crate_a', label: hero ? LB.crate_a : null, straw: hero && !!LB.crate_a }); crate(g, [-L * .12 - 1.2, -w(-.1) + 2.2, deckZ], { name: id + '_crate_b', label: hero ? LB.crate_b : null, yaw: PI + .2 });
      for (const sd of [-1, 1]) for (const u of [-.42, -.17, .33]) ballPile(g, [u * L / 2, sd * (w(u) - 2.7), deckZ], { r: .12 });
      rope(g, [L * .2, -1.6, deckZ]); rope(g, [-L * .3, 1.9, deckZ]); for (const [u, sd] of [[-.08, 1], [.28, -1]]) cyl(.18, .32, [u * L / 2, sd * (w(u) - 2.2), deckZ], '#8a6a44', 'bucket', 'wood', g, { r2: .22 });
      lantern(g, [-L / 2 + 1.4, 0, top(-1) + .5]); lantern(g, [.02 * L / 2 + .45, 0, deckZ + 2.4]);
      A.mast = [.02 * L / 2, 0, deckZ];
    } else {   // the ironclad: low iron hull, casemate, one funnel with a red band, pilot house
      box(L * .42, B * .62, 2.2, [-L * .05, 0, deckZ], '#4c535c', id + '_casemate', 'metal', g, { material: new THREE.MeshStandardMaterial({ map: stone('#5a626c', 'i'), roughness: .6, metalness: .35 }) });
      cyl(1.15, 7.5, [L * .1, 0, deckZ + 2.2], '#1c1c20', id + '_funnel', 'metal', g, { seg: 18 }); cyl(1.18, .9, [L * .1, 0, deckZ + 6.2], '#b0282a', 'funnel_band', 'metal', g, { seg: 18 });
      box(2, 2, 1.6, [L * .3, 0, deckZ], '#3a4048', id + '_pilot_house', 'metal', g); cyl(.06, 6, [-L / 2 + 1, 0, deckZ], '#2a2a30', 'flagstaff', 'metal', g); flag(g, [-L / 2 + 1, 0, deckZ + 5.6], 'us', 2.2);
      for (let k = 0; k < 24; k++) { const u = -.8 + k / 23 * 1.5; for (const sd of [-1, 1]) mesh(new THREE.SphereGeometry(.05, 5, 4), '#22262c', [u * L / 2, sd * (w(u) + .01), deckZ - .3], 'rivet', 'metal', g, { cast: false }); }
      A.funnel = [L * .1, 0, deckZ + 9.8];
    }
    A.guns = guns; A.L = L; A.B = B; A.deckZ = deckZ; ships[id] = { g, A, kind, w };
    for (const [k, c] of Object.entries(guns)) anchors[id + '_gun_' + k] = () => muzzleW(c);
    for (const k of ['deck', 'bow', 'stern', 'wheel', 'mast', 'funnel']) if (A[k]) anchors[id + '_' + k] = world(g, A[k]);
    return ships[id];
  }
  const muzzleW = c => { const v = c.barrel.localToWorld(new THREE.Vector3(c.muzzle[0], 0, 0)); return [v.x, -v.z, v.y]; };
  const muzzleDir = c => { const a = c.barrel.localToWorld(new THREE.Vector3(0, 0, 0)), b = c.barrel.localToWorld(new THREE.Vector3(1, 0, 0)); const d = b.sub(a).normalize(); return [d.x, -d.z, d.y]; };

  const def = (k, d) => W0[k] === false ? null : W0[k] || d;
  const navyAt = def('navy', [0, 0, 0]), pirAt = def('pirate', [4, 62, 180]), ironAt = W0.ironclad || null, fortAt = def('fort', [-95, 18, 20]);
  if (navyAt) ship('navy', navyAt, 'navy'); if (pirAt) ship('pirate', pirAt, 'pirate'); if (ironAt) ship('ironclad', ironAt, 'ironclad');
  scene.updateMatrixWorld(true);
  for (const [id, S] of Object.entries(ships)) { const other = Object.values(ships).find(o => o !== S); const toward = other ? other.g.position.clone().sub(S.g.position) : new THREE.Vector3(0, 0, -1);
    const loc = S.g.worldToLocal(S.g.position.clone().add(toward.normalize())); const sd = -loc.z > 0 ? 1 : -1; anchors[id + '_hull'] = world(S.g, [0, sd * S.A.B / 2, S.A.deckZ - 1.2]); }

  // ---------- the fort: stone quay, Rodman gun, tripod crane, HOT SHOT furnace, palm island ----------
  let crane = null, fort = null;
  if (fortAt) { const g = fort = new THREE.Group(); g.name = 'fort'; g.position.copy(V(fortAt[0], fortAt[1], 0)); g.rotation.y = (fortAt[2] || 0) * PI / 180; scene.add(g); const FZ = 2.2;
    mesh(new THREE.CylinderGeometry(46, 54, 3.2, 28), '#e6d29e', [0, 0, -1.1], 'island_sand', 'sand', g, { cast: false });
    mesh(new THREE.CylinderGeometry(40, 44, 1.2, 28), '#6fae4a', [-6, 6, 1.0], 'island_grass', 'grass', g, { cast: false });
    const qm = new THREE.MeshStandardMaterial({ map: stone('#c9c2b2', 'q'), roughness: .9 }); qm.map.repeat.set(4, 3);
    add(new THREE.Mesh(new THREE.BoxGeometry(30, FZ, 22), qm), 'fort_floor', 'stone', g, { cast: false, mat: 'cobble' }).position.copy(V(0, 0, FZ / 2));
    const wm = new THREE.MeshStandardMaterial({ map: stone('#b8ae9a', 'w'), roughness: .9 }); wm.map.repeat.set(5, 1);
    for (const [x, y, w2, d2] of [[0, -11.4, 30, .9], [15.4, 0, .9, 23.6], [-15.4, 0, .9, 23.6]]) add(new THREE.Mesh(new THREE.BoxGeometry(w2, 1.1, d2), wm), 'parapet', 'stone', g).position.copy(V(x, y, FZ + .55));
    for (let k = -6; k <= 6; k++) box(1.2, 1, .5, [k * 2.3, -11.4, FZ + 1.1], '#b8ae9a', 'merlon', 'stone', g);
    cyl(.1, 12, [-12, 8, FZ], '#e8e8e8', 'flagpole', 'metal', g, { seg: 8 }); flag(g, [-12, 8, FZ + 11.2], 'us', 3.0);
    const rod = cannon(g, [2, -4, FZ], -PI / 2, { name: 'fort_gun', scale: 2.3, carriage: 'fort' }); box(3.4, 3.4, .5, [2, -4, FZ], '#6a6e74', 'gun_platform', 'stone', g); anchors.fort_gun = () => muzzleW(rod); ships.fort = { A: { guns: { G: rod } } };
    crate(g, [-2.5, -2.2, FZ], { name: 'us_crate', label: 'U.S.', bg: '#c9a26a' }); ballPile(g, [5.6, -1.2, FZ], { r: .32 });
    // tripod gun crane: three legs to an apex, a pulley, rope and a hanging 1000 lb ball
    const C0 = [-4, 1.5, FZ], AH = 7.4, legs = [[-6.8, -1.2], [-1.2, -1.2], [-4, 5.0]];
    for (const [x, y] of legs) { const a = V(x, y, FZ), b = V(C0[0], C0[1], FZ + AH), d = b.clone().sub(a), Lg = d.length(), lg = add(new THREE.Mesh(new THREE.CylinderGeometry(.13, .18, Lg, 8), mat('#a77a46')), 'crane_leg', 'wood', g); lg.position.copy(a).addScaledVector(d, .5); lg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
    const pul = add(new THREE.Mesh(new THREE.TorusGeometry(.45, .1, 8, 20), mat('#3a3a40', { metalness: .5 })), 'crane_pulley', 'metal', g); pul.position.copy(V(C0[0], C0[1], FZ + AH - .6));
    const ball = add(new THREE.Mesh(new THREE.SphereGeometry(.56, 20, 14), mat('#1c1c22', { metalness: .5, roughness: .4 })), 'crane_ball', 'metal', g), sling = add(new THREE.Mesh(new THREE.TorusGeometry(.6, .05, 6, 20), mat('#8a6a3a')), 'crane_sling', 'rope', g);
    const rp = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), rl = new THREE.Line(rp, new THREE.LineBasicMaterial({ color: '#3a2a1a' })); rl.name = 'crane_rope'; rl.frustumCulled = false; g.add(rl);
    crane = { ball, sling, rp, top: V(C0[0], C0[1], FZ + AH - .6), at: C0, FZ, keys: (pl.crane || []).map(([t, h]) => [fr(t), h]) };
    // HOT SHOT furnace: brick block, dome, chimney, glowing mouth with red-hot balls, sign
    const F0 = [9, 6, FZ], bm = new THREE.MeshStandardMaterial({ map: brick('#c0573a', 'f'), roughness: .9 }); bm.map.repeat.set(2, 1.4);
    add(new THREE.Mesh(new THREE.BoxGeometry(6, 3.4, 4.4), bm), 'furnace_body', 'brick', g, { mat: 'brick' }).position.copy(V(F0[0], F0[1], FZ + 1.7));
    const dome = mesh(new THREE.SphereGeometry(2.6, 20, 10, 0, PI * 2, 0, PI / 2), '#d77a3e', [F0[0], F0[1], FZ + 3.4], 'furnace_dome', 'brick', g); dome.scale.set(1.1, .8, .8);
    cyl(.55, 3.4, [F0[0] + 1.8, F0[1] + 1, FZ + 3.8], '#a8452c', 'furnace_chimney', 'brick', g, { seg: 12 });
    box(2.6, .1, 1.3, [F0[0], F0[1] - 2.22, FZ + .9], '#2a1410', 'furnace_mouth_rim', 'metal', g);
    const glowM = mat('#ff9a3a', { emissive: '#ff6a14', emissiveIntensity: 2.2 }); box(2.3, .08, 1.0, [F0[0], F0[1] - 2.29, FZ + 1.05], '#ff9a3a', 'furnace_glow', 'lamp', g, { cast: false, material: glowM });
    for (let k = 0; k < 7; k++) mesh(new THREE.SphereGeometry(.17, 10, 8), '#ff7a2a', [F0[0] - .9 + k * .3, F0[1] - 2.42, FZ + 1.12 + (k % 2) * .1], 'hot_ball', 'lamp', g, { material: mat('#ffb060', { emissive: '#ff5010', emissiveIntensity: 2.4 }), cast: false });
    const sgn = add(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.0), new THREE.MeshStandardMaterial({ map: label('HOT SHOT', { bg: '#e9c06a', ink: '#5a1a10' }), roughness: .9 })), 'furnace_sign', 'paper', g, { cast: false }); sgn.position.copy(V(F0[0], F0[1] - 2.25, FZ + 2.6));
    ballPile(g, [F0[0] - 3.8, F0[1] - 2.6, FZ], { r: .17 }); barrelP(g, [F0[0] + 3.6, F0[1] - 2.4, FZ], { name: 'water_tub', label: null, color: '#7a5636' });
    for (const [x, y] of [[-20, 16], [-25, 9], [-17, 22], [18, 18], [24, 10], [-28, -4]]) palm(x, y, 1.6, rr(7, 10), g);
    anchors.fort_floor = world(g, [0, -6, FZ]); anchors.furnace_mouth = world(g, [F0[0], F0[1] - 2.3, FZ + 1.05]); anchors.furnace_sign = world(g, [F0[0], F0[1] - 2.3, FZ + 2.6]);
    anchors.crane_ball = () => { const v = crane.ball.getWorldPosition(new THREE.Vector3()); return [v.x, -v.z, v.y]; }; }

  // ---------- SHOTS: muzzle flash and smoke, recoil, the ball in flight, the hit ----------
  const ptW = p => typeof p === 'string' ? (typeof anchors[p] === 'function' ? anchors[p]() : anchors[p]) : p;
  const gunOf = k => { if (typeof k !== 'string') return null; const m = k.match(/^(.+)_gun_(\w+)$/); if (k === 'fort_gun') return ships.fort && ships.fort.A.guns.G; return m && ships[m[1]] ? ships[m[1]].A.guns[m[2]] : null; };
  const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, fog: true, ...o });
  const SPH = new THREE.SphereGeometry(1, 12, 9), CONE = new THREE.ConeGeometry(1, 2.4, 8), PLANK = new THREE.BoxGeometry(.07, .07, 1);
  const FX = (pl.shots || []).map((s, ei) => { const e = { ...s, f0: fr(s.at), T: s.flight ?? (s.ammo === 'heavy' ? 1.8 : 1.3), R: rng(1000 + ei * 77), g: new THREE.Group(), size: s.size || 1 }; e.g.name = 'shot_' + ei; scene.add(e.g); const r = e.R;
    e.flash = [0, 1].map(i => { const m = new THREE.Mesh(i ? CONE : SPH, basic(i ? '#ffcf5a' : '#fff4c0', { blending: THREE.AdditiveBlending })); e.g.add(m); return m; });
    e.smoke = Array.from({ length: 18 }, () => { const m = new THREE.Mesh(SPH, new THREE.MeshStandardMaterial({ color: '#f1eee8', transparent: true, depthWrite: false, roughness: 1 })); e.g.add(m); return { m, v: [r(), r(), r(), r()] }; });
    const am = e.ammo || 'round', ballC = am === 'hot' ? new THREE.MeshStandardMaterial({ color: '#ffb060', emissive: '#ff4a10', emissiveIntensity: 3 }) : mat('#18181c', { metalness: .5, roughness: .35 });
    e.ball = new THREE.Mesh(SPH, ballC); e.ball.scale.setScalar((am === 'heavy' ? .5 : .16) * e.size); e.g.add(e.ball);
    e.junk = am === 'langrage' ? Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(i % 3 === 0 ? new THREE.TorusGeometry(.08, .025, 4, 8) : i % 3 === 1 ? new THREE.BoxGeometry(.03, .03, .22) : new THREE.CylinderGeometry(.04, .05, .2, 6), mat(['#6a6a70', '#8a5a2a', '#3f7a4a', '#9a9a8a'][i % 4], { metalness: .3 })); e.g.add(m); return { m, v: [r() - .5, r() - .5, r() - .5, r()] }; }) : [];
    e.trail = am === 'carcass' || am === 'hot' || am === 'shell' ? Array.from({ length: 22 }, (_, i) => { const m = new THREE.Mesh(SPH, basic(i % 3 ? '#ff8a2a' : '#ffd25a', { blending: THREE.AdditiveBlending })); e.g.add(m); return m; }) : [];
    const hit = e.hit || 'none';
    e.spl = ['splinters', 'boom'].includes(hit) || am === 'langrage' ? (() => { const n = hit === 'boom' ? 90 : 70, im = new THREE.InstancedMesh(PLANK, mat('#d9b07a'), n); im.name = 'splinters'; e.g.add(im); return { im, n, v: Array.from({ length: n }, () => [r(), r(), r(), r(), r()]) }; })() : null;
    e.drops = hit === 'splash' || hit === 'bounce' || hit === 'boom' ? Array.from({ length: 34 }, () => { const m = new THREE.Mesh(SPH, mat('#e8f8ff', { roughness: .3 })); e.g.add(m); return { m, v: [r(), r(), r(), r()] }; }) : [];
    e.column = e.drops.length ? new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.2, 1, 12, 1, true), mat('#f4fcff', { transparent: true, side: THREE.DoubleSide })) : null; if (e.column) e.g.add(e.column);
    e.flames = hit === 'fire' || hit === 'lantern' || hit === 'boom' ? Array.from({ length: 40 }, (_, i) => { const m = new THREE.Mesh(i % 2 ? CONE : SPH, basic(['#ffd24a', '#ff9a2a', '#ff6a1a'][i % 3], { blending: THREE.AdditiveBlending })); e.g.add(m); return { m, v: [r(), r(), r(), r()] }; }) : [];
    e.black = hit === 'fire' || hit === 'lantern' || hit === 'boom' ? Array.from({ length: hit === 'boom' ? 34 : 24 }, () => { const m = new THREE.Mesh(SPH, new THREE.MeshStandardMaterial({ color: '#2a2422', transparent: true, depthWrite: false, roughness: 1 })); e.g.add(m); return { m, v: [r(), r(), r(), r()] }; }) : [];
    e.sparks = hit === 'bounce' || am === 'langrage' ? Array.from({ length: 40 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(.07, .07, .6), basic('#ffe28a', { blending: THREE.AdditiveBlending })); e.g.add(m); return { m, v: [r(), r(), r(), r()] }; }) : [];
    e.hole = hit === 'splinters' || hit === 'boom' ? new THREE.Mesh(new THREE.CircleGeometry(.5, 14), mat('#120c0a')) : null; if (e.hole) e.g.add(e.hole);
    e.light = new THREE.PointLight('#ffb050', 0, 30, 2); e.g.add(e.light); e.glow = new THREE.PointLight('#ff7a20', 0, 40, 1.6); e.g.add(e.glow);
    e.g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.userData.role = 'fx'; o.userData.noKeepOut = true; } });
    return e; });
  // AIM: a gun with a target turns (about its own vertical) to face it; ship guns stay within 35 degrees of their port
  for (const e of FX) { const gun = gunOf(e.gun), p1 = ptW(e.to); if (!gun || !p1) continue; const gp = gun.group.getWorldPosition(new THREE.Vector3());
    const par = gun.group.parent.getWorldQuaternion(new THREE.Quaternion()), py = new THREE.Euler().setFromQuaternion(par, 'YXZ').y, base0 = gun.group.userData.yaw0 ??= gun.group.rotation.y;
    let rel = Math.atan2(p1[1] + gp.z, p1[0] - gp.x) - py - base0; rel = Math.atan2(Math.sin(rel), Math.cos(rel)); gun.group.rotation.y = base0 + (e.gun === 'fort_gun' ? rel : cl(rel, -.6, .6)); gun.group.updateMatrixWorld(true); }
  for (const e of FX) { scene.updateMatrixWorld(true); e.p0 = ptW(e.gun) || [0, 0, 3]; e.p1 = ptW(e.to) || [e.p0[0], e.p0[1] + 40, 1]; }   // rest muzzle and target: the ball path and the ride camera use the same two points
  const shipNear = p => { let best = null, d = 1e9; for (const [id, S] of Object.entries(ships)) { if (!S.g) continue; const q = S.g.position, dd = Math.hypot(q.x - p[0], -q.z - p[1]); if (dd < d) { d = dd; best = id; } } return d < 30 ? best : null; };
  const P3 = p => V(p[0], p[1], p[2]), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), s3 = new THREE.Vector3();
  function shotAt(e, f) {
    const tt = (f - e.f0) / fps, hide = o => { o.visible = false; }; e.g.visible = tt >= -.05; if (!e.g.visible) return;
    for (const c of e.g.children) if (!c.isLight) c.visible = false;   // pooled pieces: each frame shows only what this moment needs
    const gun = gunOf(e.gun), p0 = e.p0, p1 = e.p1, dir = gun ? muzzleDir(gun) : (() => { const d = [p1[0] - p0[0], p1[1] - p0[1], 0], n = Math.hypot(...d) || 1; return d.map(v => v / n); })(), S = e.size;
    if (gun) { const k = tt < 0 ? 0 : tt < .08 ? tt / .08 : 1 - sm((tt - .3) / 1.4); gun.barrel.position.x = -.55 * gun.s * k * (tt >= 0 && tt < 1.8 ? 1 : 0); }
    // flash (5 frames) and the light it throws
    const fl = tt >= 0 && tt < 5 / fps; e.flash.forEach((m, i) => { m.visible = fl; if (!fl) return; const k = 1 - tt * fps / 5; m.position.copy(P3([p0[0] + dir[0] * (i ? 1.1 : .3) * S, p0[1] + dir[1] * (i ? 1.1 : .3) * S, p0[2] + dir[2] * (i ? 1.1 : .3) * S]));
      if (i) { m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), P3(dir).sub(P3([0, 0, 0])).normalize()); m.scale.set(.5 * S * (1 + k), .7 * S * (.6 + k), .5 * S * (1 + k)); } else m.scale.setScalar(.75 * S * (.5 + k)); m.material.opacity = .95; });
    e.light.position.copy(P3(p0)); e.light.intensity = fl ? 260 * S : 0;
    // muzzle smoke: puffs shoot out along the barrel, slow down, grow, rise and fade over 3.5 s
    e.smoke.forEach(({ m, v }) => { const t = tt - v[3] * .12; if (t < 0 || t > 3.6) return hide(m); m.visible = true; const sp = (3 + v[0] * 7) * S, dd = sp * (1 - Math.exp(-t * 2.2)) / 2.2, sideK = (v[1] - .5) * 1.6;
      m.position.copy(P3([p0[0] + dir[0] * dd - dir[1] * sideK * dd * .3, p0[1] + dir[1] * dd + dir[0] * sideK * dd * .3, p0[2] + dir[2] * dd + t * (.35 + v[2] * .4) + (v[2] - .5) * dd * .3]));
      m.scale.setScalar((.35 + t * .55 + v[2] * .4) * S); m.material.opacity = .9 * (1 - sm(t / 3.6)); m.material.color.set(t < .25 ? '#fff6dc' : '#eeeae4'); });
    // the ball (or the langrage junk) on a ballistic arc from the muzzle to the target
    const T = e.T, g = 6, fk = tt / T, inFlight = tt >= 0 && tt <= T, bp = k => { const t = k * T, vz = (p1[2] - p0[2]) / T + .5 * g * T; return [p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k, p0[2] + vz * t - .5 * g * t * t]; };
    const bounce = e.hit === 'bounce', after = tt - T;
    if (inFlight && !e.junk.length) { e.ball.visible = true; e.ball.position.copy(P3(bp(fk))); }
    else if (bounce && after > 0 && after < 1.6) { e.ball.visible = true; const bx = [p1[0] - dir[0] * after * 6 + after * 2, p1[1] - dir[1] * after * 6, p1[2] + after * 5 - .5 * 9 * after * after]; if (bx[2] < 0) return e.ball.visible = false, splash(e, tt, [bx[0], bx[1], 0], after); e.ball.position.copy(P3(bx)); }
    else e.ball.visible = false;
    e.junk.forEach(({ m, v }) => { if (!inFlight) return hide(m); m.visible = true; const q = bp(fk), sp = fk * 2.4; m.position.copy(P3([q[0] + (v[0]) * sp, q[1] + (v[1]) * sp, q[2] + v[2] * sp])); m.rotation.set(tt * 9 * v[0], tt * 7 * v[1], tt * 8 * v[2]); });
    e.trail.forEach((m, i) => { const k = fk - i * .012; if (!inFlight || k < 0) return hide(m); m.visible = true; m.position.copy(P3(bp(k))); const s = (e.ammo === 'carcass' ? .45 : .26) * (1 - i / e.trail.length) * S * (1 + .3 * Math.sin(f * 1.7 + i)); m.scale.setScalar(Math.max(.02, s)); m.material.opacity = .85 * (1 - i / e.trail.length); });
    // the hit
    const hit = e.hit || 'none', a = after;
    if (e.spl) { const on = a >= 0 && a < 3.2; e.spl.im.visible = on; if (on) { for (let i = 0; i < e.spl.n; i++) { const v = e.spl.v[i], sp = (4 + v[0] * 9) * (hit === 'boom' ? 1.6 : 1), az = (v[1] - .5) * 2.4, el = v[2] * 1.2, t = Math.min(a, .2 + v[3] * 1.1);
        const vx = -dir[0] * Math.cos(az) - dir[1] * Math.sin(az), vy = -dir[1] * Math.cos(az) + dir[0] * Math.sin(az); let z = p1[2] + sp * Math.sin(el) * t - .5 * 9.8 * t * t; z = Math.max(z, hit === 'boom' ? 0 : p1[2] - 1.5);
        e3.set(a * 11 * v[3], a * 7 * v[4], a * 5); q4.setFromEuler(e3); s3.set(1, 1, .3 + v[4] * .9); m4.compose(P3([p1[0] + vx * sp * Math.cos(el) * t * .6, p1[1] + vy * sp * Math.cos(el) * t * .6, z]), q4, s3); e.spl.im.setMatrixAt(i, m4); } e.spl.im.instanceMatrix.needsUpdate = true; } }
    if (e.hole) { e.hole.visible = a >= 0 && /hull/.test(String(e.to)); /* a hole only where the ball meets a hull */ if (a >= 0) { e.hole.position.copy(P3([p1[0] - dir[0] * .05, p1[1] - dir[1] * .05, p1[2]])); e.hole.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), P3([-dir[0], -dir[1], 0]).normalize()); e.hole.scale.setScalar(S * (hit === 'boom' ? 2.5 : 1)); } }
    e.sparks.forEach(({ m, v }) => { const t = (e.ammo === 'langrage' ? a : a) ; if (t < 0 || t > .5) return hide(m); m.visible = true; const sp = 6 + v[0] * 8; m.position.copy(P3([p1[0] + (v[1] - .5) * sp * t - dir[0] * sp * t * .5, p1[1] + (v[2] - .5) * sp * t - dir[1] * sp * t * .5, p1[2] + v[3] * sp * t])); m.lookAt(e.ball.position); m.material.opacity = 1 - t / .5; });
    if (hit === 'splash') splash(e, tt, [p1[0], p1[1], 0], a); else if (!bounce) { e.drops.forEach(({ m }) => hide(m)); if (e.column) hide(e.column); }
    if (hit === 'fire' || hit === 'lantern' || hit === 'boom') burn(e, f, a, p1, hit);
  }
  function splash(e, tt, p, a) { e.drops.forEach(({ m, v }) => { if (a < 0 || a > 1.6) return m.visible = false; m.visible = true; const sp = 4 + v[0] * 6, an = v[1] * PI * 2, up = 6 + v[2] * 8, t = a; const z = up * t - .5 * 9.8 * t * t;
      if (z < -.2) return m.visible = false; m.position.copy(P3([p[0] + Math.cos(an) * sp * t * .4, p[1] + Math.sin(an) * sp * t * .4, z])); m.scale.setScalar(.12 + v[3] * .16); });
    if (e.column) { const on = a >= 0 && a < 1.5; e.column.visible = on; if (on) { const h = 7 * e.size * Math.sin(Math.min(1, a / 1.5) * PI); e.column.position.copy(P3([p[0], p[1], h / 2])); e.column.scale.set(e.size * (1 + a), Math.max(.01, h), e.size * (1 + a)); } } }
  function burn(e, f, a, p1, hit) {
    const boom = hit === 'boom', lantern = hit === 'lantern', start = lantern ? 2.2 : 0, b = a - start, sid = shipNear(p1), S = e.size;
    if (lantern && sid && ports[sid]) ports[sid].forEach((m, i) => { m.material.emissiveIntensity = a < .4 ? 0 : 3.2 * sm((a - .4 - (i % 7) * .08) / 1.6) * (1 + .15 * Math.sin(f * .7 + i)); });
    e.glow.position.copy(P3([p1[0], p1[1], p1[2] + 1])); e.glow.intensity = a < 0 ? 0 : boom ? 900 * S * Math.max(0, 1 - a / 1.2) + 60 : (lantern ? 140 * sm(a / 2) : 0) + 260 * S * sm(b / 2.5) * (1 + .12 * Math.sin(f * .9));
    const zone = sid && ships[sid] ? ships[sid] : null;
    e.flames.forEach(({ m, v }, i) => { const t = boom ? a : b, lim = boom ? 1.4 : 1e9; if (t < v[3] * (boom ? .1 : 1.8) || t > lim) return m.visible = false; m.visible = true;
      let p; if (boom) { const r = (2 + 6 * v[0]) * S * sm(t / .5), an = v[1] * PI * 2, el = (v[2] - .2) * PI * .6; p = [p1[0] + Math.cos(an) * Math.cos(el) * r, p1[1] + Math.sin(an) * Math.cos(el) * r, Math.max(.3, p1[2] + Math.sin(el) * r + t * 3)]; m.scale.setScalar((2.6 + v[3] * 3.2) * S * (1 - .6 * t / lim)); m.material.color.set(t < .3 ? '#fff6c0' : t < .7 ? '#ffb040' : '#e0541a'); }
      else { const L = zone ? zone.A.L : 10, loc = [(v[0] - .5) * L * .8, (v[1] - .5) * (zone ? zone.A.B * .8 : 4), (zone ? zone.A.deckZ : p1[2]) + v[2] * 2]; p = zone ? world(zone.g, loc) : [p1[0] + loc[0] * .3, p1[1] + loc[1], loc[2]];
        const grow = sm((t - v[3] * 1.8) / 1.2), fl = 1 + .25 * Math.sin(f * (.9 + v[0]) + i * 2); m.scale.set(.6 * grow * fl * S * (1 + v[2]), (1.2 + v[1] * 1.6) * grow * fl * S, .6 * grow * fl * S * (1 + v[2])); p[2] += m.scale.y * .6; }
      m.position.copy(P3(p)); m.material.opacity = .9; });
    e.black.forEach(({ m, v }, i) => { const t = boom ? a - .55 - v[3] * .35 : b - 1 - v[3] * 6; if (t < 0) return m.visible = false; const life = boom ? 9 : 6, tt2 = boom ? t : t % life; if (boom && t > life) return m.visible = false; m.visible = true;
      let p; if (boom) { const stem = i < 12, h = stem ? (i / 12) * 14 * sm(t / 2.5) : 14 * sm(t / 2.5) + v[2] * 3, r = stem ? 1.5 + v[0] : (4 + v[0] * 6) * sm(t / 3), an = v[1] * PI * 2; p = [p1[0] + Math.cos(an) * r, p1[1] + Math.sin(an) * r, Math.max(0, p1[2]) + h]; m.scale.setScalar((stem ? 2.2 : 3.4 + v[2] * 2) * S * (.5 + sm(t / 2))); }
      else { const base = zone ? world(zone.g, [(v[0] - .5) * zone.A.L * .6, (v[1] - .5) * 3, zone.A.deckZ + 2]) : p1; p = [base[0] + tt2 * 1.2, base[1] + tt2 * .4, base[2] + tt2 * 3.2]; m.scale.setScalar((1 + tt2 * .8) * S); }
      m.position.copy(P3(p)); m.material.opacity = .85 * (1 - sm(tt2 / life)); });
  }

  // ---------- BALL CAMERA (CB 2026-12-21 "Pergerakan kamera di buat seperti ini"): measured in Rick's pirate film, the camera rides the ball across the water
  // to the other ship (0-3 s, 6.5-8.5 s, 59.5-61 s) or stays and turns with it (40-44 s). Pure in f, like every effect here.
  const G = 6, ballPV = (e, t) => { const T = e.T, vz = (e.p1[2] - e.p0[2]) / T + .5 * G * T, k = t / T; return [[e.p0[0] + (e.p1[0] - e.p0[0]) * k, e.p0[1] + (e.p1[1] - e.p0[1]) * k, e.p0[2] + vz * t - .5 * G * t * t], [(e.p1[0] - e.p0[0]) / T, (e.p1[1] - e.p0[1]) / T, vz - G * t]]; };
  const L3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), N3 = v => { const n = Math.hypot(...v) || 1; return v.map(x => x / n); };
  function camOver(f, c) { let out = null;
    for (const e of FX) { if (!e.cam) continue; const t = (f - e.f0) / fps, T = e.T, a = t - T; if (t < -.25 || a > 1.2) continue;
      const ride = q => { const [b, v] = ballPV(e, cl(q, 0, T)), d = N3(v), sd = N3([-d[1], d[0], 0]), k = (1.8 + 1.4 * sm(q / .5)) * e.size, up = 1.3 - .55 * sm(q / .5); return { pos: [b[0] - d[0] * k + sd[0] * .8, b[1] - d[1] * k + sd[1] * .8, b[2] - d[2] * k + up], aim: [b[0] + d[0] * 7, b[1] + d[1] * 7, b[2] + d[2] * 7 - .3] }; };
      let tgt, w;   // ride: starts above and beside the barrel, settles in behind the ball
      if (e.cam === 'ride') { if (t < .15) { tgt = ride(0); w = sm((t + .25) / .4); }                       // swing in behind the muzzle as it fires
        else if (a < 0) { tgt = ride(t); w = 1; }
        else { const r0 = ride(T - .12), d = N3(ballPV(e, T)[1]), back = (e.hit === 'boom' ? 11 : 1.8) * sm(a / .6); /* a blast pushes the lens far back */ tgt = { pos: [r0.pos[0] - d[0] * back, r0.pos[1] - d[1] * back, r0.pos[2] + back * .35], aim: L3(r0.aim, e.p1, sm(a / .3)) }; w = 1 - sm((a - .6) / .6); }
        tgt.roll = 9 * Math.sin(PI * cl(t / T, 0, 1)) * (e.p1[0] > e.p0[0] ? -1 : 1); }   // a little bank on the flight, as Rick's ride shots lean
      else if (e.cam === 'watch') { const b = ballPV(e, cl(t, 0, T))[0]; tgt = { pos: c.pos, aim: a < 0 ? b : L3(b, e.p1, sm(a / .3)) }; w = sm((t + .1) / .3) * (1 - sm((a - .5) / .7)); }
      if (!tgt || w <= 0) continue; out = { ...c, pos: L3(c.pos, tgt.pos, w), aim: L3(c.aim, tgt.aim, w), roll: (c.roll || 0) * (1 - w) + (tgt.roll || 0) * w, up: undefined }; c = out; }
    return out; }

  // ---------- per frame ----------
  const rockK = pl.rock ?? .6, base = Object.fromEntries(Object.entries(ships).filter(([, s]) => s.g).map(([k, s]) => [k, { y: s.g.position.y, rx: s.g.rotation.x, rz: s.g.rotation.z }]));
  const update = (f, t) => { seaAt(t); markAt(t); movers.forEach(m => m(t));
    for (const [k, s] of Object.entries(ships)) { if (!s.g || (k === (pl.hero_ship || 'navy') && !pl.rock_hero)) continue; const b = base[k], ph = k.length; s.g.position.y = b.y + Math.sin(t * .9 + ph) * .14 * rockK; s.g.rotation.x = b.rx + Math.sin(t * .7 + ph) * .022 * rockK; s.g.rotation.z = b.rz + Math.sin(t * .55 + ph * 2) * .012 * rockK; }
    if (crane) { const K = crane.keys; let h = .6; if (K.length) { h = K[0][1]; for (let i = 0; i < K.length - 1; i++) if (f >= K[i][0]) h = K[i][1] + (K[i + 1][1] - K[i][1]) * sm((f - K[i][0]) / Math.max(1, K[i + 1][0] - K[i][0])); }
      const sway = Math.sin(t * 2.1) * .06 * cl(h - .6, 0, 1); crane.ball.position.copy(V(crane.at[0] + sway, crane.at[1], crane.FZ + .56 + h - .6)); crane.sling.position.copy(crane.ball.position).add(new THREE.Vector3(0, .2, 0)); crane.sling.rotation.x = PI / 2;
      crane.rp.setFromPoints([crane.top.clone().add(new THREE.Vector3(.45, 0, 0)), crane.ball.position.clone().add(new THREE.Vector3(0, .6, 0))]); }
    scene.updateMatrixWorld(true); for (const e of FX) shotAt(e, f); };
  update(0, 0);
  const anchorsOut = {}; for (const [k, v] of Object.entries(anchors)) anchorsOut[k] = typeof v === 'function' ? (() => v()) : v;
  return { update, camOver, anchors: anchorsOut, objects: cnt.n, ships, fx: FX };
}
