// Builds the Sculta asset library: every assets/src/<name>.sculta -> glb/<name>.glb (full detail),
// glb/<name>_lod1.glb (Sculta decimate, only parts over 150 faces) and catalog.json (size, faces, tags).
//   node assets/build.mjs [name ...]      (no names = all)
import fs from 'fs'; import path from 'path'; import { spawnSync } from 'child_process';
const HERE = path.dirname(new URL(import.meta.url).pathname), SRC = path.join(HERE, 'src'), OUT = path.join(HERE, 'glb');
const SCULTA = process.env.SCULTA || '/home/user/rismamaylani15-commits/sculta/bin/sculta.mjs';
const LOD_RATIO = 0.3, LOD_MIN_FACES = 150;
// what each asset is for: the scene builder's story recipes and agents search these tags
const TAGS = {
  wall: 'architecture wall interior exterior', wall_door: 'architecture wall door opening', wall_window: 'architecture wall window opening',
  door: 'architecture door', window: 'architecture window glass', roof: 'architecture roof house', floor_wood: 'architecture floor wood',
  floor_tile: 'architecture floor tile bank office kitchen', stairs: 'architecture stairs',
  bed: 'bedroom furniture', wardrobe: 'bedroom furniture storage', nightstand: 'bedroom furniture', desk_lamp: 'light lamp decor',
  rug: 'decor floor', painting: 'decor wall', plant: 'decor plant', sofa: 'living furniture seat', table: 'furniture table',
  chair: 'furniture seat', bookshelf: 'furniture storage books office', treehouse: 'outdoor tree house',
  road: 'street road asphalt', sidewalk: 'street sidewalk', lamp_post: 'street light', building: 'street building exterior',
  rock_small: 'nature rock stone ground', rock_medium: 'nature rock stone', boulder: 'nature rock stone mountain', cliff_rock: 'nature rock stone mountain cliff', rock_slab: 'nature rock stone ledge',
  pickup_truck: 'street vehicle truck', bus: 'street vehicle city', bicycle: 'street vehicle bike', scooter: 'street vehicle motorbike',
  bench: 'street park seat', trash_bin: 'street clutter', hydrant: 'street clutter', tree: 'street park nature', car: 'street vehicle',
  counter: 'bank counter teller', computer: 'office bank tech desk-top', safe: 'bank vault', office_desk: 'office bank furniture desk',
  office_chair: 'office bank furniture seat', filing_cabinet: 'office bank storage', water_cooler: 'office clutter',
  ceiling_lamp: 'light lamp ceiling', hammer: 'prop tool held hand hammer', crate: 'clutter storage street',
  apartment: 'street building exterior shop architecture', tree_oak: 'street park nature tree', bush: 'garden nature', fence: 'garden house',
  street_sign: 'street sign', bollard: 'street', manhole: 'street road', mailbox: 'street', curtains: 'interior window decor fabric',
  wall_shelf: 'interior decor books', wall_clock: 'interior decor', stanchion: 'bank queue',
  store_general: 'frontier street building shop', store_barber: 'frontier street building shop', store_hotel: 'frontier street building shop', store_feed: 'frontier street building shop', store_post: 'frontier street building shop',
  boardwalk: 'frontier street sidewalk', dirt_road: 'frontier street road', utility_pole: 'street frontier pole', wire_span: 'street frontier wires', bunting: 'decor street festival',
  barrel: 'frontier clutter', wagon: 'frontier vehicle', hitching_post: 'frontier street', paper_litter: 'clutter floor',
  grass_tuft: 'nature grass meadow', flowers: 'nature meadow flowers', tree_round: 'nature tree park', poplar: 'nature tree',
  ground_grass: 'ground outdoor nature grass', ground_paving: 'ground outdoor street town',
};
const run = (args) => spawnSync('node', [SCULTA, ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
const parts = (out) => [...out.matchAll(/^- (\w+): V=(\d+) F=(\d+) WT=(\w+).*?bbox=\[([-\d.,]+)\]\.\.\[([-\d.,]+)\]/gm)]
  .map(m => ({ name: m[1], verts: +m[2], faces: +m[3], wt: m[4], min: m[5].split(',').map(Number), max: m[6].split(',').map(Number) }));
fs.mkdirSync(OUT, { recursive: true });
const want = process.argv.slice(2), catPath = path.join(HERE, 'catalog.json');
const catalog = fs.existsSync(catPath) ? JSON.parse(fs.readFileSync(catPath, 'utf8')) : { units: 'm', up: 'Y (Sculta Z-up converted by the GLB export)', front: '+Z in three.js (-Y in Sculta)', assets: {} };
let bad = 0;
for (const f of fs.readdirSync(SRC).filter(f => f.endsWith('.sculta')).sort()) {
  const name = f.slice(0, -7); if (want.length && !want.includes(name)) continue;
  const src = path.join(SRC, f), text = fs.readFileSync(src, 'utf8');
  const r = run(['eval', '--scene', '--out', path.join(OUT, name + '.glb'), src]);
  const P = parts(r.stdout + r.stderr);
  if (r.status !== 0 || !P.length) { console.log('FAIL', name, (r.stdout + r.stderr).split('\n').find(l => /ERR/.test(l)) || ''); bad++; continue; }
  // LOD1: decimate only the heavy parts; light parts (boxes) are already minimal
  const heavy = P.filter(p => p.faces > LOD_MIN_FACES && p.faces >= p.verts).map(p => p.name);   // F < V means box-like parts (tiles, planks): decimating merges them, skip
  let lod = null, lodFaces = null;
  if (heavy.length) {
    const tmp = path.join(OUT, '.' + name + '_lod1.sculta');
    fs.writeFileSync(tmp, text + '\n' + heavy.map(n => `${n} = ${n} | decimate(${LOD_RATIO})`).join('\n') + '\n');
    const l = run(['eval', '--scene', '--out', path.join(OUT, name + '_lod1.glb'), tmp]); fs.unlinkSync(tmp);
    if (l.status === 0) { lod = name + '_lod1.glb'; lodFaces = parts(l.stdout + l.stderr).reduce((s, p) => s + p.faces, 0); }
  } else if (fs.existsSync(path.join(OUT, name + '_lod1.glb'))) fs.unlinkSync(path.join(OUT, name + '_lod1.glb'));
  const min = [0, 1, 2].map(i => Math.min(...P.map(p => p.min[i]))), max = [0, 1, 2].map(i => Math.max(...P.map(p => p.max[i])));
  // sizes in three.js axes: x, y (= Sculta z, height), z (= Sculta y, depth)
  catalog.assets[name] = {
    file: name + '.glb', lod1: lod, source: 'src/' + f, note: (text.match(/^#\s*(.*)$/m) || [, ''])[1],
    tags: (TAGS[name] || 'misc').split(' '), parts: P.map(p => p.name),
    faces: P.reduce((s, p) => s + p.faces, 0), lod1Faces: lodFaces, watertight: P.every(p => p.wt === 'ok'),
    size: [+(max[0] - min[0]).toFixed(3), +(max[2] - min[2]).toFixed(3), +(max[1] - min[1]).toFixed(3)],
    floorY: +min[2].toFixed(3),
  };
  console.log(name.padEnd(15), String(catalog.assets[name].faces).padStart(5), 'faces', lod ? `lod1 ${lodFaces}` : '', catalog.assets[name].watertight ? '' : 'NOT WATERTIGHT');
}
fs.writeFileSync(catPath, JSON.stringify(catalog, null, 1) + '\n');
console.log(Object.keys(catalog.assets).length, 'assets in catalog.json', bad ? `${bad} FAILED` : '');
process.exit(bad ? 1 : 0);
