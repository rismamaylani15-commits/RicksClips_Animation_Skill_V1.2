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
import { FootContact, standOnGround } from './feet.js';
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
    this.match = { light: { value: new THREE.Vector3(1, 1, 1) }, amount: { value: spec.color_match ?? 1 }, sat: { value: 1 }, contrast: { value: 1 }, pivot: { value: 0.2 }, knee: { value: spec.highlight ?? 0.95 } };   // knee: the brightest a drawn colour gets (linear), under the bloom threshold, so white reads as paper, not a lamp   // set each frame by env/colormatch.js
    this.rootDepth = { value: 0 }; this.slack = { value: spec.depth_slack ?? 0.06 }; this.bodyP = { value: new THREE.Vector3() }; this.bodyN = { value: new THREE.Vector3() };
    this.mat = new THREE.MeshStandardMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, metalness: 0, depthTest: false });
    this.mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, CARD_DEPTH, { uRootDepth: this.rootDepth, uSlack: this.slack, uBodyP: this.bodyP, uBodyN: this.bodyN,
        uMatchLight: this.match.light, uMatch: this.match.amount, uSat: this.match.sat, uContrast: this.match.contrast, uPivot: this.match.pivot, uKnee: this.match.knee });
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tSceneDepth; uniform vec2 uRes; uniform float uNear, uFar, uRootDepth, uSlack; uniform vec3 uBodyP, uBodyN; uniform vec3 uMatchLight; uniform float uMatch, uSat, uContrast, uPivot, uKnee;\nfloat rigbyDist(float d) { return -(uNear * uFar) / ((uFar - uNear) * d - uFar); }')
        // hidden behind the set? Not by the card plane (it turns to the camera, so beside a wall seen at an angle half of it
        // would go into the wall) but by the character's own body plane: upright, along its walking direction (the rigs are
        // drawn in profile), at most 0.4 m from the depth of its middle, and flat (one depth) when that plane is seen edge-on.
        // The set hides it only where a surface is nearer than that by more than uSlack (the card has no depth buffer, after AO)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n vec3 rr = normalize(-vViewPosition); float nd = dot(rr, uBodyN), bodyD = uRootDepth;\n if (abs(nd) > 0.05) bodyD = uRootDepth + clamp(-(rr * dot(uBodyP, uBodyN) / nd).z - uRootDepth, -0.4, 0.4) * smoothstep(0.15, 0.4, abs(nd));\n if (rigbyDist(texture2D(tSceneDepth, gl_FragCoord.xy / uRes).x) < bodyD - uSlack) discard;')
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directSpecular = vec3(0.0); reflectedLight.indirectSpecular = vec3(0.0);')   // no shine on a drawn character
        // colour match (env/colormatch.js): flat colours lit by the light read off the world around, its saturation and contrast,
        // highlights rolled off softly below uKnee
        .replace('#include <opaque_fragment>', '{ float al = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 cm = mix(vec3(al), diffuseColor.rgb, uSat) * uMatchLight; float ml = dot(cm, vec3(0.2126, 0.7152, 0.0722)); cm *= max(0.0, (ml - uPivot) * uContrast + uPivot) / max(ml, 1e-4); float kl = dot(cm, vec3(0.2126, 0.7152, 0.0722)), k0 = uKnee * 0.7; if (kl > k0) cm *= (k0 + (uKnee - k0) * (1.0 - exp(-(kl - k0) / (uKnee - k0)))) / kl;\n outgoingLight = mix(outgoingLight, cm, uMatch); }\n#include <opaque_fragment>');
    };
    this.mat.customProgramCacheKey = () => 'rigbyMatteBodyPlaneMatch';
    this.card = new THREE.Mesh(geo, this.mat); this.card.userData.rigby = this; this.card.receiveShadow = false; this.card.layers.set(CARD_LAYER);   // drawn by the cards pass, after AO
    // the character's depth from the camera that draws it, at mid body: set just before each draw (depth prepass and cards pass)
    this.card.onBeforeRender = (r, sc, cam) => { this.bodyP.value.copy(this.group.position).setY(this.group.position.y + this.height * 0.5).applyMatrix4(cam.matrixWorldInverse); this.rootDepth.value = -this.bodyP.value.z;
      this.bodyN.value.set(-this.dirV.z, 0, this.dirV.x).transformDirection(cam.matrixWorldInverse); };
    // shadow caster: same picture, faces the sun, writes only into the shadow map
    // three's shadow pass takes map, alphaTest and side from the mesh's own material (a customDepthMaterial loses its map, and
    // a one-sided plane facing the sun draws nothing there), so the invisible caster material carries the picture itself
    this.caster = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide, colorWrite: false, depthWrite: false }));
    this.caster.castShadow = true;
    // contact shadow: soft dark ellipse at the feet
    const cg = document.createElement('canvas'); cg.width = cg.height = 128; const c2 = cg.getContext('2d'), gr = c2.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(28,20,14,0.35)'); gr.addColorStop(0.5, 'rgba(28,20,14,0.15)'); gr.addColorStop(1, 'rgba(28,20,14,0)');   // a soft warm-dark pool, not a black disc c2.fillStyle = gr; c2.fillRect(0, 0, 128, 128);
    const h = spec.height || 1.75; this.contact = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.55, h * 0.22), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cg), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    this.contact.rotation.x = -Math.PI / 2; this.contact.position.y = 0.004; this.contact.renderOrder = 1;
    // a small contact shadow under each foot (where the sole meets the floor), on top of the sun shadow of the silhouette
    const fg = document.createElement('canvas'); fg.width = fg.height = 64; const f2 = fg.getContext('2d'), fr = f2.createRadialGradient(32, 32, 2, 32, 32, 32);
    fr.addColorStop(0, 'rgba(22,16,10,0.85)'); fr.addColorStop(0.45, 'rgba(22,16,10,0.45)'); fr.addColorStop(1, 'rgba(22,16,10,0)'); f2.fillStyle = fr; f2.fillRect(0, 0, 64, 64);   // dense at the sole, soft edge, warm dark
    const footTex = new THREE.CanvasTexture(fg); footTex.colorSpace = THREE.SRGBColorSpace;
    this.footShadow = {}; for (const side of ['l', 'r']) { const m = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.16, h * 0.055), new THREE.MeshBasicMaterial({ map: footTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
      m.renderOrder = 2; this.footShadow[side] = m; }
    this.group = new THREE.Group(); this.group.name = spec.id; this.group.add(this.card, this.caster, this.contact, this.footShadow.l, this.footShadow.r);
    this.base = new THREE.Vector3(...(spec.pos || [0, 0, 0])); this.dirV = new THREE.Vector3(Math.cos(THREE.MathUtils.degToRad(spec.dir || 0)), 0, -Math.sin(THREE.MathUtils.degToRad(spec.dir || 0)));
    this.foot = new FootContact(this.rig, this.mpu);
    this.position = this.base.clone(); this.velocity = new THREE.Vector3(); this.height = h; this.group.position.copy(this.base);
  }
  /** Hold a three.js object in a hand (CB 2026-12-20, master command 5: attachment points). It rides the hand bone of the Rigby2D pose every frame,
   *  in the card's plane (so it mirrors and turns with the card), and stands `depth` metres toward the lens: more than the card's depth slack,
   *  so it is drawn in front of the fist. The object's long axis is +Y (a handle); `angle` (deg) turns it from the bone's own direction.
   *  o: { bone: name or RegExp (default the right hand), grip: [x, y] rig units in the bone's frame, angle, depth, from, to (seconds) } */
  hold(obj, o = {}) {
    const re = o.bone instanceof RegExp ? o.bone : o.bone ? new RegExp('^' + o.bone + '$', 'i') : /hand.?r$|r.?hand|hand_?right|wrist.?r/i;
    const bi = this.sk.bones.findIndex(b => re.test(b.name)); if (bi < 0) throw new Error(`rig has no bone matching ${re}: ${this.sk.bones.map(b => b.name).join(', ')}`);
    obj.visible = false; this.card.add(obj);
    (this.held ||= []).push({ obj, bi, grip: o.grip || [0, 0], angle: THREE.MathUtils.degToRad(o.angle ?? -90), depth: o.depth ?? 0.12, from: o.from ?? -Infinity, to: o.to ?? Infinity });
    return obj;
  }
  placeHeld(t, rootX) {
    for (const h of this.held || []) { h.obj.visible = t >= h.from && t < h.to; if (!h.obj.visible) continue;
      const W = this.rig.pose.world[h.bi], p = W.apply(h.grip);
      h.obj.position.set((p[0] - rootX) * this.mpu, p[1] * this.mpu, h.depth); h.obj.rotation.set(0, 0, Math.atan2(W.b, W.a) + h.angle); }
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
    // feet: planted ones locked (no slide) and standing on the ground under them (terrain height or a raycast into the set),
    // the other foot raised onto higher ground by its leg IK; no body part goes below the ground; a hop stays in the air (env/feet.js)
    const g = this.ground || (() => this.base.y), r0 = this.foot.at(t); this.time = t;
    const prev = this.position.clone(); this.position.copy(this.base).addScaledVector(this.dirV, r0.s.dist * this.mpu + r0.lock);
    const { s, feet, events, y } = standOnGround(this.foot, t, this.position, this.dirV, g), { rootX } = s; this.footEvents = events; this.lastFeet = feet;   // legs bent by IK onto the ground
    this.floorY = g(this.position.x, this.position.z); this.position.y = y; this.lift = y - this.floorY;
    // how far the planted feet are from the ground under them (null while no foot is down: a hop), for the quality gate
    const gaps = feet.map(f => ({ f, gap: y + f.y * this.mpu - g(this.position.x + this.dirV.x * f.x * this.mpu, this.position.z + this.dirV.z * f.x * this.mpu) }));
    this.footGap = gaps.some(x => x.f.planted) ? Math.min(...gaps.filter(x => x.f.planted).map(x => x.gap)) : null; this.footSink = Math.min(0, ...gaps.map(x => x.gap));
    this.velocity.copy(this.position).sub(prev).divideScalar(Math.max(dt, 1e-6)); if (this.velocity.length() > 8) this.velocity.set(0, 0, 0); /* a jump (seek, clip change) is not motion */ this.group.position.copy(this.position);
    this.contact.position.y = 0.004 - this.lift;   // the soft body shadow stays on the floor when the card lifts
    this.draw(rootX); this.placeHeld(t, rootX);
    // face the camera around Y; mirror when the walk direction points to screen-left
    const toCam = camera.position.clone().sub(this.position); toCam.y = 0; const yaw = Math.atan2(toCam.x, toCam.z);
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), flip = this.dirV.dot(right) < -0.05 ? -1 : 1;
    this.card.rotation.set(0, yaw, 0); this.card.scale.x = flip; this.flip = flip;
    const ax = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)).multiplyScalar(flip);   // rig +x as the card draws it (feet are seen there)
    // the shadow caster stands in the character's body plane (rig +x along the walk), so the shadow's feet meet the real
    // feet; the more the sun shines along that plane, the more it turns toward the sun (else the shadow is a line), pivoting
    // on the planted foot where the card draws it, so on screen the shadow starts at that foot
    if (sunDir) { const body = Math.atan2(-this.dirV.z, this.dirV.x), sh = Math.hypot(sunDir.x, sunDir.z) || 1, across = Math.abs(this.dirV.z * sunDir.x - this.dirV.x * sunDir.z) / sh;
      let face = Math.atan2(sunDir.x, sunDir.z); if (Math.cos(face - body) < 0) face += Math.PI;   // plane normal toward the sun, its x kept along the walk
      const yaw = body + Math.atan2(Math.sin(face - body), Math.cos(face - body)) * (1 - THREE.MathUtils.smoothstep(across, 0.5, 0.9));
      const pin = feet.filter(f => f.planted).sort((a, b) => a.y - b.y)[0] || feet[0], px = pin ? pin.x * this.mpu : 0;
      this.caster.rotation.set(0, yaw, 0); this.caster.scale.x = 1;
      this.caster.position.set(ax.x * px - Math.cos(yaw) * px, 0, ax.z * px + Math.sin(yaw) * px); }
    // a contact shadow under each foot where the card draws it, fading and spreading as the foot lifts
    for (const side of ['l', 'r']) { const m = this.footShadow[side], f = feet.find(f => f.side === side); m.visible = !!f; if (!f) continue;
      const d = f.x * this.mpu, gy = g(this.position.x + ax.x * d, this.position.z + ax.z * d), up = Math.max(0, this.position.y + f.y * this.mpu - gy);
      m.rotation.set(-Math.PI / 2, 0, Math.atan2(-ax.z, ax.x)); m.position.set(ax.x * d, gy - this.position.y + 0.005, ax.z * d); m.material.opacity = 0.8 * Math.max(0, 1 - up / 0.18); m.scale.setScalar(1 + up * 2.5); }
  }
}
