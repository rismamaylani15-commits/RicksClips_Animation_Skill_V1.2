// The jar of unsaid sorrys: a glass jar with a screw lid and folded paper slips that pile up inside.
// slips(f) = how many slips show at frame f; lidOpen(f) = 0..1 how far the lid is lifted;
// drops = frames where one slip falls from above into the jar; spill = [f0, f1] slips raining down around an overflowing jar;
// burst = frame where the slips fly up out of the open jar and flutter down. Returns { group, update(f) }.
export function makeJar(THREE, ctx, at, { scale = 1, slips = () => 0, lidOpen = () => 0, max = 60, drops = [], spill = null, burst = null, label = null } = {}) {
  const { B2T, toon } = ctx, g = new THREE.Group(); g.name = 'jar'; g.position.copy(B2T(at)); g.scale.setScalar(scale);
  const glass = new THREE.MeshStandardMaterial({ color: '#dff1f4', transparent: true, opacity: .35, roughness: .08, metalness: 0, depthWrite: false });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.075, .07, .22, 28, 1, true), glass); body.position.y = .11; body.name = 'jar_glass'; g.add(body);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .008, 28), glass); base.position.y = .004; g.add(base);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(.068, .068, .03, 28), toon('#c98a3c')); lid.name = 'jar_lid'; lid.position.y = .235; g.add(lid);
  if (label) {   // a paper label with a word on the front of the jar
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fbf6e8'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#2a1a1f'; x.lineWidth = 8; x.strokeRect(4, 4, 248, 120);
    x.fillStyle = '#c0392b'; x.font = 'bold 64px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, 128, 68);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const l = new THREE.Mesh(new THREE.PlaneGeometry(.1, .05), new THREE.MeshBasicMaterial({ map: t }));
    l.position.set(0, .1, .077); l.name = 'jar_label'; g.add(l);
  }
  const cols = ['#fbf6e8', '#f3e3b8', '#f6d7d0', '#e8eef8'], slip = (i) => new THREE.Mesh(new THREE.BoxGeometry(.05, .004, .034), toon(cols[i % 4]));
  // the slips inside, stacked from the bottom up
  const pieces = [];
  for (let i = 0; i < max; i++) { const m = slip(i); const a = i * 2.39996, r = .04 * Math.sqrt((i % 9 + .5) / 9);
    m.position.set(Math.cos(a) * r, .012 + i * .0034, Math.sin(a) * r); m.rotation.set((i * 37 % 60 - 30) * .02, a, (i * 53 % 60 - 30) * .02); m.visible = false; g.add(m); pieces.push(m); }
  // flying slips (drops, spill, burst): a pool reused by every moment
  const fly = []; for (let i = 0; i < 40; i++) { const m = slip(i + 1); m.visible = false; g.add(m); fly.push(m); }
  const h = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
  const update = f => {
    const n = Math.min(max, Math.round(slips(f))); pieces.forEach((p, i) => (p.visible = i < n));
    const k = lidOpen(f); lid.position.set(.11 * k, .235 + .05 * Math.sin(k * Math.PI), 0); lid.rotation.z = -1.2 * k;
    fly.forEach(m => (m.visible = false)); let u = 0;
    for (const d of drops) { const q = (f - d) / 14; if (q < 0 || q > 1 || u >= fly.length) continue; const m = fly[u++];   // one slip tumbles in from above
      m.visible = true; m.position.set(.02 * Math.sin(q * 6), .55 - .4 * q * q, .01); m.rotation.set(q * 7, q * 3, q * 5); }
    if (spill && f >= spill[0] && f < spill[1]) for (let i = 0; i < 18 && u < fly.length; i++) {   // the overflowing jar: slips rain down past it
      const per = 26, q = ((f - spill[0] + i * 7) % per) / per, m = fly[u++]; m.visible = true;
      m.position.set((h(i, 1) - .5) * .5, .7 - .75 * q, (h(i, 2) - .5) * .3); m.rotation.set(q * 9 + i, q * 4, Math.sin(q * 8 + i)); }
    if (burst != null && f >= burst) { const q = (f - burst) / 70; if (q < 1) for (let i = 0; i < 30 && u < fly.length; i++) {   // the open jar: slips fly up and flutter down
      const m = fly[u++], a = h(i, 3) * Math.PI * 2, sp = .25 + h(i, 4) * .35, up = .9 + h(i, 5) * .6, tt = q * 1.6;
      m.visible = true; m.position.set(Math.cos(a) * sp * tt, .24 + up * tt - .9 * tt * tt, Math.sin(a) * sp * tt); m.rotation.set(tt * 9 + i, tt * 5, Math.sin(tt * 10 + i) * 1.5); } }
  };
  update(0); return { group: g, update };
}
// a step schedule [[frame, count], ...] -> count at frame f (counts ease in over 10 frames, like a slip dropping in)
export const schedule = (steps) => f => { let c = 0; for (const [at, n] of steps || []) { if (f >= at + 10) c = n; else if (f >= at) c += (n - c) * (f - at) / 10; } return c; };
