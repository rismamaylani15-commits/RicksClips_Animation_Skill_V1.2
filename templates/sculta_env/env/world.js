// World: turns a scene doc (builder.js) into a lit, living three.js world made only of Sculta GLB assets.
// - GLTFLoader, one load per asset (cached; copies share geometry and materials)
// - InstancedMesh for an asset used INSTANCE_MIN+ times without material overrides, THREE.LOD (Sculta decimate lod1) for the rest;
//   both are frustum culled (bounding spheres computed)
// - PBR (materials.js): Sculta colours kept + texture sets (albedo detail, normal, ORM) mapped triplanar, glass transmission, leaf wind
// - light (sky.js): HDR sky dome with drifting clouds -> PMREM, a reflection probe of the lit set as environment (local reflections,
//   bounce light), one sun with soft PCF shadows fitted to the set, sky fill, practical lamps (optionally flickering)
// - post: GTAO, atmosphere (aerial perspective, height mist, sun shafts) + depth of field (atmos.js), bloom, grade, ACES
// - effects (effects.js): dust motes, steam/smoke plumes
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makeTerrain } from './terrain.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';   // assets/opt (gltfpack -cc, tools/optimize.mjs)
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { EffectPass, SMAAEffect, SMAAPreset, ChromaticAberrationEffect } from 'postprocessing';   // pmndrs postprocessing (the user's fork, v6.39.6)

// a pmndrs pass inside three's EffectComposer: pmndrs render(input, output), three render(write, read)
class PmndrsPass {
  constructor(p, renderer) { this.p = p; p.initialize(renderer, false, THREE.HalfFloatType); this.enabled = true; this.needsSwap = true; this.clear = false; this.renderToScreen = false; }
  setSize(w, h) { this.p.setSize(w, h); }
  render(r, write, read, dt) { this.p.renderToScreen = false; this.p.render(r, read, write, dt, false); }
  dispose() { this.p.dispose(); }
}
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { MaterialLibrary, SHARED } from './materials.js';
import { SkyDome, makeEnvironment, sunDirection } from './sky.js';
import { DepthPrepass, AtmosShader, CardsPass, CARD_LAYER } from './atmos.js';
import { makeDust, makePlume, makeBills, flicker } from './effects.js';
const HDRI_BY_PRESET = { morning: 'spruit_sunrise', day: 'quarry', overcast: 'pedestrian_overpass', dusk: 'venice_sunset', night: 'moonless_golf', interior: 'monochrome_studio' };
export { sunDirection };

export const INSTANCE_MIN = 3;
// where the light sits inside light assets (asset space, metres): these get a real point light
const LIGHT_POINTS = { lamp_post: [[0.72, 3.8, 0]], desk_lamp: [[0, 0.3, 0]], ceiling_lamp: [[0, -0.98, 0]] };
const lin = (hex) => new THREE.Color(hex);

const GRADES = { neutral: [1, 1, 1, 1.0, 1.0], warm: [1.04, 1.0, 0.93, 1.05, 1.0], cool: [0.93, 0.98, 1.06, 0.95, 1.0], toon: [1.05, 1.0, 0.92, 1.38, 1.12] };   // tint rgb, saturation, contrast
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uSat: { value: 1 }, uCon: { value: 1 }, uVig: { value: 0.32 }, uTime: SHARED.uTime },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 uTint; uniform float uSat, uCon, uVig, uTime; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime * 7.0) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      c.rgb = mix(vec3(l), c.rgb, uSat) * uTint; c.rgb = max(vec3(0.0), (c.rgb - 0.18) * uCon + 0.18); vec2 q = vUv - 0.5; c.rgb *= 1.0 - uVig * smoothstep(0.25, 0.85, dot(q, q) * 2.2);
      c.rgb += (h(vUv * 911.0) - 0.5) * 0.012; gl_FragColor = c; }`,   // + a whisper of film grain against banding
};

export class World {
  constructor(renderer, { assetBase = '../assets/', size = [720, 1280] } = {}) {
    this.renderer = renderer; this.assetBase = assetBase; this.size = size;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;   // updated once per frame in render()
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); this.cache = new Map(); this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, size[0] / size[1], 0.05, 400); this.objects = new Map(); this.stats = {};
    this.cards = []; this.casters = []; this.lamps = []; this.effects = []; this.noInk = [];
  }
  async loadAsset(file) {
    if (!this.cache.has(file)) this.cache.set(file, this.loader.loadAsync(this.assetBase + (this.doc && this.doc.optimized ? 'opt/' : 'glb/') + file).then(g => {
      g.scene.traverse(m => { if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.material = this.mats.upgrade(m.material);
        if (m.material.transmission) m.castShadow = false; else if (m.material.transparent) { m.material.depthWrite = false; m.castShadow = false; } });
      g.scene.updateMatrixWorld(true); return g.scene; }));
    return this.cache.get(file);
  }
  async build(doc, catalog) {
    this.doc = doc; this.catalog = catalog; const t0 = performance.now(); const look = doc.look;
    const sets = await (await fetch(this.assetBase + 'textures/sets.json')).json(); this.mats = new MaterialLibrary(this.assetBase, sets, this.renderer, look.mm !== false);
    const groups = new Map(); for (const o of doc.objects) { if (!groups.has(o.asset)) groups.set(o.asset, []); groups.get(o.asset).push(o); }
    await Promise.all([...groups.keys()].flatMap(a => [this.loadAsset(catalog.assets[a].file), catalog.assets[a].lod1 && this.loadAsset(catalog.assets[a].lod1)].filter(Boolean)));
    let instanced = 0, lods = 0; const root = new THREE.Group(); root.name = 'set'; this.scene.add(root); this.root = root; const spots = [];
    if (doc.terrain) root.add(makeTerrain(THREE, doc.terrain, this.mats));   // FastNoiseLite ground (env/terrain.js); objects are placed on it by the scene maker
    const mtx = (o) => new THREE.Matrix4().compose(new THREE.Vector3(...o.pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...o.rot.map(THREE.MathUtils.degToRad), 'YXZ')), new THREE.Vector3(...o.scale));
    for (const [asset, list] of groups) {
      const a = catalog.assets[asset], src = await this.loadAsset(a.file);
      const moving = new Set((doc.physics?.bodies || []).map(b => b.id));   // a body moved by physics is its own object, never an instance
      const plain = list.filter(o => !o.material && !moving.has(o.id)), custom = list.filter(o => o.material || moving.has(o.id));
      if (plain.length >= INSTANCE_MIN) {   // one InstancedMesh per part of the asset
        src.traverse(m => { if (!m.isMesh) return; const im = new THREE.InstancedMesh(m.geometry, m.material, plain.length);
          plain.forEach((o, i) => im.setMatrixAt(i, mtx(o).multiply(m.matrixWorld)));
          im.castShadow = m.castShadow && plain.every(o => o.castShadow !== false); im.receiveShadow = true; im.name = asset + ':' + m.name; im.computeBoundingSphere(); root.add(im);
          if (/grass_blade|petal/.test(m.material.name)) this.noInk.push(im); });   // thin blades would turn solid ink: keep them out of the depth used for ink
        plain.forEach(o => this.objects.set(o.id, { asset, instanced: true })); instanced += plain.length;
      } else custom.push(...plain);
      for (const o of custom) {
        const full = this.instance(src, o); let node = full;
        if (a.lod1) { const low = this.instance(await this.loadAsset(a.lod1), o); const lod = new THREE.LOD(), big = Math.max(...a.size) * Math.max(...o.scale);
          for (const g of [full, low]) { g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1); }
          lod.addLevel(full, 0); lod.addLevel(low, 6 + big * 6); lod.position.set(...o.pos); lod.rotation.set(...o.rot.map(THREE.MathUtils.degToRad), 'YXZ'); lod.scale.set(...o.scale); node = lod; lods++; }
        node.name = o.id; root.add(node); this.objects.set(o.id, { asset, node });
      }
      for (const o of list) for (const p of LIGHT_POINTS[asset] || []) spots.push(new THREE.Vector3(...p).applyMatrix4(mtx(o)));
    }
    await this.setupLook(look, spots);
    for (const e of doc.effects || []) this.addEffect(e);
    if (look.dust) { const d = makeDust({ amount: look.dust === true ? 1 : look.dust, color: look.sun.color }); this.scene.add(d); this.effects.push(d); }
    this.stats = { objects: doc.objects.length, assets: groups.size, instanced, lods, textures: this.mats.tex.size, buildMs: Math.round(performance.now() - t0) };
    return this;
  }
  // one object (not instanced): clone shares geometry; materials are cloned only when the scene overrides them
  instance(src, o) {
    const g = src.clone(true); g.position.set(...o.pos); g.rotation.set(...o.rot.map(THREE.MathUtils.degToRad), 'YXZ'); g.scale.set(...o.scale);
    if (o.material) g.traverse(m => { if (!m.isMesh) return; const ov = o.material[m.material.name] || o.material['*']; if (!ov) return;
      const base = m.material.isMeshPhysicalMaterial ? m.material.clone() : new THREE.MeshStandardMaterial({ color: m.material.color, roughness: m.material.roughness, metalness: m.material.metalness, emissive: m.material.emissive, transparent: m.material.transparent, opacity: m.material.opacity, side: m.material.side });
      base.name = m.material.name;
      if (ov.color) base.color.set(ov.color); if (ov.roughness !== undefined) base.roughness = ov.roughness; if (ov.metalness !== undefined) base.metalness = ov.metalness;
      if (ov.emissive) base.emissive.set(ov.emissive); if (ov.emissiveIntensity !== undefined) base.emissiveIntensity = ov.emissiveIntensity;
      if (ov.opacity !== undefined) { base.opacity = ov.opacity; base.transparent = ov.opacity < 1; }
      m.material = this.mats.upgrade(base, { texture: ov.texture || ov.detail }); });   // texture: a set of textures/sets.json, or 'none'
    if (o.castShadow === false) g.traverse(m => { if (m.isMesh) m.castShadow = false; });
    return g;
  }
  addEffect(e) {
    if (e.type === 'steam' || e.type === 'smoke') { const lit = ['night'].includes(this.doc.look.preset) ? '#3a4152' : this.doc.look.preset === 'dusk' ? '#a08070' : '#ffffff';   // plumes take the scene's light level
      const p = makePlume({ pos: e.pos, kind: e.type, rate: e.rate || 1, wind: e.wind, lightColor: e.light || lit }); this.scene.add(p); this.effects.push(p); }
    if (e.type === 'bills') { const b = makeBills(e); this.scene.add(b); this.effects.push(b); }
    if (e.type === 'flicker') { const pos = new THREE.Vector3(...e.pos); const l = this.lamps.reduce((b, x) => !b || x.position.distanceTo(pos) < b.position.distanceTo(pos) ? x : b, null);
      if (l) { l.userData.flicker = e.seed ?? 1; l.userData.base = l.intensity; } }
  }
  async setupLook(look, spots) {
    // default HDRI by preset (CB 2026-12-19); hdri: false keeps the drawn sky, toon has none; missing files are skipped with a console line
    if (look.hdri === undefined && HDRI_BY_PRESET[look.preset]) { const all = await (await fetch(this.assetBase + 'hdri/hdri.json')).json().catch(() => ({}));
      if (all[HDRI_BY_PRESET[look.preset]]) look = { ...look, hdri: HDRI_BY_PRESET[look.preset] }; else console.log('default hdri skipped: run node tools/hdri.mjs'); }
    if (look.hdri && !/[/.]/.test(look.hdri)) {   // a name from assets/hdri/hdri.json (tools/hdri.mjs, Poly Haven CC0): its file, and its sun for the light and shadows
      const meta = (await (await fetch(this.assetBase + 'hdri/hdri.json')).json())[look.hdri]; if (!meta) throw new Error(`unknown hdri '${look.hdri}' (node tools/hdri.mjs)`);
      look = { ...look, hdri: this.assetBase + 'hdri/' + meta.file }; if (meta.sun && look.hdri_sun !== false) look.sun = { ...look.sun, ...meta.sun }; this.doc.look = look; }
    const r = this.renderer, s = this.scene, w = look.weather || {};
    this.sky = new SkyDome(look); s.add(this.sky.mesh); s.background = null; r.toneMappingExposure = look.exposure ?? 1; SHARED.uWet.value = w.wet ?? 0; SHARED.uWind.value = w.wind ?? 1; SHARED.uNight.value = look.preset === 'night' ? 1 : look.preset === 'dusk' ? 0.5 : 0;
    // sun: soft PCF shadows, the shadow camera fitted to the set bounds (orthographic, from the sun direction)
    const box = new THREE.Box3().setFromObject(this.root), c = box.getCenter(new THREE.Vector3()), rad = Math.min(60, box.getSize(new THREE.Vector3()).length() * 0.5);
    const sun = new THREE.DirectionalLight(lin(look.sun.color), look.sun.intensity * (1 - 0.7 * Math.max(0, (w.clouds ?? 0.35) - 0.6) / 0.4)), dir = sunDirection(look.sun);
    sun.position.copy(c).addScaledVector(dir, rad * 2); sun.target.position.copy(c); sun.castShadow = true;
    const sc = sun.shadow.camera; sc.left = sc.bottom = -rad; sc.right = sc.top = rad; sc.near = 0.1; sc.far = rad * 4; sc.updateProjectionMatrix();
    sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03; sun.shadow.radius = (w.clouds ?? 0.35) > 0.7 ? 8 : 4;   // overcast: softer
    const hemi = new THREE.HemisphereLight(lin(look.sky[0]), lin(look.fog[0]), 0.25); sun.layers.enableAll(); hemi.layers.enableAll();   // lights reach the card layer too
    s.add(sun, sun.target, hemi); this.sunLight = sun; this.sunDir = dir;
    const night = look.preset === 'night' || look.preset === 'dusk';
    for (const p of spots.slice(0, 8)) { const l = new THREE.PointLight(0xffc98a, night ? 14 : 3, night ? 12 : 6, 2); l.position.copy(p); l.layers.enableAll(); s.add(l); this.lamps.push(l); }
    // environment: sky PMREM, then a reflection probe of the lit set (bounce light + local reflections)
    const probe = look.probe ? new THREE.Vector3(...look.probe) : new THREE.Vector3(c.x, 1.6, c.z);
    r.shadowMap.needsUpdate = true; this.env = await makeEnvironment(r, s, this.sky, look, probe, new HDRLoader());
    this.composer = this.makeComposer(look); if (this.ready) await this.ready;   // SMAA's lookup images
  }
  makeComposer(look) {
    const [w, h] = this.size, r = this.renderer, comp = new EffectComposer(r), a = look.atmos || {}; comp.setSize(w, h);
    comp.addPass(new RenderPass(this.scene, this.camera));
    const ao = new GTAOPass(this.scene, this.camera, w, h); ao.output = GTAOPass.OUTPUT.Default;
    ao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1.0, scale: 1.0, samples: 16 }); ao.blendIntensity = 1.0; comp.addPass(ao); this.ao = ao;
    // GTAO's depth/normal pass uses an override material: shadow-caster cards, the sky dome and particles must stay out of it
    const aoRender = ao.render.bind(ao);
    ao.render = (...x) => { const hid = [...this.casters, this.sky.mesh, ...this.effects], vis = hid.map(o => o.visible); hid.forEach(o => (o.visible = false)); aoRender(...x); hid.forEach((o, i) => (o.visible = vis[i])); };
    comp.addPass(new CardsPass(this.scene, this.camera, this.cards));   // characters after AO
    this.depth = new DepthPrepass(w, h); const at = new ShaderPass(AtmosShader); const u = at.uniforms;
    u.tDepth.value = this.depth.rt.depthTexture; u.tCardDepth.value = this.depth.cardRt.depthTexture; u.uRes.value.set(w, h); u.uSunC.value = lin(look.sun.color); u.uFogC.value = lin(look.fog[0]); u.uSunDir.value = this.sunDir;
    u.uDensity.value = look.fog[1]; u.uHeight.value = a.height ?? 0.12; u.uMist.value = a.mist ?? 0.5; u.uShafts.value = a.shafts ?? 0.35; u.uAperture.value = a.dof ?? 0; u.uInk.value = a.ink ?? 0; this.atmos = at; comp.addPass(at);
    comp.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.14, 0.4, 1.0));
    const g = new ShaderPass(GradeShader), gr = GRADES[look.grade] || GRADES.neutral; g.uniforms.uTint.value.set(gr[0], gr[1], gr[2]); g.uniforms.uSat.value = gr[3]; g.uniforms.uCon.value = gr[4]; comp.addPass(g);
    // pmndrs postprocessing before the tone curve. look.post: { smaa: true (default; smooths strong edges: the alpha-tested
    // character cards and thin set parts), smaa_threshold: 0.15 (higher = fewer edges), chroma: 0 (chromatic aberration, a slight lens fringe at the frame edges, e.g. 0.0015) }.
    // No film grain: pmndrs NoiseEffect follows the wall clock, so the same frame would not come out the same twice.
    const post = look.post || {};
    if (post.chroma) comp.addPass(new PmndrsPass(new EffectPass(this.camera, new ChromaticAberrationEffect({ offset: new THREE.Vector2(post.chroma, post.chroma), radialModulation: true, modulationOffset: 0.25 })), r));
    if (post.smaa !== false) { const smaa = new SMAAEffect({ preset: SMAAPreset.HIGH }); smaa.edgeDetectionMaterial.edgeDetectionThreshold = post.smaa_threshold ?? 0.15; /* strong edges only (card ink, silhouettes): fine texture detail is left alone */ this.ready = new Promise(res => smaa.addEventListener('load', res)); comp.addPass(new PmndrsPass(new EffectPass(this.camera, smaa), r)); }
    comp.addPass(new OutputPass()); return comp;
  }
  // per-frame animation: wind, clouds, dust, plumes and flickering lamps all read SHARED.uTime
  update(t) {
    SHARED.uTime.value = t;
    for (const l of this.lamps) if (l.userData.flicker !== undefined) l.intensity = l.userData.base * flicker(t, l.userData.flicker);
  }
  // focus: distance the lens is focused at (the shot's subject); stats count the whole frame (all passes)
  render(focus, zoomBlur = 0) {
    const r = this.renderer, cam = this.camera, u = this.atmos.uniforms, info = r.info; info.autoReset = false; info.reset();
    cam.updateMatrixWorld();
    this.depth.render(r, this.scene, cam, [...this.casters, this.sky.mesh, ...this.effects, ...this.noInk], this.cards);
    r.shadowMap.needsUpdate = true;   // after the depth prepass: that pass hides the character shadow casters, and the shadow map is drawn by the first render after this flag
    // cards draw without a depth buffer (they test the set depth themselves): far ones first
    [...this.cards].sort((a, b) => b.getWorldPosition(new THREE.Vector3()).distanceTo(cam.position) - a.getWorldPosition(new THREE.Vector3()).distanceTo(cam.position)).forEach((c, i) => (c.renderOrder = i));
    u.uProjInv.value.copy(cam.projectionMatrixInverse); u.uCamWorld.value.copy(cam.matrixWorld); u.uCamPos.value.copy(cam.position);
    if (focus) u.uFocus.value = focus; u.uZoomBlur.value = zoomBlur;
    const sp = cam.position.clone().addScaledVector(this.sunDir, 400).project(cam); u.uSunUV.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5);
    const ahead = this.sunDir.dot(cam.getWorldDirection(new THREE.Vector3())); u.uSunVis.value = THREE.MathUtils.smoothstep(ahead, -0.1, 0.5);
    this.composer.render(); return { calls: info.render.calls, triangles: info.render.triangles };
  }
}
