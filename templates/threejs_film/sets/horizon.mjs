// HORIZON (CB 2026-12-16 "tidak ada bagian yang terpotong seperti pada ujung jalan"): no place may end in sight. Whatever the camera turns to, the world
// goes on to the sky: roads run on (props.js road() lays them 900 m each way), the ground goes on past the built set, and far layers stand behind it
// (rows of buildings along every road, a town or city skyline, villages, woods, tree lines, hills, dunes, mountains, the open sea), all sinking into the
// haze of the sky. film.js calls it for every outdoor place after the set is built (place key "horizon": a kind below, or false to switch it off);
// a set can call it itself with its own kind. Seeded (same world every frame and render), still, instanced (thousands of far things stay fast), no
// shadows past the set. Far things are NOT counted as the place's objects (the 60+ rule is about the set itself).
//   horizon(THREE, scene, { kind, col, reach, roads, core, seed })
//   kind: town | city | village | fields | forest | beach | desert | snow | mountain   (film.js guesses it from the set's dress theme)
//   col: ground colour (default: the set's biggest ground surface)   reach: metres to the far edge (film.js: 1400 with the realistic sky, 380 otherwise)
//   roads: [{ y, band: [y0, y1] }] from props.js road() (scene.userData.roads)   core: [x0, y0, x1, y1] the built set (default: its ground surfaces)
//   seaY: the shore line (plan y), open sea beyond it to the sky (scene.userData.seaY)   set: [x0, y0, x1, y1] where the set's own props stand (default: their box); far things stand anywhere else, the road's house rows step one plot back behind it
import { lumpGeo } from '../organic.mjs';
import FastNoiseLite from '../vendor/FastNoiseLite.js';   // 2026-12-18: rolling far ground (FastNoiseLite), by default   // 2026-12-17: far tree crowns are lumpy, not balls
const B2T = (THREE, p) => new THREE.Vector3(p[0], p[2], -p[1]);
export const HORIZON_OF = { street: 'town', market: 'town', city: 'city', village: 'village', farm: 'village', sawah: 'village', plantation: 'forest', forest: 'forest',
  park: 'fields', beach: 'beach', desert: 'desert', snow: 'snow', mountain: 'mountain' };
const GROUND = { town: '#8f8c84', city: '#85837d', village: '#8f8a62', fields: '#6e8a46', forest: '#5a6a3a', beach: '#e8d6a8', desert: '#e0c08a', snow: '#eef4fa', mountain: '#7a8a5a' };
const WALLS = ['#c9b8a0', '#d8cdb8', '#b98a6a', '#a8705a', '#e2dccf', '#9aa3ad', '#c7a77e', '#b0b8a8', '#d9c29a', '#8e7f72'];
const CITY = ['#9aa3ad', '#7f8994', '#b4bcc4', '#6d7580', '#a8a09a', '#c2c6cb', '#5f6b78'];
const TREE = ['#3f5f2e', '#4a6b33', '#557a3a', '#36532a', '#5f7f3f'], PINE = ['#2f4d33', '#2a4430', '#365a3a'];

export function horizon(THREE, scene, o = {}) {
  if (scene.userData.horizon) return scene.userData.horizon;
  let s = (o.seed ?? 7) * 9301 + 49297; const R = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }, rr = (a, b) => a + R() * (b - a), pick = a => a[Math.floor(R() * a.length)];
  const kind = o.kind || 'fields', reach = o.reach ?? 1400, roads = o.roads || scene.userData.roads || [], g = new THREE.Group(); g.name = 'horizon'; g.userData.noExport = false;
  // the built set: where its own ground surfaces lie (the horizon never covers it)
  let core = o.core;
  if (!core) { const bb = new THREE.Box3(), b = new THREE.Box3(); let any = false; scene.updateMatrixWorld(true);
    scene.traverse(m => { if (!m.isMesh || m.isInstancedMesh || m.userData.role !== 'ground' || /^(road|lane|edge|kerb|pavement|drain|manhole|ground_)/.test(m.name)) return; let inRoad = false; m.traverseAncestors(a => { if (a.name === 'road') inRoad = true; }); if (inRoad) return;
      b.setFromObject(m); if (b.max.x - b.min.x > 600) return; bb.union(b); any = true; });
    core = any ? [bb.min.x, -bb.max.z, bb.max.x, -bb.min.z] : [-30, -30, 30, 30]; }
  // the set itself (its props and trees): far things never stand in it, but they may stand on the set's own ground around it
  let set = o.set; if (!set) { const bb = new THREE.Box3(), b = new THREE.Box3(); let any = false; scene.traverse(m => { if (!m.isMesh || /^(ground|water|sky)$/.test(m.userData.role || '') || /^(horizon|ground_|sky|grass_tufts)/.test(m.name) || (m.isInstancedMesh && !m.userData.objects)) return; b.setFromObject(m);   /* every built thing of the set (2026-12-17: organic trees named tree_* alone shrank it to one grove) */ if (b.isEmpty() || b.max.x - b.min.x > 120) return; bb.union(b); any = true; });
    set = any ? [bb.min.x - 1.5, -bb.max.z - 1.5, bb.max.x + 1.5, -bb.min.z + 1.5] : core; }
  const inSet = (x, y, rx, ry = rx) => x + rx > set[0] && x - rx < set[2] && y + ry > set[1] && y - ry < set[3];
  const [cx0, cy0, cx1, cy1] = core, inCore = (x, y, m = 0) => x > cx0 - m && x < cx1 + m && y > cy0 - m && y < cy1 + m;
  // FAR GROUND RELIEF (FastNoiseLite, 2026-12-18): OpenSimplex2 fBm, flat on the set, its roads and the sea shore, rising from 30 m to full height
  // at 180 m out of the set; never below 0, so nothing the set or the far world stands on is buried. o.relief = false turns it off, a number scales it.
  const AMP = (o.relief === false ? 0 : (o.relief ?? 1)) * ({ city: 1.5, town: 2.5, houses: 4, village: 4, fields: 7, hills: 9, forest: 8, mountains: 14, desert: 6, snow: 8, sea: 3, beach: 3 }[kind] ?? 6);
  const FN = new FastNoiseLite((o.seed ?? 7) * 131); FN.SetNoiseType(FastNoiseLite.NoiseType.OpenSimplex2); FN.SetFractalType(FastNoiseLite.FractalType.FBm); FN.SetFractalOctaves(4); FN.SetFrequency(.006);
  const FW = new FastNoiseLite((o.seed ?? 7) * 17 + 3); FW.SetNoiseType(FastNoiseLite.NoiseType.OpenSimplex2); FW.SetFrequency(.003);   // domain warp (by hand: the JS DomainWrap is broken)
  const FC = new FastNoiseLite((o.seed ?? 7) * 29 + 5); FC.SetNoiseType(FastNoiseLite.NoiseType.OpenSimplex2S); FC.SetFractalType(FastNoiseLite.FractalType.FBm); FC.SetFractalOctaves(3); FC.SetFrequency(.02);   // colour patches: dry, lush, bare
  const H = (x, y) => { if (!AMP) return 0; const d = Math.max(set[0] - x, x - set[2], set[1] - y, y - set[3], 0), r = Math.min(1, Math.max(0, (d - 30) / 150)), ramp = r * r * (3 - 2 * r);
    const road = roads.length ? Math.min(...roads.map(rd => Math.max(rd.band[0] - y, y - rd.band[1], 0))) : 1e9, rf = Math.min(1, Math.max(0, (road - 6) / 40)), sea = o.seaY != null ? Math.min(1, Math.max(0, (o.seaY - y - 4) / 60)) : 1;
    return ramp * rf * sea * AMP * (FN.GetNoise(x + 60 * FW.GetNoise(x, y), y + 60 * FW.GetNoise(y + 913, x - 377)) * .5 + .55); };
  const tone = (x, y) => .8 + .32 * (FC.GetNoise(x, y) * .5 + .5);   // far ground brightness patch, 0.8-1.12
  g.userData.heightAt = H;
  const onRoad = (y, m = 0) => roads.some(r => y > r.band[0] - m && y < r.band[1] + m);
  let gcol = o.col; if (!gcol) { let best = 0; scene.traverse(m => { if (m.isMesh && m.name === 'ground' && m.material && m.material.color) { const bx = new THREE.Box3().setFromObject(m), a = (bx.max.x - bx.min.x) * (bx.max.z - bx.min.z); if (a > best) { best = a; gcol = '#' + m.material.color.getHexString(); } } }); }
  if (!gcol || gcol === '#ffffff') gcol = GROUND[kind] || GROUND.fields;
  const flat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .95, metalness: 0 });
  // 1. GROUND to the edge: rectangles around the set, cut along every road (the road itself runs on), plus a deep under-sheet for any hole
  const ys = [-reach, reach, cy0, cy1, ...roads.flatMap(r => r.band), ...(o.seaY != null ? [o.seaY] : [])].filter(v => v >= -reach && v <= reach).sort((a, b) => a - b), gm = flat(gcol), seaY = o.seaY; gm.vertexColors = true;
  const sea = new THREE.MeshStandardMaterial({ color: '#2378ac', roughness: .2, metalness: 0 });   // 2026-12-19: bluer; wind.mjs adds the ripple and glints
  for (let i = 0; i < ys.length - 1; i++) { const y0 = ys[i], y1 = ys[i + 1]; if (y1 - y0 < .01) continue; const ym = (y0 + y1) / 2; if (onRoad(ym) || (seaY != null && ym > seaY)) continue;
    const xs = ym > cy0 && ym < cy1 ? [[-reach, cx0], [cx1, reach]] : [[-reach, reach]];
    for (const [x0, x1] of xs) { const sx = Math.min(140, Math.ceil((x1 - x0) / 10)), sy = Math.min(140, Math.ceil((y1 - y0) / 10)), pg = new THREE.PlaneGeometry(x1 - x0, y1 - y0, sx, sy);
      { const P = pg.attributes.position, ccx = (x0 + x1) / 2, C = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const wx = ccx + P.getX(i), wy = ym + P.getY(i), t = tone(wx, wy); P.setZ(i, H(wx, wy)); C[i * 3] = t; C[i * 3 + 1] = t * (1.02 - .06 * (t - .8)); C[i * 3 + 2] = t * .96; }
        pg.setAttribute('color', new THREE.BufferAttribute(C, 3)); pg.computeVertexNormals(); }
      const pl = new THREE.Mesh(pg, gm); pl.rotation.x = -Math.PI / 2; pl.position.copy(B2T(THREE, [(x0 + x1) / 2, ym, -.005])); pl.name = 'horizon_ground'; pl.userData.role = 'ground'; pl.receiveShadow = true; g.add(pl); } }
  if (seaY != null) { const sp = new THREE.Mesh(new THREE.PlaneGeometry(2 * reach, reach - seaY), sea); sp.rotation.x = -Math.PI / 2; sp.position.copy(B2T(THREE, [0, (seaY + reach) / 2, .03])); sp.name = 'horizon_sea'; sp.userData.role = 'water'; sp.receiveShadow = true; g.add(sp); }   // the open sea from the shore to the sky
  const under = new THREE.Mesh(new THREE.CircleGeometry(reach, 64), flat(gcol)); under.rotation.x = -Math.PI / 2; under.position.y = -.4; under.name = 'horizon_under'; under.userData.role = 'ground'; g.add(under);
  // instanced far things: boxes (buildings), cones (roofs, pines, mountains), spheres (crowns, hills, dunes)
  const lists = {}, add = (geo, x, y, z, sx, sy, sz, col, ry = 0) => { (lists[geo] ||= []).push([x, y, z, sx, sy, sz, col, ry]); };
  const GRID = 70, onGrid = (x, y, r) => (kind === 'city' || kind === 'town') && Math.hypot(x, y) > 55 && [x, y].some(v => { const m = ((v % GRID) + GRID) % GRID; return m < 7 + r * .5 || m > GRID - 7 - r * .5; });
  const free = (x, y, r) => !onGrid(x, y, r) && !inSet(x, y, r + 1) && !onRoad(y, r + 1.5) && (seaY == null || y < seaY - r) && Math.hypot(x, y) < reach * .92;
  const tree = (x, y, h, pine) => { add('trunk', x, y, 0, h * .05, h * .35, h * .05, '#4a3a2a'); if (pine) add('cone', x, y, h * .25, h * .22, h * .8, h * .22, pick(PINE)); else { const c = pick(TREE); add('crown', x, y, h * .6, h * rr(.28, .38), h * rr(.3, .4), h * rr(.28, .38), c); add('crown', x + h * rr(-.18, .18), y + h * rr(-.12, .12), h * .78, h * rr(.18, .24), h * rr(.18, .24), h * rr(.18, .24), pick(TREE)); add('crown', x + h * rr(-.2, .2), y + h * rr(-.12, .12), h * .48, h * rr(.2, .26), h * rr(.18, .22), h * rr(.2, .26), c); } };   // 2026-12-17: a lumpy crown of three, not one ball
  // 2026-12-17 (CB "Perbaiki kota juga, pedesaan dan latar lainya agar lebih realistis"): every far building wears a facade (windows per storey, a floor
  // band, a darker plinth, weathering) from facade(); flat roofs get a parapet and roof kit (tanks, AC boxes, stair huts), pitched roofs a chimney
  const house = (x, y, w, d, h, col, roof, ry = 0) => { add('box', x, y, 0, w, h, d, col, ry);
    if (roof) { add('roof', x, y, h, Math.max(w, d) * .75, h * .45, Math.max(w, d) * .75, roof, ry + Math.PI / 4); if (R() < .5) add('cap', x + w * rr(-.25, .25), y + d * rr(-.2, .2), h, .5, h * .45 + .9, .5, '#6a5a50', ry); }
    else { add('cap', x, y, h, w * 1.02, .45, d * 1.02, '#5a5048', ry); if (h > 7) for (let i = 0, n = Math.floor(rr(1, 4)); i < n; i++) add('cap', x + w * rr(-.3, .3), y + d * rr(-.3, .3), h + .4, rr(1, 3), rr(.8, 2.4), rr(1, 3), pick(['#8a8a86', '#9a958c', '#6e6a64', '#b0aca4']), ry); } };
  const winRows = []; // window glass on the road-facing fronts (lit at night by atmos.mjs: role glass)
  // 2. BUILDINGS ALONG EVERY ROAD (town, city, village): the street goes on with its houses, both sides, to the haze
  if (['town', 'city', 'village'].includes(kind)) for (const r of roads) for (const side of [-1, 1]) for (const dir of [-1, 1]) {
    let x = dir > 0 ? .5 : -.5; const edge = side > 0 ? r.band[1] : r.band[0];
    while (Math.abs(x) < reach * .7) { const w = kind === 'village' ? rr(6, 10) : rr(6, 15), d = rr(8, 14), far = Math.abs(x), h = kind === 'city' ? rr(10, 30) + far * rr(0, .06) : kind === 'village' ? rr(3, 5) : rr(5, 12);
      const cx = x + dir * w / 2; let cy = edge + side * (d / 2 + (kind === 'village' ? rr(2, 6) : rr(0, 1.2)));
      if (inSet(cx, cy, w / 2, d / 2)) cy = side > 0 ? set[3] + d / 2 + rr(1, 3) : set[1] - d / 2 - rr(1, 3);   // behind the set: the row goes on one plot back
      if (Math.abs(cy - edge) < 24 && !inSet(cx, cy, w / 2, d / 2)) { house(cx, cy, w, d, h, pick(kind === 'city' ? CITY : WALLS), kind === 'village' ? pick(['#8a4a32', '#6e3a2a', '#9a5a3a']) : null);
        if (far < 260) for (let fz = 1.2; fz < h - 1.2; fz += 3) for (let fx = -w / 2 + 1.2; fx < w / 2 - .8; fx += 2.3) winRows.push([cx + fx + .5, cy - side * (d / 2 + .02), fz, side]); }
      x += dir * (w + (kind === 'city' ? rr(0, 1) : kind === 'village' ? rr(3, 12) : rr(0, 3.5))); } }
  // 3. FAR LAYERS by kind
  const ring = (n, r0, r1, fn) => { for (let t = 0, k = 0; t < n * 4 && k < n; t++) { const a = R() * 6.283, d = Math.sqrt(rr(r0 * r0, r1 * r1)), x = Math.cos(a) * d, y = Math.sin(a) * d; if (fn(x, y, d) !== false) k++; } };
  const lim = reach * .9;
  // CITY AND TOWN STREETS (2026-12-17): a grid of asphalt avenues with pavements every 70 m out of the set, kept clear of buildings (onGrid), street trees
  if (kind === 'city' || kind === 'town') for (let v = GRID; v < lim; v += GRID) for (const sv of [-v, v]) for (const ax of [0, 1]) {
    const at = (u, z, w, l, h, col) => ax ? add('patch', u, sv, z, l, h, w, col) : add('patch', sv, u, z, w, h, l, col);
    for (const [u0, u1] of [[-lim, -55], [55, lim]]) { const um = (u0 + u1) / 2, L = u1 - u0; at(um, 0, 14, L, .03, '#8a8680'); at(um, .01, 9, L, .03, '#45474c');
      for (let u = u0; u < u1; u += rr(14, 22)) for (const sd of [-5.6, 5.6]) { const px = ax ? u : sv + sd, py = ax ? sv + sd : u; if (Math.hypot(px, py) < reach * .85 && !inSet(px, py, 3)) tree(px, py, rr(5, 8), false); } } }
  if (kind === 'town' || kind === 'city') {
    ring(kind === 'city' ? 900 : 600, 15, lim, (x, y, d) => { const w = rr(10, 24); if (!free(x, y, w)) return false; const h = kind === 'city' ? rr(12, 40) * (1 + (d < 500 ? R() * 2.5 : R())) : rr(5, 14) * (R() < .1 ? 2.2 : 1); house(x, y, w, rr(10, 24), h, pick(kind === 'city' ? CITY : WALLS), kind === 'town' && R() < .4 ? pick(['#7a3a2a', '#5a3a30', '#6a4030']) : null, R() * .3); });
    ring(260, 15, lim * .8, (x, y) => { if (!free(x, y, 3)) return false; tree(x, y, rr(6, 11), R() < .3); }); }
  if (kind === 'village') { ring(160, 15, lim * .6, (x, y) => { const w = rr(5, 9); if (!free(x, y, w)) return false; house(x, y, w, rr(5, 8), rr(2.6, 4), pick(WALLS), pick(['#8a4a32', '#6e3a2a', '#9a5a3a', '#5a4a3a']), R() * 6.28); }); ring(900, 10, lim, (x, y) => { if (!free(x, y, 3)) return false; tree(x, y, rr(6, 13), R() < .2); }); }
  if (kind === 'fields') { ring(1100, 10, lim, (x, y) => { const cl = Math.sin(x * .021) * Math.cos(y * .017) > .2; if (!cl || !free(x, y, 3)) return false; tree(x, y, rr(6, 13), R() < .25); }); ring(40, 60, lim, (x, y) => { const w = rr(6, 10); if (!free(x, y, w)) return false; house(x, y, w, rr(6, 9), rr(3, 6), pick(WALLS), pick(['#8a4a32', '#5a4a3a']), R() * 6.28); }); }
  if (kind === 'forest' || kind === 'snow') ring(kind === 'forest' ? 3200 : 900, 10, lim, (x, y, d) => { if (!free(x, y, 2) || (kind === 'snow' && R() < .3)) return false; tree(x, y, rr(9, 20) * (d > 300 ? 1.2 : 1), kind === 'snow' || R() < .45); });
  if (kind === 'beach') ring(260, 10, lim, (x, y) => { if (!free(x, y, 3)) return false; tree(x, y, rr(7, 12), false); });
  if (kind === 'desert' || kind === 'beach') ring(kind === 'desert' ? 160 : 40, 60, lim, (x, y) => { const w = rr(25, 90); if (!free(x, y, w)) return false; add('ball', x, y, -w * .2, w, w * rr(.12, .22), w * rr(.6, 1.2), kind === 'desert' ? pick(['#e6c48e', '#d9b47c', '#eccf9e']) : '#e8d6a8', R() * 6.28); });
  // 4. OPEN LAND IS NEVER BARE (CB 2026-12-16 "isi padang lebih ramai"): between the set and the far layers, every kind of open land is filled, thick near
  // the set and thinning into the haze: lone trees, bushes, hedgerows, rocks, fenced paddocks, haystacks, huts and sheds, far farmhouses, power-pole lines
  // with their wires, and patches of other crops or grass on the ground (no plain colour field). Pieces suit the kind: cacti and dry scrub in the desert,
  // snowy bushes, cabins with white roofs and grey rocks in snow, palms and boat huts at the beach, pines and stones in the mountains.
  const OPEN = { fields: 1, village: 1, snow: 1, mountain: 1, desert: 1, beach: 1, forest: .35 };
  if (OPEN[kind]) { const k = OPEN[kind], mid = lim * .55, sn = kind === 'snow', de = kind === 'desert', bc = kind === 'beach', farmy = kind === 'fields' || kind === 'village';
    const near = (n, r0, r1, fn, p = 1.7) => { for (let t = 0, j = 0; t < n * 4 && j < n; t++) { const a = R() * 6.283, d = r0 + (r1 - r0) * Math.pow(R(), p), x = Math.cos(a) * d, y = Math.sin(a) * d; if (fn(x, y, d, a) !== false) j++; } };
    const BUSH = sn ? ['#dfe7ef', '#d2dbe5', '#c6d0db'] : de ? ['#8a8450', '#9a8a5a', '#7a7a48', '#a09060'] : ['#4d6b35', '#5a7a3d', '#3f5a2c', '#6a8a45', '#44602f'];
    const ROCK = de ? ['#b58a5a', '#a07a50', '#c49a6a'] : sn ? ['#9aa0a6', '#8a9096', '#b0b6bc'] : ['#8a8680', '#7a766f', '#9a958c', '#6f6b64'];
    const ROOF = sn ? ['#eef3f8'] : ['#8a4a32', '#6e3a2a', '#9a5a3a', '#5a4a3a', '#7a6a50'], WOOD = sn ? '#5a4232' : '#7a5a3a';
    const bush = (x, y, w) => add('ball', x, y, w * .2, w, w * rr(.55, .8), w * rr(.8, 1.2), pick(BUSH), R() * 6.28);
    const rock = (x, y, w) => add('rock', x, y, w * .1, w, w * rr(.4, .7), w * rr(.7, 1.1), pick(ROCK), R() * 6.28);
    // ground patches: other crops, rough grass, dry or wet ground (flat, just above the far ground, never on the set's own ground or a road)
    if (!sn) near(Math.round(160 * k), 12, mid * 1.3, (x, y) => { const w = rr(18, 70), d = rr(14, 55); if (!free(x, y, Math.max(w, d) / 2) || inCore(x, y, Math.max(w, d) / 2)) return false;
      add('patch', x, y, 0, w, .02, d, de ? pick(['#d4b07a', '#e8cc96', '#caa470']) : bc ? pick(['#dcc89a', '#cfd09a', '#b8c07a']) : pick(['#7a9a4a', '#8aa050', '#a8a860', '#6a8a3a', '#94a85a', '#b4a864', '#5f8040']), R() * 6.28); }, 1.2);
    // lone trees and bushes, rocks big and small
    near(Math.round((de ? 60 : bc ? 160 : 520) * k), 6, mid, (x, y) => { if (!free(x, y, 2.5)) return false; if (de) { const h = rr(2, 5); add('trunk', x, y, 0, h * .09, h, h * .09, '#5f7f3f'); if (R() < .7) { add('trunk', x + h * .12, y, h * .45, h * .05, h * .35, h * .05, '#5f7f3f'); add('trunk', x - h * .12, y, h * .3, h * .05, h * .3, h * .05, '#5f7f3f'); } } else tree(x, y, rr(5, 12), sn ? true : kind === 'mountain' ? R() < .8 : R() < .15); });
    near(Math.round(1400 * k), 4, mid, (x, y) => { const w = rr(.8, 3); if (!free(x, y, w)) return false; bush(x, y, w); });
    near(Math.round(1100 * k), 3, mid, (x, y) => { const w = R() < .85 ? rr(.3, 1.2) : rr(1.5, 4); if (!free(x, y, w)) return false; rock(x, y, w); }, 2);
    // hedgerows: lines of bushes along old field borders
    if (!de) near(Math.round(36 * k), 15, mid, (x, y) => { const a = R() * 6.283, L = rr(30, 140), ca = Math.cos(a), sa = Math.sin(a); let put = 0;
      for (let u = -L / 2; u < L / 2; u += rr(1.4, 2.6)) { const px = x + ca * u, py = y + sa * u; if (free(px, py, 2)) { bush(px, py, rr(1.4, 2.6)); put++; } if (R() < .06 && free(px, py, 3)) tree(px, py, rr(6, 10), sn); } return put ? true : false; });
    // fenced paddocks with haystacks, huts and sheds beside them
    const rail = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); if (L < 1) return; for (const z of [.45, .9]) add('box', (x0 + x1) / 2, (y0 + y1) / 2, z, L, .07, .06, WOOD, a);
      for (let u = 0; u <= L; u += 2.8) add('box', x0 + Math.cos(a) * u, y0 + Math.sin(a) * u, 0, .12, 1.15, .12, WOOD, a); };
    if (!bc && !de) near(Math.round(46 * k), 18, mid * .8, (x, y) => { const w = rr(18, 55), d = rr(14, 40), a = R() * 3.14, ca = Math.cos(a), sa = Math.sin(a), P = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [x + (ca * u - sa * v) / 2, y + (sa * u + ca * v) / 2]);
      if (!P.every(([px, py]) => free(px, py, 1)) || !free(x, y, 2)) return false; for (let i = 0; i < 4; i++) if (i !== 1 || R() < .5) rail(...P[i], ...P[(i + 1) % 4]);
      const n = sn ? 0 : Math.floor(rr(0, 5)); for (let i = 0; i < n; i++) { const hx = x + rr(-w, w) * .35, hy = y + rr(-d, d) * .35, hw = rr(1.2, 2.2); add('cone', hx, hy, 0, hw, hw * rr(1.1, 1.6), hw, pick(['#d9b860', '#c9a650', '#e0c070'])); } });
    if (farmy || kind === 'mountain') near(Math.round(120 * k), 10, mid, (x, y) => { const w = rr(1.6, 2.6); if (!free(x, y, w)) return false; add('cone', x, y, 0, w, w * rr(1.1, 1.7), w, pick(['#d9b860', '#c9a650', '#e0c070', '#b89a50'])); });
    near(Math.round((bc ? 50 : de ? 30 : 110) * k), 14, mid, (x, y) => { const w = rr(3, 6); if (!free(x, y, w)) return false; house(x, y, w, rr(3, 5), rr(2.2, 3.2), de ? pick(['#c8a878', '#b8946a', '#d8b888']) : pick(['#8a6a4a', '#7a5a3a', '#9a7a58', ...WALLS]), de ? null : pick(ROOF), R() * 6.28); });
    near(Math.round((de ? 20 : 140) * k), 40, lim * .8, (x, y) => { const w = rr(6, 11); if (!free(x, y, w)) return false; house(x, y, w, rr(6, 9), rr(3, 6), pick(WALLS), de ? null : pick(ROOF), R() * 6.28); }, 1.3);
    // power-pole lines across the land, with two wires between poles
    if (kind !== 'forest') for (let li = 0; li < (bc ? 1 : 3); li++) { const a = R() * 3.14, off = rr(-mid * .5, mid * .5), ca = Math.cos(a), sa = Math.sin(a); let prev = null;
      for (let u = -lim * .8; u < lim * .8; u += rr(32, 40)) { const px = -sa * off + ca * u, py = ca * off + sa * u; if (!free(px, py, 2)) { prev = null; continue; }
        add('trunk', px, py, 0, .13, 8, .13, '#5a4632'); add('box', px, py, 7.4, 1.8, .12, .12, '#5a4632', a + 1.571);
        if (prev) for (const s2 of [-.75, .75]) { const ox = -sa * s2, oy = ca * s2, x0 = prev[0] + ox, y0 = prev[1] + oy, x1 = px + ox, y1 = py + oy; add('box', (x0 + x1) / 2, (y0 + y1) / 2, 7.35, Math.hypot(x1 - x0, y1 - y0), .03, .03, '#2a2a2a', Math.atan2(y1 - y0, x1 - x0)); }
        prev = [px, py]; } } }
  // hills far out on every side (mountains for mountain and snow); they sink into the haze, so the sky meets land everywhere
  const hillN = kind === 'city' ? 10 : 34, peaks = kind === 'mountain' || kind === 'snow';
  ring(hillN, lim * .45, lim * .95, (x, y) => { if (seaY != null && y > seaY - 50) return false; const w = rr(120, 380), h = peaks ? rr(80, 260) : rr(25, 90); const base = new THREE.Color(gcol).multiplyScalar(peaks ? .8 : .72).getHexString();
    if (peaks) { add('cone', x, y, 0, w * .5, h, w * .5, kind === 'snow' ? '#e6edf5' : '#' + base); add('cone', x, y, h * .68, w * .17, h * .32, w * .17, '#f6f9fc'); } else add('ball', x, y, -h * .45, w, h, w * rr(.6, 1.1), '#' + base, R() * 6.28); });
  // build the instanced meshes
  const GEO = { crown: lumpGeo(THREE, 5, { rough: .32, detail: 2 }), cap: new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), box: new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), roof: new THREE.ConeGeometry(.75, 1, 4).translate(0, .5, 0), cone: new THREE.ConeGeometry(1, 1, 9).translate(0, .5, 0),
    ball: new THREE.IcosahedronGeometry(1, 2), rock: new THREE.IcosahedronGeometry(1, 0), patch: new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), trunk: new THREE.CylinderGeometry(1, 1.3, 1, 6).translate(0, .5, 0) };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), c = new THREE.Color(); let far = 0;
  for (const [k, L] of Object.entries(lists)) { const im = new THREE.InstancedMesh(GEO[k], k === 'box' ? facade(THREE) : flat('#ffffff'), L.length); im.name = 'horizon_' + k; im.userData.role = k === 'box' || k === 'roof' || k === 'cap' ? 'wall' : k === 'crown' ? 'foliage' : k === 'trunk' ? 'wood' : k === 'rock' ? 'stone' : k === 'patch' ? 'ground' : 'foliage'; im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false;
    L.forEach(([x, y, z, sx, sy, sz, col, ry], i) => { Q.setFromEuler(E.set(0, ry, 0)); M.compose(B2T(THREE, [x, y, z + H(x, y)]), Q, S.set(sx, sy, sz)); im.setMatrixAt(i, M); im.setColorAt(i, c.set(col)); });
    g.add(im); far += L.length; }
  if (winRows.length) { const glass = new THREE.MeshStandardMaterial({ color: '#4a5a6a', roughness: .15, metalness: .2, emissive: '#000000' }), wg = new THREE.BoxGeometry(1.2, 1.4, .08);
    for (const half of [0, 1]) { const part = winRows.filter((_, i) => i % 2 === half); if (!part.length) continue; const im = new THREE.InstancedMesh(wg, glass.clone(), part.length); im.name = 'horizon_window'; im.userData.role = 'glass'; im.frustumCulled = false;
      part.forEach(([x, y, z, side], i) => { M.compose(B2T(THREE, [x, y, z + .7 + H(x, y)]), Q.identity(), S.set(1, 1, 1)); im.setMatrixAt(i, M); }); g.add(im); } }
  scene.add(g); const out = { kind, core, reach, far, windows: winRows.length }; scene.userData.horizon = out; return out;
}

// A building facade drawn in the shader from the world position: a window every 2.4 m along the wall and every 3 m up (from 1 m), glass that varies
// from dark to sky-bright per window, a floor band under each storey, a darker plinth and dirt toward the ground. Walls only (roofs stay plain).
function facade(THREE) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .9, metalness: 0 }); m.userData.lit = { value: 0 };   // lit: 0 day .. 1 night (film.js sets it from the place's lamps)
  m.onBeforeCompile = sh => { sh.uniforms.uLit = m.userData.lit;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFWP; varying vec3 vFWN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nmat4 fM = modelMatrix;\n#ifdef USE_INSTANCING\nfM = modelMatrix * instanceMatrix;\n#endif\nvFWP = (fM * vec4(transformed, 1.0)).xyz; vFWN = normalize(mat3(fM) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLit; varying vec3 vFWP; varying vec3 vFWN; float fh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (abs(vFWN.y) < .5) {
          float hz = dot(vFWP.xz, normalize(vec2(-vFWN.z, vFWN.x))), u = fract(hz / 2.4), v = fract((vFWP.y - 1.0) / 3.0); vec2 cell = vec2(floor(hz / 2.4), floor((vFWP.y - 1.0) / 3.0));
          float win = step(.2, u) * step(u, .8) * step(.22, v) * step(v, .82) * step(1.0, vFWP.y), r = fh(cell + floor(vFWP.xz * .01));
          vec3 glass = mix(vec3(.16, .2, .25), vec3(.55, .65, .76), r * r), frame = diffuseColor.rgb * .78;
          float rim = win * (1.0 - step(.24, u) * step(u, .76) * step(.26, v) * step(v, .78));
          diffuseColor.rgb = mix(diffuseColor.rgb, glass, win * (1.0 - rim)); diffuseColor.rgb = mix(diffuseColor.rgb, frame, rim);
          diffuseColor.rgb *= 1.0 - .14 * step(v, .06) * step(1.0, vFWP.y);
          totalEmissiveRadiance += win * (1.0 - rim) * step(.35, fh(cell * 1.7 + 3.1)) * uLit * mix(vec3(1.0, .78, .45), vec3(.85, .9, 1.0), step(.8, r)) * 1.4;   // about two thirds lit at night, warm and a few cool
          diffuseColor.rgb *= mix(.72, 1.0, smoothstep(0.0, 1.0, vFWP.y)) * mix(.9, 1.0, smoothstep(0.0, 4.0, vFWP.y)) * (.94 + .1 * fh(floor(vFWP.xz * .5)));
        }`);
  };
  return m;
}
