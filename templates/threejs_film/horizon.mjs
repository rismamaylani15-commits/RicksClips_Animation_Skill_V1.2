// HORIZON (CB 2026-12-16): an outdoor place never ends. Roads are extended here; the far world comes from sets/horizon.mjs. The ground runs on to the horizon, roads run on with it, and every kind of
// place has its own far background that sinks into the sky through the scene fog (horizon colour, film.js baseLight):
//   film.json places.<p>.far = "city" | "houses" | "forest" | "hills" | "sea" | "mountains" or a list; default outdoors ["hills", "forest"].
// Far things are instanced (cheap), start 45 m out (clear of any set), never count as dressing (role sky) and are not exported.
import { horizon as farWorld } from './sets/horizon.mjs';   // the far world (from the "cuaca" skill, CB 2026-12-16): road-side house rows, skylines, villages, woods, filled open land, hills, mountains
// places.<p>.far (ours) -> the far world's kind
const KIND = { city: 'city', town: 'town', houses: 'village', village: 'village', forest: 'forest', hills: 'fields', fields: 'fields', sea: 'beach', beach: 'beach', mountains: 'mountain', mountain: 'mountain', desert: 'desert', snow: 'snow' };
export function makeHorizon(THREE, scene, { B2T, kinds = ['hills'], seed = 1, reach = 380 } = {}) {
  // roads run on: a ground mesh named road / street / path / track is repeated along its long side out to the reach, both ways
  const roads = []; scene.traverse(o => { if (o.isMesh && o.userData.role === 'ground' && /road|street|path|track/.test(o.name)) roads.push(o); });
  for (const r of roads) { r.geometry.computeBoundingBox(); const b = r.geometry.boundingBox, sx = b.max.x - b.min.x, sz = b.max.z - b.min.z, along = sz > sx ? 'z' : 'x', L = Math.max(sx, sz);
    for (let k = 1; k * L < reach; k++) for (const sg of [-1, 1]) { const c = r.clone(); c.position[along] += sg * k * L; c.position.y -= .005; c.name = 'far_road'; c.userData = { role: 'sky', noExport: true }; scene.add(c); } }
  const list = [].concat(kinds), kind = KIND[list.find(k => KIND[k]) || 'hills'];
  return farWorld(THREE, scene, { kind, reach, seed, seaY: scene.userData.seaY });
}
