// Interaction bench props (interact.mjs presets). Each builder returns { group, grip, tip, ... } in group-local metres, long axis +Y, the fist on "grip".
// Two-hand things give grip_left / grip_right; a lid or door gives "hinge" (an Object3D turned about hinge_axis by the "open" keys).
const M = (THREE, c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? .5, metalness: o.m ?? 0 });
const V = (THREE, x, y, z) => new THREE.Vector3(x, y, z);
const done = (g, o) => { g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return { group: g, ...o }; };
export function buildHammer(THREE) {   // claw-less carpenter's hammer, 39 cm (chunky enough to read at 9:16): wood handle, steel head with a striking face on both ends (tip, tip2)
  const g = new THREE.Group(), h = new THREE.Mesh(new THREE.CylinderGeometry(.02, .023, .36, 12), M(THREE, '#9a6a3c', { r: .7 })); h.position.y = .18; g.add(h);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(.18, .06, .06), M(THREE, '#80868e', { r: .3, m: .8 })); hd.position.y = .36; g.add(hd);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(.036, .036, .014, 14), M(THREE, '#b7bcc4', { r: .2, m: .9 })); f.rotation.z = Math.PI / 2; f.position.set(s * .094, .36, 0); g.add(f); }
  return done(g, { grip: V(THREE, 0, .08, 0), tip: V(THREE, .101, .36, 0), tip2: V(THREE, -.101, .36, 0) }); }
export function buildMug(THREE) {   // a tin mug with a side handle (grip kind "handle")
  const g = new THREE.Group(), b = new THREE.Mesh(new THREE.CylinderGeometry(.045, .042, .1, 20), M(THREE, '#3f6fa8', { r: .35 })); b.position.y = .05; g.add(b);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(.028, .008, 8, 16, Math.PI), M(THREE, '#3f6fa8', { r: .35 })); hd.rotation.z = -Math.PI / 2; hd.position.set(.045, .05, 0); g.add(hd);
  return done(g, { grip: V(THREE, .075, .05, 0), tip: V(THREE, 0, .1, 0) }); }
export function buildApple(THREE) {   // held from below, cupped (style sphere)
  const g = new THREE.Group(), a = new THREE.Mesh(new THREE.SphereGeometry(.045, 20, 14), M(THREE, '#c8312a', { r: .3 })); a.scale.y = .92; a.position.y = .045; g.add(a);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .022, 6), M(THREE, '#4a3020')); st.position.y = .095; g.add(st);
  const lf = new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 6), M(THREE, '#3c8a3a')); lf.scale.set(1.6, .3, .8); lf.position.set(.014, .1, 0); g.add(lf);
  return done(g, { grip: V(THREE, 0, .005, 0), tip: V(THREE, 0, .1, 0) }); }
export function buildPen(THREE) {   // a fountain pen, 18 cm and thick enough to read at 9:16, nib at +Y (style pinch)
  const g = new THREE.Group(), b = new THREE.Mesh(new THREE.CylinderGeometry(.011, .009, .15, 12), M(THREE, '#1e3a8a', { r: .3 })); g.add(b);
  const r = new THREE.Mesh(new THREE.CylinderGeometry(.0115, .0115, .012, 12), M(THREE, '#d9b44a', { r: .2, m: .9 })); r.position.y = -.035; g.add(r);
  const n = new THREE.Mesh(new THREE.ConeGeometry(.009, .03, 10), M(THREE, '#d9b44a', { r: .2, m: .9 })); n.position.y = .09; g.add(n);
  return done(g, { grip: V(THREE, 0, .04, 0), tip: V(THREE, 0, .105, 0) }); }
export function buildKnife(THREE) {   // chef's knife, 38 cm; a cross of two blades reads as a blade from any side of the flat card. tip / tip2: the middle of the edge (held level, aim false, the one facing down lands)
  const g = new THREE.Group(), h = new THREE.Mesh(new THREE.BoxGeometry(.04, .13, .04), M(THREE, '#3a2416', { r: .7 })); h.position.y = -.02; g.add(h);
  const bo = new THREE.Mesh(new THREE.BoxGeometry(.05, .015, .05), M(THREE, '#c0c6cc', { r: .2, m: .9 })); bo.position.y = .05; g.add(bo);
  for (const r of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.075, .26, .012), M(THREE, '#9aa4ac', { r: .15, m: .8 })); b.position.y = .17; b.rotation.y = r; g.add(b); }
  return done(g, { grip: V(THREE, 0, -.02, 0), tip: V(THREE, .0375, .17, 0), tip2: V(THREE, -.0375, .17, 0) }); }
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
