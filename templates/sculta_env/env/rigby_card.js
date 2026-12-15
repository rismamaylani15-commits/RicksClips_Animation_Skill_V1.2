// Rigby2D character inside the three.js world. The Rigby2D runtime poses the rig every frame (IK, meshes, attachment
// swaps for faces and visemes); the pose is drawn into a canvas that textures a card standing in the world.
// What keeps it from reading as a sticker:
// - perspective: the card is a world object, height in metres, feet on the floor; it turns toward the camera (around Y only)
// - light: lit by the same sun, sky HDR and lamps (MeshStandardMaterial), plus a rim on the silhouette edge facing the sun
// - shadows: a second, invisible card turned toward the sun casts the real silhouette shadow; a soft contact shadow under
//   the feet grounds it where the sun shadow is thin
// - motion: the animation's root motion moves the card along `dir`, so planted feet stay planted on the floor
import * as THREE from 'three';
import { Skeleton, Pose } from '../../rigby2d_core/core/index.js';
import { unzip } from '../../rigby2d_core/editor/zip.js';
import { CARD_DEPTH, CARD_LAYER } from './atmos.js';

const PX = 900;   // canvas height in pixels for the character's full pose range

export class RigbyCard {
  static async load(url, spec) {
    const files = unzip(new Uint8Array(await (await fetch(url)).arrayBuffer()));
    const sk = Skeleton.fromJson(new TextDecoder().decode(files.get('project.json')));
    const images = {}; await Promise.all([...files].filter(([p]) => p.startsWith('images/')).map(async ([p, b]) => { images[p.slice(7, -4)] = await createImageBitmap(new Blob([b], { type: 'image/png' })); }));
    return new RigbyCard(sk, images, spec);
  }
  constructor(sk, images, spec) {
    this.sk = sk; this.images = images; this.spec = spec; this.pose = new Pose(sk); this.rootIndex = 0;
    this.clips = (spec.clips || [{ anim: spec.anim || 'idle', at: 0, loop: spec.loop !== false }]).map(c => ({ ...c, a: this.anim(c.anim) }));
    // bounds of every pose the clips reach, root motion removed, so the canvas never clips a limb
    const b = [Infinity, Infinity, -Infinity, -Infinity], setup = [Infinity, -Infinity];
    const grow = (a, t, into) => { this.poseAt(a, t); const rx = this.pose.world[0].tx;
      for (const q of this.pose.quads(sk)) for (const [x, y] of q.positions) { into[0] = Math.min(into[0], x - rx); into[1] = Math.min(into[1], y); into[2] = Math.max(into[2], x - rx); into[3] = Math.max(into[3], y); } };
    for (const c of this.clips) for (let i = 0; i <= 24; i++) grow(c.a, c.a.duration * i / 24, b);
    const s0 = [Infinity, Infinity, -Infinity, -Infinity]; this.pose.reset(sk); this.pose.updateWorld(sk);
    for (const q of this.pose.quads(sk)) for (const [, y] of q.positions) { s0[1] = Math.min(s0[1], y); s0[3] = Math.max(s0[3], y); }
    const pad = 20; this.bounds = [b[0] - pad, Math.min(b[1], 0) - pad, b[2] + pad, b[3] + pad];
    this.mpu = (spec.height || 1.75) / (s0[3] - Math.min(0, s0[1]));   // metres per rig unit: setup pose height = character height
    const bw = this.bounds[2] - this.bounds[0], bh = this.bounds[3] - this.bounds[1]; this.ppu = PX / bh;
    this.canvas = new OffscreenCanvas(Math.ceil(bw * this.ppu), PX); this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    // card geometry: rig origin (root, on the floor) is the group origin
    const geo = new THREE.PlaneGeometry(bw * this.mpu, bh * this.mpu); geo.translate((this.bounds[0] + bw / 2) * this.mpu, (this.bounds[1] + bh / 2) * this.mpu, 0);
    this.mat = new THREE.MeshStandardMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85, metalness: 0, envMapIntensity: 1.2, depthTest: false });
    this.rim = { dir: { value: new THREE.Vector2(1, 0) }, color: { value: new THREE.Color(1, 0.95, 0.85) }, amount: { value: 0.0 } };
    this.mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { uRimDir: this.rim.dir, uRimColor: this.rim.color, uRim: this.rim.amount }, CARD_DEPTH);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 uRimDir; uniform vec3 uRimColor; uniform float uRim; uniform sampler2D tSceneDepth; uniform vec2 uRes;')
        // hidden behind the set? (the card is drawn with no depth buffer, after AO)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if (gl_FragCoord.z > texture2D(tSceneDepth, gl_FragCoord.xy / uRes).x + 0.00001) discard;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          // rim: this pixel is opaque and its neighbour toward the sun is empty -> the silhouette edge the sun grazes
          { vec2 px_ = 1.0 / vec2(textureSize(map, 0)); float o_ = texture2D(map, vMapUv + uRimDir * px_ * 7.0).a;
            totalEmissiveRadiance += uRimColor * uRim * diffuseColor.a * (1.0 - o_); }`);
    };
    this.mat.customProgramCacheKey = () => 'rigbyRim';
    this.card = new THREE.Mesh(geo, this.mat); this.card.receiveShadow = false; this.card.layers.set(CARD_LAYER);   // drawn by the cards pass, after AO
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
  anim(name) { const a = this.sk.animations.find(x => x.name === name); if (!a) throw new Error(`rig has no animation '${name}': ${this.sk.animations.map(x => x.name).join(', ')}`); return a; }
  poseAt(a, t) { this.pose.reset(this.sk); this.pose.apply(this.sk, a, t, 1); this.pose.updateWorld(this.sk); }
  rootX(a, t) { this.poseAt(a, t); return this.pose.world[0].tx; }
  // clip active at t, its local time, and root-motion distance (rig units) accumulated since t = 0
  clipAt(t) {
    let dist = 0, cur = this.clips[0];
    for (let i = 0; i < this.clips.length; i++) { const c = this.clips[i], next = this.clips[i + 1]; if (t < c.at) break; cur = c;
      if (next && t >= next.at) dist += this.travel(c, next.at - c.at); }
    const lt = Math.max(0, t - cur.at); return { c: cur, lt, dist: dist + this.travel(cur, lt) };
  }
  travel(c, lt) { const d = c.a.duration, per = this.rootX(c.a, d) - this.rootX(c.a, 0);
    if (!c.loop) return this.rootX(c.a, Math.min(lt, d)) - this.rootX(c.a, 0);
    return Math.floor(lt / d) * per + this.rootX(c.a, lt % d) - this.rootX(c.a, 0); }
  // pose at t, draw, place in the world, face the camera, light the rim from the sun
  update(t, dt, camera, sunDir) {
    const sh = this.spec.show; this.group.visible = !sh || (t >= sh[0] && t < sh[1]); if (!this.group.visible) return;   // show: [from, to] seconds
    const { c, lt, dist } = this.clipAt(t), at = c.loop ? lt % c.a.duration : Math.min(lt, c.a.duration);
    const prev = this.position.clone(); this.position.copy(this.base).addScaledVector(this.dirV, dist * this.mpu);
    this.velocity.copy(this.position).sub(prev).divideScalar(Math.max(dt, 1e-6)); if (this.velocity.length() > 8) this.velocity.set(0, 0, 0); /* a jump (seek, clip change) is not motion */ this.group.position.copy(this.position);
    this.poseAt(c.a, at); const rx = this.pose.world[0].tx, g = this.ctx, k = this.ppu, ox = -this.bounds[0], oy = this.bounds[3];
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (const q of this.pose.quads(this.sk)) { if (q.kind !== 'region') continue; const img = this.images[q.image]; if (!img) continue; const p = q.positions;
      const ax = p[1][0] - p[0][0], ay = p[1][1] - p[0][1], bx = p[3][0] - p[0][0], by = p[3][1] - p[0][1];
      g.setTransform(k * ax / img.width, -k * ay / img.width, k * bx / img.height, -k * by / img.height, (p[0][0] - rx + ox) * k, (oy - p[0][1]) * k); g.drawImage(img, 0, 0); }
    this.tex.needsUpdate = true;
    // face the camera around Y; mirror when the walk direction points to screen-left
    const toCam = camera.position.clone().sub(this.position); toCam.y = 0; const yaw = Math.atan2(toCam.x, toCam.z);
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), flip = this.dirV.dot(right) < -0.05 ? -1 : 1;
    this.card.rotation.set(0, yaw, 0); this.card.scale.x = flip;
    // shadow card faces the sun horizontally so its shadow is the full silhouette
    if (sunDir) { this.caster.rotation.set(0, Math.atan2(sunDir.x, sunDir.z), 0); this.caster.scale.x = flip;
      // rim direction in card texture space: sun's side relative to the card's right axis, a little from above
      const sx = sunDir.dot(right) * flip; this.rim.dir.value.set(Math.sign(sx) || 1, -Math.max(0.2, sunDir.y)).normalize(); this.rim.amount.value = 0.35 * Math.min(1, Math.abs(sx) + 0.3); }
  }
}
