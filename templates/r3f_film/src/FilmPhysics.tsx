// React Three Rapier (@react-three/rapier 2, Rapier 0.21) in the Remotion film, frame-exact. <Physics paused> never steps on
// its own; before a frame is drawn, stepTo(f) steps the world in fixed 1/(fps*4) s steps up to f (a frame before the last one
// puts every body back where it started and steps again from 0, like engine.frame). Scene JSON:
//   "physics": [{ "id": "<object id>", "t0": seconds it is let go (held still before), "vel": [x, y, z] m/s, "spin": [x, y, z] rad/s, "bounce", "friction" }]
// The body is the scene object itself (moved under a RigidBody, convex hull of its meshes); every set mesh within 3 m of the
// bodies is one fixed trimesh (instanced parts per instance), so it lands on the real set.
// shortcut: a rewind restores the bodies but not Rapier's contact cache, so a scrubbed Studio frame can differ a hair from a straight render.
import React, { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Physics, RigidBody, TrimeshCollider, useRapier, type RapierRigidBody } from '@react-three/rapier';
import { RigidBodyType } from '@dimforge/rapier3d-compat';

export type PhysicsSpec = { id: string; t0?: number; vel?: [number, number, number]; spin?: [number, number, number]; bounce?: number; friction?: number };
export type PhysicsHandle = { stepTo: (f: number) => void };
const SUB = 4, TAKEN = new WeakMap<THREE.Object3D, Map<string, { o: THREE.Object3D; p: THREE.Vector3; q: THREE.Quaternion }>>();

// every visible solid mesh near the bodies, in world space, as one vertex / index list
function staticsNear(root: THREE.Object3D, bodies: THREE.Object3D[], near = 3): [Float32Array, Uint32Array] | null {
  const skip = new Set<THREE.Object3D>(); bodies.forEach(b => b.traverse(o => skip.add(o)));
  const zone = new THREE.Box3(); bodies.forEach(b => zone.expandByObject(b)); zone.expandByScalar(near);
  const v: number[] = [], ix: number[] = [], p = new THREE.Vector3(), m = new THREE.Matrix4(), im = new THREE.Matrix4(), box = new THREE.Box3();
  root.updateMatrixWorld(true);
  root.traverse((o: any) => {
    if (!o.isMesh || skip.has(o) || !o.visible || !o.geometry?.attributes?.position || /grass|flower|blade|petal|leaf/.test(o.name)) return;
    const pos = o.geometry.attributes.position, idx = o.geometry.index, n = o.isInstancedMesh ? o.count : 1;
    for (let k = 0; k < n; k++) {
      m.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, im); m.multiply(im); }
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.copy(o.geometry.boundingBox).applyMatrix4(m); if (!box.intersectsBox(zone)) continue;
      const base = v.length / 3; for (let i = 0; i < pos.count; i++) { p.fromBufferAttribute(pos, i).applyMatrix4(m); v.push(p.x, p.y, p.z); }
      if (idx) for (let i = 0; i < idx.count; i++) ix.push(base + idx.getX(i)); else for (let i = 0; i < pos.count; i++) ix.push(base + i);
    }
  });
  return v.length ? [new Float32Array(v), new Uint32Array(ix)] : null;
}

const Stepper = forwardRef<PhysicsHandle, { fps: number; specs: PhysicsSpec[]; bodies: React.MutableRefObject<(RapierRigidBody | null)[]>; start: { p: THREE.Vector3; q: THREE.Quaternion }[] }>(({ fps, specs, bodies, start }, ref) => {
  const { step } = useRapier(), done = useRef(0), live = useRef<boolean[]>([]);
  const letGo = (f: number) => specs.forEach((s, i) => { const b = bodies.current[i]; if (!b || live.current[i] || f < Math.round((s.t0 ?? 0) * fps)) return;
    b.setBodyType(RigidBodyType.Dynamic, true); const [vx, vy, vz] = s.vel || [0, 0, 0], [sx, sy, sz] = s.spin || [0, 0, 0]; b.setLinvel({ x: vx, y: vy, z: vz }, true); b.setAngvel({ x: sx, y: sy, z: sz }, true); live.current[i] = true; });
  useImperativeHandle(ref, () => ({ stepTo: (f: number) => {
    if (f < done.current) { bodies.current.forEach((b, i) => { if (!b) return; b.setBodyType(RigidBodyType.KinematicPositionBased, true); b.setTranslation(start[i].p, true); b.setRotation(start[i].q, true); b.setLinvel({ x: 0, y: 0, z: 0 }, true); b.setAngvel({ x: 0, y: 0, z: 0 }, true); }); live.current = []; done.current = 0; }
    for (; done.current < f; done.current++) { letGo(done.current); for (let k = 0; k < SUB; k++) step(1 / (fps * SUB)); }
    letGo(f); step(0);   // step(0): no time passes, the meshes take the bodies' poses
  } }), [fps, specs, start]);
  return null;
});

export const FilmPhysics = forwardRef<PhysicsHandle, { root: THREE.Object3D; specs: PhysicsSpec[]; fps: number }>(({ root, specs, fps }, ref) => {
  const bodies = useRef<(RapierRigidBody | null)[]>([]);
  // each body: its object, its world pose (the RigidBody starts there; the object sits at the body's origin keeping its world scale)
  const items = useMemo(() => specs.map(s => { const got = TAKEN.get(root) || new Map(); TAKEN.set(root, got); if (got.has(s.id)) return got.get(s.id)!;   // a render thrown away by Suspense must not take it twice
    const o = root.getObjectByName(s.id); if (!o) throw new Error(`physics: no object "${s.id}" in the scene (instanced copies cannot fall: give it a material or keep it under ${3} copies)`);
    o.updateWorldMatrix(true, false); const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); o.matrixWorld.decompose(p, q, sc);
    o.removeFromParent(); o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.copy(sc); got.set(s.id, { o, p, q }); return { o, p, q }; }), [root, specs]);
  const statics = useMemo(() => staticsNear(root, items.map(i => i.o)), [root, items]);
  return (
    <Physics paused timeStep={1 / (fps * SUB)} interpolate={false} colliders={false}>
      {statics && <RigidBody type="fixed" colliders={false}><TrimeshCollider args={statics} friction={0.7} /></RigidBody>}
      {items.map((it, i) => (
        <RigidBody key={specs[i].id} ref={(b) => { bodies.current[i] = b; }} type="kinematicPosition" colliders="hull" ccd position={it.p.toArray() as [number, number, number]}
          quaternion={[it.q.x, it.q.y, it.q.z, it.q.w]} restitution={specs[i].bounce ?? 0.3} friction={specs[i].friction ?? 0.7} linearDamping={0.1} angularDamping={0.6}>
          <primitive object={it.o} />
        </RigidBody>
      ))}
      <Stepper ref={ref} fps={fps} specs={specs} bodies={bodies} start={items.map(i => ({ p: i.p, q: i.q }))} />
    </Physics>
  );
});
