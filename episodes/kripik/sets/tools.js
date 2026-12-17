// Hand-held tools and food for "Kripik Kentang" (held3d builders). Each builder returns { group, grip, tip } in group-local metres; the long axis
// is +Y (the grip standard of vector2d_characters/code/grips.mjs), the fist sits on "grip", the working end is "tip".
const M = (THREE, c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? .5, metalness: o.m ?? 0, side: o.side ?? THREE.FrontSide });
const out = (THREE, g, grip, tip, more = {}) => { g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return { group: g, grip: new THREE.Vector3(...grip), tip: new THREE.Vector3(...tip), ...more }; };
export function buildKnife(THREE) {   // a chef's knife: dark wooden handle, steel blade
  const g = new THREE.Group(), h = new THREE.Mesh(new THREE.BoxGeometry(.035, .12, .035), M(THREE, '#3a2416', { r: .7 })); h.position.y = -.02; g.add(h);
  for (const r of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.06, .24, .012), M(THREE, '#8a949c', { r: .2, m: .7 })); b.position.set(0, .16, 0); b.rotation.y = r; g.add(b); }   // a cross of two blades: reads as a blade from any side of the flat card
  return out(THREE, g, [0, -.02, 0], [0, .28, 0]); }
export function buildFork(THREE) {
  const g = new THREE.Group(), s = M(THREE, '#dcdfe4', { r: .25, m: .9 }), h = new THREE.Mesh(new THREE.BoxGeometry(.016, .14, .006), s); g.add(h);
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(.003, .05, .004), s); p.position.set(-.007 + i * .0047, .095, 0); g.add(p); } return out(THREE, g, [0, -.03, 0], [0, .12, 0]); }
export function buildShaker(THREE) {   // a tin salt shaker, holes up
  const g = new THREE.Group(), b = new THREE.Mesh(new THREE.CylinderGeometry(.028, .03, .1, 16), M(THREE, '#e8e2d2', { r: .4 })); g.add(b);
  const t = new THREE.Mesh(new THREE.CylinderGeometry(.03, .028, .025, 16), M(THREE, '#c0c4c8', { r: .3, m: .8 })); t.position.y = .062; g.add(t); return out(THREE, g, [0, -.01, 0], [0, .08, 0]); }
export function buildSkimmer(THREE) {   // a long iron skimmer for the frying kettle
  const g = new THREE.Group(), i = M(THREE, '#2a2a2c', { r: .5, m: .7 }), h = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .45, 8), i); h.position.y = .1; g.add(h);
  const d = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .008, 18), i); d.rotation.x = Math.PI / 2; d.position.y = .36; g.add(d); return out(THREE, g, [0, -.08, 0], [0, .36, 0]); }
export function buildQuill(THREE) {
  const g = new THREE.Group(), f = new THREE.Mesh(new THREE.ConeGeometry(.018, .22, 8), M(THREE, '#f4f0e6', { r: .8 })); f.position.y = .03; f.rotation.z = Math.PI; g.add(f);
  return out(THREE, g, [0, -.02, 0], [0, -.08, 0]); }
export function buildChip(THREE) {   // one golden chip pinched in the fingers
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(.035, 14, 8); geo.scale(1, 1, .14); const c = new THREE.Mesh(geo, M(THREE, '#efc25e', { r: .45, side: THREE.DoubleSide })); c.position.y = .03; g.add(c);
  return out(THREE, g, [0, 0, 0], [0, .06, 0]); }
export function buildPlate(THREE, o = {}) {   // a plate held level in front of the body with both hands, food on it ("food": fries | chips | none)
  const g = new THREE.Group(), p = new THREE.Mesh(new THREE.CylinderGeometry(.14, .11, .02, 24), M(THREE, '#ffffff', { r: .3 })); g.add(p);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.135, .006, 6, 28), M(THREE, '#3a5aa0', { r: .4 })); rim.rotation.x = Math.PI / 2; rim.position.y = .011; g.add(rim);
  if (o.food === 'fries') for (let i = 0; i < 10; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(.022, .022, .1), M(THREE, '#e8b45a', { r: .6 })); f.position.set((i % 4 - 1.5) * .03, .022 + Math.floor(i / 4) * .015, (Math.floor(i / 4) - 1) * .02); f.rotation.y = i * .6; g.add(f); }
  if (o.food === 'chips') { const geo = new THREE.SphereGeometry(.03, 12, 6); geo.scale(1, .14, 1); for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(geo, M(THREE, '#efc25e', { r: .45, side: THREE.DoubleSide })); const a = i * 2.4, r = .02 + (i % 4) * .025; c.position.set(Math.cos(a) * r, .02 + (i % 3) * .006, Math.sin(a) * r); c.rotation.set(i, i * .7, i * .3); g.add(c); } }
  return out(THREE, g, [0, 0, 0], [0, 0, 0], { grip_left: new THREE.Vector3(-.14, 0, 0), grip_right: new THREE.Vector3(.14, 0, 0) }); }
