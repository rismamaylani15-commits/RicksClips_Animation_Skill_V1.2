// Rigby2D character inside the three.js world. The Rigby2D runtime poses the rig every frame (IK, meshes, attachment
// swaps for faces and visemes); the pose is drawn into a canvas that textures a card standing in the world.
// What keeps it from reading as a sticker:
// - perspective: the card is a world object, height in metres, feet on the floor; it turns toward the camera (around Y only)
// - light: lit by the same sun, sky and lamps, diffuse only (no specular, no reflections, no rim: flat ink-and-paint look)
// - shadows: a second, invisible card turned toward the sun casts the real silhouette shadow; a soft contact shadow under
//   the feet grounds it where the sun shadow is thin
// - motion: the animation's root motion moves the card along `dir`, so planted feet stay planted on the floor
import * as THREE from 'three';
import { Skeleton } from '../../rigby2d_core/core/index.js';
import { RigbyAdapter } from './rigby_adapter.js';
import { unzip } from '../../rigby2d_core/editor/zip.js';
import { CARD_DEPTH, CARD_LAYER } from './atmos.js';

const PX = 900;   // canvas height in pixels for the character's full pose range
const BLEND = { additive: 'lighter', multiply: 'multiply', screen: 'screen' };
// canvas transform taking image pixels (u*W, v*H) at three vertices onto three canvas points
function affine(g, s, d) {
  const sx1 = s[2] - s[0], sy1 = s[3] - s[1], sx2 = s[4] - s[0], sy2 = s[5] - s[1], dx1 = d[2] - d[0], dy1 = d[3] - d[1], dx2 = d[4] - d[0], dy2 = d[5] - d[1];
  const den = sx1 * sy2 - sx2 * sy1; if (Math.abs(den) < 1e-9) return false;
  const a = (dx1 * sy2 - dx2 * sy1) / den, c = (dx2 * sx1 - dx1 * sx2) / den, b = (dy1 * sy2 - dy2 * sy1) / den, dd = (dy2 * sx1 - dy1 * sx2) / den;
  g.setTransform(a, b, c, dd, d[0] - a * s[0] - c * s[1], d[1] - b * s[0] - dd * s[1]); return true;
}

export class RigbyCard {
  static async load(url, spec) {
    const files = unzip(new Uint8Array(await (await fetch(url)).arrayBuffer()));
    const sk = Skeleton.fromJson(new TextDecoder().decode(files.get('project.json')));
    const images = {}; await Promise.all([...files].filter(([p]) => p.startsWith('images/')).map(async ([p, b]) => { images[p.slice(7, -4)] = await createImageBitmap(new Blob([b], { type: 'image/png' })); }));
    return new RigbyCard(sk, images, spec);
  }
  constructor(sk, images, spec) {
    this.sk = sk; this.images = images; this.spec = spec;
    this.rig = new RigbyAdapter(sk, images, spec.clips || [{ anim: spec.anim || 'idle', at: 0, loop: spec.loop !== false }]);
    this.clips = this.rig.clips;
    // bounds of every pose the clips reach, root motion removed, so the canvas never clips a limb
    const b = [Infinity, Infinity, -Infinity, -Infinity];
    for (const c of this.clips) for (let i = 0; i <= 24; i++) { const rx = this.rig.rootX(c.a, c.a.duration * i / 24), q = this.rig.bounds();
      b[0] = Math.min(b[0], q[0] - rx); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[2] - rx); b[3] = Math.max(b[3], q[3]); }
    this.rig.setup(); const s0 = this.rig.bounds();
    const pad = 20; this.bounds = [b[0] - pad, Math.min(b[1], 0) - pad, b[2] + pad, b[3] + pad];
    this.mpu = (spec.height || 1.75) / (s0[3] - Math.min(0, s0[1]));   // metres per rig unit: setup pose height = character height
    const bw = this.bounds[2] - this.bounds[0], bh = this.bounds[3] - this.bounds[1]; this.ppu = PX / bh;
    this.canvas = new OffscreenCanvas(Math.ceil(bw * this.ppu), PX); this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    // card geometry: rig origin (root, on the floor) is the group origin
    const geo = new THREE.PlaneGeometry(bw * this.mpu, bh * this.mpu); geo.translate((this.bounds[0] + bw / 2) * this.mpu, (this.bounds[1] + bh / 2) * this.mpu, 0);
    this.rootDepth = { value: 0 }; this.slack = { value: spec.depth_slack ?? 0.06 }; this.bodyP = { value: new THREE.Vector3() }; this.bodyN = { value: new THREE.Vector3() };
    this.mat = new THREE.MeshStandardMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, metalness: 0, depthTest: false });
    this.mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, CARD_DEPTH, { uRootDepth: this.rootDepth, uSlack: this.slack, uBodyP: this.bodyP, uBodyN: this.bodyN });
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tSceneDepth; uniform vec2 uRes; uniform float uNear, uFar, uRootDepth, uSlack; uniform vec3 uBodyP, uBodyN;\nfloat rigbyDist(float d) { return -(uNear * uFar) / ((uFar - uNear) * d - uFar); }')
        // hidden behind the set? Not by the card plane (it turns to the camera, so beside a wall seen at an angle half of it
        // would go into the wall) but by the character's own body plane: upright, along its walking direction (the rigs are
        // drawn in profile), at most 0.4 m from the depth of its middle, and flat (one depth) when that plane is seen edge-on.
        // The set hides it only where a surface is nearer than that by more than uSlack (the card has no depth buffer, after AO)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n vec3 rr = normalize(-vViewPosition); float nd = dot(rr, uBodyN), bodyD = uRootDepth;\n if (abs(nd) > 0.05) bodyD = uRootDepth + clamp(-(rr * dot(uBodyP, uBodyN) / nd).z - uRootDepth, -0.4, 0.4) * smoothstep(0.15, 0.4, abs(nd));\n if (rigbyDist(texture2D(tSceneDepth, gl_FragCoord.xy / uRes).x) < bodyD - uSlack) discard;')
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directSpecular = vec3(0.0); reflectedLight.indirectSpecular = vec3(0.0);');   // no shine on a drawn character
    };
    this.mat.customProgramCacheKey = () => 'rigbyMatteBodyPlane';
    this.card = new THREE.Mesh(geo, this.mat); this.card.receiveShadow = false; this.card.layers.set(CARD_LAYER);   // drawn by the cards pass, after AO
    // the character's depth from the camera that draws it, at mid body: set just before each draw (depth prepass and cards pass)
    this.card.onBeforeRender = (r, sc, cam) => { this.bodyP.value.copy(this.group.position).setY(this.group.position.y + this.height * 0.5).applyMatrix4(cam.matrixWorldInverse); this.rootDepth.value = -this.bodyP.value.z;
      this.bodyN.value.set(-this.dirV.z, 0, this.dirV.x).transformDirection(cam.matrixWorldInverse); };
    // shadow caster: same picture, faces the sun, writes only into the shadow map
    this.caster = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    this.caster.castShadow = true; this.caster.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide });
    // contact shadow: soft dark ellipse at the feet
    const cg = document.createElement('canvas'); cg.width = cg.height = 128; const c2 = cg.getContext('2d'), gr = c2.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c2.fillStyle = gr; c2.fillRect(0, 0, 128, 128);
    const h = spec.height || 1.75; this.contact = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.55, h * 0.22), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cg), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    this.contact.rotation.x = -Math.PI / 2; this.contact.position.y = 0.004; this.contact.renderOrder = 1;
    this.group = new THREE.Group(); this.group.name = spec.id; this.group.add(this.card, this.caster, this.contact);
    this.base = new THREE.Vector3(...(spec.pos || [0, 0, 0])); this.dirV = new THREE.Vector3(Math.cos(THREE.MathUtils.degToRad(spec.dir || 0)), 0, -Math.sin(THREE.MathUtils.degToRad(spec.dir || 0)));
    this.position = this.base.clone(); this.velocity = new THREE.Vector3(); this.height = h; this.group.position.copy(this.base);
  }
  /** Draw the current pose into the card canvas: regions as one picture each, meshes and clipped pieces per triangle. */
  draw(rx) {
    const g = this.ctx, k = this.ppu, ox = -this.bounds[0], oy = this.bounds[3], src = new Array(6), dst = new Array(6);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    // shortcut: slot tint RGB and dark tint are not drawn (alpha is), when a rig keys colours tint through a second pass
    this.rig.geometry((img, blend, P, U, T, light) => {
      const W = img.width, H = img.height, X = (i) => (P[2 * i] - rx + ox) * k, Y = (i) => (oy - P[2 * i + 1]) * k;
      g.globalAlpha = light[3]; g.globalCompositeOperation = BLEND[blend] || 'source-over';
      const tri = (i0, i1, i2) => { for (const [n, i] of [[0, i0], [1, i1], [2, i2]]) { src[2 * n] = U[2 * i] * W; src[2 * n + 1] = U[2 * i + 1] * H; dst[2 * n] = X(i); dst[2 * n + 1] = Y(i); } };
      if (P.length === 8 && T.length === 6 && T.join() === '0,1,2,0,2,3') {   // a whole region: one affine picture, no seam
        tri(0, 1, 3); g.save(); if (affine(g, src, dst)) g.drawImage(img, 0, 0); g.restore(); return; }
      for (let t = 0; t < T.length; t += 3) { tri(T[t], T[t + 1], T[t + 2]);
        // grow the clip triangle by half a pixel from its centre so neighbours meet without a hairline gap
        const cx = (dst[0] + dst[2] + dst[4]) / 3, cy = (dst[1] + dst[3] + dst[5]) / 3, grow = (x, c, l) => x + (x - c) / Math.max(l, 1e-6) * 0.6;
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath();
        for (let v = 0; v < 3; v++) { const l = Math.hypot(dst[2 * v] - cx, dst[2 * v + 1] - cy); g[v ? 'lineTo' : 'moveTo'](grow(dst[2 * v], cx, l), grow(dst[2 * v + 1], cy, l)); }
        g.closePath(); g.clip(); if (affine(g, src, dst)) g.drawImage(img, 0, 0); g.restore(); }
    });
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; this.tex.needsUpdate = true;
  }
  // pose at t, draw, place in the world, face the camera
  update(t, dt, camera, sunDir) {
    const sh = this.spec.show; this.group.visible = !sh || (t >= sh[0] && t < sh[1]); if (!this.group.visible) return;   // show: [from, to] seconds
    const { dist, rootX, low } = this.rig.sample(t); this.time = t;
    this.lift = Math.max(0, -low) * this.mpu;   // a toe roll or a body lying down never goes into the ground; a hop (low > 0) stays in the air
    const prev = this.position.clone(); this.position.copy(this.base).addScaledVector(this.dirV, dist * this.mpu); if (this.ground) this.position.y = this.ground(this.position.x, this.position.z); this.floorY = this.position.y; this.position.y += this.lift;   // on terrain the feet follow the ground (env/terrain.js heightAt)
    this.velocity.copy(this.position).sub(prev).divideScalar(Math.max(dt, 1e-6)); if (this.velocity.length() > 8) this.velocity.set(0, 0, 0); /* a jump (seek, clip change) is not motion */ this.group.position.copy(this.position);
    this.contact.position.y = 0.004 - this.lift;   // the contact shadow stays on the floor when the card lifts
    this.draw(rootX);
    // face the camera around Y; mirror when the walk direction points to screen-left
    const toCam = camera.position.clone().sub(this.position); toCam.y = 0; const yaw = Math.atan2(toCam.x, toCam.z);
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), flip = this.dirV.dot(right) < -0.05 ? -1 : 1;
    this.card.rotation.set(0, yaw, 0); this.card.scale.x = flip; this.flip = flip;
    // shadow card faces the sun horizontally so its shadow is the full silhouette
    if (sunDir) { this.caster.rotation.set(0, Math.atan2(sunDir.x, sunDir.z), 0); this.caster.scale.x = flip; }
  }
}
