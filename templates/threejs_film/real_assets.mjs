// REAL ASSETS (CB 2026-12-18: "Saya mau semua di gunakan sebagai defalut"; 2026-12-18 b: "Optimalkan matrial maker, hdri dan fastnoiselite. Buat
// tekstur pada bata, papan, ubin dan paving"). The film kit uses, by default:
//   - Material Maker: the PBR maps exported headless by templates/sculta_env/tools/material_maker.mjs (assets/textures/mm_<set>/, sizes in sets.json).
//     FULL kinds (brick, boards, tiles, paving, cobble, stone blocks, parquet) wear the whole Material Maker material: albedo tinted to the set's own
//     colour, its normal and its roughness/occlusion, each at the set's real tile size. DETAIL kinds (plaster, concrete, asphalt, earth, sand, grass,
//     rock, carpet, metal sheet) keep their drawn colour and get the Material Maker normal (at a strength per kind) and roughness/occlusion.
//     Wallpaper keeps its drawn pattern and gets roughness/occlusion only. Rain and snow use the wet sets.
//   - Poly Haven HDRIs (CC0, fetched by templates/sculta_env/tools/hdri.mjs): scene.environment of every place, picked by time and weather, at a
//     strength per time (indoor a neutral grey studio, so rooms are not tinted). The sky you see stays atmos.mjs.
//   - meshoptimizer: every set mesh over 100 triangles is reordered for the vertex cache and vertex fetch (MeshoptEncoder.reorderMesh), same triangles.
//   - FastNoiseLite: sets/horizon.mjs (warped rolling far ground with colour patches, the far world standing on it).
// Missing files are skipped with one console line; the film still renders.
// Film keys: "real_assets": false turns all of it off; "mm": false, "hdri": false, "meshopt": false turn one off; places.<p>.hdri = a name.
import { HDRLoader } from './vendor/HDRLoader.js';
import { MeshoptEncoder } from './vendor/meshopt_encoder.js';

const FULL = { brick: 'mm_wall_brick', wood: 'mm_planks', tile: 'mm_tiles_floor', paving: 'mm_paving', cobble: 'mm_paving', stone: 'mm_stone_wall', parquet: 'mm_wooden_floor' };
const DETAIL = { plaster: 'mm_wall_plaster', paint: 'mm_wall_plaster', wallpaper: 'mm_wall_plaster', concrete: 'mm_concrete_dirty', asphalt: 'mm_asphalt',
  mud: 'mm_earth', sand: 'mm_dry_earth', grass: 'mm_grass', rock: 'mm_rock', carpet: 'mm_fabric', metalsheet: 'mm_steel_dirty' };
const WET = { asphalt: 'mm_asphalt_wet', concrete: 'mm_concrete_wet', mud: 'mm_earth_wet', paving: 'mm_stone_wet', cobble: 'mm_stone_wet' };
const NORMAL = { plaster: .15, paint: .12, concrete: .6, asphalt: .8, mud: .8, sand: .7, grass: .7, rock: 1, carpet: .5, metalsheet: .5 };   // detail strength: a wall must not look lumpy

export function pickHdri(sky, pl = {}) {   // time and weather -> one of the ten HDRIs
  if (pl.hdri) return pl.hdri;
  if (!sky || sky.indoor) return 'monochrome_studio';
  const far = [pl.far, pl.horizon, pl.demo].flat().filter(Boolean).join(' ');
  if (sky.time === 'malam') return 'moonless_golf';
  if (sky.time === 'senja') return 'venice_sunset';
  if (/hujan|mendung|kabut/.test(sky.weather)) return 'pedestrian_overpass';
  if (sky.weather === 'salju') return 'san_giuseppe_bridge';
  if (/forest/.test(far)) return 'epping_forest';
  if (/sea|beach/.test(far)) return 'blouberg_sunrise';
  return sky.time === 'pagi' ? 'spruit_sunrise' : 'quarry';
}
const hdriStrength = sky => !sky || sky.indoor ? .25 : sky.time === 'malam' ? .3 : sky.time === 'senja' ? .45 : .55;

export async function loadRealAssets(THREE, renderer, film) {
  const R = { mm: {}, hdri: {}, meshopt: false, notes: [] };
  if (film.real_assets === false) return R;
  const tl = new THREE.TextureLoader(), ok = async u => (await fetch(u, { method: 'HEAD' })).ok, an = renderer.capabilities.getMaxAnisotropy();
  if (film.mm !== false) {
    const info = await fetch('/mm/sets.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));
    for (const set of new Set([...Object.values(FULL), ...Object.values(DETAIL), ...Object.values(WET)])) {
      const base = '/mm/' + set + '/';
      if (!info[set] || !(await ok(base + 'orm.jpg'))) { R.notes.push('no ' + set); continue; }
      const [albedo, normal, orm] = await Promise.all(['albedo.jpg', 'normal.jpg', 'orm.jpg'].map(f => tl.loadAsync(base + f)));
      for (const t of [albedo, normal, orm]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = an; }
      albedo.colorSpace = THREE.SRGBColorSpace;
      R.mm[set] = { albedo, normal, orm, size: info[set].size || 2, mean: new THREE.Color().setRGB(...(info[set].mean || [.5, .5, .5])) };
    }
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

// one texture per (map, repeat): the image is shared, only the repeat differs (uv are metres / k3scale, so repeat = k3scale / tile size)
const tiled = (M, key, rep) => { const k = key + '@' + rep.toFixed(3); if (!M[k]) { M[k] = M[key].clone(); M[k].repeat.set(rep, rep); M[k].needsUpdate = true; } return M[k]; };

// after a place is built: Material Maker on its relief materials, its HDRI as environment, meshoptimizer on its big meshes
export async function applyRealAssets(THREE, scene, R, sky, pl) {
  const out = { mm: 0, hdri: null, meshopt: 0 };
  if (!R || !R.hdriLoad) return out;
  const wet = sky && /hujan|salju/.test(sky.weather) && !sky.indoor, seen = new Set();
  scene.traverse(o => {
    if (!o.isMesh) return;
    for (const m of [o.material].flat()) {
      const kind = m && m.userData && m.userData.k3kind; if (!kind || seen.has(m) || !m.isMeshStandardMaterial) continue; seen.add(m);
      const full = !!FULL[kind], set = (wet && WET[kind] && R.mm[WET[kind]]) ? WET[kind] : (FULL[kind] || DETAIL[kind]), M = R.mm[set]; if (!M) continue;
      const rep = (m.userData.k3scale || 2) / M.size;
      m.aoMap = tiled(M, 'orm', rep); m.aoMapIntensity = .9; m.roughnessMap = m.aoMap; m.roughness = 1;   // orm: R = occlusion, G = roughness (three reads G)
      if (full) {   // the whole material, its albedo tinted so its average is the set's own colour
        m.map = tiled(M, 'albedo', rep); m.normalMap = tiled(M, 'normal', rep); m.normalScale = new THREE.Vector2(1, 1);
        const c = new THREE.Color(m.userData.k3color || '#ffffff'); m.color.setRGB(c.r / Math.max(.02, M.mean.r), c.g / Math.max(.02, M.mean.g), c.b / Math.max(.02, M.mean.b));
      } else if (kind !== 'wallpaper') { const ns = NORMAL[kind] ?? .6; m.normalMap = tiled(M, 'normal', rep); m.normalScale = new THREE.Vector2(ns, ns); }
      m.userData.mm = set; m.needsUpdate = true; out.mm++;
    }
  });
  const name = pickHdri(sky, pl), env = await R.hdriLoad(name);
  if (env) { scene.environment = env; scene.environmentIntensity = hdriStrength(sky); out.hdri = name; }
  if (R.meshopt) scene.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && meshopt(THREE, o.geometry)) out.meshopt++; });
  return out;
}

// vertex cache + vertex fetch order (meshoptimizer); the same triangles, attributes moved with the remap. Skips small or already done geometry.
function meshopt(THREE, g) {
  if (!g || g.userData.meshopt || !g.index || g.index.count < 300 || g.index.count % 3 || g.morphAttributes && Object.keys(g.morphAttributes).length) return false;
  if (Object.values(g.attributes).some(a => a.isInterleavedBufferAttribute)) return false;
  g.userData.meshopt = true;
  const idx = new Uint32Array(g.index.array), n = g.attributes.position.count, [remap, unique] = MeshoptEncoder.reorderMesh(idx, true, false);
  for (const [k, a] of Object.entries(g.attributes)) {
    const s = a.itemSize, src = a.array, dst = new src.constructor(unique * s);
    for (let v = 0; v < n; v++) { const r = remap[v]; if (r === 0xffffffff) continue; for (let c = 0; c < s; c++) dst[r * s + c] = src[v * s + c]; }
    g.setAttribute(k, new THREE.BufferAttribute(dst, s, a.normalized));
  }
  g.setIndex(new THREE.BufferAttribute(unique > 65535 ? idx : new Uint16Array(idx), 1));
  return true;
}
