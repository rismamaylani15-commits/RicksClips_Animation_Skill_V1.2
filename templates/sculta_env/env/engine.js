// The scene engine, shared by every front end: the page (env/main.js, render.mjs) and the React Three Fiber film
// (templates/r3f_film). It builds the world from a scene JSON on a given WebGLRenderer, loads the Rigby2D characters,
// the floor under their feet and the camera, and steps / draws by time. frame(f, fps) draws frame f exactly as a render
// from frame 0 would (the springs of the follow camera and framing are stepped through every frame before it), so an
// R3F / Remotion render may ask for frames in any order.
import * as THREE from 'three';
import { World } from './world.js';
import { CineCamera } from './camera.js';
import { RigbyCard } from './rigby_card.js';

/** renderer: a THREE.WebGLRenderer (the page's, or R3F's gl); sceneUrl: absolute URL of the scene JSON; assetBase: URL of assets/ ending in '/';
 *  physics: false leaves the scene's "physics" to the caller (the R3F film steps it with @react-three/rapier). */
export async function createEngine({ renderer, W, H, sceneUrl, assetBase, physics = true }) {
  const catalog = await (await fetch(new URL('catalog.json', assetBase))).json(), doc = await (await fetch(sceneUrl)).json();
  const world = await new World(renderer, { size: [W, H], assetBase }).build(doc, catalog);
  const chars = await Promise.all((doc.characters || []).map(c => RigbyCard.load(new URL(c.rig, sceneUrl).href, c)));
  if (doc.terrain) { const { heightAt } = await import('./terrain.js'); for (const c of chars) c.ground = (x, z) => heightAt(doc.terrain, x, z); }   // characters walk on the FastNoiseLite ground
  else { const rc = new THREE.Raycaster(), o = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0);   // no terrain: the floor is whatever set surface is under the foot
    for (const c of chars) c.ground = (x, z) => { rc.set(o.set(x, c.position.y + 0.5, z), down); rc.far = 3;   // from knee height down: a table top above the foot is never the floor
      const h = rc.intersectObject(world.root, true).find(h => h.object.visible && h.face && h.face.normal.y > -0.2 && !/grass|flower|blade|petal|leaf/.test(h.object.name));   /* grass tips are not the floor */ return h ? h.point.y : c.base.y; }; }
  for (const c of chars) for (const h of c.spec.held || []) {   // held props: characters[].held = [{ asset, bone, grip, angle, depth, from, to, scale }]
    const a = catalog.assets[h.asset]; if (!a) throw new Error(`held: no asset '${h.asset}' in the catalog (write assets/src/${h.asset}.sculta, node assets/build.mjs ${h.asset})`);
    const sc = h.scale ?? 1; c.hold(world.instance(await world.loadAsset(a.file), { pos: [0, 0, 0], rot: [0, 0, 0], scale: [sc, sc, sc] }), h); }
  for (const c of chars) { world.scene.add(c.group); world.cards.push(c.card); world.casters.push(c.caster); }
  const crc = new THREE.Raycaster(), collide = (from, to) => { const d = to.clone().sub(from), len = d.length(); crc.set(from, d.normalize()); crc.far = len;   // the camera's pull-back stops before the set
    const h = crc.intersectObject(world.root, true).find(h => h.object.visible && !/grass|flower|blade|petal|leaf/.test(h.object.name)); return h ? h.distance : len; };
  const cine = new CineCamera(world.camera, doc.camera.shots, id => chars.find(c => c.spec.id === id) || null, collide);
  const E = { THREE, world, chars, cine, doc, catalog, W, H, events: [], last: -1 };
  if (doc.physics && physics) E.physics = await (await import('./physics.js')).makePhysics(THREE, world, doc);   // Rapier rigid bodies (env/physics.js); the R3F film runs its own (physics: false)
  // order: environment time -> characters (pose, root motion) -> camera (may follow them) -> render focused on the shot's subject
  E.stepAt = (t, dt = 1 / 30) => { world.update(t); if (E.physics) { E.physics.apply(t * (dt > 0 ? 1 / dt : 30)); for (const e of E.physics.impacts(t - dt, t)) E.events.push(e); } for (const c of chars) { c.update(t, dt, world.camera, world.sunDir); if (c.group.visible) for (const e of c.footEvents || []) E.events.push({ ...e, char: c.spec.id, pos: c.position.toArray().map(v => +v.toFixed(3)) }); } cine.update(t, dt); };
  E.draw = () => world.render(world.camera.position.distanceTo(cine.state.target), cine.blur);   // draw again without stepping (something outside the engine moved)
  E.renderAt = (t, dt = 1 / 30) => { E.stepAt(t, dt); return E.draw(); };
  E.frame = (f, fps = 30) => { if (f <= E.last) E.last = -1;   // a frame before the last one: start again from frame 0
    for (let k = E.last + 1; k < f; k++) E.stepAt(k / fps, 1 / fps); E.last = f; return E.renderAt(f / fps, 1 / fps); };
  E.duration = cine.duration(); E.stats = world.stats;
  return E;
}
