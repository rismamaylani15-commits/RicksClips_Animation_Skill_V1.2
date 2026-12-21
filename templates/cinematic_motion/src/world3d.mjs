// The 3D deck set for the prototype (three.js r162, runs on headless-gl = CPU in this container).
// Props come from Sculta (.glb, built by tools/build_props.sh); deck, rail, sea, sky and islands are
// simple three.js shapes with canvas-painted textures. The pirate is three camera-facing cards.
import fs from 'node:fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { createCanvas } from '@napi-rs/canvas';
import { PX } from './rig.mjs';
import { CARD, CARD_W, CARD_H } from './draw.mjs';

const M = (px) => px * PX;

async function loadGlb(file) {
  const buf = fs.readFileSync(file);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const g = await new Promise((ok, no) => new GLTFLoader().parse(ab, '', ok, no));
  g.scene.traverse((o) => { if (o.isMesh) { o.material.metalness = Math.min(o.material.metalness, 0.25); o.material.roughness = Math.max(o.material.roughness, 0.55); } });
  return g.scene;
}
function canvasTex(w, h, paint, { repeat = null } = {}) {
  const c = createCanvas(w, h); paint(c.getContext('2d'), w, h);
  const t = new THREE.DataTexture(new Uint8Array(c.getContext('2d').getImageData(0, 0, w, h).data.buffer.slice(0)), w, h, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.needsUpdate = true;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const flipV = (geo) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); return geo; };

export async function buildWorld(SET) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#8fd0f2');
  scene.fog = new THREE.Fog('#c8e9f8', 40, 160);
  scene.add(new THREE.HemisphereLight('#e8f6ff', '#9a7148', 1.25));
  const sun = new THREE.DirectionalLight('#fff3dc', 1.9); sun.position.set(-4, 7, 5); scene.add(sun);
  // sky: gradient dome
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 24, 12), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false,
    map: canvasTex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3fa6e6'); gr.addColorStop(0.45, '#9fd6f4'); gr.addColorStop(0.52, '#e9f6fb'); gr.addColorStop(1, '#e9f6fb'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }));
  scene.add(sky);
  // sea and islands
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), new THREE.MeshLambertMaterial({ color: '#1f9fc6' }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(0, -1.6, -100); scene.add(sea);
  const rock = new THREE.MeshLambertMaterial({ color: '#d9b98a' }), green = new THREE.MeshLambertMaterial({ color: '#4fa24a' });
  for (const [x, z, h, r] of [[-26, -70, 6, 3.2], [-9, -85, 9, 3.6], [14, -78, 7, 3.0], [30, -90, 10, 4.2]]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, h, 7), rock); c.position.set(x, -1.6 + h / 2, z); scene.add(c);
    const top = new THREE.Mesh(new THREE.SphereGeometry(r * 0.95, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), green); top.position.set(x, -1.6 + h, z); scene.add(top);
  }
  // deck: planks painted on a canvas
  const plank = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#c98f55'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c48a51' : '#cf975c'; g.fillRect(0, i * 64, w, 64); g.fillStyle = '#8a5a30'; g.fillRect(0, i * 64, w, 3);
      for (let k = 0; k < 2; k++) { const x = ((i * 197 + k * 331) % w); g.fillRect(x, i * 64, 3, 64); } }
  }, { repeat: [8, 6] });
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshLambertMaterial({ map: plank }));
  deck.rotation.x = -Math.PI / 2; deck.position.set(0, 0, 0.6); scene.add(deck);
  // bulwark (rail) behind the action
  const wallTex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#9c4a2c'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c3520'; for (let i = 0; i < 4; i++) g.fillRect(0, i * 32, w, 3); g.fillStyle = '#c6874c'; g.fillRect(0, 0, w, 14); }, { repeat: [10, 1] });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(14, 0.85, 0.08), new THREE.MeshLambertMaterial({ map: wallTex })); wall.position.set(0, 0.425, -1.25); scene.add(wall);
  const railM = new THREE.MeshLambertMaterial({ color: '#c58a4f' });
  const rail = new THREE.Mesh(new THREE.BoxGeometry(14, 0.07, 0.16), railM); rail.position.set(0, 0.88, -1.25); scene.add(rail);
  for (let x = -7; x <= 7; x += 1.2) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.95, 0.12), railM); p.position.set(x, 0.47, -1.18); scene.add(p); }
  // mast and a sail far right
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 9, 14), new THREE.MeshLambertMaterial({ color: '#a0673a' })); mast.position.set(4.2, 4.5, -0.9); scene.add(mast);
  const sail = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2, 8, 8), new THREE.MeshLambertMaterial({ color: '#f3ead6', side: THREE.DoubleSide }));
  sail.position.set(4.2, 5.2, -0.75); { const p = sail.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.35 * Math.cos((p.getX(i) / 3.2) * Math.PI)); } scene.add(sail);

  // Sculta props
  const P = {};
  P.cannon = await loadGlb('cache/cannon.glb');
  P.cannon.position.set(M(SET.muzzle.x) + 1.06, 0, M(SET.muzzle.z)); scene.add(P.cannon);
  P.cannon.userData.x0 = P.cannon.position.x;
  const ballMesh = await loadGlb('cache/ball.glb');
  P.ball = ballMesh.clone(); scene.add(P.ball);
  for (const b of SET.pile) { const m = ballMesh.clone(); m.position.set(M(b.x), M(b.y), M(b.z)); scene.add(m); }
  P.cask = await loadGlb('cache/cask.glb'); P.cask.position.set(M(SET.barrel.x), 0, M(SET.barrel.z)); scene.add(P.cask);
  const cask2 = P.cask.clone(); cask2.position.set(M(SET.barrel.x) + 0.55, 0, M(SET.barrel.z) - 0.35); scene.add(cask2);
  P.crate = await loadGlb('cache/crate.glb'); P.crate.position.set(M(SET.post.x) - 0.45, 0, M(SET.post.z) - 0.25); P.crate.rotation.y = 0.3; scene.add(P.crate);
  P.post = await loadGlb('cache/post.glb'); P.post.position.set(M(SET.post.x), 0, M(SET.post.z)); scene.add(P.post);
  P.rod = await loadGlb('cache/rammer.glb'); scene.add(P.rod);
  // smoke and flash for the shot
  P.smoke = [];
  const smokeM = new THREE.MeshLambertMaterial({ color: '#eeeeea', transparent: true, opacity: 0.9, depthWrite: false });
  for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), smokeM.clone()); s.visible = false; scene.add(s); P.smoke.push(s); }
  P.flash = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffcf4a', transparent: true, depthWrite: false })); P.flash.visible = false; scene.add(P.flash);

  // character: three cards (back, body, front) + blob shadow + foot contact shadows
  const cardGeo = flipV(new THREE.PlaneGeometry(M(CARD.x1 - CARD.x0), M(CARD.y1 - CARD.y0)));
  const cards = [0, 1, 2].map((k) => {
    const tex = new THREE.DataTexture(new Uint8Array(CARD_W * CARD_H * 4), CARD_W, CARD_H, THREE.RGBAFormat);
    tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
    const m = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.renderOrder = 10 + k; scene.add(m); return m;
  });
  const shadowTex = canvasTex(128, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(40,20,10,0.55)'); gr.addColorStop(1, 'rgba(40,20,10,0)'); g.fillStyle = gr; g.save(); g.scale(1, 0.5); g.fillRect(0, 0, w, h * 2); g.restore(); });
  const shadowM = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
  const mkShadow = () => { const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowM.clone()); s.rotation.x = -Math.PI / 2; s.renderOrder = 2; scene.add(s); return s; };
  const shadows = { body: mkShadow(), l: mkShadow(), r: mkShadow(), ball: mkShadow(), rod: mkShadow() };
  return { scene, P, cards, shadows, M };
}
