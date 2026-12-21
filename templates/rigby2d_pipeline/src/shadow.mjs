// CharacterShadowController. What it is, honestly: two decals, not a volumetric shadow.
//  1. Projected shadow: the character's own silhouette (every part, with its texture alpha) flattened onto the ground
//     along the sun direction, drawn once per pixel (stencil) so overlapping parts don't darken twice.
//  2. Contact shadows: small soft ellipses under each sole, fading as the foot lifts, plus a faint wide one under the body.
// A flat 2D card can't cast a real 3D shadow; this gives the right direction, shape and contact.
import * as THREE from 'three';
import { CHAR_RENDER_ORDER } from './charmesh.mjs';

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const FRAG = `precision highp float; uniform sampler2D map; uniform float uOpacity; uniform vec3 uColor; varying vec2 vUv;
void main(){ float a = texture2D(map, vUv).a; if (a < 0.35) discard; gl_FragColor = vec4(uColor * uOpacity, uOpacity); }`;

function softSpotTexture(S = 128) {
  const d = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = (x + 0.5) / S * 2 - 1, v = (y + 0.5) / S * 2 - 1, r = Math.sqrt(u * u + v * v);
    const a = Math.exp(-r * r * 4.5) * (1 - THREE.MathUtils.smoothstep(r, 0.8, 1));
    const i = (y * S + x) * 4; d[i] = d[i + 1] = d[i + 2] = 0; d[i + 3] = Math.round(255 * a);
  }
  const t = new THREE.DataTexture(d, S, S); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

export class CharacterShadowController {
  constructor(character, { opacity = 0.32, color = new THREE.Color(0.08, 0.09, 0.14), contactOpacity = 0.42, feet = [] } = {}) {
    this.ch = character; this.opacity = opacity; this.feet = feet;
    this.group = new THREE.Group(); this.group.name = 'character-shadow';
    this.mats = character.textures.map((tex) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { map: { value: tex }, uOpacity: { value: opacity }, uColor: { value: color } },
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp, stencilFail: THREE.KeepStencilOp }));
    this.meshes = [];
    const spot = softSpotTexture();
    const mk = (o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: spot, transparent: true, depthWrite: false, opacity: o, color: 0x000000, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.renderOrder = CHAR_RENDER_ORDER - 20; m.userData.shadowPart = true; this.group.add(m); return m; };
    this.spots = feet.map(() => mk(contactOpacity));
    this.body = mk(0.22);
    this.contactOpacity = contactOpacity;
  }

  /** L: direction TO the sun (world). groundY(x,z): terrain height. soles: card px per foot, contact flags. */
  update(L, groundY, soles, contact, s, heightPx) {
    const card = this.ch.card, parts = this.ch.parts;
    const rootP = this.ch.root.position;
    const g = groundY(rootP.x, rootP.z);
    const dir = L.clone().normalize();
    if (dir.y < 0.05) dir.y = 0.05; // sun at the horizon: cap the length
    while (this.meshes.length < parts.length) { const m = new THREE.Mesh(new THREE.BufferGeometry()); m.frustumCulled = false; m.renderOrder = CHAR_RENDER_ORDER - 10; m.userData.shadowPart = true; this.group.add(m); this.meshes.push(m); }
    const v = new THREE.Vector3();
    this.meshes.forEach((m, i) => {
      const p = parts[i]; m.visible = !!p; if (!p) return;
      const n = p.positions.length / 2, pos = new Float32Array(n * 3);
      for (let k = 0; k < n; k++) {
        v.set(p.positions[2 * k], p.positions[2 * k + 1], 0).applyMatrix4(card.matrixWorld);
        // where the sun ray through the point meets the terrain (lifted 1 cm against z-fighting): a few fixed-point steps
        let t = (v.y - g - 0.01) / dir.y, x = 0, z = 0, h = 0;
        for (let it = 0; it < 4; it++) { x = v.x - dir.x * t; z = v.z - dir.z * t; h = groundY(x, z) + 0.01; t = (v.y - h) / dir.y; }
        pos[3 * k] = v.x - dir.x * t; pos[3 * k + 1] = h; pos[3 * k + 2] = v.z - dir.z * t;
      }
      m.geometry.dispose();
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(p.uvs, 2)); geo.setIndex(new THREE.BufferAttribute(p.triangles, 1));
      m.geometry = geo; m.material = this.mats[p.page];
    });
    // contact spots
    const cardX = new THREE.Vector3(1, 0, 0).transformDirection(card.matrixWorld).multiplyScalar(this.ch.facing >= 0 ? 1 : 1);
    const normal = new THREE.Vector3(0, 0, 1).transformDirection(card.matrixWorld);
    normal.y = 0; normal.normalize();
    let minX = Infinity, maxX = -Infinity;
    this.spots.forEach((m, i) => {
      const so = soles[i]; m.visible = !!so; if (!so) return;
      const w = new THREE.Vector3(so.x, so.y, 0).applyMatrix4(card.matrixWorld).addScaledVector(normal, this.feet[i].depth ?? 0);
      const gy = groundY(w.x, w.z);
      const lift = Math.max(0, (so.y - (this.feet[i].far ? this.farGroundPx : this.groundPx)) * s);
      const size = 0.12 * heightPx * s;
      m.position.set(w.x, gy + 0.012, w.z); m.scale.set(size * 1.4, 1, size * 0.5); m.rotation.y = Math.atan2(-cardX.z, cardX.x);
      m.material.opacity = this.contactOpacity * (this.feet[i].far ? 0.7 : 1) * (1 - THREE.MathUtils.smoothstep(lift, 0, 0.35));
      minX = Math.min(minX, so.x); maxX = Math.max(maxX, so.x);
    });
    if (Number.isFinite(minX)) {
      const mid = new THREE.Vector3((minX + maxX) / 2, this.groundPx, 0).applyMatrix4(card.matrixWorld).addScaledVector(normal, -0.3);
      this.body.position.set(mid.x, groundY(mid.x, mid.z) + 0.011, mid.z);
      this.body.scale.set((maxX - minX) * s * 1.5, 1, 1.6); this.body.rotation.y = Math.atan2(-cardX.z, cardX.x);
    }
  }

  /** Where the projected shadow lands (centroid), for QC. */
  centroid() {
    const c = new THREE.Vector3(); let n = 0;
    for (const m of this.meshes) if (m.visible) { const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i += 7) { c.x += a.getX(i); c.y += a.getY(i); c.z += a.getZ(i); n++; } }
    return n ? c.multiplyScalar(1 / n) : null;
  }
}
