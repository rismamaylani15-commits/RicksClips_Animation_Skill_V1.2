// Rigid-body physics with Rapier (vendor/rapier.mjs, @dimforge/rapier3d-compat 0.21): things that fall, bounce, roll and settle for real.
// Baked ONCE per body (120 Hz, deterministic) from its pose on its start frame, then played back per frame: the result never depends on
// the order frames are rendered in. The world around it is exact: every visible set mesh within "near" metres becomes a static trimesh.
//   film.json "physics": [{ place, mesh: "<set mesh name>", f0, vel: [x, y, z] plan m/s, spin: [x, y, z] plan rad/s, bounce, friction, frames }]
//   a set can return the same list from build() as "physics"; interact.mjs "drop" uses it for a prop let go from the hand.
// shortcut: each body is baked alone (bodies do not hit each other), bake them together in one world when a scene needs piles.
import RAPIER from './vendor/rapier.mjs';
let ready = null;
export const initPhysics = () => (ready ||= RAPIER.init());
const P2T = (THREE, v) => new THREE.Vector3(v[0], v[2], -v[1]);   // plan (Z up, Y forward) -> three (Y up, -Z forward)

// statics: every visible, solid mesh near the start point (not the body, not cards, fists or held props: userData.noExport)
function addStatics(THREE, world, scene, body, at, near) {
  const skip = new Set(); body.traverse(o => skip.add(o)); let n = 0; const v = new THREE.Vector3(), box = new THREE.Box3();
  scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || skip.has(o) || o.userData.noExport || !o.geometry || !o.geometry.attributes.position) return;
    for (let p = o; p; p = p.parent) if (!p.visible || p.userData.noExport) return;
    const m = [].concat(o.material)[0]; if (m && (m.transparent && m.opacity < .5 || m.isSpriteMaterial || m.isLineBasicMaterial || m.isPointsMaterial)) return;
    box.setFromObject(o); if (box.distanceToPoint(at) > near) return;
    const pos = o.geometry.attributes.position, tri = o.geometry.index ? o.geometry.index.count / 3 : pos.count / 3; if (tri > 60000) return;
    const verts = new Float32Array(pos.count * 3); for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); verts.set([v.x, v.y, v.z], i * 3); }
    const idx = o.geometry.index ? Uint32Array.from(o.geometry.index.array) : Uint32Array.from({ length: pos.count }, (_, i) => i);
    world.createCollider(RAPIER.ColliderDesc.trimesh(verts, idx).setFriction(.7)); n++; });
  return n;
}

// one body: { obj (Object3D placed at its start pose), f0, vel, spin (plan), bounce, friction, frames, damp } -> { f0, poses: [[x, y, z, qx, qy, qz, qw], ...], impacts: [{ f, speed }], statics }
export function bakeBody(THREE, scene, b, fps = 30) {
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 }), sub = 4; world.timestep = 1 / (fps * sub);
  scene.updateMatrixWorld(true); const o = b.obj, p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); o.matrixWorld.decompose(p, q, s);
  const statics = addStatics(THREE, world, scene, o, p, b.near ?? 1.5);
  const inv = q.clone().invert(), pts = [], v = new THREE.Vector3();
  o.traverse(m => { if (!m.isMesh || !m.geometry.attributes.position) return; const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld).sub(p).applyQuaternion(inv); pts.push(v.x, v.y, v.z); } });
  const cd = RAPIER.ColliderDesc.convexHull(new Float32Array(pts)); if (!cd) throw new Error(`physics: ${o.name || 'body'} has no volume`);
  cd.setRestitution(b.bounce ?? .3).setFriction(b.friction ?? .7).setDensity(b.density ?? 700).setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS);
  const vel = P2T(THREE, b.vel || [0, 0, 0]), spin = P2T(THREE, b.spin || [0, 0, 0]);
  const rb = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x, p.y, p.z).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }).setLinvel(vel.x, vel.y, vel.z).setAngvel({ x: spin.x, y: spin.y, z: spin.z })
    .setLinearDamping(b.damp ?? .1).setAngularDamping(b.spin_damp ?? .6).setCcdEnabled(true));
  world.createCollider(cd, rb);
  const eq = new RAPIER.EventQueue(true), poses = [], impacts = [], N = b.frames ?? fps * 4; let last = -99, sp = 0;
  const pose = () => { const t = rb.translation(), r = rb.rotation(); return [t.x, t.y, t.z, r.x, r.y, r.z, r.w].map(x => +x.toFixed(5)); };
  poses.push(pose());
  for (let f = 1; f <= N; f++) {
    for (let k = 0; k < sub; k++) { const lv = rb.linvel(); sp = Math.hypot(lv.x, lv.y, lv.z); world.step(eq);
      eq.drainCollisionEvents((h1, h2, started) => { if (started && sp > .25 && f - last > 4) { impacts.push({ f: b.f0 + f, speed: +sp.toFixed(2) }); last = f; } }); }
    poses.push(pose()); if (rb.isSleeping()) break; }
  world.free(); return { f0: b.f0, poses, impacts, statics };
}
// put the body where the bake has it on frame f (world pose -> its parent's space); false before its start frame
export function playBody(THREE, obj, bake, f) {
  if (!bake || f < bake.f0) return false; const k = bake.poses[Math.min(bake.poses.length - 1, Math.round(f - bake.f0))];
  const m = new THREE.Matrix4().compose(new THREE.Vector3(k[0], k[1], k[2]), new THREE.Quaternion(k[3], k[4], k[5], k[6]), new THREE.Vector3().setFromMatrixScale(obj.matrixWorld));
  if (obj.parent) { obj.parent.updateMatrixWorld(true); m.premultiply(obj.parent.matrixWorld.clone().invert()); } m.decompose(obj.position, obj.quaternion, obj.scale); return true;
}

// node physics.mjs test: a box dropped on a floor settles ON it with a measured impact
if (typeof process !== 'undefined' && process.argv[1] && process.argv[1].endsWith('physics.mjs') && process.argv[2] === 'test') {
  const THREE = await import('./vendor/three.module.js'); await initPhysics(); const assert = (c, m) => { if (!c) { console.error('physics.mjs FAIL: ' + m); process.exit(1); } };
  const scene = new THREE.Scene(), floor = new THREE.Mesh(new THREE.BoxGeometry(2, .1, 2)); floor.position.y = -.05; scene.add(floor);
  const box = new THREE.Mesh(new THREE.BoxGeometry(.1, .1, .1)); box.position.set(0, .6, 0); box.rotation.set(.4, .2, .7); scene.add(box);
  const bk = bakeBody(THREE, scene, { obj: box, f0: 10, spin: [0, 0, 2] }); playBody(THREE, box, bk, 1e9); box.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(box); assert(bk.statics === 1, 'floor is a static collider'); assert(Math.abs(bb.min.y) < .012, `rests on the floor (bottom ${bb.min.y.toFixed(3)})`);
  assert(bk.impacts.length >= 1 && bk.impacts[0].f >= 18 && bk.impacts[0].f <= 21, 'impact measured after ~0.33 s of fall: ' + JSON.stringify(bk.impacts[0]));
  assert(!playBody(THREE, box, bk, 5), 'untouched before f0'); console.log('physics.mjs: PASS', bk.poses.length, 'frames, first impact f' + bk.impacts[0].f);
}
