// World: turns a scene doc (builder.js) into a lit three.js world made only of Sculta GLB assets.
// - GLTFLoader, one load per asset (cached; copies share geometry and materials)
// - InstancedMesh for an asset used INSTANCE_MIN+ times without material overrides, THREE.LOD (Sculta decimate lod1) for the rest
// - PBR: the Sculta materials are kept (colour, roughness, metalness, alpha, emissive); a procedural detail layer is added on top
//   in the shader (wood grain, plaster, brick, concrete, fabric, brushed metal) with bump, roughness breakup and a low dirt band
// - procedural HDR sky (equirect, real sun intensity) -> PMREM environment, or look.hdri = path of an .hdr file
// - one sun with PCF shadows fitted to the set, fog for depth, GTAO ambient occlusion, light bloom, grade + vignette
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const INSTANCE_MIN = 3;
// where the light sits inside light assets (asset space, metres): these get a real point light
const LIGHT_POINTS = { lamp_post: [[0.72, 3.8, 0]], desk_lamp: [[0, 0.3, 0]], ceiling_lamp: [[0, -0.98, 0]] };
const DETAIL_KINDS = { none: 0, wood: 1, plaster: 2, brick: 3, concrete: 4, fabric: 5, metal: 6 };
const DETAIL_BY_NAME = [[/brick/, 'brick'], [/oak|wood|walnut|plank|slat|crate|laminate|bark|skirting/, 'wood'],
  [/asphalt|concrete|curb|grout|soil|stone|sill|roof_tile|terracotta|marble|ceramic/, 'concrete'],
  [/plaster|frame|trim|paint_white|label/, 'plaster'], [/fabric|linen|duvet|rug|shade|cushion|canvas/, 'fabric'],
  [/steel|iron|chrome|brass|metal|bin_|gilt|car_paint|hydrant|tyre/, 'metal']];
export const detailFor = (name = '') => (DETAIL_BY_NAME.find(([re]) => re.test(name)) || [, 'none'])[1];

// ---------------- procedural detail layer (added to MeshStandardMaterial / MeshPhysicalMaterial) ----------------
const NOISE = /* glsl */`
float h31(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vnoise(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(h31(i), h31(i+vec3(1,0,0)), f.x), mix(h31(i+vec3(0,1,0)), h31(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i+vec3(0,0,1)), h31(i+vec3(1,0,1)), f.x), mix(h31(i+vec3(0,1,1)), h31(i+vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p *= 2.03; a *= 0.5; } return s; }
// returns x: albedo multiplier, y: roughness offset, z: height (metres-ish, for bump)
vec3 sceneDetail(int kind, vec3 p, vec3 n, float sc){
  vec3 an = abs(n); p *= sc;
  if (kind == 1) { // wood: long grain along the longest horizontal axis plus knots of darker tone
    vec3 q = an.y > 0.6 ? p.xzy : p; float g = fbm(vec3(q.x * 1.2, q.y * 18.0, q.z * 18.0)) + 0.35 * fbm(vec3(q.x * 0.4, q.y * 60.0, q.z * 4.0));
    float ring = 0.5 + 0.5 * sin(g * 22.0); return vec3(mix(0.80, 1.12, ring * 0.6 + g * 0.4), (1.0 - ring) * 0.12, ring * 0.0012); }
  if (kind == 2) { // plaster: soft blotches and a fine trowel grain
    float b = fbm(p * 1.6), f = fbm(p * 45.0); return vec3(mix(0.9, 1.05, b) * mix(0.97, 1.02, f), f * 0.08, f * 0.0009); }
  if (kind == 3) { // brick: running bond in the plane facing the normal, mortar recessed
    vec2 uv = an.x > an.z ? p.zy : p.xy; uv *= vec2(1.0 / 0.225, 1.0 / 0.075); uv.x += 0.5 * mod(floor(uv.y), 2.0);
    vec2 f = fract(uv); float m = step(0.06, f.x) * step(0.1, f.y); float tone = h31(vec3(floor(uv), 3.0));
    return vec3(mix(1.35, mix(0.82, 1.1, tone) * mix(0.92, 1.04, fbm(p * 30.0)), m), (1.0 - m) * 0.2, m * 0.004); }
  if (kind == 4) { // concrete / asphalt / stone: speckle, stains, fine bump
    float s = fbm(p * 38.0), st = fbm(p * 0.9); return vec3(mix(0.86, 1.08, s) * mix(0.88, 1.03, st), (s - 0.5) * 0.18, s * 0.0016); }
  if (kind == 5) { // fabric: tight weave
    float w = sin(p.x * 900.0 + p.y * 900.0) * sin(p.z * 900.0 - p.y * 900.0); return vec3(1.0 + w * 0.05 - fbm(p * 6.0) * 0.08, 0.04, w * 0.0003); }
  if (kind == 6) { // brushed metal: streaks, roughness breakup
    float b = fbm(vec3(p.x * 2.0, p.y * 260.0, p.z * 2.0)); return vec3(mix(0.92, 1.05, b), (b - 0.5) * 0.25, 0.0); }
  return vec3(1.0, 0.0, 0.0); }`;

export function addDetail(material, kind, scale = 1) {
  if (material.userData.detail !== undefined || !(material.isMeshStandardMaterial)) return material;
  const k = DETAIL_KINDS[kind] ?? 0; material.userData.detail = k;
  material.onBeforeCompile = (sh) => {
    sh.uniforms.uDetailKind = { value: k }; sh.uniforms.uDetailScale = { value: scale };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec3 vWNrm;')
      .replace('#include <fog_vertex>', `#include <fog_vertex>
        vec4 wp_ = vec4(transformed, 1.0); vec3 wn_ = objectNormal;
        #ifdef USE_INSTANCING
          wp_ = instanceMatrix * wp_; wn_ = mat3(instanceMatrix) * wn_;
        #endif
        vWPos = (modelMatrix * wp_).xyz; vWNrm = normalize(mat3(modelMatrix) * wn_);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec3 vWNrm; uniform int uDetailKind; uniform float uDetailScale;\n' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 det_ = sceneDetail(uDetailKind, vWPos, normalize(vWNrm), uDetailScale);
        diffuseColor.rgb *= det_.x;
        // dirt band: vertical faces darken a little in the lowest 35 cm (grime where floors meet walls and legs)
        float side_ = 1.0 - abs(normalize(vWNrm).y);
        diffuseColor.rgb *= mix(1.0, mix(0.78, 1.0, smoothstep(0.0, 0.35, vWPos.y)), side_ * step(0.5, float(uDetailKind)));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + det_.y, 0.03, 1.0);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float h_ = det_.z; vec3 sx_ = dFdx(-vViewPosition), sy_ = dFdy(-vViewPosition); vec3 r1_ = cross(sy_, normal), r2_ = cross(normal, sx_);
          float det2_ = dot(sx_, r1_); vec3 grad_ = sign(det2_) * (dFdx(h_) * r1_ + dFdy(h_) * r2_); normal = normalize(abs(det2_) * normal - grad_); }`);
  };
  material.customProgramCacheKey = () => 'detail' + k + '_' + scale;
  material.needsUpdate = true; return material;
}

// ---------------- sky ----------------
const lin = (hex) => new THREE.Color(hex);   // THREE.Color parses sRGB hex into linear working space
export function sunDirection(sun) {
  const el = THREE.MathUtils.degToRad(sun.elevation), az = THREE.MathUtils.degToRad(sun.azimuth);
  return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();
}
// equirect float HDR: zenith -> horizon gradient, a ground bounce colour, and a sun disc ~ 40x brighter than the sky
export function proceduralSky(look, w = 512, h = 256) {
  const zen = lin(look.sky[0]), hor = lin(look.sky[1]), sunC = lin(look.sun.color), gnd = hor.clone().multiplyScalar(0.35).lerp(new THREE.Color(0.18, 0.16, 0.13), 0.5);
  const sd = sunDirection(look.sun), data = new Float32Array(w * h * 4), d = new THREE.Vector3(), c = new THREE.Color();
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const phi = (i / w) * Math.PI * 2 - Math.PI, th = (j / h) * Math.PI; d.set(Math.sin(th) * Math.sin(phi), Math.cos(th), Math.sin(th) * Math.cos(phi));
    if (d.y >= 0) c.copy(hor).lerp(zen, Math.pow(d.y, 0.55)); else c.copy(hor).lerp(gnd, Math.min(1, -d.y * 6));
    const cs = d.dot(sd), glow = Math.pow(Math.max(0, cs), 64) * 2.5 + Math.pow(Math.max(0, cs), 6) * 0.35, disc = cs > 0.9995 ? 40 : 0;
    c.r += sunC.r * (glow + disc); c.g += sunC.g * (glow + disc); c.b += sunC.b * (glow + disc);
    const k = ((h - 1 - j) * w + i) * 4; data[k] = c.r; data[k + 1] = c.g; data[k + 2] = c.b; data[k + 3] = 1;
  }
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping;
  t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

const GRADES = { neutral: [1, 1, 1, 1.0], warm: [1.04, 1.0, 0.93, 1.05], cool: [0.93, 0.98, 1.06, 0.95] };
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uSat: { value: 1 }, uVig: { value: 0.32 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 uTint; uniform float uSat, uVig; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      c.rgb = mix(vec3(l), c.rgb, uSat) * uTint; vec2 q = vUv - 0.5; c.rgb *= 1.0 - uVig * smoothstep(0.25, 0.85, dot(q, q) * 2.2); gl_FragColor = c; }`,
};

// ---------------- world ----------------
export class World {
  constructor(renderer, { assetBase = '../assets/', size = [720, 1280] } = {}) {
    this.renderer = renderer; this.assetBase = assetBase; this.size = size;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.loader = new GLTFLoader(); this.cache = new Map(); this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, size[0] / size[1], 0.05, 400); this.objects = new Map(); this.stats = {};
  }
  async loadAsset(name, file) {
    if (!this.cache.has(file)) this.cache.set(file, this.loader.loadAsync(this.assetBase + 'glb/' + file).then(g => {
      g.scene.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; addDetail(m.material, detailFor(m.material.name)); if (m.material.transparent || m.material.opacity < 1) { m.material.transparent = true; m.material.depthWrite = false; m.castShadow = false; } } });
      g.scene.updateMatrixWorld(true); return g.scene; }));
    return this.cache.get(file);
  }
  async build(doc, catalog) {
    this.doc = doc; this.catalog = catalog; const t0 = performance.now();
    const groups = new Map(); for (const o of doc.objects) { if (!groups.has(o.asset)) groups.set(o.asset, []); groups.get(o.asset).push(o); }
    await Promise.all([...groups.keys()].flatMap(a => [this.loadAsset(a, catalog.assets[a].file), catalog.assets[a].lod1 && this.loadAsset(a, catalog.assets[a].lod1)].filter(Boolean)));
    let instanced = 0, lods = 0; const root = new THREE.Group(); root.name = 'set'; this.scene.add(root); this.root = root;
    const mtx = (o) => new THREE.Matrix4().compose(new THREE.Vector3(...o.pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...o.rot.map(THREE.MathUtils.degToRad), 'YXZ')), new THREE.Vector3(...o.scale));
    for (const [asset, list] of groups) {
      const a = catalog.assets[asset], src = await this.loadAsset(asset, a.file);
      const plain = list.filter(o => !o.material), custom = list.filter(o => o.material);
      if (plain.length >= INSTANCE_MIN) {   // one InstancedMesh per part of the asset
        src.traverse(m => { if (!m.isMesh) return; const im = new THREE.InstancedMesh(m.geometry, m.material, plain.length);
          plain.forEach((o, i) => im.setMatrixAt(i, mtx(o).multiply(m.matrixWorld)));
          im.castShadow = m.castShadow && plain.every(o => o.castShadow !== false); im.receiveShadow = true; im.name = asset + ':' + m.name; im.computeBoundingSphere(); root.add(im); });
        plain.forEach(o => this.objects.set(o.id, { asset, instanced: true })); instanced += plain.length;
      } else custom.push(...plain);
      for (const o of custom) {
        const full = this.instance(src, o); let node = full;
        if (a.lod1) { const low = this.instance(await this.loadAsset(asset, a.lod1), o); const lod = new THREE.LOD(); const big = Math.max(...a.size) * Math.max(...o.scale);
          full.matrix.identity(); low.matrix.identity(); full.position.set(0, 0, 0); full.rotation.set(0, 0, 0); full.scale.set(1, 1, 1); low.position.set(0, 0, 0); low.rotation.set(0, 0, 0); low.scale.set(1, 1, 1);
          lod.addLevel(full, 0); lod.addLevel(low, 6 + big * 6); lod.position.set(...o.pos); lod.rotation.set(...o.rot.map(THREE.MathUtils.degToRad), 'YXZ'); lod.scale.set(...o.scale); node = lod; lods++; }
        node.name = o.id; root.add(node); this.objects.set(o.id, { asset, node });
      }
      for (const o of list) for (const p of LIGHT_POINTS[asset] || []) (this._lightSpots ||= []).push(new THREE.Vector3(...p).applyMatrix4(mtx(o)));
    }
    await this.setupLook(doc.look);
    this.stats = { objects: doc.objects.length, assets: groups.size, instanced, lods, buildMs: Math.round(performance.now() - t0) };
    return this;
  }
  // one object (not instanced): clone shares geometry; materials are cloned only when the scene overrides them
  instance(src, o) {
    const g = src.clone(true); g.position.set(...o.pos); g.rotation.set(...o.rot.map(THREE.MathUtils.degToRad), 'YXZ'); g.scale.set(...o.scale);
    if (o.material) g.traverse(m => { if (!m.isMesh) return; const ov = o.material[m.material.name] || o.material['*']; if (!ov) return;
      m.material = m.material.clone(); m.material.userData = {}; const mt = m.material;
      if (ov.color) mt.color.set(ov.color); if (ov.roughness !== undefined) mt.roughness = ov.roughness; if (ov.metalness !== undefined) mt.metalness = ov.metalness;
      if (ov.emissive) mt.emissive.set(ov.emissive); if (ov.emissiveIntensity !== undefined) mt.emissiveIntensity = ov.emissiveIntensity;
      if (ov.opacity !== undefined) { mt.opacity = ov.opacity; mt.transparent = ov.opacity < 1; }
      addDetail(mt, ov.detail || detailFor(mt.name), ov.detailScale || 1); });
    if (o.castShadow === false) g.traverse(m => { if (m.isMesh) m.castShadow = false; });
    return g;
  }
  async setupLook(look) {
    const r = this.renderer, s = this.scene, pm = new THREE.PMREMGenerator(r);
    let sky = look.hdri ? await new HDRLoader().loadAsync(look.hdri) : proceduralSky(look); sky.mapping = THREE.EquirectangularReflectionMapping;
    s.environment = pm.fromEquirectangular(sky).texture; s.environmentIntensity = look.hdrIntensity ?? 1; s.background = sky; s.backgroundIntensity = look.room ? 0.9 : 1;
    s.fog = new THREE.FogExp2(lin(look.fog[0]), look.fog[1]); r.toneMappingExposure = look.exposure ?? 1;
    // sun: shadow camera fitted to the set bounds (orthographic, from the sun direction)
    const box = new THREE.Box3().setFromObject(this.root), c = box.getCenter(new THREE.Vector3()), rad = box.getSize(new THREE.Vector3()).length() * 0.5;
    const sun = new THREE.DirectionalLight(lin(look.sun.color), look.sun.intensity), dir = sunDirection(look.sun);
    sun.position.copy(c).addScaledVector(dir, rad * 2); sun.target.position.copy(c); sun.castShadow = true;
    const sc = sun.shadow.camera; sc.left = sc.bottom = -rad; sc.right = sc.top = rad; sc.near = 0.1; sc.far = rad * 4; sc.updateProjectionMatrix();
    sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.025; sun.shadow.radius = 3;
    s.add(sun, sun.target); this.sun = sun; this.sunDir = dir;
    // a soft fill from the sky side opposite the sun keeps shadow sides readable (cinematic fill, no shadows)
    const fill = new THREE.HemisphereLight(lin(look.sky[0]), lin(look.fog[0]), 0.35); s.add(fill);
    // practical lights at lamps: warm points, brighter at night; capped for speed
    const night = look.preset === 'night' || look.preset === 'dusk';
    for (const p of (this._lightSpots || []).slice(0, 8)) { const l = new THREE.PointLight(0xffc98a, night ? 14 : 3, night ? 12 : 6, 2); l.position.copy(p); s.add(l); }
    this.composer = this.makeComposer(look); pm.dispose();
  }
  makeComposer(look) {
    const [w, h] = this.size, r = this.renderer, comp = new EffectComposer(r); comp.setSize(w, h);
    comp.addPass(new RenderPass(this.scene, this.camera));
    const ao = new GTAOPass(this.scene, this.camera, w, h); ao.output = GTAOPass.OUTPUT.Default;
    ao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1.0, scale: 1.0, samples: 16 }); ao.blendIntensity = 1.0; comp.addPass(ao); this.ao = ao;
    // GTAO's depth/normal pass ignores alphaTest, so character cards would occlude as full rectangles: hide them while it runs
    const aoRender = ao.render.bind(ao); this.aoHidden ||= [];
    ao.render = (...a) => { const vis = this.aoHidden.map(o => o.visible); this.aoHidden.forEach(o => (o.visible = false)); aoRender(...a); this.aoHidden.forEach((o, i) => (o.visible = vis[i])); };
    comp.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.14, 0.4, 1.0));
    const g = new ShaderPass(GradeShader), gr = GRADES[look.grade] || GRADES.neutral; g.uniforms.uTint.value.set(gr[0], gr[1], gr[2]); g.uniforms.uSat.value = gr[3]; comp.addPass(g);
    comp.addPass(new OutputPass()); return comp;
  }
  // stats count the whole frame (all passes): the main scene pass dominates
  render() { const info = this.renderer.info; info.autoReset = false; info.reset(); this.composer.render(); return { calls: info.render.calls, triangles: info.render.triangles }; }
}
