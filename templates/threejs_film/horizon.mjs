// HORIZON (CB 2026-12-16): an outdoor place never ends. The ground runs on to the horizon, roads run on with it, and every kind of
// place has its own far background that sinks into the sky through the scene fog (horizon colour, film.js baseLight):
//   film.json places.<p>.far = "city" | "houses" | "forest" | "hills" | "sea" | "mountains" or a list; default outdoors ["hills", "forest"].
// Far things are instanced (cheap), start 45 m out (clear of any set), never count as dressing (role sky) and are not exported.
export function makeHorizon(THREE, scene, { B2T, kinds = ['hills', 'forest'], seed = 1 } = {}) {
  let s = seed * 9301 + 49297; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const mark = (o, name) => { o.name = name; o.userData.role = 'sky'; o.userData.noExport = true; o.receiveShadow = false; o.castShadow = false; scene.add(o); return o; };
  const lam = col => new THREE.MeshLambertMaterial({ color: col });
  // 1 ground to the horizon, in the colour of the set's own ground, just under it
  let gcol = '#8a7a5a'; scene.traverse(o => { if (o.isMesh && o.userData.role === 'ground' && o.material && o.material.color && gcol === '#8a7a5a') gcol = '#' + o.material.color.getHexString(); });
  const g = new THREE.Mesh(new THREE.CircleGeometry(380, 64), lam(gcol)); g.rotation.x = -Math.PI / 2; g.position.copy(B2T([0, 0, -.24])); mark(g, 'far_ground');
  // 2 roads run on: a ground mesh named road / street / path / track is repeated along its long side out to 350 m both ways
  const roads = []; scene.traverse(o => { if (o.isMesh && o.userData.role === 'ground' && /road|street|path|track/.test(o.name)) roads.push(o); });
  for (const r of roads) { r.geometry.computeBoundingBox(); const b = r.geometry.boundingBox, sx = b.max.x - b.min.x, sz = b.max.z - b.min.z, along = sz > sx ? 'z' : 'x', L = Math.max(sx, sz);
    for (let k = 1; k * L < 350; k++) for (const sg of [-1, 1]) { const c = r.clone(); c.position[along] += sg * k * L; c.position.y -= .005; mark(c, 'far_road'); } }
  // 3 the far background, all round (any camera direction sees a horizon); the fog fades it into the sky
  const ring = (n, r0, r1) => Array.from({ length: n }, (_, i) => { const a = (i + R() * .8) / n * Math.PI * 2, d = r0 + (r1 - r0) * R(); return [Math.cos(a) * d, Math.sin(a) * d]; });
  const inst = (geo, mat, pts, scaleOf, name, lift = 0) => { const m = new THREE.InstancedMesh(geo, mat, pts.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    pts.forEach(([x, y], i) => { const sc = scaleOf(i), p = B2T([x, y, lift + sc.y * (geo.userData.base ?? 0)]); m4.compose(p, q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * 6.28), sc); m.setMatrixAt(i, m4);
      if (geo.userData.cols) m.setColorAt(i, c.set(geo.userData.cols[i % geo.userData.cols.length])); }); return mark(m, name); };
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, .5, 0);
  for (const kind of [].concat(kinds)) {
    if (kind === 'city') { const b = box.clone(); b.userData.cols = ['#8a8f98', '#a7a29a', '#6f7682', '#b4aea2', '#7d8590'];
      inst(b, new THREE.MeshLambertMaterial(), ring(160, 70, 280), () => new THREE.Vector3(10 + R() * 18, 14 + R() * 60, 10 + R() * 18), 'far_city'); }
    if (kind === 'houses') { const b = box.clone(); b.userData.cols = ['#e8dcc4', '#d8c0a0', '#c8d0d8', '#f0e4d0', '#d0b890']; const pts = ring(140, 48, 190);
      inst(b, new THREE.MeshLambertMaterial(), pts, () => new THREE.Vector3(6 + R() * 5, 4 + R() * 3, 6 + R() * 4), 'far_house_wall');
      const roof = new THREE.ConeGeometry(.75, 1, 4); roof.rotateY(Math.PI / 4); roof.translate(0, .5, 0); roof.userData.cols = ['#b0473a', '#8a3a30', '#6a5a4a', '#a85a3a'];
      inst(roof, new THREE.MeshLambertMaterial(), pts.map(p => p), () => new THREE.Vector3(10, 3.5, 10), 'far_house_roof', 6); }
    if (kind === 'forest') { const t = new THREE.ConeGeometry(.5, 1, 7); t.translate(0, .5, 0); t.userData.cols = ['#3f6a3a', '#4a7a40', '#345a32', '#5a8a48'];
      inst(t, new THREE.MeshLambertMaterial(), ring(260, 45, 220), () => { const h = 7 + R() * 12; return new THREE.Vector3(h * .45, h, h * .45); }, 'far_tree');
      const bsh = new THREE.SphereGeometry(.5, 8, 6); bsh.userData.cols = ['#4a7a40', '#5a8a48', '#3f6a3a'];
      inst(bsh, new THREE.MeshLambertMaterial(), ring(160, 45, 200), () => { const h = 5 + R() * 7; return new THREE.Vector3(h, h * .8, h); }, 'far_treetop', 3); }
    if (kind === 'hills') { const h = new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2); h.userData.cols = ['#7a9a5a', '#6a8a50', '#8aa868', '#5f7e4a'];
      inst(h, new THREE.MeshLambertMaterial(), ring(26, 150, 300), () => { const w = 60 + R() * 90; return new THREE.Vector3(w, 18 + R() * 35, w * (.6 + R() * .5)); }, 'far_hill'); }
    if (kind === 'mountains') { const m = new THREE.ConeGeometry(1, 1, 9); m.translate(0, .5, 0); m.userData.cols = ['#7a8496', '#6a7488', '#8890a0'];
      const pts = ring(22, 250, 340), scs = pts.map(() => { const hh = 80 + R() * 110; return new THREE.Vector3(hh * (.9 + R() * .5), hh, hh * (.9 + R() * .5)); }); let k = 0;
      inst(m, new THREE.MeshLambertMaterial(), pts, () => scs[k++], 'far_mountain'); k = 0;
      const cap = new THREE.ConeGeometry(1, 1, 9); cap.translate(0, .5, 0); cap.userData.cols = ['#f4f6fa'];   // snow caps: the top 28 %
      inst(cap, new THREE.MeshLambertMaterial(), pts, () => { const v = scs[k++]; return new THREE.Vector3(v.x * .28, v.y * .28, v.z * .28); }, 'far_snow'); }
    if (kind === 'sea') { const sea = new THREE.Mesh(new THREE.RingGeometry(60, 390, 64), new THREE.MeshStandardMaterial({ color: '#3f7fa8', roughness: .15, metalness: .3 })); sea.rotation.x = -Math.PI / 2; sea.position.copy(B2T([0, 0, -.18])); mark(sea, 'far_sea'); }
  }
}
// self-check (node, no browser): the module parses; the geometry needs three.js in the page
