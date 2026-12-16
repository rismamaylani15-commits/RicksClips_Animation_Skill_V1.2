// Sky and environment light.
// - SkyDome: physically scaled HDR sky (zenith/horizon gradient, sun disc + glow, horizon haze) with fbm clouds that
//   drift with the wind; it is the visible background and the source of the image-based light.
// - makeEnvironment: renders the sky (or a supplied .hdr) into a PMREM environment, then places a reflection probe
//   in the set (a CubeCamera that sees the lit set) and uses that as the scene environment: local reflections on glass,
//   metal and wet ground, and bounce light from walls and floor (a one-bounce global illumination approximation).
import * as THREE from 'three';
import { SHARED } from './materials.js';

export function sunDirection(sun) {
  const el = THREE.MathUtils.degToRad(sun.elevation), az = THREE.MathUtils.degToRad(sun.azimuth);
  return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();
}
const SKY_FRAG = /* glsl */`
uniform vec3 uZen, uHor, uSunC, uSunDir, uCloudC; uniform float uCover, uTime, uSunI, uCloudDark, uToon; varying vec3 vDir;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm2(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 6; i++) { s += a * n2(p); p = p * 2.02 + 3.1; a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vDir); float up = max(d.y, 0.0);
  vec3 col = mix(uHor, uZen, pow(up, 0.5)); if (d.y < 0.0) col = mix(uHor, uHor * 0.35, min(1.0, -d.y * 4.0));
  float cs = max(dot(d, uSunDir), 0.0);
  col += uSunC * (pow(cs, 600.0) * 60.0 * uSunI + pow(cs, 24.0) * 0.6 + pow(cs, 4.0) * 0.12);
  if (d.y > 0.0) {   // cloud layer projected on a plane, drifting; lit on the sun side, dark underneath
    vec2 uv = d.xz / (d.y + 0.12) * 0.9 + vec2(uTime * 0.012, uTime * 0.004);
    float c = fbm2(uv * 1.3), m = smoothstep(1.0 - uCover, 1.0 - uCover + mix(0.28, 0.02, uToon), c) * smoothstep(0.0, 0.12, d.y);
    float light = clamp(0.55 + 0.6 * (fbm2(uv * 1.3 + uSunDir.xz * 0.06) - c) * 4.0, 0.0, 1.0);
    vec3 cc = mix(uCloudC * uCloudDark, uCloudC + uSunC * 0.35 * uSunI, light) + uSunC * pow(cs, 8.0) * 0.8 * uSunI;
    if (uToon > 0.5) cc = mix(uCloudC * 0.82 + uZen * 0.12, uCloudC * 1.08, step(0.5, light));   // cartoon: two flat tones, sharp edge
    col = mix(col, cc, m * 0.92);
  }
  col = mix(col, uHor * 1.05, exp(-up * 14.0) * 0.6);   // horizon haze
  gl_FragColor = vec4(col, 1.0);
}`;

export class SkyDome {
  constructor(look) {
    const c = (h) => new THREE.Color(h), w = look.weather || {};
    this.uniforms = { uZen: { value: c(look.sky[0]) }, uHor: { value: c(look.sky[1]) }, uSunC: { value: c(look.sun.color) }, uSunDir: { value: sunDirection(look.sun) },
      uCloudC: { value: c(w.cloudColor || '#e8e6e2') }, uCover: { value: w.clouds ?? 0.35 }, uSunI: { value: Math.min(1.2, look.sun.intensity / 3) }, uCloudDark: { value: w.cloudDark ?? 0.55 }, uToon: { value: w.toon ? 1 : 0 }, uTime: SHARED.uTime };
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), new THREE.ShaderMaterial({ uniforms: this.uniforms, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }', fragmentShader: SKY_FRAG }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = -10; this.mesh.name = 'sky';
  }
}

// probe: where the reflection probe sits (default: middle of the set, 1.6 m up)
export async function makeEnvironment(renderer, scene, sky, look, probe, hdriLoader) {
  const pm = new THREE.PMREMGenerator(renderer); let skyEnv;
  if (look.hdri) { const t = await hdriLoader.loadAsync(look.hdri); t.mapping = THREE.EquirectangularReflectionMapping; skyEnv = pm.fromEquirectangular(t).texture; scene.environmentIntensity = look.hdri_intensity ?? 1;
    // the photo becomes the sky dome (same mesh, same place in the post pipeline: a scene.background is drawn over the set by it)
    sky.mesh.material = new THREE.ShaderMaterial({ uniforms: { tHdr: { value: t }, uI: { value: look.hdri_intensity ?? 1 } }, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: sky.mesh.material.vertexShader, fragmentShader: 'uniform sampler2D tHdr; uniform float uI; varying vec3 vDir; void main(){ vec3 d = normalize(vDir); vec2 uv = vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31830989 + 0.5); gl_FragColor = vec4(texture2D(tHdr, uv).rgb * uI, 1.0); }' }); }
  else { const s = new THREE.Scene(); const dome = sky.mesh.clone(); s.add(dome); const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
    new THREE.CubeCamera(1, 1000, rt).update(renderer, s); skyEnv = pm.fromCubemap(rt.texture).texture; rt.dispose(); }
  scene.environment = skyEnv;
  // reflection probe: the set lit by the sun and the sky, seen from the probe point
  const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), cam = new THREE.CubeCamera(0.05, 400, rt); cam.position.copy(probe);
  scene.add(cam); cam.update(renderer, scene); scene.remove(cam);
  const probeEnv = pm.fromCubemap(rt.texture).texture; rt.dispose(); pm.dispose();
  scene.environment = probeEnv; return { skyEnv, probeEnv };
}
