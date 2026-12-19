// ColorMatchController: the light a Rigby2D card gets is read off the world it stands in, in the same frame, before the
// cards are drawn (CardsPass, after the set and its AO). A matte white probe ball at the character's chest is drawn alone
// with every light of the set (sun with its shadow, sky / HDRI, lamps): its lit side's colour, over its albedo, is the card's light,
// level and colour (warm sunrise, grey overcast, night, lamp light), as a grey ball is used on a film set. The linear HDR
// picture of the ground around the card's feet gives the world's saturation and contrast, which the card's flat colours
// follow (saturation on the drawn colours only, never on the light's colour). The card's own PBR lighting is left out by
// default (color_match 1): the probe already holds the sun, its shadow, the sky and the lamps. Pure per frame: no history.
import * as THREE from 'three';

const LUM = [0.2126, 0.7152, 0.0722], K = 1.7;   // K: if the probe sees nothing, ground of everyday albedo (~0.4) -> light
const corners = [...Array(8)].map(() => new THREE.Vector3()), box = new THREE.Box3();

/** Screen rectangle (pixels, y down) of the ground around the card: from its middle down to a bit below its feet, widened. */
function groundRect(mesh, cam, w, h) {
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox(); box.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, k = 0;
  for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) { const p = corners[k++].set(x, y, z).project(cam);
    if (p.z > 1) continue; x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  if (!isFinite(x0)) return null;
  const px = (v) => (v + 1) / 2 * w, py = (v) => (1 - v) / 2 * h, cw = (x1 - x0) / 2 * w, ch = (y1 - y0) / 2 * h;
  const r = [Math.floor(px(x0) - cw * 0.6), Math.floor(py((y0 + y1) / 2)), Math.ceil(px(x1) + cw * 0.6), Math.ceil(py(y0) + ch * 0.25)];   // left, top, right, bottom
  r[0] = Math.max(0, r[0]); r[1] = Math.max(0, r[1]); r[2] = Math.min(w, r[2]); r[3] = Math.min(h, r[3]);
  return r[2] - r[0] > 2 && r[3] - r[1] > 2 ? r : null;
}

export const PROBE_LAYER = 3;
/** A small matte white ball (albedo 0.9) drawn alone into a 16x16 target, lit by everything that lights the set (sun and its
 *  shadow map, sky / HDRI environment, lamps): the colour of its lit side is the key light at that spot, seen from the camera. */
export class LightProbe {
  constructor() {
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 16), new THREE.MeshStandardMaterial({ color: new THREE.Color(0.9, 0.9, 0.9), roughness: 1, metalness: 0 }));
    this.ball.layers.set(PROBE_LAYER); this.ball.receiveShadow = true; this.ball.castShadow = false; this.ball.frustumCulled = false;
    this.cam = new THREE.PerspectiveCamera(24, 1, 0.05, 5); this.cam.layers.set(PROBE_LAYER);
    this.rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType }); this.buf = new Uint16Array(16 * 16 * 4); this.added = null;
  }
  measure(renderer, scene, view, at) {
    if (this.added !== scene) { scene.add(this.ball); this.added = scene; }
    this.ball.position.copy(at); const back = view.position.clone().sub(at).normalize();
    this.cam.position.copy(at).addScaledVector(back, 0.75); this.cam.lookAt(at); this.cam.updateMatrixWorld();
    const prev = renderer.getRenderTarget(), cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), tm = renderer.toneMapping;
    renderer.setRenderTarget(this.rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, this.cam);
    renderer.readRenderTargetPixels(this.rt, 0, 0, 16, 16, this.buf); renderer.setRenderTarget(prev); renderer.setClearColor(cc, ca);
    const px = []; for (let i = 0; i < 256; i++) { if (THREE.DataUtils.fromHalfFloat(this.buf[4 * i + 3]) < 0.5) continue; const c = [0, 1, 2].map(k => THREE.DataUtils.fromHalfFloat(this.buf[4 * i + k])); if (c.every(isFinite)) px.push(c); }
    if (!px.length) return null;
    // the lit side (brightest 40 % of the ball as the camera sees it): the key light a drawn face is shown in
    px.sort((a, b) => (b[0] * LUM[0] + b[1] * LUM[1] + b[2] * LUM[2]) - (a[0] * LUM[0] + a[1] * LUM[1] + a[2] * LUM[2])); const lit = px.slice(0, Math.max(1, Math.round(px.length * 0.4)));
    return new THREE.Color(...[0, 1, 2].map(k => lit.reduce((s, c) => s + c[k], 0) / lit.length));
  }
}
const probe = new LightProbe();

/** Read the world around each card from `rt` (linear HDR, before the cards) and set its match uniforms. */
export function matchCards(renderer, rt, scene, cam, cards) {
  const w = rt.width, h = rt.height, half = rt.texture.type === THREE.HalfFloatType;
  for (const mesh of cards) { const card = mesh.userData.rigby; if (!card || !mesh.visible || !card.group.visible) continue;
    const r = groundRect(mesh, cam, w, h); if (!r) continue; const rw = r[2] - r[0], rh = r[3] - r[1];
    const buf = half ? new Uint16Array(rw * rh * 4) : new Float32Array(rw * rh * 4);
    renderer.readRenderTargetPixels(rt, r[0], h - r[3], rw, rh, buf);   // GL rows go bottom-up
    const px = []; for (let i = 0; i < rw * rh; i++) { const c = [0, 1, 2].map(k => half ? THREE.DataUtils.fromHalfFloat(buf[4 * i + k]) : buf[4 * i + k]); if (c.every(isFinite)) px.push(c); }
    if (!px.length) continue;
    const L = px.map(c => c[0] * LUM[0] + c[1] * LUM[1] + c[2] * LUM[2]), order = L.map((v, i) => i).sort((a, b) => L[a] - L[b]);
    const mid = order.slice(Math.floor(order.length * 0.35), Math.ceil(order.length * 0.9));   // the lit ground: not its own shadow, not a hot spot
    const m = [0, 1, 2].map(k => mid.reduce((s, i) => s + px[i][k], 0) / mid.length), lm = mid.reduce((s, i) => s + L[i], 0) / mid.length;
    const sd = Math.sqrt(L.reduce((s, v) => s + (v - lm) ** 2, 0) / L.length) / Math.max(lm, 1e-4);
    const sat = mid.reduce((s, i) => { const c = px[i], mx = Math.max(...c); return s + (mx > 1e-5 ? (mx - Math.min(...c)) / mx : 0); }, 0) / mid.length;
    // the light: what the white ball at the character's chest shows (sun, shadow, sky, lamps), over its albedo 0.9
    const chroma = probe.measure(renderer, scene, cam, card.group.position.clone().setY(card.group.position.y + card.height * 0.55)) || new THREE.Color(lm * K, lm * K, lm * K);
    chroma.multiplyScalar(1 / 0.9);   // over the ball's albedo
    const u = card.match; u.light.value.set(chroma.r, chroma.g, chroma.b); u.sat.value = THREE.MathUtils.clamp(0.7 + sat * 1.2, 0.75, 1.05);
    u.contrast.value = THREE.MathUtils.clamp(0.85 + sd * 0.4, 0.85, 1.12); u.pivot.value = (chroma.r * LUM[0] + chroma.g * LUM[1] + chroma.b * LUM[2]) * 0.45; card.matchStats = { light: m, lum: lm, sat, contrast: sd };
  }
}
