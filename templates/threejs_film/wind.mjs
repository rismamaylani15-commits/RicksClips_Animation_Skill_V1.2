// Wind and water for every place (default 2026-12-19, CB: "Buat latarnya hidup ada hembusan angin, jadikan default"; "laut lebih biru, ada ombak dan kilau").
//   applyWind(THREE, scene, { k, indoor })   after a place is built: foliage (trees, palms, bushes, grass, cane, crowns, ferns) bends in gusts by its height
//                                            above the ground, cloth (flags, sails, awnings, banners) ripples, water (role 'water' or a sea / harbour / lake
//                                            name) gets rolling waves where it has vertices, a rippled normal and sun glints. k = strength (film.json "wind",
//                                            places.<p>.wind; false or 0 = still air; water always moves). Indoors only water moves.
//   WIND.t.value = seconds                   set on every frame (film.js renderFrame), so every frame and every render is the same
// Everything is a vertex offset in world space from the world position alone, so the parts of one tree or one group move together and never tear.
// shortcut: shadows are cast from the still shape (no custom depth material), invisible at these amplitudes; add one if a big tree sways near a wall.
export const WIND = { t: { value: 0 }, k: { value: 1 } };
const FOLIAGE = /tree|leaf|leaves|bush|palm|frond|grass|cane|crown|pine|fern|hedge|shrub|reed|rice|tea_|branch|twig|plant/i,
  CLOTH = /flag|sail|awning|banner|cloth|curtain|canopy/i, WATER = /(^|_)(sea|water|harbour|harbor|lake|pond|river)(_|$)/i, SKIP = /door|litter|horizon_window|trunk$/i;
const GLSL = `uniform float windT, windK; varying vec3 vWindW;
float wHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(wHash(i), wHash(i + vec2(1, 0)), f.x), mix(wHash(i + vec2(0, 1)), wHash(i + vec2(1, 1)), f.x), f.y); }
float wWave(vec2 p, float t) { return .07 * sin(p.x * .55 + p.y * .25 + t * 1.3) + .045 * sin(p.x * -.3 + p.y * .8 + t * 1.9) + .025 * sin(p.x * 1.7 - p.y * 1.1 + t * 2.7); }
vec3 windOffset(vec3 wp, int mode) {
  float t = windT, ph = dot(wp.xz, vec2(.35, .27)), gust = .55 + .45 * sin(t * .37 + wp.x * .05 + wp.z * .03);
  vec2 dir = normalize(vec2(1., .35));
  if (mode == 1) { float h = clamp(wp.y, 0., 8.), amp = h < 1. ? .06 * h : .008 * pow(h, 1.5) + .052;
    float a = sin(t * 1.6 + ph) + .45 * sin(t * 3.7 + ph * 1.9) + .3 * sin(t * 9. + dot(wp, vec3(7., 5., 6.)));
    return vec3(dir.x, 0., dir.y) * amp * gust * a * windK; }
  if (mode == 2) return (vec3(0., .022 * sin(t * 5. + wp.x * 3. + wp.z * 2.), 0.) + vec3(dir.x, 0., dir.y) * .012 * sin(t * 3.1 + wp.y * 4. + ph)) * windK * (.6 + gust * .6);
  return vec3(0., wWave(wp.xz, t), 0.); }
`;
function patch(m, mode) {
  const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(m, sh, r);
    sh.uniforms.windT = WIND.t; sh.uniforms.windK = WIND.k;
    sh.vertexShader = GLSL + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { mat4 wM = modelMatrix;
        #ifdef USE_INSTANCING
        wM = wM * instanceMatrix;
        #endif
        vec3 wp = (wM * vec4(transformed, 1.)).xyz; vec3 wd = windOffset(wp, ${mode}); transformed += inverse(mat3(wM)) * wd; vWindW = wp + wd; }`);
    if (mode !== 3) return;
    sh.fragmentShader = GLSL.split('\n').slice(0, 5).join('\n') + '\n' + sh.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec2 p = vWindW.xz; float e = .25, t = windT;
          float gx = (wWave(p + vec2(e, 0.), t) - wWave(p - vec2(e, 0.), t)) / (2. * e) + (wNoise(p * 3. + t * .8) - .5) * .35;
          float gz = (wWave(p + vec2(0., e), t) - wWave(p - vec2(0., e), t)) / (2. * e) + (wNoise(p * 3. - t * .7 + 9.) - .5) * .35;
          normal = normalize(normal + (viewMatrix * vec4(-gx, 0., -gz, 0.)).xyz * .9); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float d = length(vWindW - cameraPosition), s = wNoise(vWindW.xz * 5. + vec2(windT * 1.7, -windT * 1.3)) * wNoise(vWindW.xz * 9. - windT * 2.1);
          totalEmissiveRadiance += vec3(1., .96, .86) * pow(s, 6.) * 9. * clamp(1. - d / 120., 0., 1.); }`);
  };
  m.customProgramCacheKey = () => (prevKey ? prevKey.call(m) : '') + '|wind' + mode;
  m.needsUpdate = true; return m;
}
export function applyWind(THREE, scene, { k = 1, indoor = false } = {}) {
  const own = new Map(), n = { foliage: 0, cloth: 0, water: 0 };
  const mine = (m, mode) => { if (!m || !m.isMaterial || m.isShaderMaterial) return m; const key = m.uuid + mode; if (!own.has(key)) own.set(key, patch(m.clone(), mode)); return own.get(key); };
  scene.traverse(o => {
    if (!o.isMesh || !o.material || SKIP.test(o.name) || o.userData.noWind) return;
    let p = o, name = ''; for (let i = 0; p && i < 4; i++, p = p.parent) name += ' ' + (p.name || '');   // a part takes its group's name (a palm frond); cloth goes by its own name (a flag pole stays put)
    const mode = o.userData.role === 'water' || WATER.test(o.name) ? 3 : indoor || !k ? 0 : CLOTH.test(o.name) ? 2 : FOLIAGE.test(name) ? 1 : 0;
    if (!mode) return;
    if (mode === 3 && o.material.color && !o.userData.waterKeep) [].concat(o.material).forEach(m => { if (m.roughness !== undefined) { m.roughness = Math.max(m.roughness, .42); m.envMapIntensity = .35; m.metalness = 0; } });   // its own blue, not a mirror of a pale sky
    o.material = Array.isArray(o.material) ? o.material.map(m => mine(m, mode)) : mine(o.material, mode);
    n[['', 'foliage', 'cloth', 'water'][mode]]++;
  });
  WIND.k.value = k || 0; return n;
}
