// Interaction bench props (interact.mjs presets). Each builder returns { group, grip, tip, ... } in group-local metres, long axis +Y, the fist on "grip".
// Two-hand things give grip_left / grip_right; a lid or door gives "hinge" (an Object3D turned about hinge_axis by the "open" keys).
const M = (THREE, c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? .5, metalness: o.m ?? 0 });
const V = (THREE, x, y, z) => new THREE.Vector3(x, y, z);
const done = (g, o) => { g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return { group: g, ...o }; };
export function buildHammer(THREE) {   // claw-less carpenter's hammer: wood handle, steel head with a striking face on both ends (tip, tip2)
  const g = new THREE.Group(), h = new THREE.Mesh(new THREE.CylinderGeometry(.017, .019, .3, 12), M(THREE, '#9a6a3c', { r: .7 })); h.position.y = .15; g.add(h);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(.15, .05, .05), M(THREE, '#80868e', { r: .3, m: .8 })); hd.position.y = .3; g.add(hd);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .012, 14), M(THREE, '#b7bcc4', { r: .2, m: .9 })); f.rotation.z = Math.PI / 2; f.position.set(s * .078, .3, 0); g.add(f); }
  return done(g, { grip: V(THREE, 0, .07, 0), tip: V(THREE, .084, .3, 0), tip2: V(THREE, -.084, .3, 0) }); }
export function buildMug(THREE) {   // a tin mug with a side handle (grip kind "handle")
  const g = new THREE.Group(), b = new THREE.Mesh(new THREE.CylinderGeometry(.045, .042, .1, 20), M(THREE, '#3f6fa8', { r: .35 })); b.position.y = .05; g.add(b);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(.028, .008, 8, 16, Math.PI), M(THREE, '#3f6fa8', { r: .35 })); hd.rotation.z = -Math.PI / 2; hd.position.set(.045, .05, 0); g.add(hd);
  return done(g, { grip: V(THREE, .075, .05, 0), tip: V(THREE, 0, .1, 0) }); }
export function buildApple(THREE) {   // held from below, cupped (style sphere)
  const g = new THREE.Group(), a = new THREE.Mesh(new THREE.SphereGeometry(.045, 20, 14), M(THREE, '#c8312a', { r: .3 })); a.scale.y = .92; a.position.y = .045; g.add(a);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .022, 6), M(THREE, '#4a3020')); st.position.y = .095; g.add(st);
  const lf = new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 6), M(THREE, '#3c8a3a')); lf.scale.set(1.6, .3, .8); lf.position.set(.014, .1, 0); g.add(lf);
  return done(g, { grip: V(THREE, 0, .005, 0), tip: V(THREE, 0, .1, 0) }); }
export function buildPen(THREE) {   // a fountain pen, nib at +Y (style pinch)
  const g = new THREE.Group(), b = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .13, 10), M(THREE, '#1e2a44', { r: .3 })); g.add(b);
  const n = new THREE.Mesh(new THREE.ConeGeometry(.007, .025, 10), M(THREE, '#d9b44a', { r: .2, m: .9 })); n.position.y = .077; g.add(n);
  return done(g, { grip: V(THREE, 0, .035, 0), tip: V(THREE, 0, .09, 0) }); }
export function buildKnife(THREE) {   // chef's knife; a cross of two blades reads as a blade from any side of the flat card
  const g = new THREE.Group(), h = new THREE.Mesh(new THREE.BoxGeometry(.035, .12, .035), M(THREE, '#3a2416', { r: .7 })); h.position.y = -.02; g.add(h);
  for (const r of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.06, .24, .012), M(THREE, '#8a949c', { r: .2, m: .7 })); b.position.y = .16; b.rotation.y = r; g.add(b); }
  return done(g, { grip: V(THREE, 0, -.02, 0), tip: V(THREE, 0, .28, 0) }); }
export function buildBox(THREE) {   // a wooden keepsake box with a hinged lid (hinge at the back top edge), held by its two ends (style flat)
  const g = new THREE.Group(), w = M(THREE, '#8a5a32', { r: .6 }), b = new THREE.Mesh(new THREE.BoxGeometry(.3, .14, .2), w); b.position.y = .07; g.add(b);
  const hinge = new THREE.Group(); hinge.position.set(0, .14, -.1); g.add(hinge);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(.31, .03, .21), M(THREE, '#a06a3c', { r: .5 })); lid.position.set(0, .015, .1); hinge.add(lid);
  const lk = new THREE.Mesh(new THREE.BoxGeometry(.03, .03, .01), M(THREE, '#d4af4a', { r: .25, m: .9 })); lk.position.set(0, .0, .207); hinge.add(lk);
  const handle_obj = new THREE.Object3D(); handle_obj.position.set(-.1, .03, .21); hinge.add(handle_obj);   // where the fingers lift the lid: its front edge, a little to the opener's right
  const in_ = new THREE.Mesh(new THREE.BoxGeometry(.27, .01, .17), M(THREE, '#7a1f2a', { r: .9 })); in_.position.y = .125; g.add(in_);
  return done(g, { grip: V(THREE, 0, .07, 0), grip_left: V(THREE, -.15, .07, 0), grip_right: V(THREE, .15, .07, 0), hinge, hinge_axis: 'x', handle_obj }); }
export function buildCart(THREE) {   // a toy hand cart on four wheels, pushed along the table by its two handle ends
  const g = new THREE.Group(), w = M(THREE, '#b8803c', { r: .6 }), bd = new THREE.Mesh(new THREE.BoxGeometry(.28, .07, .16), w); bd.position.y = .06; g.add(bd);
  for (const [x, z] of [[-.1, -.08], [.1, -.08], [-.1, .08], [.1, .08]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .015, 14), M(THREE, '#2a2a2c', { r: .6 })); wh.rotation.x = Math.PI / 2; wh.position.set(x, .03, z); g.add(wh); }
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .08, 8), M(THREE, '#5a3a22')); p.position.set(s * .14, .12, 0); g.add(p); }
  return done(g, { grip: V(THREE, 0, .14, 0), grip_left: V(THREE, -.14, .15, 0), grip_right: V(THREE, .14, .15, 0) }); }
