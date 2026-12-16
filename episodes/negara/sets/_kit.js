// Shared pieces for "Negara": named mesh helpers, painted signs, a waving flag and the FLYING THINGS (coins, banknotes, papers,
// dust puffs, wheat) that burst on story words. Plan coordinates: metres, Z up, Y away from the camera.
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
  // the Hutt River flag: blue, gold and white bands with a white star; cloth waves on update
  const flagTex = () => { const c = document.createElement('canvas'); c.width = 384; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#1f4fa0'; x.fillRect(0, 0, 384, 128); x.fillStyle = '#f2c230'; x.fillRect(0, 128, 384, 128); x.fillStyle = '#ffffff'; x.fillRect(0, 118, 384, 20);
    x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 22 : 52; x.lineTo(90 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.closePath(); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const flag = (name, at, { pole = 3.2, w = 1.2, h = .8 } = {}) => {
    const g = new THREE.Group(); g.position.copy(B2T(at));
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.035, .045, pole, 12), toon('#d8d2c4')); p.position.y = pole / 2; p.castShadow = true; g.add(p);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8), toon('#e8c547')); knob.position.y = pole + .05; g.add(knob);
    const geo = new THREE.PlaneGeometry(w, h, 16, 6), base = geo.attributes.position.array.slice();
    const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide, roughness: .85 })); cloth.position.set(w / 2 + .04, pole - h / 2 - .05, 0); cloth.castShadow = true; g.add(cloth);
    add(g, name, 'cloth');
    const wave = t => { const a = geo.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const u = (base[i] + w / 2) / w; a[i + 2] = Math.sin(base[i] * 5 - t * 7) * .09 * u + Math.sin(base[i + 1] * 4 + t * 3) * .03 * u; } geo.attributes.position.needsUpdate = true; };
    return { group: g, wave, pole };
  };
  return { add, box, cyl, sign, flag, mat };
}

// FLYING THINGS. bursts: [{ at (frame), kind: coin|bill|paper|dust|wheat|lens, from: [x,y,z], n, dur (frames), spread, up, to? }]
// coins arc and spin, banknotes and papers flutter down, dust puffs swell and fade, 'lens' is one big paper flying to a point.
export function makeFly(THREE, scene, ctx, bursts) {
  const { B2T, toon } = ctx, h = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
  const billTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#8fc47a'; x.fillRect(0, 0, 128, 64); x.strokeStyle = '#3f6a35'; x.lineWidth = 6; x.strokeRect(4, 4, 120, 56); x.fillStyle = '#3f6a35'; x.beginPath(); x.arc(64, 32, 16, 0, 7); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const lensTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 720; const x = c.getContext('2d'); x.fillStyle = '#fbf6e8'; x.fillRect(0, 0, 512, 720); x.strokeStyle = '#2a1a1f'; x.lineWidth = 16; x.strokeRect(8, 8, 496, 704);
    x.textAlign = 'center'; x.fillStyle = '#c0392b'; x.font = '900 70px Arial Black, Arial'; x.fillText('TAGIHAN', 256, 130); x.fillText('PAJAK', 256, 210);
    x.fillStyle = '#2a1a1f'; x.font = '900 44px Arial Black, Arial'; x.fillText('UNTUK:', 256, 330); x.fillStyle = '#c0392b'; x.font = '900 110px Arial Black, Arial'; x.fillText('KAMU', 256, 460);
    x.strokeStyle = '#c0392b'; x.lineWidth = 10; x.beginPath(); x.ellipse(256, 600, 150, 60, -.15, 0, 7); x.stroke(); x.fillStyle = '#c0392b'; x.font = '900 52px Arial Black, Arial'; x.fillText('LUNASI!', 256, 618);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const geo = { coin: new THREE.CylinderGeometry(.03, .03, .006, 16), bill: new THREE.PlaneGeometry(.12, .06), paper: new THREE.PlaneGeometry(.16, .21), wheat: new THREE.CylinderGeometry(.005, .005, .08, 5), dust: new THREE.SphereGeometry(.12, 10, 8) };
  const mats = { coin: new THREE.MeshStandardMaterial({ color: '#e8c547', metalness: .9, roughness: .3 }), bill: new THREE.MeshStandardMaterial({ map: billTex, side: THREE.DoubleSide }), paper: toon('#fbf6e8'), wheat: toon('#e2bd52') };
  mats.paper.side = THREE.DoubleSide;
  const items = [];
  for (const [bi, b] of bursts.entries()) {
    if (b.kind === 'lens') { const m = new THREE.Mesh(new THREE.PlaneGeometry(.34, .48), new THREE.MeshBasicMaterial({ map: lensTex, side: THREE.DoubleSide })); m.name = 'lens_bill'; m.visible = false; scene.add(m); items.push({ b, m, i: 0, bi }); continue; }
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
      const flutter = b.kind === 'coin' ? 0 : 1, g = flutter ? 1.2 : 9.8, drag = flutter ? .55 : 1;
      let z = b.from[2] + vz * t * drag - .5 * g * t * t; if (flutter) z = Math.max(z, b.from[2] + vz * .35 - .55 * t * t * .5 - .3 * t);   // papers float down slowly
      const x = b.from[0] + Math.cos(ang) * r * t * drag + flutter * .12 * Math.sin(t * 5 + i), y = b.from[1] + Math.sin(ang) * r * t * .6 * drag;
      m.position.copy(B2T([x, y, Math.max(.01, z)])); m.rotation.set(t * (flutter ? 3 : 12) + i, t * 4 + i, flutter ? Math.sin(t * 6 + i) : t * 9);
    }
  };
  update(0); return { update };
}
