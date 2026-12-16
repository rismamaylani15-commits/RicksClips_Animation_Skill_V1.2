// PROCEDURAL TERRAIN (phase 3 of the production system, 2026-12-17): FastNoiseLite (github.com/Auburn/FastNoiseLite, npm fastnoise-lite) builds
// hills, a valley, mountains with ridges and cliffs, and a dirt road, all from one seed, so a scene rebuilds the same every time. Pure functions
// (heightAt, surfaceAt, scatter) run in Node (the builder places objects on the ground) and in the page (the mesh); nothing is recomputed per frame.
//   doc.terrain = { seed, size: 240, res: 200, hills: 6, mountains: 38, valley: 30, road: { points: [[x, z], ...], width: 3.2 }, layers }
//   layers: { grass: 'grass', dirt: 'mm_dry_earth', rock: 'mm_rock' }   texture sets (assets/textures); the splat picks them by slope, height and noise
import FastNoiseLite from 'fastnoise-lite';

const cache = new Map();
function noises(seed) {
  if (cache.has(seed)) return cache.get(seed);
  const mk = (type, freq, oct, fractal, s) => { const n = new FastNoiseLite(seed + s); n.SetNoiseType(type); n.SetFrequency(freq); if (fractal) { n.SetFractalType(fractal); n.SetFractalOctaves(oct); } return n; };
  const N = FastNoiseLite.NoiseType, Fr = FastNoiseLite.FractalType;
  const o = { hills: mk(N.OpenSimplex2, .012, 5, Fr.FBm, 1), ridge: mk(N.OpenSimplex2, .006, 5, Fr.Ridged, 2), mask: mk(N.OpenSimplex2, .004, 2, Fr.FBm, 3),
    patch: mk(N.Cellular, .05, 0, null, 4), detail: mk(N.OpenSimplex2, .09, 3, Fr.FBm, 5), wx: mk(N.OpenSimplex2, .01, 2, Fr.FBm, 6), wz: mk(N.OpenSimplex2, .01, 2, Fr.FBm, 7) };
  cache.set(seed, o); return o;
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function roadDist(road, x, z) {   // distance to the road polyline and the road's own height reference along it
  let best = 1e9; const P = road.points;
  for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t)); }
  return best;
}
// ground height (metres) at plan x, z (three.js x and z; y is up)
export function heightAt(cfg, x, z) {
  const n = noises(cfg.seed ?? 1), w = { x: x + n.wx.GetNoise(x, z) * 18, y: z + n.wz.GetNoise(x, z) * 18 };   // domain warp by hand: the npm port's DomainWrap() takes no usable argument
  const r = Math.hypot(x, z), valley = cfg.valley ?? 30, hills = cfg.hills ?? 6, mtn = cfg.mountains ?? 38;
  let h = n.hills.GetNoise(w.x, w.y) * hills;                                             // rolling hills everywhere
  const far = smooth(valley * 1.6, valley * 4, r);                                       // mountains rise far from the valley floor
  h += Math.max(0, n.ridge.GetNoise(w.x, w.y) * .5 + .5 + n.mask.GetNoise(x, z) * .4) * mtn * far;
  h *= .25 + .75 * smooth(valley * .5, valley * 1.3, r);                                  // the valley floor stays gentle where the story happens
  h += n.detail.GetNoise(x, z) * .25;                                                     // uneven ground
  if (cfg.road) { const d = roadDist(cfg.road, x, z), half = (cfg.road.width ?? 3.2) / 2; h = h * smooth(half, half + 4, d) + (h * .35 - .05) * (1 - smooth(half, half + 4, d)); }
  return h;
}
// surface weights at x, z given the slope (normal y): [grass, dirt, rock]
export function surfaceAt(cfg, x, z, ny, y) {
  const n = noises(cfg.seed ?? 1); let rock = smooth(.86, .7, ny) + smooth(22, 34, y) * .7, dirt = smooth(.1, .45, n.patch.GetNoise(x, z) * -1) * .55;
  if (cfg.road) { const d = roadDist(cfg.road, x, z), half = (cfg.road.width ?? 3.2) / 2; dirt = Math.max(dirt, 1 - smooth(half - .4, half + .9, d)); }
  rock = Math.min(1, rock); dirt = Math.min(1 - rock, dirt); return [Math.max(0, 1 - rock - dirt), dirt, rock];
}
// seeded scatter: a jittered grid thinned by a density noise; only gentle slopes, never on the road or in keep circles. -> scene objects
export function scatter(cfg, { kinds, spacing = 6, density = .5, keep = [], area, seed = 7, scale = [.8, 1.3], maxSlope = .82, roadGap = 3 }) {
  const n = noises(cfg.seed ?? 1), dn = new FastNoiseLite((cfg.seed ?? 1) + seed); dn.SetFrequency(.03); dn.SetFractalType(FastNoiseLite.FractalType.FBm); dn.SetFractalOctaves(3);
  let s = (cfg.seed ?? 1) * 7919 + seed * 104729; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const half = (cfg.size ?? 240) / 2 - 4, [x0, z0, x1, z1] = area || [-half, -half, half, half], out = [];
  for (let x = x0; x <= x1; x += spacing) for (let z = z0; z <= z1; z += spacing) {
    const px = x + (R() - .5) * spacing * .9, pz = z + (R() - .5) * spacing * .9; if (dn.GetNoise(px, pz) * .5 + .5 < 1 - density) { R(); continue; }
    if (keep.some(([kx, kz, kr]) => Math.hypot(px - kx, pz - kz) < kr) || (cfg.road && roadDist(cfg.road, px, pz) < (cfg.road.width ?? 3.2) / 2 + roadGap)) continue;
    const e = .6, hx = heightAt(cfg, px + e, pz) - heightAt(cfg, px - e, pz), hz = heightAt(cfg, px, pz + e) - heightAt(cfg, px, pz - e), ny = 2 * e / Math.hypot(hx, 2 * e, hz);
    if (ny < maxSlope) continue;
    const k = kinds[Math.floor(R() * kinds.length)], sc = scale[0] + R() * (scale[1] - scale[0]);
    out.push({ asset: k, pos: [+px.toFixed(2), +(heightAt(cfg, px, pz) - .05).toFixed(3), +pz.toFixed(2)], rot: [0, Math.round(R() * 360), 0], scale: [sc, sc, sc], layer: 'back' });
  }
  return out;
}
// the mesh: a grid with smooth normals and per-vertex splat weights; the material blends three texture sets top-down at their real tile size
export function makeTerrain(THREE, cfg, mats) {
  const size = cfg.size ?? 240, res = cfg.res ?? 200, g = new THREE.PlaneGeometry(size, size, res, res); g.rotateX(-Math.PI / 2);
  const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, heightAt(cfg, P.getX(i), P.getZ(i)));
  g.computeVertexNormals(); const Nn = g.attributes.normal, sp = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) sp.set(surfaceAt(cfg, P.getX(i), P.getZ(i), Nn.getY(i), P.getY(i)), i * 3);
  g.setAttribute('splat', new THREE.BufferAttribute(sp, 3));
  const L = { grass: 'grass', dirt: 'mm_dry_earth', rock: 'mm_rock', ...(cfg.layers || {}) }, sets = [L.grass, L.dirt, L.rock], sz = sets.map(s => (mats.sets[s] && mats.sets[s].size) || 2);
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0 }); m.name = 'terrain';
  m.onBeforeCompile = sh => {
    sets.forEach((s, i) => { sh.uniforms['tA' + i] = { value: mats.texture(s, 'albedo') }; sh.uniforms['tO' + i] = { value: mats.texture(s, 'orm') }; });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 splat; varying vec3 vSplat; varying vec3 vTW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSplat = splat; vTW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tA0, tA1, tA2, tO0, tO1, tO2; varying vec3 vSplat; varying vec3 vTW;')
      .replace('#include <map_fragment>', `vec2 q = vTW.xz; vec3 w = vSplat / max(1e-3, vSplat.x + vSplat.y + vSplat.z);
        vec3 a = texture2D(tA0, q / ${sz[0].toFixed(2)}).rgb * w.x + texture2D(tA1, q / ${sz[1].toFixed(2)}).rgb * w.y + texture2D(tA2, q / ${sz[2].toFixed(2)}).rgb * w.z;
        a *= mix(.86, 1.08, texture2D(tA0, q / 41.0).g);   // large patches: the tiles never read as a repeat
        diffuseColor.rgb *= a;`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = roughness * (texture2D(tO0, q / ${sz[0].toFixed(2)}).g * w.x + texture2D(tO1, q / ${sz[1].toFixed(2)}).g * w.y + texture2D(tO2, q / ${sz[2].toFixed(2)}).g * w.z);`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        reflectedLight.indirectDiffuse *= texture2D(tO2, q / ${sz[2].toFixed(2)}).r * w.z + (1.0 - w.z);`);
  };
  const mesh = new THREE.Mesh(g, m); mesh.name = 'terrain'; mesh.receiveShadow = true; mesh.castShadow = true; mesh.userData.layer = 'back'; return mesh;
}
