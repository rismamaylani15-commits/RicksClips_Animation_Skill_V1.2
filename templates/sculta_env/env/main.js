// Page entry: page.html?scene=/sculta_env/scenes/bank.json&w=720&h=1280
// Exposes window.ENV (world, characters, camera, builder) and window.renderAt(t, dt) for render.mjs and agents.
import * as THREE from 'three';
import { SceneBuilder } from './builder.js';
import { World } from './world.js';
import { CineCamera } from './camera.js';
import { RigbyCard } from './rigby_card.js';
window.addEventListener('error', e => (window.ERRORS ||= []).push(String(e.message)));
window.addEventListener('unhandledrejection', e => (window.ERRORS ||= []).push(String(e.reason && e.reason.stack || e.reason)));
const q = new URLSearchParams(location.search), W = +q.get('w') || 720, H = +q.get('h') || 1280, sceneUrl = new URL(q.get('scene'), location.href);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H); document.body.appendChild(renderer.domElement);
const catalog = await (await fetch('../assets/catalog.json')).json(), doc = await (await fetch(sceneUrl)).json();
const world = await new World(renderer, { size: [W, H] }).build(doc, catalog);
const chars = await Promise.all((doc.characters || []).map(c => RigbyCard.load(new URL(c.rig, sceneUrl).href, c)));
if (doc.terrain) { const { heightAt } = await import('./terrain.js'); for (const c of chars) c.ground = (x, z) => heightAt(doc.terrain, x, z); }   // characters walk on the FastNoiseLite ground
else { const rc = new THREE.Raycaster(), o = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0);   // no terrain: the floor is whatever set surface is under the foot
  for (const c of chars) c.ground = (x, z) => { rc.set(o.set(x, c.position.y + 0.5, z), down); rc.far = 3;   // from knee height down: a table top above the foot is never the floor
    const h = rc.intersectObject(world.root, true).find(h => h.object.visible && h.face && h.face.normal.y > -0.2 && !/grass|flower|blade|petal|leaf/.test(h.object.name));   /* grass tips are not the floor */ return h ? h.point.y : c.base.y; }; }
for (const c of chars) { world.scene.add(c.group); world.cards.push(c.card); world.casters.push(c.caster); }
const crc = new THREE.Raycaster(), collide = (from, to) => { const d = to.clone().sub(from), len = d.length(); crc.set(from, d.normalize()); crc.far = len;   // the camera's pull-back stops before the set
  const h = crc.intersectObject(world.root, true).find(h => h.object.visible && !/grass|flower|blade|petal|leaf/.test(h.object.name)); return h ? h.distance : len; };
const cine = new CineCamera(world.camera, doc.camera.shots, id => chars.find(c => c.spec.id === id) || null, collide);
// order: environment time -> characters (pose, root motion) -> camera (may follow them) -> render focused on the shot's subject
window.EVENTS = [];   // foot landings and lifts while stepping (render.mjs clears it before the video and saves it for the sound)
window.stepAt = (t, dt = 1 / 30) => { world.update(t); for (const c of chars) { c.update(t, dt, world.camera, world.sunDir); if (c.group.visible) for (const e of c.footEvents || []) window.EVENTS.push({ ...e, char: c.spec.id, pos: c.position.toArray().map(v => +v.toFixed(3)) }); } cine.update(t, dt); };   // advance without drawing
window.renderAt = (t, dt = 1 / 30) => { window.stepAt(t, dt);
  return world.render(world.camera.position.distanceTo(cine.state.target), cine.blur); };
window.ENV = { THREE, world, chars, cine, doc, catalog, builder: SceneBuilder.load(catalog, doc), stats: world.stats };
window.runQC = async (o = {}) => (await import('./qc.js')).runQC({ THREE, world, chars, cine, doc, catalog, W, H, ...o });
window.runFrameQC = async (o = {}) => { const m = await import('./frameqc.js'), problems = m.runFrameQC({ THREE, world, chars, cine, W, H, ...o }); return { problems, summary: m.summarise(problems) }; };   // per-frame character checks (env/frameqc.js)   // the quality gate (env/qc.js)
window.DURATION = cine.duration(); window.READY = true;
