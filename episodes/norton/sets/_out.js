// Outdoor pieces shared by the Dexter places: a labelled cargo crate, a coal heap, the sea, a plank wharf. Plan metres, Z up, Y away from the camera.
export function outKit(THREE, scene, ctx) {
  const { B2T, relief } = ctx, n = {};
  const add = (m, name, role, cast = true) => { n[name] = (n[name] || 0) + 1; m.name = n[name] > 1 ? `${name}_${String(n[name]).padStart(2, '0')}` : name; m.userData.role = role; m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m; };
  const labelTex = (text, col = '#2a1a1f') => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#b08a5a'; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = '#6a4a2a'; x.lineWidth = 8; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(0, i * 64); x.lineTo(256, i * 64); x.stroke(); }
    x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; const L = text.split('\n'); L.forEach((t, i) => { x.font = `900 ${t.length > 9 ? 30 : 40}px Arial Black, Arial`; x.fillText(t, 128, 128 + (i - (L.length - 1) / 2) * 46); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const crate = (name, at, s = .6, text = '', rot = 0) => { const side = relief('wood', '#a8825a', { seed: 11 + (n[name] || 0) }), lab = text ? new THREE.MeshStandardMaterial({ map: labelTex(text), roughness: .8 }) : side;
    const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), [side, side, side, side, side, lab]); m.position.copy(B2T([at[0], at[1], at[2] + s / 2])); m.rotation.y = rot;   // the label faces the camera (-Y)
    const m2 = new THREE.Mesh(new THREE.BoxGeometry(s * 1.02, s * 1.02, s * 1.02), new THREE.MeshStandardMaterial({ color: '#5a3a22', wireframe: true })); m.add(m2); return add(m, name, 'wood'); };
  const coalHeap = (name, at, r = 1.2, seed = 1) => { const g = new THREE.Group(); g.position.copy(B2T(at)); const mat = new THREE.MeshStandardMaterial({ color: '#1c1c20', roughness: .4, metalness: .35, flatShading: true });
    const R = i => { const v = Math.sin(seed * 31.7 + i * 17.3) * 9137.1; return v - Math.floor(v); };
    const core = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat); core.scale.y = .55; g.add(core);
    for (let i = 0; i < 40; i++) { const a = R(i) * 6.28, d = r * Math.sqrt(R(i + 40)), l = new THREE.Mesh(new THREE.DodecahedronGeometry(.06 + R(i + 80) * .1, 0), mat); l.position.set(Math.cos(a) * d, Math.max(.03, r * .55 * Math.sqrt(1 - (d / r) ** 2)), Math.sin(a) * d); l.rotation.set(i, i * 2, i * 3); g.add(l); }
    return add(g, name, 'rock'); };
  // the sea: kit wind.mjs rolls the waves and adds the glints (role water), so the plane is finely divided
  const sea = (name, y0, col = '#1f6fa8', w = 220) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 200, 440, 400), new THREE.MeshStandardMaterial({ color: col, roughness: .2, metalness: 0 })); m.rotation.x = -Math.PI / 2; m.position.copy(B2T([0, y0 + 100, .06])); scene.userData.seaY = Math.min(scene.userData.seaY ?? 1e9, y0); return add(m, name, 'water', false); };   /* seaY: the kit horizon stops its ground at the shore and lays the open sea (z .03) under this one */
  const wharf = (name, x0, x1, y0, y1, z = 0) => { const w = relief('wood', '#7a5a3a', { seed: 21 }), m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, .2, y1 - y0), w); m.position.copy(B2T([(x0 + x1) / 2, (y0 + y1) / 2, z - .1]));
    add(m, name, 'wood'); for (let x = x0 + .3; x < x1; x += 1.6) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.12, .14, 1.4, 10), relief('bark', '#4a3626', { seed: 22 })); p.position.copy(B2T([x, y1 - .1, z - .7])); add(p, 'wharf_post', 'wood'); }
    return m; };
  return { add, crate, coalHeap, sea, wharf, labelTex };
}
