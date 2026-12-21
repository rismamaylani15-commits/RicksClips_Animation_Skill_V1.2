// CharacterMesh: a Rigby2D frame as flat meshes standing in the three.js world.
//   root  (world position of the character's ground anchor, set by FootContactController / the shot path)
//    └ card (yaw-only billboard toward the camera, mirror for facing, pixels -> metres)
//        ├ one mesh per drawn part, in Rigby2D draw order (renderOrder), colour only, depth-tested against the world
//        └ the same parts again as a depth-only pass (alpha-tested) so later transparent objects sort against the character
// Textures are premultiplied and mipmapped; the shader is Rigby2D's own two-colour tint plus a colour grade.
import * as THREE from 'three';

export const CHAR_RENDER_ORDER = 1000;

const VERT = `
attribute vec4 aLight; attribute vec4 aDark;
varying vec2 vUv; varying vec4 vLight; varying vec4 vDark;
void main() { vUv = uv; vLight = aLight; vDark = aDark; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

// Two-colour tint exactly as Rigby2D's WebGL renderer (texture is premultiplied), then grade, premultiplied out.
// uFlat is for checks only: 1 = solid red where the part covers the pixel, 2 = packed depth (three.js RGBA packing).
const FRAG = `
precision highp float;
#include <packing>
uniform sampler2D map; uniform vec3 uTint; uniform float uBrightness, uContrast, uSaturation, uTemperature, uOpacity, uDepthOnly, uFlat;
varying vec2 vUv; varying vec4 vLight; varying vec4 vDark;
void main() {
  vec4 t = texture2D(map, vUv);
  vec3 c = t.a > 0.0 ? t.rgb / t.a : vec3(0.0);
  float a = t.a * vLight.a * uOpacity;
  if (uDepthOnly > 0.5) { if (a < 0.5) discard; gl_FragColor = vec4(0.0); return; }
  if (uFlat > 0.5) { if (a < 0.5) discard; gl_FragColor = uFlat > 1.5 ? packDepthToRGBA(gl_FragCoord.z) : vec4(1.0, 0.0, 0.0, 1.0); return; }
  vec3 rgb = c * vLight.rgb + (1.0 - c) * vDark.rgb * vDark.a;
  rgb *= uTint;
  rgb += uBrightness;
  rgb = (rgb - 0.5) * uContrast + 0.5;
  float l = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
  rgb = mix(vec3(l), rgb, uSaturation);
  rgb += vec3(uTemperature, 0.0, -uTemperature) * 0.1;
  gl_FragColor = vec4(clamp(rgb, 0.0, 1.0) * a, a);
}`;

const BLEND = {
  normal: [THREE.OneFactor, THREE.OneMinusSrcAlphaFactor],
  additive: [THREE.OneFactor, THREE.OneFactor],
  multiply: [THREE.DstColorFactor, THREE.OneMinusSrcAlphaFactor],
  screen: [THREE.OneFactor, THREE.OneMinusSrcColorFactor],
};

export class CharacterMesh {
  /** @param {import('./adapter.mjs').RigbyAdapter} adapter @param {{ pxToM: number }} o */
  constructor(adapter, { pxToM, mipmaps = true }) {
    this.adapter = adapter;
    this.pxToM = pxToM;
    this.grade = { uTint: { value: new THREE.Color(1, 1, 1) }, uBrightness: { value: 0 }, uContrast: { value: 1 }, uSaturation: { value: 1 }, uTemperature: { value: 0 }, uOpacity: { value: 1 }, uFlat: { value: 0 } };
    this.textures = adapter.pages.map((p) => {
      const t = new THREE.DataTexture(p.data, p.width, p.height, THREE.RGBAFormat);
      t.generateMipmaps = mipmaps; t.minFilter = mipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = THREE.LinearFilter;
      t.anisotropy = 4; t.needsUpdate = true;
      return t;
    });
    this.materials = new Map();
    this.root = new THREE.Group(); this.root.name = 'character';
    this.card = new THREE.Group(); this.root.add(this.card);
    this.colorMeshes = []; this.depthMeshes = [];
    this.facing = 1;
    this.parts = [];
  }

  material(page, blend, depthOnly) {
    const key = `${page}|${blend}|${depthOnly}`;
    let m = this.materials.get(key);
    if (!m) {
      const [src, dst] = BLEND[blend] ?? BLEND.normal;
      m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: true,
        uniforms: { map: { value: this.textures[page] }, uDepthOnly: { value: depthOnly ? 1 : 0 }, ...this.grade },
        depthTest: true, depthWrite: depthOnly, colorWrite: !depthOnly,
        blending: THREE.CustomBlending, blendSrc: src, blendDst: dst, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
      this.materials.set(key, m);
    }
    return m;
  }

  /** Puts a frame's parts on the card. */
  setFrame(frame) {
    this.parts = frame.parts;
    const n = frame.parts.length;
    while (this.colorMeshes.length < n) {
      for (const [list, depth] of [[this.colorMeshes, false], [this.depthMeshes, true]]) {
        const mesh = new THREE.Mesh(new THREE.BufferGeometry(), undefined);
        mesh.frustumCulled = false; mesh.userData.characterPart = true; mesh.userData.depthOnly = depth;
        list.push(mesh); this.card.add(mesh);
      }
    }
    for (let i = 0; i < this.colorMeshes.length; i++) {
      const on = i < n;
      this.colorMeshes[i].visible = on; this.depthMeshes[i].visible = on;
      if (!on) continue;
      const p = frame.parts[i];
      const geo = partGeometry(p);
      for (const [mesh, depth, order] of [[this.colorMeshes[i], false, i], [this.depthMeshes[i], true, n + i]]) {
        mesh.geometry.dispose(); mesh.geometry = geo;
        mesh.material = this.material(p.page, p.blend, depth);
        mesh.renderOrder = CHAR_RENDER_ORDER + order;
        mesh.name = `${depth ? 'depth' : 'part'}:${p.slotName}`;
      }
    }
  }

  /** Yaw-only billboard: the card turns about the vertical axis to face the camera; mirrors to face the walking direction. */
  billboard(camera, facing = this.facing) {
    this.facing = facing;
    const p = this.root.getWorldPosition(new THREE.Vector3());
    const yaw = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
    this.card.rotation.set(0, yaw, 0);
    this.card.scale.set(this.pxToM * facing, this.pxToM, this.pxToM);
    this.root.updateMatrixWorld(true);
  }

  /** Local pixel point -> world. */
  toWorld(x, y, out = new THREE.Vector3()) { return out.set(x, y, 0).applyMatrix4(this.card.matrixWorld); }
}

function partGeometry(p) {
  const n = p.positions.length / 2;
  const pos = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) { pos[3 * k] = p.positions[2 * k]; pos[3 * k + 1] = p.positions[2 * k + 1]; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(p.uvs, 2));
  const light = new Float32Array(n * 4), dark = new Float32Array(n * 4);
  for (let k = 0; k < n; k++) { light.set(p.light, 4 * k); dark.set(p.dark, 4 * k); }
  g.setAttribute('aLight', new THREE.BufferAttribute(light, 4));
  g.setAttribute('aDark', new THREE.BufferAttribute(dark, 4));
  g.setIndex(new THREE.BufferAttribute(p.triangles, 1));
  return g;
}
