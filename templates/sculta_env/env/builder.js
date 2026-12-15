// Scene Builder: the data side of a Sculta environment. Pure JS (no three.js), so an agent can use it from
// Node (write scene JSON) or in the page (edit live). World units are metres, three.js axes: Y up, an asset's
// front faces +Z at rot 0, rotations in degrees. Every object references an asset of assets/catalog.json.
//
//   const b = new SceneBuilder(catalog, { name: 'bank' });
//   const id = b.place('counter', { pos: [0, 0, -1] });   b.move(id, [0, 0, -1.5]);  b.rotate(id, 15);
//   b.scale(id, 1.1);  b.duplicate(id, { offset: [3.2, 0, 0], count: 2 });  b.setMaterial(id, 'marble', { color: '#e8e4dc' });
//   b.recipe('bank');  b.fromStory('a quiet bank at night with a vault');  fs.writeFileSync('bank.json', b.save());
export const SCENE_VERSION = 1;

const RECIPES = {};   // name -> (builder, opts) => void; filled at the bottom of this file
const STORY_WORDS = [  // story keywords (English + Indonesian) -> recipe and look
  [/\b(bedroom|kamar|tidur|bed ?room)\b/i, 'bedroom'], [/\b(bank|teller|vault|brankas)\b/i, 'bank'],
  [/\b(office|kantor|meeting|rapat)\b/i, 'office'], [/\b(street|road|jalan|kota|city|town|trotoar)\b/i, 'street'],
  [/\b(house|home|rumah|cottage)\b/i, 'house'], [/\b(living ?room|ruang tamu|lounge)\b/i, 'living_room'],
];
const TIME_WORDS = [[/\b(night|malam|midnight)\b/i, 'night'], [/\b(dusk|sunset|senja|sore|evening)\b/i, 'dusk'],
  [/\b(dawn|sunrise|pagi|fajar|morning)\b/i, 'morning'], [/\b(noon|siang|midday|day)\b/i, 'day']];

export const LOOKS = {   // light setups; world.js turns these into an HDR sky, a sun with shadows, fog and grade
  day:     { sky: ['#9ec7ee', '#eef3f6'], sun: { elevation: 52, azimuth: 35, color: '#fff4e0', intensity: 3.2 }, hdrIntensity: 1.0, fog: ['#cfdbe4', 0.006], exposure: 1.0, grade: 'neutral' },
  morning: { sky: ['#a9c4e0', '#f6dcc0'], sun: { elevation: 18, azimuth: 70, color: '#ffd9a8', intensity: 2.8 }, hdrIntensity: 0.8, fog: ['#e8d8c6', 0.008], exposure: 1.05, grade: 'warm' },
  dusk:    { sky: ['#47507a', '#f29a5c'], sun: { elevation: 7, azimuth: -60, color: '#ffae6e', intensity: 2.6 }, hdrIntensity: 0.6, fog: ['#b08070', 0.011], exposure: 1.1, grade: 'warm' },
  night:   { sky: ['#0b1224', '#22304e'], sun: { elevation: 40, azimuth: 120, color: '#8fa6d8', intensity: 0.6 }, hdrIntensity: 0.25, fog: ['#141c2e', 0.016], exposure: 1.25, grade: 'cool' },
  interior:{ sky: ['#c9c2b4', '#efe6d6'], sun: { elevation: 38, azimuth: 25, color: '#ffe8c8', intensity: 2.4 }, hdrIntensity: 0.7, fog: ['#d8cdbb', 0.004], exposure: 1.0, grade: 'warm', room: true },
};

const r3 = (v) => v.map(x => +(+x).toFixed(4));
export class SceneBuilder {
  constructor(catalog, opts = {}) {
    this.catalog = catalog; this._n = 0;
    this.doc = { version: SCENE_VERSION, name: opts.name || 'scene', look: { ...LOOKS[opts.look || 'day'], preset: opts.look || 'day' }, objects: [], characters: [], camera: { shots: [] } };
  }
  // ---- objects ----
  asset(name) { const a = this.catalog.assets[name]; if (!a) throw new Error(`unknown asset '${name}'. Known: ${Object.keys(this.catalog.assets).join(', ')}`); return a; }
  find(tag) { return Object.entries(this.catalog.assets).filter(([n, a]) => n === tag || a.tags.includes(tag)).map(([n]) => n); }
  place(asset, { pos = [0, 0, 0], rot = 0, scale = 1, id, material, layer, castShadow = true } = {}) {
    this.asset(asset);
    const o = { id: id || `${asset}_${++this._n}`, asset, pos: r3(pos), rot: Array.isArray(rot) ? r3(rot) : [0, +rot, 0], scale: Array.isArray(scale) ? r3(scale) : [scale, scale, scale] };
    if (material) o.material = material; if (layer) o.layer = layer; if (!castShadow) o.castShadow = false;
    if (this.doc.objects.some(x => x.id === o.id)) throw new Error('duplicate id ' + o.id);
    this.doc.objects.push(o); return o.id;
  }
  get(id) { const o = this.doc.objects.find(x => x.id === id) || this.doc.characters.find(x => x.id === id); if (!o) throw new Error('no object ' + id); return o; }
  move(id, pos, { relative = false } = {}) { const o = this.get(id); o.pos = r3(relative ? o.pos.map((v, i) => v + pos[i]) : pos); return id; }
  rotate(id, rot, { relative = false } = {}) { const o = this.get(id), r = Array.isArray(rot) ? rot : [0, rot, 0]; o.rot = r3(relative ? o.rot.map((v, i) => v + r[i]) : r); return id; }
  scale(id, s) { this.get(id).scale = Array.isArray(s) ? r3(s) : [s, s, s]; return id; }
  // copies keep asset, rotation, scale, material and layer; offset is added once per copy
  duplicate(id, { offset = [1, 0, 0], count = 1, rotStep = 0 } = {}) {
    const o = this.get(id), out = [];
    for (let k = 1; k <= count; k++) out.push(this.place(o.asset, { pos: o.pos.map((v, i) => v + offset[i] * k), rot: [o.rot[0], o.rot[1] + rotStep * k, o.rot[2]], scale: o.scale, material: o.material && structuredClone(o.material), layer: o.layer, castShadow: o.castShadow }));
    return out;
  }
  // material: a GLB material name of the asset (see catalog parts / sculta source), or '*' for all of them.
  // props: { color, roughness, metalness, emissive, emissiveIntensity, opacity, detail: 'wood'|'plaster'|'brick'|'concrete'|'asphalt'|'fabric'|'metal'|'none', detailScale }
  setMaterial(id, material, props) { const o = this.get(id); o.material = { ...(o.material || {}), [material]: { ...((o.material || {})[material] || {}), ...props } }; return id; }
  remove(id) { const n = this.doc.objects.length; this.doc.objects = this.doc.objects.filter(x => x.id !== id); this.doc.characters = this.doc.characters.filter(x => x.id !== id); return n !== this.doc.objects.length; }
  row(asset, from, step, count, opts = {}) { return Array.from({ length: count }, (_, k) => this.place(asset, { ...opts, pos: from.map((v, i) => v + step[i] * k) })); }
  // scatter: seeded, keeps a minimum gap, inside [x0,z0,x1,z1]
  scatter(asset, count, [x0, z0, x1, z1], { seed = 1, minGap = 0.8, rotJitter = 180, scaleJitter = 0.15, y = 0, ...opts } = {}) {
    let s = seed >>> 0 || 1; const rnd = () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 >>> 0) / 4294967296);
    const pts = [], ids = []; for (let tries = 0; ids.length < count && tries < count * 40; tries++) {
      const p = [x0 + (x1 - x0) * rnd(), y, z0 + (z1 - z0) * rnd()]; if (pts.some(q => Math.hypot(q[0] - p[0], q[2] - p[2]) < minGap)) continue;
      pts.push(p); ids.push(this.place(asset, { ...opts, pos: p, rot: (rnd() - 0.5) * 2 * rotJitter, scale: 1 + (rnd() - 0.5) * 2 * scaleJitter })); }
    return ids;
  }
  // ---- look, characters, camera ----
  setLook(preset, over = {}) { this.doc.look = { ...LOOKS[preset], ...over, preset }; return this; }
  // character: a Rigby2D .rigby rig. Root motion of the animation moves it along `dir` (deg, 0 = +X), so the feet stay planted.
  addCharacter(id, rig, { anim = 'idle', pos = [0, 0, 0], dir = 0, height = 1.75, loop = true, clips } = {}) {
    this.doc.characters.push({ id, rig, anim, pos: r3(pos), dir, height, loop, ...(clips ? { clips } : {}) }); return id;
  }
  // shot: { start, end, type: 'static'|'dolly'|'pan'|'tilt'|'zoom'|'orbit'|'follow', from:{pos,target,fov}, to:{pos,target,fov}, follow, offset, ease, blend }
  //   blend: seconds of smooth move from the previous shot's camera (0 = cut)
  shot(s) { this.doc.camera.shots.push(s); return this; }
  // ---- recipes and stories ----
  // builds the set; adds the recipe's establishing shot when the scene has no shots yet
  recipe(name, opts = {}) { const r = RECIPES[name]; if (!r) throw new Error(`unknown recipe '${name}'. Known: ${Object.keys(RECIPES).join(', ')}`);
    r(this, opts); if (!this.doc.camera.shots.length && r.camera) this.shot(structuredClone(r.camera)); return this; }
  static recipes() { return Object.keys(RECIPES); }
  // story text -> recipe + time of day + default camera. Returns what it chose so the agent can report it.
  fromStory(text) {
    // the place named first in the story wins ('di kantor ... kabar dari bank' is an office)
    const hit = STORY_WORDS.map(([re, r]) => [text.search(re), r]).filter(([i]) => i >= 0).sort((x, y) => x[0] - y[0])[0], recipe = hit ? hit[1] : 'street';
    const t = TIME_WORDS.find(([re]) => re.test(text)), time = t ? t[1] : null;
    this.recipe(recipe, { time });
    return { recipe, time: time || this.doc.look.preset, objects: this.doc.objects.length };
  }
  // ---- save / load ----
  save() { return JSON.stringify(this.doc, null, 1); }
  static load(catalog, json) { const b = new SceneBuilder(catalog); b.doc = typeof json === 'string' ? JSON.parse(json) : json;
    b._n = b.doc.objects.length + b.doc.characters.length; for (const o of b.doc.objects) b.asset(o.asset); return b; }
  stats() { const per = {}; for (const o of this.doc.objects) per[o.asset] = (per[o.asset] || 0) + 1; return { objects: this.doc.objects.length, kinds: Object.keys(per).length, per }; }
}

// ================= recipes: each builds a complete, layered set (foreground / midground / background) =================
// room shell: floor of 4x4 tiles, back wall + two side walls (front left open for the camera), optional window/door
function room(b, { w = 8, d = 8, floor = 'floor_wood', windows = [1], doors = [], wallColor } = {}) {
  const hw = w / 2, hd = d / 2, ids = [];
  for (let x = -hw + 2; x < hw; x += 4) for (let z = -hd + 2; z < hd; z += 4) ids.push(b.place(floor, { pos: [x, 0, z], layer: 'mid' }));
  const back = Array.from({ length: w / 4 }, (_, i) => -hw + 2 + i * 4);
  back.forEach((x, i) => ids.push(b.place(windows.includes(i) ? 'wall_window' : doors.includes(i) ? 'wall_door' : 'wall', { pos: [x, 0, -hd], layer: 'back' })));
  back.forEach((x, i) => { if (windows.includes(i)) b.place('window', { pos: [x, 0.9, -hd], layer: 'back' }); if (doors.includes(i)) b.place('door', { pos: [x, 0, -hd], layer: 'back' }); });
  for (let z = -hd + 2; z < hd; z += 4) { ids.push(b.place('wall', { pos: [-hw, 0, z], rot: 90, layer: 'back' })); ids.push(b.place('wall', { pos: [hw, 0, z], rot: -90, layer: 'back' })); }
  if (wallColor) for (const id of ids) if (b.get(id).asset.startsWith('wall')) b.setMaterial(id, 'plaster', { color: wallColor });
  // ceiling: painted boards at 3 m; it casts no shadow, so the sun still models the room like a skylight would
  for (let x = -hw + 2; x < hw; x += 4) for (let z = -hd + 2; z < hd; z += 4) b.place('floor_wood', { pos: [x, 3.03, z], rot: [180, 0, 0], castShadow: false, layer: 'back', material: { '*': { color: '#e9e4da', roughness: 0.85, detail: 'plaster' } } });
  return ids;
}
RECIPES.bedroom = Object.assign((b, { time } = {}) => {
  b.setLook('interior', time === 'night' ? { sun: { ...LOOKS.interior.sun, intensity: 0.5, color: '#9fb2e0' }, exposure: 1.3 } : {}); b.doc.name = b.doc.name === 'scene' ? 'bedroom' : b.doc.name;
  room(b, { windows: [1], wallColor: '#c9d6d0' });
  b.place('bed', { pos: [-0.6, 0, -2.85], layer: 'mid' }); b.place('nightstand', { pos: [-2.0, 0, -3.6], layer: 'mid' }); b.place('nightstand', { pos: [0.8, 0, -3.6], layer: 'mid' });
  b.place('desk_lamp', { pos: [-2.0, 0.55, -3.6], layer: 'mid' }); b.place('desk_lamp', { pos: [0.8, 0.55, -3.6], layer: 'mid' });
  b.place('wardrobe', { pos: [3.55, 0, -1.6], rot: -90, layer: 'mid' }); b.place('rug', { pos: [-0.6, 0, -0.6], layer: 'mid' });
  b.place('table', { pos: [2.6, 0, 1.6], rot: -90, layer: 'mid' }); b.place('chair', { pos: [1.85, 0, 1.6], rot: 90, layer: 'mid' }); b.place('computer', { pos: [2.6, 0.75, 1.6], rot: -90, layer: 'mid' });
  b.place('bookshelf', { pos: [-3.75, 0, 1.0], rot: 90, layer: 'mid' }); b.place('painting', { pos: [-0.6, 1.95, -3.92], layer: 'back' }); b.place('painting', { pos: [-3.92, 1.8, -1.6], rot: 90, scale: 0.8, layer: 'back' });
  b.place('ceiling_lamp', { pos: [0, 3.0, -1], layer: 'mid' }); b.place('plant', { pos: [-3.4, 0, -3.4], layer: 'mid' });
  b.place('crate', { pos: [3.3, 0, 3.3], rot: 20, scale: 0.7, layer: 'fore' }); b.place('plant', { pos: [-3.2, 0, 3.4], scale: 1.2, layer: 'fore' });
}, { camera: { start: 0, end: 6, type: 'dolly', from: { pos: [1.8, 1.6, 6.4], target: [-0.6, 0.9, -2.2], fov: 42 }, to: { pos: [0.9, 1.5, 4.6], target: [-0.6, 0.9, -2.4], fov: 40 } } });

RECIPES.living_room = Object.assign((b, { time } = {}) => {
  b.setLook('interior'); room(b, { windows: [0, 1], wallColor: '#e2d3bb' });
  b.place('sofa', { pos: [0, 0, -2.9], layer: 'mid' }); b.place('rug', { pos: [0, 0, -1.2], layer: 'mid' }); b.place('table', { pos: [0, 0, -1.2], scale: [0.8, 0.6, 0.8], layer: 'mid' });
  b.place('bookshelf', { pos: [-3.75, 0, -2.6], rot: 90, layer: 'mid' }); b.place('bookshelf', { pos: [-3.75, 0, -1.6], rot: 90, layer: 'mid' }); b.place('plant', { pos: [3.3, 0, -3.3], layer: 'mid' });
  b.place('desk_lamp', { pos: [0.3, 0.45, -1.2], layer: 'mid' }); b.place('painting', { pos: [0, 2.1, -3.92], scale: 1.4, layer: 'back' }); b.place('ceiling_lamp', { pos: [0, 3, -1.2] });
  b.place('chair', { pos: [2.2, 0, -0.8], rot: -110, layer: 'mid' }); b.place('plant', { pos: [-3.2, 0, 3.3], scale: 1.3, layer: 'fore' });
}, { camera: { start: 0, end: 6, type: 'pan', from: { pos: [0, 1.5, 5.5], target: [-1.5, 1.0, -2.5], fov: 40 }, to: { pos: [0, 1.5, 5.5], target: [1.2, 1.0, -2.5], fov: 40 } } });

RECIPES.office = Object.assign((b, { time } = {}) => {
  b.setLook('interior', { sky: ['#c4ccd4', '#eef1f2'], sun: { ...LOOKS.interior.sun, color: '#f2f4ff' }, grade: 'neutral' }); b.doc.name = b.doc.name === 'scene' ? 'office' : b.doc.name;
  room(b, { w: 12, d: 8, floor: 'floor_tile', windows: [0, 2], wallColor: '#d8dcd8' });
  // two rows of desks, each with chair and computer: repeated assets become instanced meshes
  for (const z of [-2.2, 0.6]) for (const x of [-3.6, -1.2, 1.2, 3.6]) {
    b.place('office_desk', { pos: [x, 0, z], layer: 'mid' }); b.place('office_chair', { pos: [x - 0.2, 0, z + 0.75], rot: 180 + ((x * 37) % 25), layer: 'mid' }); b.place('computer', { pos: [x - 0.25, 0.75, z - 0.12], layer: 'mid' });
  }
  b.row('filing_cabinet', [-4.0, 0, -3.6], [0.5, 0, 0], 4, { layer: 'back' }); b.place('water_cooler', { pos: [5.4, 0, -3.5], layer: 'back' }); b.place('bookshelf', { pos: [2.2, 0, -3.75], layer: 'back' }); b.place('bookshelf', { pos: [3.15, 0, -3.75], layer: 'back' });
  b.place('plant', { pos: [-5.5, 0, -3.4], layer: 'back' }); b.place('plant', { pos: [5.4, 0, 3.4], scale: 1.3, layer: 'fore' }); b.place('painting', { pos: [0, 2.1, -3.92], scale: 1.3, layer: 'back' });
  b.row('ceiling_lamp', [-3, 3, -0.8], [3, 0, 0], 3); b.place('crate', { pos: [-5.2, 0, 3.0], rot: 15, scale: 0.8, layer: 'fore' });
}, { camera: { start: 0, end: 6, type: 'dolly', from: { pos: [-4.5, 1.7, 6.5], target: [0, 0.9, -1], fov: 42 }, to: { pos: [-2.5, 1.6, 5.0], target: [0.5, 0.9, -1.2], fov: 40 } } });

RECIPES.bank = Object.assign((b, { time } = {}) => {
  b.setLook('interior', { sky: ['#c8bca4', '#f1e7d2'], grade: 'warm', fog: ['#d8c8a8', 0.008] }); b.doc.name = b.doc.name === 'scene' ? 'bank' : b.doc.name;
  room(b, { w: 12, d: 8, floor: 'floor_tile', windows: [0], doors: [], wallColor: '#e0d4bc' });
  b.place('safe', { pos: [3.0, 0, -3.72], layer: 'back' }); b.place('safe', { pos: [0.6, 0, -3.72], layer: 'back' });
  b.place('counter', { pos: [-2.6, 0, -1.2], layer: 'mid' }); b.place('counter', { pos: [0.5, 0, -1.2], layer: 'mid' });
  for (const x of [-3.6, -2.6, -1.6, -0.5, 0.5, 1.5]) { b.place('computer', { pos: [x, 1.1, -0.95], rot: 180, layer: 'mid' }); b.place('office_chair', { pos: [x, 0, -2.0], layer: 'mid' }); }
  b.row('filing_cabinet', [-5.2, 0, -3.6], [0.5, 0, 0], 3, { layer: 'back' }); b.place('office_desk', { pos: [4.4, 0, 0.4], rot: -90, layer: 'mid' }); b.place('office_chair', { pos: [3.7, 0, 0.4], rot: 90 });
  b.place('computer', { pos: [4.35, 0.75, 0.4], rot: -90 }); b.row('bench', [-5.4, 0, -0.4], [0, 0, 2.0], 2, { rot: 90, layer: 'mid' }); b.place('plant', { pos: [-5.4, 0, 3.3], scale: 1.4, layer: 'fore' });
  b.place('plant', { pos: [5.4, 0, 3.3], scale: 1.4, layer: 'fore' }); b.place('water_cooler', { pos: [5.4, 0, -1.6], rot: -90, layer: 'back' }); b.row('ceiling_lamp', [-4, 3, 0], [2.67, 0, 0], 4);
  b.place('painting', { pos: [-3.5, 2.1, -3.92], scale: 1.3, layer: 'back' }); b.place('rug', { pos: [-1, 0, 2], scale: [1.6, 1, 1.4], layer: 'mid' });
}, { camera: { start: 0, end: 6, type: 'dolly', from: { pos: [0, 1.6, 7.2], target: [0.5, 1.2, -2.2], fov: 42 }, to: { pos: [1.2, 1.5, 4.8], target: [1.4, 1.2, -2.6], fov: 38 } } });

RECIPES.street = Object.assign((b, { time } = {}) => {
  b.setLook(time || 'day'); b.doc.name = b.doc.name === 'scene' ? 'street' : b.doc.name;
  // the road runs along X; buildings line the far side (background), props on the near sidewalk (foreground)
  b.row('ground_paving', [-20, -0.01, -20], [40, 0, 0], 2, { layer: 'back' });
  b.row('road', [-14, 0, 0], [4, 0, 0], 8, { rot: 90, layer: 'mid' });   // rot 90: segment length along X
  b.row('sidewalk', [-14, 0, -5.25], [4, 0, 0], 8, { rot: 90, layer: 'mid' }); b.row('sidewalk', [-14, 0, 5.25], [4, 0, 0], 8, { rot: -90, layer: 'fore' });   // curb (-X local) toward the road
  b.row('building', [-14, 0, -10], [8.6, 0, 0], 4, { layer: 'back' }); b.row('building', [-9.7, 0, -19], [8.6, 0, 0], 3, { scale: [1, 1.3, 1], layer: 'back' });
  b.row('lamp_post', [-12, 0, -4.4], [8, 0, 0], 4, { rot: -90, layer: 'mid' }); b.row('lamp_post', [-8, 0, 4.4], [8, 0, 0], 3, { rot: 90, layer: 'fore' });
  b.row('tree', [-16, 0, -5.6], [8, 0, 0], 5, { layer: 'mid' }); b.place('bench', { pos: [-2, 0, -5.4], layer: 'mid' }); b.place('bench', { pos: [6, 0, -5.4], layer: 'mid' });
  b.place('trash_bin', { pos: [-0.6, 0, -5.4], layer: 'mid' }); b.place('hydrant', { pos: [2.2, 0, 4.6], layer: 'fore' }); b.place('trash_bin', { pos: [-4.4, 0, 4.7], layer: 'fore' });
  b.place('car', { pos: [10, 0, -1.8], layer: 'mid' }); b.place('car', { pos: [7, 0, 2.0], rot: 180, layer: 'mid' }); b.setMaterial(b.doc.objects.at(-1).id, 'car_paint', { color: '#2d5f8a' });
  b.row('crate', [10.5, 0, -6.2], [0.7, 0, 0.1], 3, { layer: 'mid' }); b.place('plant', { pos: [-1.0, 0.15, -6.6], scale: 1.3, layer: 'mid' });
}, { camera: { start: 0, end: 6, type: 'dolly', from: { pos: [-6, 1.8, 11], target: [0, 1.4, -2], fov: 40 }, to: { pos: [-1, 1.6, 9], target: [1, 1.4, -3], fov: 36 } } });

RECIPES.house = Object.assign((b, { time } = {}) => {
  b.setLook(time || 'morning'); b.doc.name = b.doc.name === 'scene' ? 'house' : b.doc.name;
  // 8 x 6 m cottage: front wall (window | door), back wall, gable side walls, roof on top (walls 3 m)
  b.place('ground_grass', { pos: [0, -0.01, 0], layer: 'back' });
  b.place('wall_window', { pos: [-2, 0, 3], layer: 'mid' }); b.place('wall_door', { pos: [2, 0, 3], layer: 'mid' }); b.place('window', { pos: [-2, 0.9, 3], layer: 'mid' }); b.place('door', { pos: [2, 0, 3], layer: 'mid' });
  b.place('wall', { pos: [-2, 0, -3], rot: 180 }); b.place('wall', { pos: [2, 0, -3], rot: 180 });
  b.place('wall_window', { pos: [-4, 0, 1], rot: -90 }); b.place('wall', { pos: [-4, 0, -2], rot: -90, scale: [0.5, 1, 1] }); b.place('window', { pos: [-4, 0.9, 1], rot: -90 });
  b.place('wall', { pos: [4, 0, 1], rot: 90 }); b.place('wall', { pos: [4, 0, -2], rot: 90, scale: [0.5, 1, 1] });
  b.place('roof', { pos: [0, 3, 0], rot: 90 });   // roof is 6 x 8: turned, its 8 m runs along the house
  b.row('floor_wood', [-2, 0.001, -1], [4, 0, 0], 2); b.place('floor_wood', { pos: [-2, 0.001, 1], scale: [1, 1, 0.5] }); b.place('floor_wood', { pos: [2, 0.001, 1], scale: [1, 1, 0.5] }); b.place('stairs', { pos: [2, 0, 3.9], scale: [1.2, 0.08, 0.6] });
  b.scatter('tree', 6, [-14, -14, 14, -6], { seed: 7, minGap: 4, layer: 'back' }); b.row('tree', [-9, 0, 2], [18, 0, 0], 2, { layer: 'mid' });
  b.row('sidewalk', [-6, 0, 7.4], [4, 0, 0], 4, { rot: 90, scale: [0.6, 0.4, 1], layer: 'fore' }); b.place('bench', { pos: [-5.5, 0, 5], rot: 30, layer: 'fore' });
  b.place('plant', { pos: [3.2, 0, 3.7], layer: 'mid' }); b.place('plant', { pos: [0.8, 0, 3.7], layer: 'mid' }); b.place('crate', { pos: [5.2, 0, 2.2], rot: 12, layer: 'mid' });
  b.place('lamp_post', { pos: [6.5, 0, 6], rot: 180, layer: 'fore' }); b.place('trash_bin', { pos: [5.4, 0, 3.4], layer: 'mid' }); b.place('treehouse', { pos: [9, 0, -4], rot: -30, layer: 'back' });
}, { camera: { start: 0, end: 6, type: 'orbit', from: { pos: [-13, 2.6, 19], target: [0, 2.4, 0], fov: 46 }, to: { pos: [8, 2.2, 21], target: [0, 2.2, 0], fov: 46 } } });
