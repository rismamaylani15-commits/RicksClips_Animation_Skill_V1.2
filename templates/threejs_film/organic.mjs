// ORGANIC SHAPES (2026-12-17, CB: "Bentuk pohon dan semak jangan bulat, buat seperti bentuk pohon asli"): trees, pines, bushes and rocks built
// like the real thing instead of balls. Everything is in three.js local coordinates (Y up, origin on the ground) and goes into a Group the caller
// places. Materials come from the caller: mats = { bark(col), leaves(col), rock(col) } (relief surfaces when kit3d relief is on).
//   lumpGeo(THREE, seed, { rough, detail, flat, sharp })   a lumpy, smooth-shaded blob of radius ~1 (crowns, leaf clumps, rocks)
//   broadTree(THREE, mats, { seed, h, cols })   trunk, forked branches, leaf clumps at the branch ends: an uneven crown with gaps
//   pineTree(THREE, mats, { seed, h, cols })    a straight trunk and 7-9 drooping tiers with jagged rims
//   bush(THREE, mats, { seed, w, cols })        clumps wider than tall, a few twigs poking out
//   rock(THREE, mats, { seed, r, col })         an angular stone with a flat underside
const cache = new Map();
const hash = (i, j, k, s) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7 + s * 13.3) * 43758.5453; return v - Math.floor(v); };
function noise3(x, y, z, s) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf), l = (a, b, t) => a + (b - a) * t;
  return l(l(l(hash(xi, yi, zi, s), hash(xi + 1, yi, zi, s), u), l(hash(xi, yi + 1, zi, s), hash(xi + 1, yi + 1, zi, s), u), v),
           l(l(hash(xi, yi, zi + 1, s), hash(xi + 1, yi, zi + 1, s), u), l(hash(xi, yi + 1, zi + 1, s), hash(xi + 1, yi + 1, zi + 1, s), u), v), w);
}
export function lumpGeo(THREE, seed = 1, o = {}) {
  const key = [seed, o.rough ?? .35, o.detail ?? 3, o.flat ?? 0, o.sharp ? 1 : 0].join('|'); if (cache.has(key)) return cache.get(key);
  const src = new THREE.IcosahedronGeometry(1, o.detail ?? 3), P = src.attributes.position, seen = new Map(), pos = [], idx = [];
  for (let i = 0; i < P.count; i++) {   // weld the icosahedron's split corners so the lump shades smooth, then push every corner out by 3D noise
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = x.toFixed(4) + ',' + y.toFixed(4) + ',' + z.toFixed(4); let j = seen.get(k);
    if (j === undefined) { j = pos.length / 3; seen.set(k, j);
      let n = noise3(x * 1.7 + seed, y * 1.7, z * 1.7, seed) * .62 + noise3(x * 4.3 + 7, y * 4.3, z * 4.3, seed + 1) * .38; if (o.sharp) n = 1 - Math.abs(n - .5) * 2;
      const r = 1 + (n - .5) * 2 * (o.rough ?? .35); let yy = y * r; if (o.flat && yy < -o.flat) yy = -o.flat + (yy + o.flat) * .15;
      pos.push(x * r, yy, z * r); }
    idx.push(j); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); cache.set(key, g); return g;
}
const rng = seed => { let s = (Math.abs(Math.round(seed * 1000)) % 233280) * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
const UP = [0, 1, 0];
function limb(THREE, g, mat, from, dir, len, r0, r1, name) {   // a tapered cylinder from a point along a direction
  const d = new THREE.Vector3(...dir).normalize(), m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 7), mat);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(...UP), d); m.position.set(from[0] + d.x * len / 2, from[1] + d.y * len / 2, from[2] + d.z * len / 2);
  m.name = name; m.userData.role = 'wood'; m.castShadow = true; m.receiveShadow = true; g.add(m); return [from[0] + d.x * len, from[1] + d.y * len, from[2] + d.z * len];
}
function clump(THREE, g, mat, at, r, R, o = {}) {   // a lumpy inner volume (shadowed, so gaps read dark) covered in leaf cards
  const sx = r * (1 + R() * .35), sy = r * (.72 + R() * .25), sz = r * (1 + R() * .35), m = new THREE.Mesh(lumpGeo(THREE, Math.floor(R() * 8) + 1, { rough: o.rough ?? .32, detail: o.detail ?? 2 }), mat);
  m.position.set(...at); m.scale.set(sx * .82, sy * .82, sz * .82); m.rotation.y = R() * 6.28;
  m.name = o.name || 'tree_crown'; m.userData.role = 'foliage'; m.castShadow = true; m.receiveShadow = true; g.add(m);
  if (o.col) { const leafSz = o.leaf ?? .17, n = Math.round(Math.min(260, 4 * Math.PI * sx * sz / (leafSz * leafSz) * 1.3));
    const L = new THREE.Mesh(cardsGeo(THREE, R, n, leafSz, sx, sy, sz), leafMat(THREE, 'broad', o.col)); L.position.set(...at); L.name = (o.name || 'tree_crown') + '_leaves'; L.userData.role = 'foliage'; L.castShadow = true; L.receiveShadow = true; g.add(L); }
  return m;
}
const shade = (THREE, col, k) => '#' + new THREE.Color(col).multiplyScalar(k).getHexString();
const pick = (R, a) => a[Math.floor(R() * a.length)];
// LEAF CARDS (2026-12-17, CB: "daun pohon dan semak tidak terlihat", "tekstur cemara aneh"): real leaves you can see. A canvas draws one leaf (broad) or a
// needle spray (pine) in light greys with alpha; the material colour tints it. Cards are merged into one mesh per clump or tier, their normals point
// out of the crown so the foliage shades as one soft volume.
const texCache = new Map(), matCache = new Map();
function leafTex(THREE, kind) {
  if (texCache.has(kind)) return texCache.get(kind); const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  if (kind === 'needle') { x.strokeStyle = '#8a8a7a'; x.lineWidth = 5; x.beginPath(); x.moveTo(64, 126); x.lineTo(64, 4); x.stroke();
    for (let y = 8; y < 122; y += 5) for (const sd of [-1, 1]) { const L = 26 + 22 * Math.sin(y / 126 * Math.PI); const g = 200 + ((y * 7) % 55); x.strokeStyle = `rgb(${g},${g},${g})`; x.lineWidth = 3;
      x.beginPath(); x.moveTo(64, y); x.lineTo(64 + sd * L, y - 12); x.stroke(); } }
  else { const g = x.createLinearGradient(20, 0, 108, 0); g.addColorStop(0, '#c8c8c8'); g.addColorStop(.5, '#ffffff'); g.addColorStop(1, '#b4b4b4');
    x.fillStyle = g; x.beginPath(); x.moveTo(64, 2); x.bezierCurveTo(118, 34, 112, 92, 64, 126); x.bezierCurveTo(16, 92, 10, 34, 64, 2); x.fill();
    x.strokeStyle = '#8c8c8c'; x.lineWidth = 3; x.beginPath(); x.moveTo(64, 10); x.lineTo(64, 122); x.stroke(); x.lineWidth = 1.5;
    for (let y = 30; y < 112; y += 16) for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(64, y); x.lineTo(64 + sd * 30, y - 14); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texCache.set(kind, t); return t;
}
function leafMat(THREE, kind, col) {
  const k = kind + col; if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color: col, map: leafTex(THREE, kind), alphaTest: .45, side: THREE.DoubleSide, roughness: .7 }));
  return matCache.get(k);
}
// n cards of size sz spread over an ellipsoid (radii rx, ry, rz) around c; each faces out of the crown with a random spin and tilt
function cardsGeo(THREE, R, n, sz, rx, ry, rz, long = 1) {
  const P = [], N = [], U = [], I = [];
  for (let i = 0; i < n; i++) {
    const u = R() * 2 - 1, a = R() * 6.283, s = Math.sqrt(1 - u * u), d = .72 + R() * .3, nx = s * Math.cos(a), ny = u, nz = s * Math.sin(a), cx = nx * rx * d, cy = ny * ry * d, cz = nz * rz * d;
    const nrm = new THREE.Vector3(nx, ny + .35, nz).normalize(), t1 = new THREE.Vector3().crossVectors(nrm, Math.abs(nrm.y) < .9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).normalize(), t2 = new THREE.Vector3().crossVectors(nrm, t1);
    const sp = R() * 6.283, ax = t1.clone().multiplyScalar(Math.cos(sp)).addScaledVector(t2, Math.sin(sp)), ay = t1.clone().multiplyScalar(-Math.sin(sp)).addScaledVector(t2, Math.cos(sp)), w = sz * (.75 + R() * .5) / 2, h = w * long;
    ax.addScaledVector(nrm, (R() - .5) * .8).normalize();
    const b = P.length / 3;
    for (const [i2, j2, uu, vv] of [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]]) { P.push(cx + ax.x * w * i2 + ay.x * h * j2, cy + ax.y * w * i2 + ay.y * h * j2, cz + ax.z * w * i2 + ay.z * h * j2); N.push(nx, ny, nz); U.push(uu, vv); }
    I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  g.userData.k3uvDone = true; return g;   // own UVs: the kit's box projection must not touch them
}
export function broadTree(THREE, mats, o = {}) {
  const R = rng(o.seed ?? 1), h = o.h ?? 4.5, cols = o.cols || ['#4f8f4a', '#3f7a3f', '#5e9a48', '#6aa04f'], g = new THREE.Group(), bark = mats.bark(o.bark || '#6b4a32');
  const lean = [(R() - .5) * .25, 1, (R() - .5) * .25], top = limb(THREE, g, bark, [0, 0, 0], lean, h * .62, h * .045, h * .028, 'tree_trunk');
  const ends = [top];
  for (let i = 0, n = 4 + Math.floor(R() * 3); i < n; i++) {   // main branches leave the trunk high up, reach out and up, fork once
    const a = i / n * 6.283 + R() * .8, y0 = h * (.4 + R() * .2), from = [lean[0] * y0, y0, lean[2] * y0], out = .7 + R() * .5;
    const e = limb(THREE, g, bark, from, [Math.cos(a) * out, .75 + R() * .5, Math.sin(a) * out], h * (.24 + R() * .14), h * .022, h * .012, 'tree_branch');
    ends.push(e); if (R() < .7) ends.push(limb(THREE, g, bark, e, [Math.cos(a + .6) * .6, .9, Math.sin(a + .6) * .6], h * (.1 + R() * .08), h * .011, h * .006, 'tree_branch')); }
  for (const e of ends) for (let i = 0, n = 1 + Math.floor(R() * 2); i < n; i++) { const c = pick(R, cols);   // leaf clumps on the branch ends: the crown is uneven, with gaps
    clump(THREE, g, mats.leaves(shade(THREE, c, .62)), [e[0] + (R() - .5) * h * .12, e[1] + R() * h * .06, e[2] + (R() - .5) * h * .12], h * (.12 + R() * .07), R, { col: c, leaf: h * .04 }); }
  { const c = pick(R, cols); clump(THREE, g, mats.leaves(shade(THREE, c, .62)), [top[0], top[1] + h * .1, top[2]], h * .16, R, { col: c, leaf: h * .04 }); }
  return g;
}
export function pineTree(THREE, mats, o = {}) {
  const R = rng(o.seed ?? 2), h = o.h ?? 6, cols = o.cols || ['#2f5a3a', '#3a6a40', '#28503a'], g = new THREE.Group(), bark = mats.bark(o.bark || '#5a3f28');
  limb(THREE, g, bark, [0, 0, 0], [0, 1, 0], h * .9, h * .03, h * .012, 'pine_trunk');
  const N = 7 + Math.floor(R() * 3), w0 = h * (.24 + R() * .06);
  for (let i = 0; i < N; i++) {   // tiers: a dark inner cone for volume, then drooping branches of needle sprays radiating out of the trunk
    const t = i / N, rad = w0 * Math.pow(1 - t, .85) + h * .03, th = h * .2 * (1 - t * .4), y = h * (.18 + t * .78), c = pick(R, cols);
    const core = new THREE.Mesh(new THREE.ConeGeometry(rad * .4, th * 1.1, 9), new THREE.MeshStandardMaterial({ color: shade(THREE, c, .45), roughness: .9 }));   // plain: a texture on a cone streaks core.position.set(0, y + th * .1, 0); core.name = 'pine_crown'; core.userData.role = 'foliage'; core.castShadow = true; g.add(core);
    const P = [], Nn = [], U = [], I = [], nb = Math.round(11 + rad * 10);
    for (let b = 0; b < nb; b++) { const a = b / nb * 6.283 + R() * .4, L = rad * (.85 + R() * .3), droop = th * (.25 + R() * .25), ca = Math.cos(a), sa = Math.sin(a);
      for (const [lift, wide] of [[0, 1], [.07, .8], [.14, .6]]) { const base = P.length / 3, w = L * .42 * wide, y0 = y - th * .35 + lift * th, x1 = ca * L, z1 = sa * L, y1 = y0 - droop;
        const px = -sa * w, pz = ca * w;   // the spray lies flat-ish along the branch, its width across it, tilted a little up
        for (const [qx, qy, qz, uu, vv] of [[-px, y0 + w * .25, -pz, 0, 0], [px, y0 - w * .25, pz, 1, 0], [x1 + px * .4, y1, z1 + pz * .4, 1, 1], [x1 - px * .4, y1 + w * .2, z1 - pz * .4, 0, 1]]) { P.push(qx, qy, qz); Nn.push(ca * .6, .8, sa * .6); U.push(uu, vv); }
        I.push(base, base + 1, base + 2, base, base + 2, base + 3); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I); geo.userData.k3uvDone = true;
    const m = new THREE.Mesh(geo, leafMat(THREE, 'needle', c)); m.rotation.y = R() * 6.28; m.name = 'pine_branches'; m.userData.role = 'foliage'; m.castShadow = true; m.receiveShadow = true; g.add(m); }
  return g;
}
export function bush(THREE, mats, o = {}) {
  const R = rng(o.seed ?? 3), w = o.w ?? .9, cols = o.cols || ['#4f8f4a', '#3f7a3f', '#5e9a48', '#6aa04f', '#2f6a3a'], g = new THREE.Group();
  for (let i = 0, n = 6 + Math.floor(R() * 5); i < n; i++) { const a = R() * 6.283, d = R() * w * .45, top = i > n * .6;
    const c = pick(R, cols); clump(THREE, g, mats.leaves(shade(THREE, c, .6)), [Math.cos(a) * d, w * (top ? .38 : .2) + R() * w * .12, Math.sin(a) * d], w * (top ? .2 : .28) * (.8 + R() * .4), R, { detail: 2, rough: .38, name: 'bush', col: c, leaf: .09 }); }
  const twig = mats.bark('#5a4232'); for (let i = 0; i < 3; i++) { const a = R() * 6.283; limb(THREE, g, twig, [0, w * .15, 0], [Math.cos(a), 1.2 + R(), Math.sin(a)], w * (.45 + R() * .2), .012, .004, 'bush_twig'); }
  return g;
}
export function rock(THREE, mats, o = {}) {
  const R = rng(o.seed ?? 4), r = o.r ?? .4, m = new THREE.Mesh(lumpGeo(THREE, 20 + Math.floor(R() * 6), { rough: .3, detail: 2, sharp: true, flat: .4 }), mats.rock(o.col || '#8a8478'));
  m.scale.set(r * (1.1 + R() * .4), r * (.6 + R() * .3), r * (.9 + R() * .4)); m.position.y = r * .25; m.rotation.y = R() * 6.28;
  m.name = o.name || 'rock'; m.userData.role = 'stone'; m.castShadow = true; m.receiveShadow = true; return m;
}
