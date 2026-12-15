// Environmental animation: dust motes in the light, steam / smoke columns, flickering practical lights.
// All driven by SHARED.uTime, so a frame at time t always looks the same (deterministic renders).
import * as THREE from 'three';
import { SHARED } from './materials.js';

// dust: motes in a box that travels with the camera (wrapped), drifting and turning; they catch the sun
export function makeDust({ count = 500, box = 7, color = '#fff2d8', amount = 1 } = {}) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(count * 3), s = new Float32Array(count);
  let r = 1; const rnd = () => ((r = Math.imul(r ^ (r >>> 15), 2246822507) + 0x9e3779b9 >>> 0) / 4294967296);
  for (let i = 0; i < count; i++) { p[i * 3] = rnd() * box; p[i * 3 + 1] = rnd() * box * 0.5; p[i * 3 + 2] = rnd() * box; s[i] = rnd(); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('seed', new THREE.BufferAttribute(s, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: SHARED.uTime, uBox: { value: box }, uC: { value: new THREE.Color(color) }, uAmt: { value: amount }, uCam: { value: new THREE.Vector3() } },
    vertexShader: `uniform float uTime, uBox; uniform vec3 uCam; attribute float seed; varying float vA;
      void main(){ vec3 drift = vec3(sin(uTime * 0.13 + seed * 40.0) * 0.4 + uTime * 0.05, sin(uTime * 0.07 + seed * 17.0) * 0.25 - uTime * 0.01, cos(uTime * 0.11 + seed * 23.0) * 0.4);
        vec3 lo = uCam - vec3(uBox * 0.5, 0.2, uBox * 0.5); vec3 wp = lo + mod(position + drift - lo, vec3(uBox, uBox * 0.5, uBox));
        vec4 mv = viewMatrix * vec4(wp, 1.0); gl_Position = projectionMatrix * mv;
        float dist = -mv.z; gl_PointSize = clamp((1.0 + seed * 1.5) * 3.0 / max(dist, 0.5), 1.0, 3.5);
        vA = smoothstep(0.2, 1.0, dist) * (1.0 - smoothstep(uBox * 0.35, uBox * 0.5, dist)) * (0.5 + 0.5 * sin(uTime * 2.0 + seed * 60.0)); }`,
    fragmentShader: `uniform vec3 uC; uniform float uAmt; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(uC * (1.0 - d * 2.0) * vA * 0.22 * uAmt, 1.0); }` });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.name = 'dust';
  pts.onBeforeRender = (r, s, cam) => m.uniforms.uCam.value.copy(cam.position); return pts;
}

// a soft puff sprite (radial falloff broken up by noise), shared by every plume
let puffTex = null;
function puff() {
  if (puffTex) return puffTex; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), im = g.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const dx = x / 64 - 1, dy = y / 64 - 1, r = Math.sqrt(dx * dx + dy * dy);
    const n = 0.8 + 0.2 * Math.sin(x * 0.11 + Math.sin(y * 0.09) * 3) * Math.cos(y * 0.1 + Math.sin(x * 0.07) * 2); const a = Math.max(0, 1 - r) ** 2.2 * n;   // soft, low-frequency breakup
    const k = (y * 128 + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = Math.round(a * 255); }
  g.putImageData(im, 0, 0); puffTex = new THREE.CanvasTexture(c); return puffTex;
}
// plume: steam (white, fast fade) or smoke (grey, slow, wide) rising from pos, bent by the wind
export function makePlume({ pos = [0, 0, 0], kind = 'steam', count = 40, rate = 1, wind = [0.35, 0, 0.1], lightColor = '#ffffff' } = {}) {
  const smoke = kind === 'smoke', life = smoke ? 7 : 4.5, quad = new THREE.PlaneGeometry(1, 1), geo = new THREE.InstancedBufferGeometry().copy(quad);
  geo.instanceCount = count; const seeds = new Float32Array(count); for (let i = 0; i < count; i++) seeds[i] = i / count;
  geo.setAttribute('seed', new THREE.InstancedBufferAttribute(seeds, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    uniforms: { uTime: SHARED.uTime, tPuff: { value: puff() }, uPos: { value: new THREE.Vector3(...pos) }, uWind: { value: new THREE.Vector3(...wind) }, uLife: { value: life },
      uC: { value: new THREE.Color(smoke ? '#8d8a86' : '#f4f4f2').multiply(new THREE.Color(lightColor)) }, uAlpha: { value: smoke ? 0.4 : 0.13 }, uGrow: { value: smoke ? 2.6 : 2.4 }, uRate: { value: rate } },
    vertexShader: `uniform float uTime, uLife, uGrow, uRate; uniform vec3 uPos, uWind; attribute float seed; varying vec2 vUv; varying float vA;
      void main(){ float age = fract(uTime * uRate / uLife + seed) * uLife, k = age / uLife;
        vec3 c = uPos + vec3(0.0, 0.35 + age * (0.35 + 0.15 * sin(seed * 31.0)), 0.0) + uWind * age * age * 0.25 + vec3(sin(seed * 91.0 + age), 0.0, cos(seed * 57.0 + age)) * 0.12 * age;
        float size = 0.4 + uGrow * sqrt(k); vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        float rot = seed * 6.28 + age * 0.3; vec2 q = mat2(cos(rot), -sin(rot), sin(rot), cos(rot)) * position.xy;
        vec3 wp = c + (right * q.x + up * q.y) * size; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        vUv = uv; vA = smoothstep(0.0, 0.3, k) * (1.0 - smoothstep(0.45, 1.0, k)); }`,
    fragmentShader: `uniform sampler2D tPuff; uniform vec3 uC; uniform float uAlpha; varying vec2 vUv; varying float vA;
      void main(){ float a = texture2D(tPuff, vUv).a * vA * uAlpha; if (a < 0.004) discard; gl_FragColor = vec4(uC, a); }` });
  const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.name = kind; mesh.renderOrder = 5; return mesh;
}

// flicker: an old lamp that sputters (deterministic in t): mostly steady, short dips, occasional blackouts
export function flicker(t, seed = 0) {
  const n = (x) => { const s = Math.sin(x * 12.9898 + seed * 78.233) * 43758.5453; return s - Math.floor(s); };
  const slot = Math.floor(t * 12), r = n(slot), r2 = n(Math.floor(t * 1.5) + 100);
  if (r2 > 0.82 && r > 0.35) return 0.04 + 0.1 * r;   // short blackout bursts
  return 0.82 + 0.18 * Math.sin(t * 50 + seed) * n(slot + 7) + (r > 0.9 ? -0.4 : 0);
}
