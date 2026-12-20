// Rapier physics for the set (the deterministic build of @dimforge/rapier3d, from the user's fork of dimforge/rapier).
// A scene's "physics" key gives rigid bodies to some of its objects; the rest of the set (and the terrain) is the solid
// world they hit. The simulation runs on a fixed 1/(fps*4) step and every frame's result is kept, so frame f is always
// the same whatever order frames are drawn in (the deterministic build gives the same numbers on every machine).
//   "physics": { "gravity": [0, -9.81, 0], "bodies": [
//     { "id": "crate_3", "at": 1.2, "velocity": [0, 2, -3], "spin": [0, 4, 0], "shape": "box" | "ball" | "cylinder", "density": 400, "friction": 0.7, "restitution": 0.25 } ] }
// or the R3F film's list [{ "id", "t0", "vel", "spin", "bounce", "friction" }] (same meaning). "at": seconds the body is let go (held where the scene put it until then). Impacts above 0.8 m/s become events
// { type: 'impact', id, time, speed } (the footstep mixer gives them a sound).
import RAPIER from '@dimforge/rapier3d-deterministic-compat';
import { heightAt } from './terrain.js';

const SKIP = /grass|flower|blade|petal|leaf|paper/;

export async function makePhysics(THREE, world, doc, fps = 30) {
  await RAPIER.init();
  // two ways to write it: { gravity, bodies: [{ id, at, velocity, spin, shape, density, friction, restitution }] }, or the
  // list the R3F film reads (templates/r3f_film/src/FilmPhysics.tsx): [{ id, t0, vel, spin, bounce, friction }]
  const P = Array.isArray(doc.physics) ? { bodies: doc.physics.map(b => ({ id: b.id, at: b.t0, velocity: b.vel, spin: b.spin, restitution: b.bounce, friction: b.friction, shape: b.shape })) } : doc.physics, sub = 4, dt = 1 / (fps * sub), sim = new RAPIER.World(new RAPIER.Vector3(...(P.gravity || [0, -9.81, 0])));
  sim.timestep = dt; const queue = new RAPIER.EventQueue(true), ids = new Set(P.bodies.map(b => b.id));
  // the solid world: terrain as a height field, every other set piece as the box around it (per instance for instanced ones)
  if (doc.terrain) { const T = doc.terrain, n = Math.min(T.res || 160, 256), s = T.size, h = new Float32Array((n + 1) * (n + 1));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) h[i * (n + 1) + j] = heightAt(T, -s / 2 + s * i / n, -s / 2 + s * j / n);   // column-major: i along x, j along z
    sim.createCollider(RAPIER.ColliderDesc.heightfield(n, n, h, new RAPIER.Vector3(s, 1, s)).setFriction(0.9)); }
  world.root.updateMatrixWorld(true); const box = new THREE.Box3(), c = new THREE.Vector3(), e = new THREE.Vector3();
  const solid = (b) => { b.getCenter(c); b.getSize(e); if (e.x * e.y * e.z <= 1e-6 || e.y < 0.005) return; sim.createCollider(RAPIER.ColliderDesc.cuboid(e.x / 2, Math.max(e.y / 2, 0.01), e.z / 2).setTranslation(c.x, c.y, c.z).setFriction(0.8)); };
  for (const n of world.root.children) { if (ids.has(n.name) || SKIP.test(n.name) || /terrain/.test(n.name)) continue;
    if (n.isInstancedMesh) { if (!n.geometry.boundingBox) n.geometry.computeBoundingBox(); const m = new THREE.Matrix4();
      for (let i = 0; i < n.count; i++) { n.getMatrixAt(i, m); solid(n.geometry.boundingBox.clone().applyMatrix4(m.premultiply(n.matrixWorld))); } }
    else solid(box.setFromObject(n)); }
  // the bodies: a box (or ball) the size of the object in its own axes, its centre kept relative to the object's origin
  const bodies = P.bodies.map(spec => { const o = world.objects.get(spec.id); if (!o || !o.node) throw new Error(`physics: '${spec.id}' is not a single (non-instanced) object of the scene`);
    const node = o.node, q = node.quaternion.clone(); node.quaternion.identity(); node.updateMatrixWorld(true); box.setFromObject(node); node.quaternion.copy(q); node.updateMatrixWorld(true);
    const half = box.getSize(new THREE.Vector3()).multiplyScalar(0.5), off = box.getCenter(new THREE.Vector3()).sub(node.position), at = node.position.clone().add(off.clone().applyQuaternion(q));
    const body = sim.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(at.x, at.y, at.z).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }).setCcdEnabled(true));
    const shape = spec.shape === 'ball' ? RAPIER.ColliderDesc.ball(Math.min(half.x, half.y, half.z)) : spec.shape === 'cylinder' ? RAPIER.ColliderDesc.cylinder(half.y, Math.max(half.x, half.z))   // a cylinder along the object's own up axis (barrels, logs, cans)
      : RAPIER.ColliderDesc.cuboid(half.x, half.y, half.z);
    const col = sim.createCollider(shape.setDensity(spec.density ?? 500).setFriction(spec.friction ?? 0.7).setRestitution(spec.restitution ?? 0.2).setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS), body);
    body.setEnabled((spec.at ?? 0) <= 0); if ((spec.at ?? 0) <= 0) { if (spec.velocity) body.setLinvel(new RAPIER.Vector3(...spec.velocity), true); if (spec.spin) body.setAngvel(new RAPIER.Vector3(...spec.spin), true); }
    return { spec, node, off, body, handle: col.handle, released: (spec.at ?? 0) <= 0 }; });
  const byHandle = new Map(bodies.map(b => [b.handle, b])), frames = [], events = [];
  const record = () => frames.push(bodies.map(b => { const t = b.body.translation(), r = b.body.rotation(); return [t.x, t.y, t.z, r.x, r.y, r.z, r.w]; }));
  record();   // frame 0: as the scene placed them
  const advance = () => { const f = frames.length, t = f / fps;
    for (const b of bodies) if (!b.released && t >= b.spec.at) { b.released = true; b.body.setEnabled(true); if (b.spec.velocity) b.body.setLinvel(new RAPIER.Vector3(...b.spec.velocity), true); if (b.spec.spin) b.body.setAngvel(new RAPIER.Vector3(...b.spec.spin), true); }
    for (let k = 0; k < sub; k++) { sim.step(queue); queue.drainCollisionEvents((h1, h2, started) => { if (!started) return; for (const h of [h1, h2]) { const b = byHandle.get(h); if (!b) continue;
      const v = b.body.linvel(), speed = Math.hypot(v.x, v.y, v.z); if (speed > 0.8) events.push({ type: 'impact', id: b.spec.id, time: +(t - dt * (sub - 1 - k)).toFixed(4), speed: +speed.toFixed(2) }); } }); }
    record(); };
  const q = new THREE.Quaternion();
  return {
    bodies, events,
    /** Put every body where the simulation has it at frame f (simulating up to f once; earlier frames come from the cache). */
    apply(f) { f = Number.isFinite(f) ? Math.max(0, Math.round(f)) : 0; while (frames.length <= f) advance();
      bodies.forEach((b, i) => { const s = frames[f][i]; q.set(s[3], s[4], s[5], s[6]); b.node.quaternion.copy(q); b.node.position.set(s[0], s[1], s[2]).sub(b.off.clone().applyQuaternion(q)); b.node.updateMatrixWorld(true); }); },
    /** impacts that happened in frames (f0, f1] */
    impacts(t0, t1) { return events.filter(e => e.time > t0 && e.time <= t1); },
  };
}
