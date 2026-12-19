// PBR materials for Sculta assets. The GLB material of every part is kept (its colour, roughness, metalness, emissive);
// a texture set picked from the material name adds the surface: albedo detail (its mean divided out, so the Sculta colour
// stays), a normal map, and ORM (ambient occlusion, roughness, metalness). Sculta GLBs carry no UVs, so the sets are mapped
// triplanar in world space at their real tile size (textures/sets.json). Glass becomes physical transmission; leaves sway.
import * as THREE from 'three';

export const SHARED = { uTime: { value: 0 }, uWet: { value: 0 }, uWind: { value: 1 }, uNight: { value: 0 } };   // one set of uniforms for every material
const SET_BY_NAME = [
  [/grass_blade/, 'blade'], [/glass_dark/, 'window'], [/glass|bottle/, 'glass'], [/leaf/, 'leaf'], [/bulb|headlight|display/, 'none'], [/brick/, 'brick'],
  [/plank/, 'wood_floor'], [/bark/, 'bark'], [/oak|wood|walnut|slat|crate|laminate|skirting/, 'wood'],
  [/dirt/, 'dirt'], [/siding/, 'plaster'],
  [/asphalt/, 'asphalt'], [/marble/, 'marble'], [/ceramic/, 'ceramic'], [/roof_tile/, 'roof_tile'], [/grass/, 'grass'],
  [/concrete|curb|grout|sill|terracotta|soil|stone/, 'concrete'], [/plaster|frame|trim|paint_white|label|canvas_|enamel/, 'plaster'],
  [/steel|chrome|brass|gilt/, 'metal_brushed'], [/iron|bin_|hydrant|car_paint/, 'metal_painted'],
  [/fabric|linen|duvet|rug|shade|cushion/, 'fabric'], [/plastic/, 'plastic'], [/tyre/, 'rubber'],
];
// a material named mm_<set> uses that Material Maker set (tools/material_maker.mjs), e.g. mm_rock, mm_rusted_metal
export const setFor = (name = '') => { const mm = /^(mm_[a-z_]+?)(_\d+)?$/.exec(name); if (mm) return mm[1]; return (SET_BY_NAME.find(([re]) => re.test(name)) || [, 'none'])[1]; };

const NOISE = /* glsl */`
float h31(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vnoise(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(h31(i), h31(i+vec3(1,0,0)), f.x), mix(h31(i+vec3(0,1,0)), h31(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i+vec3(0,0,1)), h31(i+vec3(1,0,1)), f.x), mix(h31(i+vec3(0,1,1)), h31(i+vec3(1,1,1)), f.x), f.y), f.z); }`;

// default (CB 2026-12-19 "Gunakan ... sebagai default"): a drawn set picked by name wears its Material Maker set's maps when they are
// built (tools/material_maker.mjs), at the drawn set's albedo and normal strength so surfaces stay calm; mm: false keeps the drawn sets.
// Not wood (its Material Maker grain reads as marble blobs at oak scale) and not plaster (lumpy walls): the drawn sets stay for those.
const MM_FOR = { brick: 'mm_wall_brick', wood_floor: 'mm_planks', dirt: 'mm_earth', asphalt: 'mm_asphalt', marble: 'mm_marble',
  grass: 'mm_grass_plain', concrete: 'mm_concrete', metal_brushed: 'mm_steel', fabric: 'mm_fabric' };
export const withMaterialMaker = (sets) => { const out = { ...sets };
  for (const [d, mm] of Object.entries(MM_FOR)) if (sets[d] && sets[mm]) out[d] = { ...sets[mm], dir: mm, albedoStrength: sets[d].albedoStrength, normalStrength: sets[d].normalStrength };
  return out; };

export class MaterialLibrary {
  constructor(base, sets, renderer, mm = true) { this.base = base; this.sets = mm ? withMaterialMaker(sets) : sets; this.loader = new THREE.TextureLoader(); this.tex = new Map(); this.aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy()); this.made = new Map(); }
  texture(set, map) {
    const k = set + '/' + map; if (this.tex.has(k)) return this.tex.get(k);
    const t = this.loader.load(`${this.base}textures/${this.sets[set]?.dir || set}/${map}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = this.aniso;
    t.colorSpace = map === 'albedo' ? THREE.SRGBColorSpace : THREE.NoColorSpace; this.tex.set(k, t); return t;
  }
  // returns the material to use for a GLB part (cached per source material and set, so copies share programs)
  upgrade(src, override) {
    const set = (override && override.texture) || setFor(src.name); const key = src.uuid + set;
    if (!override && this.made.has(key)) return this.made.get(key);
    let m;
    if (set === 'glass') {   // real glass: transmission, low roughness, the alpha of the Sculta material sets how clear
      m = new THREE.MeshPhysicalMaterial({ color: src.color, roughness: 0.04, metalness: 0, transmission: 0.92, thickness: 0.01, ior: 1.5, transparent: true, opacity: 1, envMapIntensity: 1.2 });
      m.name = src.name;
    } else if (set === 'window') {   // building windows: dark glossy glass; at night some rooms are lit (warm, varied, per window cell)
      m = new THREE.MeshStandardMaterial({ color: src.color, roughness: 0.06, metalness: 0.35, name: src.name });
      m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, SHARED);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos;').replace('#include <fog_vertex>', `#include <fog_vertex>
          vec4 wq_ = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            wq_ = instanceMatrix * wq_;
          #endif
          vWPos = (modelMatrix * wq_).xyz;`);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos; uniform float uNight;\n' + NOISE)
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
            { vec3 cell_ = floor(vec3(vWPos.x / 1.9, vWPos.y / 3.2, vWPos.z / 1.9)); float on_ = step(0.55, h31(cell_ + 7.0)), tone_ = h31(cell_ + 19.0);
              totalEmissiveRadiance += mix(vec3(1.0, 0.62, 0.3), vec3(0.85, 0.9, 1.0), step(0.8, tone_)) * on_ * (0.25 + 0.35 * tone_) * uNight; }`); };
      m.customProgramCacheKey = () => 'window';
    } else {
      m = src.clone(); m.name = src.name;
      if (set !== 'none' && this.sets[set]) this.addSurface(m, set);
      else if (set === 'leaf' || set === 'blade') this.addWind(m, set === 'blade' ? 0.45 : 4.0);
    }
    if (!override) this.made.set(key, m); return m;
  }
  addWind(m, height = 4.0) {   // height: metres over which the sway grows from root to tip
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, SHARED);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime, uWind;\n#define HGT_ ' + height.toFixed(2) + '\n' + NOISE)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          { vec3 o_ = modelMatrix[3].xyz;
            #ifdef USE_INSTANCING
              o_ += instanceMatrix[3].xyz;
            #endif
            // leaves sway: a slow gust over the crown plus a fast flutter, stronger at the top of the crown
            float hgt_ = clamp(position.y / HGT_, 0.0, 1.5), gust_ = vnoise(vec3(o_.xz * 0.15 + uTime * 0.25, 0.0)) * 2.0 - 0.6;
            transformed.x += (sin(uTime * 1.3 + o_.x) * 0.05 + gust_ * 0.09) * hgt_ * uWind;
            transformed.z += cos(uTime * 1.1 + o_.z) * 0.04 * hgt_ * uWind;
            transformed += normal * sin(uTime * 7.0 + dot(position, vec3(13.0, 7.0, 11.0))) * 0.012 * uWind; }`); };
    m.customProgramCacheKey = () => 'wind' + height;
  }
  addSurface(m, set) {
    const info = this.sets[set], alb = this.texture(set, 'albedo'), nrm = this.texture(set, 'normal'), orm = this.texture(set, 'orm');
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, SHARED, { tAlb: { value: alb }, tNrm: { value: nrm }, tOrm: { value: orm }, uTile: { value: 1 / info.size },
        uMean: { value: new THREE.Vector3(...info.mean) }, uRoughMean: { value: info.roughMean }, uAStr: { value: info.albedoStrength ?? 1 }, uNStr: { value: info.normalStrength ?? 1 } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec3 vWNrm;')
        .replace('#include <fog_vertex>', `#include <fog_vertex>
          vec4 wp_ = vec4(transformed, 1.0); vec3 wn_ = objectNormal;
          #ifdef USE_INSTANCING
            wp_ = instanceMatrix * wp_; wn_ = mat3(instanceMatrix) * wn_;
          #endif
          vWPos = (modelMatrix * wp_).xyz; vWNrm = normalize(mat3(modelMatrix) * wn_);`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
          varying vec3 vWPos; varying vec3 vWNrm; uniform sampler2D tAlb, tNrm, tOrm; uniform float uTile, uRoughMean, uWet, uTime, uAStr, uNStr; uniform vec3 uMean;
          ${NOISE}
          vec3 tpW_; vec2 tpX_, tpY_, tpZ_;
          vec4 tri_(sampler2D t){ return texture2D(t, tpX_) * tpW_.x + texture2D(t, tpY_) * tpW_.y + texture2D(t, tpZ_) * tpW_.z; }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec3 nW_ = normalize(vWNrm); tpW_ = pow(abs(nW_), vec3(4.0)); tpW_ /= dot(tpW_, vec3(1.0));
          tpX_ = vWPos.zy * uTile; tpY_ = vWPos.xz * uTile; tpZ_ = vWPos.xy * uTile;
          vec3 orm_ = tri_(tOrm).rgb;
          diffuseColor.rgb *= mix(vec3(1.0), tri_(tAlb).rgb / uMean, uAStr);
          // grime: vertical faces darken in the lowest 40 cm, where dirt splashes and collects
          diffuseColor.rgb *= mix(1.0, mix(0.72, 1.0, smoothstep(0.0, 0.4, vWPos.y)), 1.0 - abs(nW_.y));
          // wet weather: upward faces darken, and puddles form in low spots (mirror-smooth)
          float up_ = smoothstep(0.7, 0.95, nW_.y), pud_ = smoothstep(0.55, 0.7, vnoise(vec3(vWPos.xz * 0.35, 1.0)) * 0.7 + (1.0 - orm_.r) * 0.6) * up_ * uWet;
          diffuseColor.rgb *= mix(1.0, 0.55, uWet * (0.4 + 0.6 * up_));`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          roughnessFactor = clamp(roughnessFactor * orm_.g / uRoughMean, 0.03, 1.0);
          roughnessFactor = mix(roughnessFactor, 0.05, max(pud_, uWet * 0.45 * up_));`)
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 1.0, orm_.b);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          { // triplanar normal map (whiteout blend), world space -> view space
            vec3 tx_ = texture2D(tNrm, tpX_).xyz * 2.0 - 1.0, ty_ = texture2D(tNrm, tpY_).xyz * 2.0 - 1.0, tz_ = texture2D(tNrm, tpZ_).xyz * 2.0 - 1.0;
            tx_ = vec3(tx_.xy + nW_.zy, abs(tx_.z) * nW_.x); ty_ = vec3(ty_.xy + nW_.xz, abs(ty_.z) * nW_.y); tz_ = vec3(tz_.xy + nW_.xy, abs(tz_.z) * nW_.z);
            vec3 nb_ = normalize(tx_.zyx * tpW_.x + ty_.xzy * tpW_.y + tz_.xyz * tpW_.z); nb_ = normalize(mix(nW_, nb_, uNStr)); nb_ = normalize(mix(nb_, nW_, pud_));
            normal = normalize((viewMatrix * vec4(nb_, 0.0)).xyz) * (gl_FrontFacing ? 1.0 : -1.0); }`)
        .replace('#include <aomap_fragment>', `#include <aomap_fragment>
          { float ao_ = mix(1.0, orm_.r, 0.9); reflectedLight.indirectDiffuse *= ao_; reflectedLight.indirectSpecular *= ao_; }`);
    };
    m.customProgramCacheKey = () => 'pbr_' + set; m.needsUpdate = true;
  }
}
