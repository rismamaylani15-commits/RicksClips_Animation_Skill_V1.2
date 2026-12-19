// Atmosphere and lens, one full-screen pass after the lit image:
// - aerial perspective: distance haze toward the horizon colour, thicker low down (height fog), with slow drifting mist
// - sun in-scatter: haze glows toward the sun; light shafts (screen-space god rays) from sky seen past the set
// - depth of field: circle of confusion from real depth around a focus distance (the camera's subject), gathered blur
// Depth comes from a prepass that writes every opaque surface, and character cards with their own alpha test,
// so a character keeps its exact silhouette in focus and in haze.
import * as THREE from 'three';
import { matchCards } from './colormatch.js';
import { SHARED } from './materials.js';

// character cards test themselves against the scene depth (no cards in it), so they can be drawn after AO, over the finished set
export const CARD_DEPTH = { tSceneDepth: { value: null }, uRes: { value: new THREE.Vector2(720, 1280) }, uNear: { value: 0.1 }, uFar: { value: 1000 } };
export const CARD_LAYER = 1;

// two depth maps: the set (layer 0, every opaque surface) and the character cards (layer 1, alpha-tested, occluded by the set)
export class DepthPrepass {
  constructor(w, h) {
    const rt = () => new THREE.WebGLRenderTarget(w, h, { depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
    this.rt = rt(); this.cardRt = rt(); this.mat = new THREE.MeshBasicMaterial({ colorWrite: false });
    CARD_DEPTH.tSceneDepth.value = this.rt.depthTexture; CARD_DEPTH.uRes.value.set(w, h);
  }
  render(renderer, scene, camera, hide, cards = []) {
    const prev = { rt: renderer.getRenderTarget(), mask: camera.layers.mask }; CARD_DEPTH.uNear.value = camera.near; CARD_DEPTH.uFar.value = camera.far;
    hide.forEach(o => (o.userData._v = o.visible, o.visible = false));
    scene.overrideMaterial = this.mat; renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(scene, camera); scene.overrideMaterial = null;
    // cards draw with depthTest off (that also stops depth writes): switch it on while writing their depth
    cards.forEach(c => (c.material.depthTest = true)); camera.layers.set(CARD_LAYER); renderer.setRenderTarget(this.cardRt); renderer.clear(); renderer.render(scene, camera); cards.forEach(c => (c.material.depthTest = false));
    camera.layers.mask = prev.mask; hide.forEach(o => (o.visible = o.userData._v)); renderer.setRenderTarget(prev.rt);
  }
}

// draws the character cards (layer 1) over the composited image; placed after GTAO so the set's AO never prints on a character
export class CardsPass {
  constructor(scene, camera, cards = []) { this.scene = scene; this.camera = camera; this.cards = cards; this.enabled = true; this.needsSwap = false; this.clear = false; this.renderToScreen = false; }
  setSize() {}
  render(renderer, writeBuffer, readBuffer) {
    matchCards(renderer, readBuffer, this.scene, this.camera, this.cards);   // colour match: each card's light read from the world around it, this frame (env/colormatch.js)
    const mask = this.camera.layers.mask, ac = renderer.autoClear; this.camera.layers.set(CARD_LAYER); renderer.autoClear = false;
    renderer.setRenderTarget(readBuffer); renderer.render(this.scene, this.camera); renderer.autoClear = ac; this.camera.layers.mask = mask;
  }
  dispose() {}
}

export const AtmosShader = {
  uniforms: {
    tDiffuse: { value: null }, tDepth: { value: null }, tCardDepth: { value: null }, uProjInv: { value: new THREE.Matrix4() }, uCamWorld: { value: new THREE.Matrix4() }, uCamPos: { value: new THREE.Vector3() },
    uRes: { value: new THREE.Vector2(720, 1280) }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunUV: { value: new THREE.Vector2(0.5, 0.5) }, uSunVis: { value: 0 },
    uSunC: { value: new THREE.Color(1, 1, 1) }, uFogC: { value: new THREE.Color(0.8, 0.85, 0.9) }, uDensity: { value: 0.01 }, uHeight: { value: 0.12 }, uMist: { value: 0.5 },
    uShafts: { value: 0.5 }, uFocus: { value: 5 }, uAperture: { value: 0 }, uMaxBlur: { value: 9 }, uTime: SHARED.uTime,
    uInk: { value: 0 }, uInkC: { value: new THREE.Color(0.11, 0.07, 0.05) }, uZoomBlur: { value: 0 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse, tDepth, tCardDepth; uniform mat4 uProjInv, uCamWorld; uniform vec3 uCamPos, uSunDir, uSunC, uFogC; uniform vec2 uRes, uSunUV;
    uniform float uSunVis, uDensity, uHeight, uMist, uShafts, uFocus, uAperture, uMaxBlur, uTime, uInk, uZoomBlur; uniform vec3 uInkC; varying vec2 vUv;
    float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
    vec3 viewPos(vec2 uv, float d){ vec4 p = uProjInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
    float depthAt(vec2 uv){ return min(texture2D(tDepth, uv).x, texture2D(tCardDepth, uv).x); }
    float coc(float d){ if (d >= 0.99999) return uMaxBlur * min(1.0, uAperture / 6.0); float z = -viewPos(vUv, d).z; return clamp(uAperture * abs(z - uFocus) / max(z, 0.1), 0.0, uMaxBlur); }
    void main(){
      float d = depthAt(vUv); bool sky = d >= 0.99999; vec3 col;
      // depth of field: golden-angle gather; a sample counts only if it is itself blurred enough to reach this pixel
      float c0 = uAperture > 0.0 ? coc(d) : 0.0;
      if (c0 > 0.6) { vec3 acc = vec3(0.0); float wsum = 0.0;
        for (int i = 0; i < 32; i++) { float r = sqrt(float(i) + 0.5) / sqrt(32.0) * c0, a = float(i) * 2.39996;
          vec2 o = vec2(cos(a), sin(a)) * r / uRes; float ds = depthAt(vUv + o), cs = uAperture > 0.0 ? coc(ds) : 0.0;
          float w = ds < d ? smoothstep(r - 1.0, r, cs) : 1.0; acc += texture2D(tDiffuse, vUv + o).rgb * w; wsum += w; }
        col = acc / max(wsum, 1e-3); } else col = texture2D(tDiffuse, vUv).rgb;
      // zoom blur during a whip push: smear toward the frame centre
      if (uZoomBlur > 0.001) { vec3 zb = vec3(0.0); for (int i = 0; i < 12; i++) zb += texture2D(tDiffuse, mix(vUv, vec2(0.5), float(i) / 12.0 * uZoomBlur * 0.12)).rgb; col = mix(col, zb / 12.0, min(1.0, uZoomBlur * 1.5)); }
      // ink outlines (cartoon look): silhouettes from depth jumps, creases from the depth's second difference
      if (uInk > 0.0) { vec2 px = (uRes.y / 640.0) * 1.6 / uRes; float zc = -viewPos(vUv, d).z, jump = 0.0, crease = 0.0;   // line width scales with frame height
        for (int k = 0; k < 4; k++) { vec2 o = (k == 0 ? vec2(1, 0) : k == 1 ? vec2(0, 1) : k == 2 ? vec2(0.7, 0.7) : vec2(0.7, -0.7)) * px;
          float za = -viewPos(vUv + o, depthAt(vUv + o)).z, zb = -viewPos(vUv - o, depthAt(vUv - o)).z;
          jump = max(jump, max(abs(za - zc), abs(zb - zc))); crease = max(crease, abs(za + zb - 2.0 * zc)); }
        jump /= max(zc, 0.1); crease /= max(zc, 0.1);
        float e = max(smoothstep(0.02, 0.05, jump), smoothstep(0.02, 0.05, crease) * 0.85) * (1.0 - smoothstep(30.0, 80.0, zc));
        col = mix(col, uInkC, e * uInk); }
      vec3 vp = viewPos(vUv, d), wp = (uCamWorld * vec4(vp, 1.0)).xyz, vd = normalize(wp - uCamPos);
      float sunAmt = pow(max(dot(vd, uSunDir), 0.0), 6.0);
      if (!sky) {   // aerial perspective with height falloff and drifting ground mist
        float dist = length(vp), hgt = exp(-max(wp.y, 0.0) * uHeight);
        float mist = 1.0 + uMist * (n2(wp.xz * 0.12 + vec2(uTime * 0.04, uTime * 0.015)) * 1.6 - 0.8) * exp(-max(wp.y, 0.0) * 0.8);
        float f = 1.0 - exp(-dist * uDensity * hgt * max(mist, 0.0));
        col = mix(col, uFogC + uSunC * sunAmt * 0.6 * uSunVis, clamp(f, 0.0, 0.97));
      }
      // light shafts: march toward the sun on screen, collecting sky that shows past the set
      if (uShafts > 0.0 && uSunVis > 0.0) { vec2 dlt = (uSunUV - vUv) / 40.0; vec2 uv = vUv; float ill = 0.0, decay = 1.0;
        for (int i = 0; i < 40; i++) { uv += dlt; if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) break; ill += step(0.99999, depthAt(uv)) * decay; decay *= 0.96; }
        float fall = exp(-length((uSunUV - vUv) * vec2(uRes.x / uRes.y, 1.0)) * 2.2);
        col += uSunC * (ill / 40.0) * uShafts * uSunVis * fall * 1.6; }
      gl_FragColor = vec4(col, 1.0);
    }`,
};
