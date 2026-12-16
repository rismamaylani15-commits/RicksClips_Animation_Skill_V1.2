// REAL ASSETS (CB 2026-12-18: "Saya mau semua di gunakan sebagai defalut"). The film kit uses, by default:
//   - Material Maker: the PBR maps exported headless by templates/sculta_env/tools/material_maker.mjs (assets/textures/mm_<set>/normal.jpg, orm.jpg).
//     Every relief surface keeps its own drawn colour and pattern; it gets the Material Maker roughness and ambient occlusion (orm), and on surfaces
//     without a drawn pattern (plaster, concrete, asphalt, earth, rock, metal sheet, carpet, grass) also the Material Maker normal map.
//   - Poly Haven HDRIs (CC0, fetched by templates/sculta_env/tools/hdri.mjs): scene.environment of every place, picked by time and weather, lights
//     and reflects on every PBR surface. The sky you see stays atmos.mjs (it follows the time and the weather the story asks for).
//   - meshoptimizer: every big static mesh is reordered for the vertex cache and vertex fetch (MeshoptEncoder.reorderMesh), same triangles.
//   - FastNoiseLite: sets/horizon.mjs (rolling far ground and the far world standing on it).
// Missing files (textures or HDRIs not generated on this machine) are skipped with one console line; the film still renders.
// Film keys: "real_assets": false turns all of it off; "mm": false, "hdri": false or a name, "meshopt": false turn one off; places.<p>.hdri = a name.
import { HDRLoader } from './vendor/HDRLoader.js';
import { MeshoptEncoder } from './vendor/meshopt_encoder.js';

// relief kind -> Material Maker set; PATTERNED kinds keep their own normal map (their drawn bricks, boards and tiles must line up with the relief)
const MM = { plaster: 'mm_wall_plaster', paint: 'mm_wall_plaster', wallpaper: 'mm_wall_plaster', concrete: 'mm_concrete_dirty', asphalt: 'mm_asphalt',
  mud: 'mm_earth', sand: 'mm_dry_earth', grass: 'mm_grass', rock: 'mm_rock', stone: 'mm_stone_wall', cobble: 'mm_stone_natural', paving: 'mm_stone_natural',
  brick: 'mm_wall_brick', tile: 'mm_marble', wood: 'mm_wood_old', parquet: 'mm_wooden_floor', carpet: 'mm_fabric', metalsheet: 'mm_steel_dirty' };
const WET = { asphalt: 'mm_asphalt_wet', concrete: 'mm_concrete_wet', mud: 'mm_earth_wet', stone: 'mm_stone_wet', cobble: 'mm_stone_wet', paving: 'mm_stone_wet' };
const PATTERNED = new Set(['brick', 'tile', 'cobble', 'paving', 'stone', 'wood', 'parquet', 'wallpaper']);

export function pickHdri(sky, pl = {}) {   // time and weather -> one of the ten HDRIs
  if (pl.hdri) return pl.hdri;
  if (!sky || sky.indoor) return 'ferndale_studio';
  const far = [pl.far, pl.horizon, pl.demo].flat().filter(Boolean).join(' ');
  if (sky.time === 'malam') return 'moonless_golf';
  if (sky.time === 'senja') return 'venice_sunset';
  if (/hujan|mendung|kabut/.test(sky.weather)) return 'pedestrian_overpass';
  if (sky.weather === 'salju') return 'san_giuseppe_bridge';
  if (/forest/.test(far)) return 'epping_forest';
  if (/sea|beach/.test(far)) return 'blouberg_sunrise';
  return sky.time === 'pagi' ? 'spruit_sunrise' : 'quarry';
}

export async function loadRealAssets(THREE, renderer, film) {
  const on = film.real_assets !== false, R = { mm: {}, hdri: {}, meshopt: false, notes: [] };
  if (!on) return R;
  const tl = new THREE.TextureLoader(), ok = async u => (await fetch(u, { method: 'HEAD' })).ok;
  if (film.mm !== false) for (const set of new Set([...Object.values(MM), ...Object.values(WET)])) {
    const base = '/mm/' + set + '/';
    if (!(await ok(base + 'orm.jpg'))) { R.notes.push('no ' + set); continue; }
    const [normal, orm] = await Promise.all(['normal.jpg', 'orm.jpg'].map(f => tl.loadAsync(base + f)));
    for (const t of [normal, orm]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); }
    R.mm[set] = { normal, orm };
  }
  R.hdriLoad = async name => {   // one PMREM per HDRI, shared by every place that picks it
    if (film.hdri === false) return null;
    if (R.hdri[name] !== undefined) return R.hdri[name];
    const u = '/hdri/' + name + '.hdr';
    if (!(await ok(u))) { R.notes.push('no hdri ' + name); return (R.hdri[name] = null); }
    const eq = await new HDRLoader().loadAsync(u); eq.mapping = THREE.EquirectangularReflectionMapping;
    const pm = new THREE.PMREMGenerator(renderer), env = pm.fromEquirectangular(eq).texture; pm.dispose(); eq.dispose();
    return (R.hdri[name] = env);
  };
  if (film.meshopt !== false) { await MeshoptEncoder.ready; R.meshopt = true; }
  return R;
}

// after a place is built: Material Maker maps on its relief materials, its HDRI as environment, meshoptimizer on its big meshes
export async function applyRealAssets(THREE, scene, R, sky, pl) {
  const out = { mm: 0, hdri: null, meshopt: 0 };
  if (!R || !R.hdriLoad) return out;
  const wet = sky && /hujan|salju/.test(sky.weather) && !sky.indoor, seen = new Set();
  scene.traverse(o => {
    if (!o.isMesh) return;
    for (const m of [o.material].flat()) {
      const kind = m && m.userData && m.userData.k3kind; if (!kind || seen.has(m) || !m.isMeshStandardMaterial) continue; seen.add(m);
      const M = R.mm[(wet && WET[kind]) || MM[kind]] || R.mm[MM[kind]]; if (!M) continue;
      m.aoMap = M.orm; m.aoMapIntensity = .9; m.roughnessMap = M.orm;                      // orm: R = occlusion, G = roughness (three reads G)
      if (!PATTERNED.has(kind)) { m.normalMap = M.normal; m.normalScale = new THREE.Vector2(1, 1); }
      m.userData.mm = true; m.needsUpdate = true; out.mm++;
    }
  });
  const name = pickHdri(sky, pl), env = await R.hdriLoad(name);
  if (env) { scene.environment = env; scene.environmentIntensity = sky && sky.indoor ? .3 : .5; out.hdri = name; }
  if (R.meshopt) scene.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && meshopt(THREE, o.geometry)) out.meshopt++; });
  return out;
}

// vertex cache + vertex fetch order (meshoptimizer); the same triangles, attributes moved with the remap. Skips small or shared-and-done geometry.
function meshopt(THREE, g) {
  if (!g || g.userData.meshopt || !g.index || g.index.count < 300 || g.index.count % 3 || g.morphAttributes && Object.keys(g.morphAttributes).length) return false;
  g.userData.meshopt = true;
  const idx = new Uint32Array(g.index.array), n = g.attributes.position.count, [remap, unique] = MeshoptEncoder.reorderMesh(idx, true, false);
  for (const [k, a] of Object.entries(g.attributes)) {
    if (a.isInterleavedBufferAttribute) return false;
    const s = a.itemSize, src = a.array, dst = new src.constructor(unique * s);
    for (let v = 0; v < n; v++) { const r = remap[v]; if (r === 0xffffffff) continue; for (let c = 0; c < s; c++) dst[r * s + c] = src[v * s + c]; }
    g.setAttribute(k, new THREE.BufferAttribute(dst, s, a.normalized));
  }
  g.setIndex(new THREE.BufferAttribute(unique > 65535 ? idx : new Uint16Array(idx), 1));
  return true;
}
