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
  [/\b(house|home|rumah|cottage)\b/i, 'house'], [/\b(frontier|western|old town|kota tua|main street|racetrack|pacuan)\b/i, 'frontier'], [/\b(living ?room|ruang tamu|lounge)\b/i, 'living_room'],
];
const TIME_WORDS = [[/\b(rain|rainy|hujan|mendung|overcast|cloudy|berawan|gerimis)\b/i, 'overcast'], [/\b(night|malam|midnight)\b/i, 'night'], [/\b(dusk|sunset|senja|sore|evening)\b/i, 'dusk'],
  [/\b(dawn|sunrise|pagi|fajar|morning)\b/i, 'morning'], [/\b(noon|siang|midday|day)\b/i, 'day']];

export const LOOKS = {   // light, weather and atmosphere per time of day; world.js builds sky, sun, probe, haze, lens from these
  // weather: clouds (cover 0..1), cloudColor, cloudDark, wet (0..1 puddles and darkened ground), wind (leaf sway)
  // atmos: mist (drifting ground mist), height (haze falloff per metre), shafts (sun rays), dof (lens blur in px at infinity)
  day:      { sky: ['#7fb0e6', '#e6eef5'], sun: { elevation: 52, azimuth: 35, color: '#fff4e0', intensity: 3.2 }, fog: ['#c9d8e6', 0.006], exposure: 1.0, grade: 'neutral',
              weather: { clouds: 0.38 }, atmos: { mist: 0.25, height: 0.1, shafts: 0.25, dof: 2.5 } },
  morning:  { sky: ['#8fb2d8', '#f4d6b6'], sun: { elevation: 16, azimuth: 70, color: '#ffd29a', intensity: 2.8 }, fog: ['#e6d3bf', 0.01], exposure: 1.05, grade: 'warm',
              weather: { clouds: 0.45, cloudColor: '#f4e2d0' }, atmos: { mist: 0.9, height: 0.22, shafts: 0.6, dof: 3 } },
  dusk:     { sky: ['#3d4a78', '#f09458'], sun: { elevation: 7, azimuth: -60, color: '#ffa260', intensity: 2.6 }, fog: ['#b07a68', 0.011], exposure: 1.1, grade: 'warm',
              weather: { clouds: 0.55, cloudColor: '#f2a882', cloudDark: 0.45 }, atmos: { mist: 0.6, height: 0.15, shafts: 0.7, dof: 3 } },
  night:    { sky: ['#070d1c', '#1c2944'], sun: { elevation: 40, azimuth: 120, color: '#8fa6d8', intensity: 0.6 }, fog: ['#141c2e', 0.016], exposure: 1.25, grade: 'cool',
              weather: { clouds: 0.6, cloudColor: '#39425a', cloudDark: 0.3, wet: 0.85 }, atmos: { mist: 0.7, height: 0.2, shafts: 0, dof: 3 } },
  overcast: { sky: ['#8f99a4', '#cdd2d6'], sun: { elevation: 45, azimuth: 30, color: '#e8ecf0', intensity: 2.0 }, fog: ['#bfc5cb', 0.012], exposure: 1.1, grade: 'cool',
              weather: { clouds: 0.95, cloudColor: '#c9cccf', cloudDark: 0.6, wet: 0.5, wind: 1.6 }, atmos: { mist: 0.8, height: 0.15, shafts: 0, dof: 2.5 } },
  // toon: the cartoon storybook look (ink outlines, saturated warm grade, flat two-tone clouds in a deep blue sky)
  toon:     { sky: ['#2d7ad6', '#bfe2fa'], sun: { elevation: 38, azimuth: 40, color: '#fff0d4', intensity: 3.6 }, fog: ['#cfe6f6', 0.004], exposure: 1.05, grade: 'toon',
              weather: { clouds: 0.46, cloudColor: '#ffffff', toon: true }, atmos: { mist: 0.05, height: 0.2, shafts: 0.15, dof: 0.6, ink: 1 } },
  interior: { sky: ['#9fb6cc', '#efe6d6'], sun: { elevation: 34, azimuth: 25, color: '#ffe8c8', intensity: 2.6 }, fog: ['#d8cdbb', 0.004], exposure: 1.0, grade: 'warm', room: true,
              weather: { clouds: 0.3 }, atmos: { mist: 0.1, height: 0.3, shafts: 0.5, dof: 3.5 } },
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
    this.asset(asset); if (this._off) pos = pos.map((v, i) => v + this._off[i]);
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
  // build a second set somewhere else in the same scene: b.withOffset([80, 0, 0], () => b.recipe('bank', { keepLook: true }))
  withOffset(off, fn) { const prev = this._off; this._off = off; try { fn(); } finally { this._off = prev; } return this; }
  // field: many copies jittered over a rect, no spacing check (grass, flowers); seeded, random turn and size
  field(asset, count, [x0, z0, x1, z1], { seed = 1, y = 0, scaleJitter = 0.3, layer = 'mid', skip } = {}) {
    let s = seed >>> 0 || 1; const rnd = () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 >>> 0) / 4294967296); const ids = [];
    for (let i = 0; i < count; i++) { const x = x0 + (x1 - x0) * rnd(), z = z0 + (z1 - z0) * rnd(), r = rnd() * 360, k = 1 + (rnd() - 0.5) * 2 * scaleJitter;
      if (skip && skip(x, z)) continue; ids.push(this.place(asset, { pos: [x, y, z], rot: r, scale: k, layer })); }
    return ids;
  }
  row(asset, from, step, count, opts = {}) { return Array.from({ length: count }, (_, k) => this.place(asset, { ...opts, pos: from.map((v, i) => v + step[i] * k) })); }
  // scatter: seeded, keeps a minimum gap, inside [x0,z0,x1,z1]
  scatter(asset, count, [x0, z0, x1, z1], { seed = 1, minGap = 0.8, rotJitter = 180, scaleJitter = 0.15, y = 0, ...opts } = {}) {
    let s = seed >>> 0 || 1; const rnd = () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 >>> 0) / 4294967296);
    const pts = [], ids = []; for (let tries = 0; ids.length < count && tries < count * 40; tries++) {
      const p = [x0 + (x1 - x0) * rnd(), y, z0 + (z1 - z0) * rnd()]; if (pts.some(q => Math.hypot(q[0] - p[0], q[2] - p[2]) < minGap)) continue;
      pts.push(p); ids.push(this.place(asset, { ...opts, pos: p, rot: (rnd() - 0.5) * 2 * rotJitter, scale: 1 + (rnd() - 0.5) * 2 * scaleJitter })); }
    return ids;
  }
  effect(e) { (this.doc.effects ||= []).push(this._off && e.pos ? { ...e, pos: e.pos.map((v, i) => v + this._off[i]) } : e); return this; }
  // ---- look, characters, camera ----
  setLook(preset, over = {}) { if (this._keepLook) return this; this.doc.look = { ...LOOKS[preset], ...over, preset }; return this; }
  // character: a Rigby2D .rigby rig. Root motion of the animation moves it along `dir` (deg, 0 = +X), so the feet stay planted.
  addCharacter(id, rig, { anim = 'idle', pos = [0, 0, 0], dir = 0, height = 1.75, loop = true, clips, show } = {}) {   // show: [from, to] seconds it is on screen
    this.doc.characters.push({ id, rig, anim, pos: r3(pos), dir, height, loop, ...(clips ? { clips } : {}), ...(show ? { show } : {}) }); return id;
  }
  // shot: { start, end, type: 'static'|'dolly'|'pan'|'tilt'|'zoom'|'orbit'|'follow', from:{pos,target,fov}, to:{pos,target,fov}, follow, offset, ease, blend }
  //   blend: seconds of smooth move from the previous shot's camera (0 = cut)
  shot(s) { this.doc.camera.shots.push(s); return this; }
  // ---- recipes and stories ----
  // builds the set; adds the recipe's establishing shot when the scene has no shots yet
  recipe(name, opts = {}) { const r = RECIPES[name]; if (!r) throw new Error(`unknown recipe '${name}'. Known: ${Object.keys(RECIPES).join(', ')}`);
    this._keepLook = !!opts.keepLook; try { r(this, opts); } finally { this._keepLook = false; } if (!this.doc.camera.shots.length && r.camera && !this._off) this.shot(structuredClone(r.camera)); return this; }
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
  for (let x = -hw + 2; x < hw; x += 4) for (let z = -hd + 2; z < hd; z += 4) b.place('floor_wood', { pos: [x, 3.03, z], rot: [180, 0, 0], castShadow: false, layer: 'back', material: { '*': { color: '#ece8e0', roughness: 0.9, texture: 'none' } } });   // plain painted ceiling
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
  b.place('curtains', { pos: [2, 0, -3.92], layer: 'back' }); b.place('wall_shelf', { pos: [-3.92, 1.55, -1.0], rot: 90, layer: 'back' }); b.place('wall_clock', { pos: [2.6, 2.45, -3.92], layer: 'back' });
  b.place('crate', { pos: [3.3, 0, 3.3], rot: 20, scale: 0.7, layer: 'fore' }); b.place('plant', { pos: [-3.2, 0, 3.4], scale: 1.2, layer: 'fore' });
}, { camera: { start: 0, end: 6, type: 'dolly', from: { pos: [1.8, 1.6, 6.4], target: [-0.6, 0.9, -2.2], fov: 42 }, to: { pos: [0.9, 1.5, 4.6], target: [-0.6, 0.9, -2.4], fov: 40 } } });

RECIPES.living_room = Object.assign((b, { time } = {}) => {
  b.setLook('interior'); room(b, { windows: [0, 1], wallColor: '#e2d3bb' });
  b.place('sofa', { pos: [0, 0, -2.9], layer: 'mid' }); b.place('rug', { pos: [0, 0, -1.2], layer: 'mid' }); b.place('table', { pos: [0, 0, -1.2], scale: [0.8, 0.6, 0.8], layer: 'mid' });
  b.place('bookshelf', { pos: [-3.75, 0, -2.6], rot: 90, layer: 'mid' }); b.place('bookshelf', { pos: [-3.75, 0, -1.6], rot: 90, layer: 'mid' }); b.place('plant', { pos: [3.3, 0, -3.3], layer: 'mid' });
  b.place('desk_lamp', { pos: [0.3, 0.45, -1.2], layer: 'mid' }); b.place('painting', { pos: [0, 2.1, -3.92], scale: 1.4, layer: 'back' }); b.place('ceiling_lamp', { pos: [0, 3, -1.2] });
  b.place('chair', { pos: [2.2, 0, -0.8], rot: -110, layer: 'mid' }); b.place('plant', { pos: [-3.2, 0, 3.3], scale: 1.3, layer: 'fore' });
  b.place('curtains', { pos: [-2, 0, -3.92], layer: 'back' }); b.place('curtains', { pos: [2, 0, -3.92], layer: 'back' }); b.place('wall_shelf', { pos: [3.92, 1.5, -1.5], rot: -90, layer: 'back' });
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
  b.place('wall_clock', { pos: [-2, 2.45, -3.92], layer: 'back' }); b.place('wall_shelf', { pos: [5.92, 1.6, 0.5], rot: -90, layer: 'back' }); b.row('curtains', [-4, 0, -3.92], [8, 0, 0], 2, { layer: 'back' });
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
  b.row('stanchion', [-1.4, 0, 1.5], [1.75, 0, 0], 2, { layer: 'mid' }); b.place('wall_clock', { pos: [1.8, 2.55, -3.92], scale: 1.4, layer: 'back' }); b.place('curtains', { pos: [-4, 0, -3.92], layer: 'back' });
}, { camera: { start: 0, end: 6, type: 'dolly', from: { pos: [0, 1.6, 7.2], target: [0.5, 1.2, -2.2], fov: 42 }, to: { pos: [1.2, 1.5, 4.8], target: [1.4, 1.2, -2.6], fov: 38 } } });

RECIPES.street = Object.assign((b, { time } = {}) => {
  b.setLook(time || 'day'); b.doc.name = b.doc.name === 'scene' ? 'street' : b.doc.name;
  // a street canyon: road along X, apartment blocks with shops on both sides, sidewalks with trees, lamps and clutter
  b.row('ground_paving', [-20, -0.01, -20], [40, 0, 0], 2, { layer: 'back' }); b.row('ground_paving', [-20, -0.01, 20], [40, 0, 0], 2, { layer: 'back' });
  b.row('road', [-18, 0, 0], [4, 0, 0], 10, { rot: 90, layer: 'mid' });   // rot 90: segment length along X
  b.row('sidewalk', [-18, 0, -5.25], [4, 0, 0], 10, { rot: 90, layer: 'mid' }); b.row('sidewalk', [-18, 0, 5.25], [4, 0, 0], 10, { rot: -90, layer: 'fore' });   // curb toward the road
  b.row('apartment', [-16.8, 0, -10.5], [8.4, 0, 0], 5, { layer: 'back' }); b.row('apartment', [-12.6, 0, 10.5], [8.4, 0, 0], 4, { rot: 180, layer: 'back' });
  b.row('building', [-13, 0, -24], [9, 0, 0], 4, { scale: [1, 1.6, 1], layer: 'back' });   // taller blocks behind, for the skyline
  b.place('apartment', { pos: [27, 0, -3], rot: -90, layer: 'back' }); b.place('building', { pos: [27, 0, 5.5], rot: -90, scale: [1, 1.4, 1], layer: 'back' });   // the far end closes the vista
  b.place('building', { pos: [-27, 0, 0], rot: 90, scale: [1, 1.2, 1], layer: 'back' });
  b.row('lamp_post', [-14, 0, -4.4], [8, 0, 0], 5, { rot: -90, layer: 'mid' }); b.row('lamp_post', [-10, 0, 4.4], [8, 0, 0], 4, { rot: 90, layer: 'fore' });
  b.row('tree_oak', [-18, 0, -5.7], [8, 0, 0], 5, { layer: 'mid' }); b.row('tree_oak', [-14, 0, 5.7], [8, 0, 0], 4, { rot: 140, layer: 'fore' });
  b.row('bollard', [-3.0, 0.15, -4.35], [1.1, 0, 0], 4, { layer: 'mid' }); b.place('bench', { pos: [-6, 0.15, -6.1], layer: 'mid' }); b.place('bench', { pos: [6, 0.15, -6.1], layer: 'mid' });
  b.place('trash_bin', { pos: [-4.6, 0.15, -6.2], layer: 'mid' }); b.place('mailbox', { pos: [3.4, 0.15, -6.1], layer: 'mid' }); b.place('street_sign', { pos: [9.6, 0.15, -4.5], layer: 'mid' });
  b.place('hydrant', { pos: [1.2, 0.15, 4.6], layer: 'fore' }); b.place('trash_bin', { pos: [-6.4, 0.15, 4.7], layer: 'fore' }); b.place('bush', { pos: [-10.6, 0.15, 6.2], layer: 'fore' });
  b.place('manhole', { pos: [-1.5, 0, 1.6], layer: 'mid' }); b.place('manhole', { pos: [9, 0, -1.2], layer: 'mid' });
  b.place('car', { pos: [2.5, 0, -3.0], layer: 'mid' }); b.place('car', { pos: [-9, 0, 3.0], rot: 180, layer: 'mid' }); b.setMaterial(b.doc.objects.at(-1).id, 'car_paint', { color: '#2d5f8a' });
  b.place('car', { pos: [13, 0, -3.0], layer: 'back' }); b.setMaterial(b.doc.objects.at(-1).id, 'car_paint', { color: '#d8c9a0' });
  b.row('crate', [10.5, 0.15, -6.3], [0.7, 0, 0.1], 3, { layer: 'mid' }); b.place('plant', { pos: [-1.0, 0.15, -6.3], scale: 1.3, layer: 'mid' }); b.place('plant', { pos: [1.4, 0.15, -6.3], scale: 1.3, layer: 'mid' });
  if (time === 'night') b.effect({ type: 'flicker', pos: [2, 4, 4.4], seed: 3 });
}, { camera: { start: 0, end: 6, type: 'dolly', from: { pos: [-15, 1.6, 1.4], target: [6, 3.4, -0.6], fov: 46 }, to: { pos: [-11.5, 1.55, 1.0], target: [7, 3.2, -0.9], fov: 44 } } });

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
  b.scatter('tree_oak', 7, [-16, -16, 16, -7], { seed: 7, minGap: 4, layer: 'back' }); b.row('tree_oak', [-9, 0, 2], [18, 0, 0], 2, { layer: 'mid' });
  b.row('fence', [-6.5, 0, 6.2], [3, 0, 0], 3, { layer: 'fore' }); b.row('fence', [3.5, 0, 6.2], [3, 0, 0], 2, { layer: 'fore' }); b.place('mailbox', { pos: [1.4, 0, 6.6], layer: 'fore' });
  b.row('bush', [-3.4, 0, 3.8], [1.3, 0, 0], 3, { layer: 'mid' }); b.place('bush', { pos: [3.6, 0, 3.8], layer: 'mid' }); b.row('sidewalk', [2, 0.005, 4.6], [0, 0, 1.6], 1, { scale: [0.5, 0.2, 0.45] });
  b.row('sidewalk', [-6, 0, 7.4], [4, 0, 0], 4, { rot: 90, scale: [0.6, 0.4, 1], layer: 'fore' }); b.place('bench', { pos: [-5.5, 0, 5], rot: 30, layer: 'fore' });
  b.place('plant', { pos: [3.2, 0, 3.7], layer: 'mid' }); b.place('plant', { pos: [0.8, 0, 3.7], layer: 'mid' }); b.place('crate', { pos: [5.2, 0, 2.2], rot: 12, layer: 'mid' });
  b.place('lamp_post', { pos: [6.5, 0, 6], rot: 180, layer: 'fore' }); b.place('trash_bin', { pos: [5.4, 0, 3.4], layer: 'mid' }); b.place('treehouse', { pos: [9, 0, -4], rot: -30, layer: 'back' });
}, { camera: { start: 0, end: 6, type: 'orbit', from: { pos: [-13, 2.6, 19], target: [0, 2.4, 0], fov: 46 }, to: { pos: [8, 2.2, 21], target: [0, 2.2, 0], fov: 46 } } });

RECIPES.frontier = Object.assign((b, { time } = {}) => {
  b.setLook(time || 'toon'); b.doc.name = b.doc.name === 'scene' ? 'frontier' : b.doc.name;
  // an old main street: dirt road along X, raised boardwalks, false-front stores both sides, poles and wires, bunting across
  for (const z of [-40, 0, 40]) b.row('ground_grass', [-40, -0.02, z], [40, 0, 0], 3, { layer: 'back', material: { grass: { color: '#4a8a2c' } } });   // meadow green (the toon grade lifts it)
  b.row('dirt_road', [-26, 0, 0], [4, 0, 0], 14, { rot: 90, layer: 'mid' });
  b.row('boardwalk', [-26, 0, -6.3], [4, 0, 0], 14, { layer: 'mid' }); b.row('boardwalk', [-26, 0, 6.3], [4, 0, 0], 14, { rot: 180, layer: 'fore' });
  const far = ['store_general', 'store_barber', 'store_hotel', 'store_feed', 'store_post', 'store_barber', 'store_general'], near = ['store_post', 'store_feed', 'store_hotel', 'store_general', 'store_barber', 'store_feed'];
  far.forEach((a, i) => b.place(a, { pos: [-21.6 + i * 7.2, 0.3, -11.6], layer: 'back' })); near.forEach((a, i) => b.place(a, { pos: [-18 + i * 7.2, 0.3, 11.6], rot: 180, layer: 'back' }));
  b.place('store_hotel', { pos: [30, 0.3, 0], rot: -90, scale: [1.3, 1.2, 1], layer: 'back' });   // closes the street's far end
  b.row('utility_pole', [-25, 0, -5.15], [10, 0, 0], 6, { layer: 'mid' }); b.row('wire_span', [-20, 0, -5.15], [10, 0, 0], 5, { layer: 'mid' });
  b.place('bunting', { pos: [-4, 6.4, 0], rot: 90, scale: [1.45, 1, 1], layer: 'mid' }); b.place('bunting', { pos: [9, 6.2, 0], rot: 90, scale: [1.45, 1, 1], layer: 'mid' }); b.place('bunting', { pos: [-17, 6.3, 0], rot: 90, scale: [1.45, 1, 1], layer: 'mid' });
  b.place('wagon', { pos: [5, 0, -2.6], rot: 8, layer: 'mid' }); b.row('hitching_post', [-12, 0, -4.4], [9, 0, 0], 3, { layer: 'mid' }); b.row('hitching_post', [-6, 0, 4.4], [12, 0, 0], 2, { layer: 'fore' });
  b.scatter('barrel', 6, [-22, -7.4, 22, -6.9], { seed: 4, minGap: 2.5, rotJitter: 180, scaleJitter: 0.08, y: 0.3, layer: 'mid' });
  b.scatter('crate', 5, [-22, 6.9, 22, 7.4], { seed: 9, minGap: 3, y: 0.3, layer: 'fore' }); b.scatter('paper_litter', 5, [-20, -7, 20, 7], { seed: 3, minGap: 6, rotJitter: 180, scaleJitter: 0, y: 0.31, layer: 'mid' });
  // meadows behind the stores and at both street ends: grass tufts and flower clumps (instanced), round trees and poplars
  const street = (x, z) => Math.abs(z) < 16 && Math.abs(x) < 27;   // keep the street block clear
  b.field('grass_tuft', 2600, [-46, -40, 46, 40], { seed: 21, skip: street, layer: 'back' }); b.field('flowers', 420, [-46, -40, 46, 40], { seed: 22, skip: street, layer: 'back' });
  b.field('grass_tuft', 2200, [-48, -14, -27.5, 14], { seed: 25, scaleJitter: 0.35, layer: 'fore' }); b.field('flowers', 260, [-48, -14, -27.5, 14], { seed: 26, layer: 'fore' });   // dense meadow at the street's open end
  b.field('grass_tuft', 260, [-26, -9.2, 26, -7.9], { seed: 23, scaleJitter: 0.2, y: 0, layer: 'mid' }); b.field('grass_tuft', 260, [-26, 7.9, 26, 9.2], { seed: 24, scaleJitter: 0.2, layer: 'fore' });
  b.row('tree_round', [-32, 0, -21], [9.5, 0, 0], 7, { layer: 'back' }); b.row('poplar', [-27, 0, -27], [6.5, 0, 0], 9, { layer: 'back' });
  b.row('tree_round', [-28, 0, 22], [11, 0, 0], 6, { rot: 70, layer: 'back' }); b.place('tree_round', { pos: [-37.5, 0, -3.2], rot: 40, layer: 'fore' }); b.place('tree_round', { pos: [-32, 0, 13], rot: 200, scale: 0.9, layer: 'mid' }); b.place('poplar', { pos: [-38, 0, -18] });   // frame the street's open end b.row('poplar', [32, 0, -12], [0, 0, 5], 5, { layer: 'back' });
  b.row('bush', [-23, 0.3, -7.9], [8.5, 0, 0], 6, { scale: 0.6, layer: 'mid' }); b.place('mailbox', { pos: [11, 0.3, -7.0], layer: 'mid' }); b.place('street_sign', { pos: [-14, 0.3, -5.3], layer: 'mid' });
}, { camera: { start: 0, end: 6, type: 'dolly', from: { pos: [-20, 2.4, 3.0], target: [4, 2.8, -3.0], fov: 44 }, to: { pos: [-15, 2.1, 2.4], target: [6, 2.6, -3.4], fov: 40 }, sway: 1.5 } });
