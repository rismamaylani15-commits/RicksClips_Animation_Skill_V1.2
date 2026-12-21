// =====================================================================================================================
// RIGBY2D CHARACTER MOTION (CB 2026-12-13: "buat ulang karakter menggunakan rigby2d ... karakter tetap sama ... agar gerakannya halus").
// Every cast member gets a Rigby2D skeleton (bones, IK, physics constraints, animation clips with bezier curves) built from
// its own proportions. The film plays those clips with Rigby2D's runtime (AnimationState crossfades, physics follow-through);
// the bone poses drive the SAME vector puppet (char2d / castkit draw it), so the look is unchanged and only the motion is new:
//   head and body move naturally (breath, weight shift, bob, counter-rotation, the head lags and settles),
//   arms and legs swing and overlap instead of snapping (walk cycle with planted feet, arm swing, follow-through),
//   walk / point / look / react / talk clips start on the film's own events (moving, a pointing pose, a turn, a face
//   change, speech), crossfade into each other, and the squash, lean and bob read on the card.
// film.json "rigby": false switches it off; "rigby": { "walk_speed": 1.2, "amount": 1 } tunes it; cast.<who>.rigby: false = one character off.
// window.rigbyExport(who) / node render.mjs <film.json> --rigby-export -> out/rigby/<who>.json: the skeleton + clips as Rigby2D
// skeleton JSON 4.2, which opens in the Rigby2D editor (File > Open) for hand tuning; a tuned file in <film>/rigby/<who>.json is used instead.
// Rigby2D runtime: github.com/jaisurya-dev-art/rigby2d src/core (MIT OR Apache-2.0), bundled below this part of the file.
// =====================================================================================================================
// FILE LAYOUT: this one file = the Rigby2D runtime (src/core of rigby2d, MIT OR Apache-2.0, bundled with esbuild, only the parts used) + the kit's
// part (rigSkeleton, makeRigby: body clips, gait phase, life clips AND the face rig) at the END of the file. Edit that part directly; no rebuild needed.
// ../../home/claude/rg/x/rigby2d-develop/src/core/curve.js
var LINEAR = "linear";
var STEPPED = "stepped";
var EASE_IN_OUT = Object.freeze({ bezier: Object.freeze([0.42, 0, 0.58, 1]) });
var EASE_IN = Object.freeze({ bezier: Object.freeze([0.42, 0, 1, 1]) });
var EASE_OUT = Object.freeze({ bezier: Object.freeze([0, 0, 0.58, 1]) });
var isObject = (c) => c !== null && typeof c === "object";
var isQuad = (b) => Array.isArray(b) && b.length === 4;
function cloneCurve(c) {
  if (c === STEPPED) return STEPPED;
  let out = LINEAR;
  if (isObject(c) && isQuad(c.bezier)) out = { bezier: c.bezier.map(Number) };
  else if (isObject(c) && Array.isArray(c.beziers) && c.beziers.length && c.beziers.every(isQuad)) out = { beziers: c.beziers.map((b) => b.map(Number)) };
  if (out !== LINEAR && isObject(c.src)) out.src = JSON.parse(JSON.stringify(c.src));
  return out;
}
function bezierFor(curve, component = 0) {
  if (!isObject(curve)) return null;
  if (isQuad(curve.bezier)) return curve.bezier;
  if (Array.isArray(curve.beziers)) return curve.beziers[component] ?? curve.beziers[0] ?? null;
  return null;
}
var clamp01 = (t) => Math.min(1, Math.max(0, t));
function ease(curve, t, component = 0) {
  t = clamp01(t);
  if (curve === STEPPED) return 0;
  const b = bezierFor(curve, component);
  return b ? bezierYForX(b[0], b[1], b[2], b[3], t) : t;
}
function cubic(p1, p2, t) {
  const u = 1 - t;
  return 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t;
}
function cubicDerivative(p1, p2, t) {
  const u = 1 - t;
  return 3 * u * u * p1 + 6 * u * t * (p2 - p1) + 3 * t * t * (1 - p2);
}
function bezierYForX(x1, y1, x2, y2, x) {
  x1 = clamp01(x1);
  x2 = clamp01(x2);
  let t = x;
  for (let i = 0; i < 8; i++) {
    const err = cubic(x1, x2, t) - x;
    if (Math.abs(err) < 1e-5) return cubic(y1, y2, t);
    const d = cubicDerivative(x1, x2, t);
    if (Math.abs(d) < 1e-6) break;
    t = clamp01(t - err / d);
  }
  let lo = 0;
  let hi = 1;
  t = x;
  for (let i = 0; i < 30; i++) {
    const v = cubic(x1, x2, t);
    if (Math.abs(v - x) < 1e-5) break;
    if (v < x) lo = t;
    else hi = t;
    t = (lo + hi) * 0.5;
  }
  return cubic(y1, y2, t);
}

// ../../home/claude/rg/x/rigby2d-develop/src/core/math.js
var DEG = Math.PI / 180;
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function transform(x = 0, y = 0, rotation = 0) {
  return { x, y, rotation, scale_x: 1, scale_y: 1, shear_x: 0, shear_y: 0 };
}
function identityTransform() {
  return transform();
}
function copyTransform(src, dst) {
  dst.x = src.x;
  dst.y = src.y;
  dst.rotation = src.rotation;
  dst.scale_x = src.scale_x;
  dst.scale_y = src.scale_y;
  dst.shear_x = src.shear_x ?? 0;
  dst.shear_y = src.shear_y ?? 0;
  return dst;
}
function cloneTransform(t) {
  return {
    x: t.x,
    y: t.y,
    rotation: t.rotation,
    scale_x: t.scale_x,
    scale_y: t.scale_y,
    shear_x: t.shear_x ?? 0,
    shear_y: t.shear_y ?? 0
  };
}
function toAffine(t, out = new Affine()) {
  const rx = (t.rotation + (t.shear_x ?? 0)) * DEG;
  const ry = (t.rotation + 90 + (t.shear_y ?? 0)) * DEG;
  return out.set(
    Math.cos(rx) * t.scale_x,
    Math.sin(rx) * t.scale_x,
    Math.cos(ry) * t.scale_y,
    Math.sin(ry) * t.scale_y,
    t.x,
    t.y
  );
}
function wrapDegrees(d) {
  d = ((d + 180) % 360 + 360) % 360 - 180;
  return d === -180 ? 180 : d;
}
function turnDegrees(d) {
  d = wrapDegrees(d);
  return d < -180 + 1e-9 || d > 180 - 1e-9 ? 180 : d;
}
var Affine = class _Affine {
  constructor(a = 1, b = 0, c = 0, d = 1, tx = 0, ty = 0) {
    this.a = a;
    this.b = b;
    this.c = c;
    this.d = d;
    this.tx = tx;
    this.ty = ty;
  }
  static identity() {
    return new _Affine();
  }
  clone() {
    return new _Affine(this.a, this.b, this.c, this.d, this.tx, this.ty);
  }
  set(a, b, c, d, tx, ty) {
    this.a = a;
    this.b = b;
    this.c = c;
    this.d = d;
    this.tx = tx;
    this.ty = ty;
    return this;
  }
  /** Writes `l * r` into `out` (which may be `l` or `r`) and returns it. */
  static multiply(l, r, out) {
    return out.set(
      l.a * r.a + l.c * r.b,
      l.b * r.a + l.d * r.b,
      l.a * r.c + l.c * r.d,
      l.b * r.c + l.d * r.d,
      l.a * r.tx + l.c * r.ty + l.tx,
      l.b * r.tx + l.d * r.ty + l.ty
    );
  }
  /** `this * rhs`: applies `rhs` first, then `this`. */
  mul(r) {
    return new _Affine(
      this.a * r.a + this.c * r.b,
      this.b * r.a + this.d * r.b,
      this.a * r.c + this.c * r.d,
      this.b * r.c + this.d * r.d,
      this.a * r.tx + this.c * r.ty + this.tx,
      this.b * r.tx + this.d * r.ty + this.ty
    );
  }
  determinant() {
    return this.a * this.d - this.b * this.c;
  }
  inverse() {
    const det = this.determinant();
    if (Math.abs(det) < 1e-12) return new _Affine();
    const inv = 1 / det;
    const a = this.d * inv;
    const b = -this.b * inv;
    const c = -this.c * inv;
    const d = this.a * inv;
    return new _Affine(a, b, c, d, -(a * this.tx + c * this.ty), -(b * this.tx + d * this.ty));
  }
  apply(p) {
    return [this.a * p[0] + this.c * p[1] + this.tx, this.b * p[0] + this.d * p[1] + this.ty];
  }
  /** Applies only the linear part (no translation), for direction vectors. */
  applyVector(v) {
    return [this.a * v[0] + this.c * v[1], this.b * v[0] + this.d * v[1]];
  }
  /** World rotation of the X axis, in degrees. */
  rotation() {
    return Math.atan2(this.b, this.a) / DEG;
  }
  /**
   * Decomposes into translation, rotation, scale and Y shear (shear_x is always 0). Reflection is
   * expressed as a negative Y scale.
   */
  decompose() {
    const scale_x = Math.hypot(this.a, this.b);
    if (scale_x < 1e-12) return { x: this.tx, y: this.ty, rotation: 0, scale_x: 0, scale_y: 0, shear_x: 0, shear_y: 0 };
    const rotation = this.rotation();
    const det = this.determinant();
    const scale_y = Math.hypot(this.c, this.d) * (det < 0 ? -1 : 1);
    const yAngle = scale_y === 0 ? rotation + 90 : Math.atan2(this.d / scale_y, this.c / scale_y) / DEG;
    const shear_y = wrapDegrees(yAngle - rotation - 90);
    return { x: this.tx, y: this.ty, rotation, scale_x, scale_y, shear_x: 0, shear_y: Math.abs(shear_y) < 1e-9 ? 0 : shear_y };
  }
};

// ../../home/claude/rg/x/rigby2d-develop/src/core/animation.js
var CHANNELS = ["rotate", "translate", "scale", "shear"];
var SPLIT_CHANNELS = ["translateX", "translateY", "scaleX", "scaleY", "shearX", "shearY"];
var BONE_CHANNELS = [...CHANNELS, ...SPLIT_CHANNELS, "inherit"];
var SLOT_CHANNELS = ["attachment", "color", "rgb", "alpha", "rgba2", "rgb2"];
function makeKey(time, value, curve = LINEAR) {
  return { time, value, curve };
}
function copyValue(v) {
  return Array.isArray(v) ? v.slice() : v;
}
function interpolate(a, b, t, curve) {
  if (typeof a === "number") return lerp(a, b, ease(curve, t, 0));
  if (Array.isArray(a)) return a.map((v, i) => lerp(v, b[i], ease(curve, t, i)));
  return a;
}
function sample(keys2, time) {
  if (!keys2 || keys2.length === 0 || time < keys2[0].time) return void 0;
  const next = partitionPoint(keys2, (k) => k.time <= time);
  if (next >= keys2.length) return copyValue(keys2[keys2.length - 1].value);
  const a = keys2[next - 1];
  const b = keys2[next];
  const span = b.time - a.time;
  const t = span > 0 ? (time - a.time) / span : 1;
  return interpolate(a.value, b.value, t, a.curve);
}
var componentOf = (k, c) => Array.isArray(k.value) ? k.value[c] : k.value;
function sampleComponent(keys2, time, c = 0, rest2 = 0) {
  if (time < keys2[0].time) return rest2;
  const next = partitionPoint(keys2, (k) => k.time <= time);
  if (next >= keys2.length) return componentOf(keys2[keys2.length - 1], c);
  const a = keys2[next - 1];
  const b = keys2[next];
  const span = b.time - a.time;
  const va = componentOf(a, c);
  return va + (componentOf(b, c) - va) * ease(a.curve, span > 0 ? (time - a.time) / span : 1, c);
}
function beforeFirstKey(keys2, time) {
  return !!keys2 && keys2.length > 0 && time < keys2[0].time;
}
function keyIndexAt(keys2, time) {
  return partitionPoint(keys2, (k) => k.time <= time) - 1;
}
function partitionPoint(keys2, pred) {
  let lo = 0;
  let hi = keys2.length;
  while (lo < hi) {
    const mid = lo + hi >> 1;
    if (pred(keys2[mid])) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
function emptyBoneTimeline(bone) {
  const tl = { bone };
  for (const ch of BONE_CHANNELS) tl[ch] = [];
  return tl;
}
function emptySlotTimeline(slot) {
  const tl = { slot };
  for (const ch of SLOT_CHANNELS) tl[ch] = [];
  return tl;
}
var Animation = class {
  constructor(name = "", duration = 0) {
    this.name = name;
    this.duration = duration;
    this.bones = [];
    this.slots = [];
    this.deform = [];
    this.drawOrder = [];
    this.events = [];
    this.ik = [];
    this.extra = {};
    this.markers = [];
  }
  boneTimeline(bone) {
    return this.bones.find((t) => t.bone === bone);
  }
  boneTimelineMut(bone) {
    let tl = this.boneTimeline(bone);
    if (!tl) {
      tl = emptyBoneTimeline(bone);
      this.bones.push(tl);
    }
    return tl;
  }
  slotTimeline(slot) {
    return this.slots.find((t) => t.slot === slot);
  }
  slotTimelineMut(slot) {
    let tl = this.slotTimeline(slot);
    if (!tl) {
      tl = emptySlotTimeline(slot);
      this.slots.push(tl);
    }
    return tl;
  }
  /** Drops empty timelines. */
  prune() {
    this.bones = this.bones.filter((t) => BONE_CHANNELS.some((ch) => t[ch].length));
    this.slots = this.slots.filter((t) => SLOT_CHANNELS.some((ch) => t[ch].length));
    this.deform = this.deform.filter((t) => t.keys.length);
    this.ik = this.ik.filter((t) => t.keys.length);
  }
  /** Time of the last key, useful to suggest a duration. */
  lastKeyTime() {
    let max = 0;
    const scan = (keys2) => {
      for (const k of keys2) max = Math.max(max, k.time);
    };
    for (const t of this.bones) for (const ch of BONE_CHANNELS) scan(t[ch]);
    for (const t of this.slots) for (const ch of SLOT_CHANNELS) scan(t[ch]);
    for (const t of this.deform) scan(t.keys);
    for (const t of this.ik) scan(t.keys);
    scan(this.drawOrder);
    scan(this.events);
    return max;
  }
};

// ../../home/claude/rg/x/rigby2d-develop/src/core/filmfx.js
var EFFECT_DEFAULTS = Object.freeze({
  shadow: Object.freeze({ x: 12, y: -12, softness: 10, color: Object.freeze([0, 0, 0, 0.45]) }),
  shading: Object.freeze({ width: 24, shade: Object.freeze([0.05, 0.1, 0.25, 0.45]), light: Object.freeze([1, 0.92, 0.75, 0.35]) }),
  glow: Object.freeze({ radius: 24, color: Object.freeze([1, 0.8, 0.45, 1]), strength: 0.8 }),
  blur: Object.freeze({ radius: 6 }),
  grade: Object.freeze({ brightness: 0, contrast: 0, saturation: 0, hue: 0, tint: Object.freeze([1, 1, 1, 0]) })
});
var EFFECTS = Object.keys(EFFECT_DEFAULTS);
var EMITTER_DEFAULTS = Object.freeze({
  name: "particles",
  bone: null,
  slot: null,
  image: null,
  enabled: true,
  seed: 1,
  shape: "line",
  // point | line | box
  x: 0,
  // emitter position in the bone's space
  y: 0,
  width: 1600,
  height: 0,
  rate: 40,
  // per second
  max: 600,
  warmup: 6,
  // seconds simulated before frame 0, so the effect starts in full flow
  life: Object.freeze([6, 9]),
  // seconds
  angle: -90,
  // emission direction in degrees, in the emitter bone's space (−90 = down)
  spread: 20,
  speed: Object.freeze([40, 90]),
  // units per second
  gravity: -20,
  // units per second², world y (negative falls)
  wind: 15,
  // units per second², world x
  drag: 0.2,
  turbulence: 25,
  // sideways wander, units per second
  size: Object.freeze([6, 14]),
  // world units at birth
  grow: 1,
  // size at death relative to birth
  spin: Object.freeze([-90, 90]),
  // degrees per second
  color: Object.freeze([1, 1, 1, 0.9]),
  colorEnd: null,
  // null = same as color
  fadeIn: 0.1,
  // fraction of life
  fadeOut: 0.25,
  blend: "normal"
});
var num = (v, def, min = -Infinity, max = Infinity) => typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : def;
var rgba = (c, def) => Array.isArray(c) && c.length === 4 && c.every((v) => typeof v === "number" && Number.isFinite(v)) ? c.map((v) => Math.min(1, Math.max(0, v))) : def ? def.slice() : null;
var range = (r, def, min = -Infinity) => Array.isArray(r) && r.length === 2 && r.every((v) => typeof v === "number" && Number.isFinite(v)) ? [Math.max(min, Math.min(r[0], r[1])), Math.max(min, Math.max(r[0], r[1]))] : def.slice();
var str = (v, def) => typeof v === "string" && v ? v : def;
var plain = (o) => o && typeof o === "object" && !Array.isArray(o);
function readEffect(kind, o) {
  if (!plain(o)) return null;
  const d = EFFECT_DEFAULTS[kind];
  switch (kind) {
    case "shadow":
      return { x: num(o.x, d.x), y: num(o.y, d.y), softness: num(o.softness, d.softness, 0, 500), color: rgba(o.color, d.color) };
    case "shading":
      return { width: num(o.width, d.width, 0, 500), shade: rgba(o.shade, d.shade), light: rgba(o.light, d.light) };
    case "glow":
      return { radius: num(o.radius, d.radius, 0, 500), color: rgba(o.color, d.color), strength: num(o.strength, d.strength, 0, 10) };
    case "blur":
      return { radius: num(o.radius, d.radius, 0, 500) };
    case "grade":
      return {
        brightness: num(o.brightness, d.brightness, -1, 1),
        contrast: num(o.contrast, d.contrast, -1, 1),
        saturation: num(o.saturation, d.saturation, -1, 1),
        hue: num(o.hue, d.hue, -180, 180),
        tint: rgba(o.tint, d.tint)
      };
    default:
      return null;
  }
}
function readLayer(o) {
  if (!plain(o) || !plain(o.target)) return null;
  const target = typeof o.target.bone === "string" ? { bone: o.target.bone } : typeof o.target.slot === "string" ? { slot: o.target.slot } : null;
  if (!target) return null;
  const layer = { target, enabled: o.enabled !== false, depth: num(o.depth, 0, -1e6, 1e6) };
  for (const kind of EFFECTS) layer[kind] = readEffect(kind, o[kind]);
  return layer;
}
function readEmitter(o) {
  if (!plain(o)) return null;
  const d = EMITTER_DEFAULTS;
  return {
    name: str(o.name, d.name),
    bone: str(o.bone, null),
    slot: str(o.slot, null),
    image: str(o.image, null),
    enabled: o.enabled !== false,
    seed: Math.round(num(o.seed, d.seed, 0, 2 ** 31)),
    shape: ["point", "line", "box"].includes(o.shape) ? o.shape : d.shape,
    x: num(o.x, d.x, -1e6, 1e6),
    y: num(o.y, d.y, -1e6, 1e6),
    width: num(o.width, d.width, 0, 1e6),
    height: num(o.height, d.height, 0, 1e6),
    rate: num(o.rate, d.rate, 0, 1e4),
    max: Math.round(num(o.max, d.max, 1, 2e4)),
    warmup: num(o.warmup, d.warmup, 0, 120),
    life: range(o.life, d.life, 0.01),
    angle: num(o.angle, d.angle),
    spread: num(o.spread, d.spread, 0, 360),
    speed: range(o.speed, d.speed),
    gravity: num(o.gravity, d.gravity),
    wind: num(o.wind, d.wind),
    drag: num(o.drag, d.drag, 0, 50),
    turbulence: num(o.turbulence, d.turbulence, 0, 1e5),
    size: range(o.size, d.size, 0),
    grow: num(o.grow, d.grow, 0, 100),
    spin: range(o.spin, d.spin),
    color: rgba(o.color, d.color),
    colorEnd: rgba(o.colorEnd, null),
    fadeIn: num(o.fadeIn, d.fadeIn, 0, 1),
    fadeOut: num(o.fadeOut, d.fadeOut, 0, 1),
    blend: ["normal", "additive", "multiply", "screen"].includes(o.blend) ? o.blend : d.blend
  };
}
function emptyFilm() {
  return { light: { angle: 135 }, grade: null, motionBlur: null, dof: null, layers: [], emitters: [] };
}
function readFilm(o) {
  if (!plain(o)) return null;
  const film = emptyFilm();
  if (plain(o.light)) film.light = { angle: num(o.light.angle, 135) };
  film.grade = readEffect("grade", o.grade);
  if (plain(o.motionBlur)) film.motionBlur = { samples: Math.round(num(o.motionBlur.samples, 8, 2, 64)), shutter: num(o.motionBlur.shutter, 180, 1, 360) };
  if (plain(o.dof)) film.dof = { focus: num(o.dof.focus, 0, -1e6, 1e6), aperture: num(o.dof.aperture, 0.02, 0, 100) };
  film.layers = (Array.isArray(o.layers) ? o.layers : []).map(readLayer).filter(Boolean);
  film.emitters = (Array.isArray(o.emitters) ? o.emitters : []).map(readEmitter).filter(Boolean);
  return film;
}
var STEP = 1 / 60;
var DEG2 = Math.PI / 180;

// ../../home/claude/rg/x/rigby2d-develop/src/core/constraintdata.js
var LEGACY_TYPES = ["transform", "path", "physics"];
function listConstraints(sk) {
  const out = sk.ik.map((c, ik) => ({ type: "ik", name: c.name, order: c.order ?? ik, ik }));
  for (const entry of sk.extra?.constraints ?? []) out.push({ type: entry.data.type, name: entry.data.name, order: entry.index, data: entry.data, entry });
  for (const type of LEGACY_TYPES) {
    (sk.extra?.[type] ?? []).forEach((data, i) => out.push({ type, name: data.name, order: data.order ?? i, data, legacy: type }));
  }
  return out.sort((a, b) => a.order - b.order);
}
function setOrder(sk, c, order) {
  if (c.type === "ik") sk.ik[c.ik].order = order;
  else if (c.entry) c.entry.index = order;
  else c.data.order = order;
}
function normalizeOrder(sk) {
  listConstraints(sk).forEach((c, i) => setOrder(sk, c, i));
}
function removeConstraint(sk, name) {
  const c = listConstraints(sk).find((x) => x.name === name);
  if (!c) return false;
  if (c.type === "ik") {
    sk.ik.splice(c.ik, 1);
    for (const a of sk.animations) {
      a.ik = a.ik.filter((t) => t.constraint !== c.ik);
      for (const t of a.ik) if (t.constraint > c.ik) t.constraint--;
    }
    for (const skin of sk.skins) skin.ik = skin.ik.filter((i) => i !== c.ik).map((i) => i > c.ik ? i - 1 : i);
  } else {
    if (c.entry) sk.extra.constraints.splice(sk.extra.constraints.indexOf(c.entry), 1);
    else sk.extra[c.legacy].splice(sk.extra[c.legacy].indexOf(c.data), 1);
    for (const a of sk.animations) if (a.extra?.[c.type]) delete a.extra[c.type][name];
    for (const skin of sk.skins) for (const key of ["constraints", ...LEGACY_TYPES]) removeName(skin.extra?.[key], name);
  }
  normalizeOrder(sk);
  return true;
}
function removeName(list, name) {
  if (!Array.isArray(list)) return;
  const i = list.indexOf(name);
  if (i >= 0) list.splice(i, 1);
}
function rawConstraints(sk) {
  return listConstraints(sk).filter((c) => c.type !== "ik").map((c) => ({ ...c, path: c.type === "path" }));
}
function pruneConstraints(sk) {
  const bones = new Set(sk.bones.map((b) => b.name));
  const slots = new Set(sk.slots.map((s) => s.name));
  const removed = [];
  for (const c of rawConstraints(sk)) {
    const d = c.data;
    const boneNames = [...d.bones ?? [], ...["bone", "source"].map((k) => d[k]).filter((v) => v !== void 0)];
    if (!c.path && d.target !== void 0) boneNames.push(d.target);
    const slotNames = c.path ? [d.slot ?? d.target].filter((v) => v !== void 0) : [];
    const missingBone = boneNames.some((n) => !bones.has(n));
    const emptyBones = Array.isArray(d.bones) && d.bones.length === 0 && c.type !== "slider" && c.type !== "physics";
    if (missingBone || emptyBones || slotNames.some((n) => !slots.has(n))) removed.push(c.name);
  }
  for (const name of removed) removeConstraint(sk, name);
  return removed;
}

// ../../home/claude/rg/x/rigby2d-develop/src/core/poses.js
var FIELDS = ["x", "y", "rotation", "scale_x", "scale_y", "shear_x", "shear_y"];
function readPoses(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((p) => p && typeof p.name === "string").map((p) => ({
    name: p.name,
    bones: Object.fromEntries(
      Object.entries(p.bones ?? {}).filter(([, t]) => t && typeof t === "object").map(([n, t]) => [n, Object.fromEntries(FIELDS.map((f) => [f, typeof t[f] === "number" && Number.isFinite(t[f]) ? t[f] : f.startsWith("scale") ? 1 : 0]))])
    ),
    slots: Object.fromEntries(Object.entries(p.slots ?? {}).map(([n, a]) => [n, typeof a === "string" ? a : null]))
  }));
}
function readControllers(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((c) => c && typeof c.name === "string" && typeof c.to === "string").map((c) => ({ name: c.name, from: typeof c.from === "string" ? c.from : null, to: c.to, value: typeof c.value === "number" ? Math.min(1, Math.max(0, c.value)) : 0 }));
}

// ../../home/claude/rg/x/rigby2d-develop/src/core/constraints.js
var DEG3 = Math.PI / 180;
var EPSILON = 1e-5;
var PROPS = ["rotate", "x", "y", "scaleX", "scaleY", "shearY"];
var OFFSET_FIELD = { rotate: "rotation", x: "x", y: "y", scaleX: "scaleX", scaleY: "scaleY", shearY: "shearY" };
var cache = /* @__PURE__ */ new WeakMap();
function compileConstraints(sk) {
  const hit = cache.get(sk);
  if (hit && sameSignature(hit.signature, sk)) return hit.list;
  const signature = constraintSignature(sk);
  const list = compile(sk);
  cache.set(sk, { signature, list });
  return list;
}
function constraintSignature(sk) {
  const e = sk.extra ?? {};
  return [e.constraints, e.transform, e.path, sk.bones.length, sk.slots.length];
}
function sameSignature(sig, sk) {
  const e = sk.extra ?? {};
  return sig[0] === e.constraints && sig[1] === e.transform && sig[2] === e.path && sig[3] === sk.bones.length && sig[4] === sk.slots.length;
}
function compile(sk) {
  const boneIndex = new Map(sk.bones.map((b, i) => [b.name, i]));
  const slotIndex = new Map(sk.slots.map((s, i) => [s.name, i]));
  const entries2 = [];
  for (const e of sk.extra?.constraints ?? []) entries2.push({ data: e.data, type: e.data.type, order: e.index });
  for (const type of ["transform", "path", "physics"]) {
    (sk.extra?.[type] ?? []).forEach((data, i) => entries2.push({ data, type, order: data.order ?? i }));
  }
  const out = [];
  for (const { data, type, order } of entries2) {
    if (type === "slider") {
      const animation = sk.animations.findIndex((a) => a.name === data.animation);
      const bone = data.bone === void 0 ? null : boneIndex.get(data.bone);
      if (animation < 0 || bone === void 0) continue;
      out.push({
        name: data.name,
        order,
        skinRequired: !!data.skin,
        bones: bone === null ? [] : [bone],
        type,
        animation,
        bone,
        property: data.property ?? "rotate",
        scale: data.scale ?? 1,
        offset: data.offset ?? 0,
        local: !!data.local,
        loop: !!data.loop,
        additive: !!data.additive,
        setup: { time: data.time ?? 0, mix: data.mix ?? 1 }
      });
      continue;
    }
    if (type === "physics") {
      const bone = boneIndex.get(data.bone);
      if (bone === void 0) continue;
      out.push({ name: data.name, order, skinRequired: !!data.skin, bones: [bone], type, bone, ...physicsData(data) });
      continue;
    }
    const bones = (data.bones ?? []).map((n) => boneIndex.get(n));
    if (!bones.length || bones.some((b) => b === void 0)) continue;
    const base = { name: data.name, order, skinRequired: !!data.skin, bones };
    if (type === "transform") {
      const source = boneIndex.get(data.source ?? data.target);
      if (source === void 0) continue;
      out.push({ ...base, type, source, ...transformData(data) });
    } else if (type === "path") {
      const slot = slotIndex.get(data.slot ?? data.target);
      if (slot === void 0) continue;
      out.push({ ...base, type, slot, ...pathData(data) });
    }
  }
  return out;
}
var PHYSICS_VALUES = ["inertia", "strength", "damping", "mass", "wind", "gravity", "mix"];
function physicsData(d) {
  const globals = {};
  for (const key of PHYSICS_VALUES) globals[key] = !!d[`${key}Global`];
  return {
    weights: { x: d.x ?? 0, y: d.y ?? 0, rotate: d.rotate ?? 0, scaleX: d.scaleX ?? 0, shearX: d.shearX ?? 0 },
    limit: d.limit ?? 5e3,
    fps: d.fps ?? 60,
    globals,
    setup: {
      inertia: d.inertia ?? 0.5,
      strength: d.strength ?? 100,
      damping: d.damping ?? 0.85,
      mass: d.mass ?? 1,
      wind: d.wind ?? 0,
      gravity: d.gravity ?? 0,
      mix: d.mix ?? 1
    }
  };
}
function transformData(d) {
  const legacy = d.rotateMix !== void 0 || d.translateMix !== void 0 || d.scaleMix !== void 0 || d.shearMix !== void 0;
  const offsets = {};
  for (const p of PROPS) offsets[p] = d[OFFSET_FIELD[p]] ?? 0;
  let mix;
  if (legacy) {
    const t = d.translateMix ?? 1;
    const s = d.scaleMix ?? 1;
    mix = { rotate: d.rotateMix ?? 1, x: t, y: t, scaleX: s, scaleY: s, shearY: d.shearMix ?? 1 };
  } else {
    const x = d.mixX ?? 1;
    const sx = d.mixScaleX ?? 1;
    mix = { rotate: d.mixRotate ?? 1, x, y: d.mixY ?? x, scaleX: sx, scaleY: d.mixScaleY ?? sx, shearY: d.mixShearY ?? 1 };
  }
  let props;
  if (d.properties) {
    props = Object.entries(d.properties).filter(([from]) => PROPS.includes(from)).map(([from, p]) => ({
      from,
      offset: p.offset ?? 0,
      to: Object.entries(p.to ?? {}).filter(([to]) => PROPS.includes(to)).map(([to, t]) => ({ prop: to, offset: t.offset ?? 0, max: t.max ?? 1, scale: t.scale ?? 1 }))
    }));
  } else {
    props = PROPS.map((p) => ({ from: p, offset: 0, to: [{ prop: p, offset: 0, max: 1, scale: 1 }] }));
  }
  const local = !!d.local;
  return {
    offsets,
    mix,
    props,
    localSource: d.localSource ?? local,
    localTarget: d.localTarget ?? local,
    additive: !!(d.additive ?? d.relative),
    clamp: !!d.clamp
  };
}
function pathData(d) {
  const legacy = d.rotateMix !== void 0 || d.translateMix !== void 0;
  const x = legacy ? d.translateMix ?? 1 : d.mixX ?? 1;
  return {
    positionMode: d.positionMode ?? "percent",
    spacingMode: d.spacingMode ?? "length",
    rotateMode: d.rotateMode ?? "tangent",
    offsetRotation: d.rotation ?? 0,
    setup: {
      position: d.position ?? 0,
      spacing: d.spacing ?? 0,
      mixRotate: legacy ? d.rotateMix ?? 1 : d.mixRotate ?? 1,
      mixX: x,
      mixY: legacy ? x : d.mixY ?? x
    }
  };
}
function constraintSetupState(list) {
  return list.map((c) => c.type === "transform" ? { mix: { ...c.mix } } : { ...c.setup });
}
function resetConstraintState(list, states) {
  list.forEach((c, i) => {
    if (c.type === "transform") Object.assign(states[i].mix, c.mix);
    else Object.assign(states[i], c.setup);
  });
}
function constraintActive(sk, c) {
  if (!c.skinRequired) return true;
  const skin = sk.skin ? sk.findSkin(sk.skin) : null;
  if (!skin) return false;
  const e = skin.extra ?? {};
  return [e.constraints, e.transform, e.path, e.physics].some((names) => Array.isArray(names) && names.includes(c.name));
}
function applyConstraintTimelines(list, states, anim, time, alpha) {
  const extra = anim.extra ?? {};
  if (!extra.transform && !extra.path && !extra.physics && !extra.slider) return;
  list.forEach((c, i) => {
    const state = states[i];
    if (c.type === "transform") {
      const keys2 = extra.transform?.[c.name];
      if (!Array.isArray(keys2) || !keys2.length) return;
      const setupMix = PROPS.map((p) => c.mix[p]);
      const legacy = keys2.some((k) => k.rotateMix !== void 0 || k.translateMix !== void 0 || k.scaleMix !== void 0 || k.shearMix !== void 0);
      const values = legacy ? sampleRaw(keys2, time, (k) => {
        const t = k.translateMix ?? 1;
        const s = k.scaleMix ?? 1;
        return [k.rotateMix ?? 1, t, t, s, s, k.shearMix ?? 1];
      }, setupMix) : sampleRaw(keys2, time, (k) => {
        const x = k.mixX ?? 1;
        const sx = k.mixScaleX ?? 1;
        return [k.mixRotate ?? 1, x, k.mixY ?? x, sx, k.mixScaleY ?? sx, k.mixShearY ?? 1];
      }, setupMix);
      PROPS.forEach((p, j) => state.mix[p] += (values[j] - state.mix[p]) * alpha);
    } else if (c.type === "slider") {
      const t = extra.slider?.[c.name];
      if (!t) return;
      for (const key of ["time", "mix"]) {
        if (!Array.isArray(t[key]) || !t[key].length) continue;
        const [v] = sampleRaw(t[key], time, (k) => [k.value ?? (key === "mix" ? 1 : 0)], [c.setup[key]]);
        state[key] += (v - state[key]) * alpha;
      }
    } else if (c.type === "physics") {
      for (const [source, global] of [
        [extra.physics?.[c.name], false],
        [extra.physics?.[""], true]
      ]) {
        if (!source) continue;
        for (const key of PHYSICS_VALUES) {
          const keys2 = source[key];
          if (!Array.isArray(keys2) || !keys2.length || global && !c.globals[key]) continue;
          const [v] = sampleRaw(keys2, time, (k) => [k.value ?? 0], [c.setup[key]]);
          state[key] += (v - state[key]) * alpha;
        }
      }
    } else if (c.type === "path") {
      const t = extra.path?.[c.name];
      if (!t) return;
      if (t.position?.length) {
        const [v] = sampleRaw(t.position, time, (k) => [k.value ?? k.position ?? 0], [c.setup.position]);
        state.position += (v - state.position) * alpha;
      }
      if (t.spacing?.length) {
        const [v] = sampleRaw(t.spacing, time, (k) => [k.value ?? k.spacing ?? 0], [c.setup.spacing]);
        state.spacing += (v - state.spacing) * alpha;
      }
      if (t.mix?.length) {
        const [r, x, y] = sampleRaw(
          t.mix,
          time,
          (k) => k.rotateMix !== void 0 || k.translateMix !== void 0 ? [k.rotateMix ?? 1, k.translateMix ?? 1, k.translateMix ?? 1] : [k.mixRotate ?? 1, k.mixX ?? 1, k.mixY ?? k.mixX ?? 1],
          [c.setup.mixRotate, c.setup.mixX, c.setup.mixY]
        );
        state.mixRotate += (r - state.mixRotate) * alpha;
        state.mixX += (x - state.mixX) * alpha;
        state.mixY += (y - state.mixY) * alpha;
      }
    }
  });
}
function sampleRaw(keys2, time, read, setup) {
  if (time < (keys2[0].time ?? 0)) return setup ?? read(keys2[0]);
  let i = 0;
  while (i + 1 < keys2.length && (keys2[i + 1].time ?? 0) <= time) i++;
  const a = keys2[i];
  const b = keys2[i + 1];
  const va = read(a);
  if (!b || a.curve === "stepped") return va;
  const vb = read(b);
  const t0 = a.time ?? 0;
  const t1 = b.time ?? 0;
  if (t1 <= t0) return vb;
  const c = a.curve;
  return va.map((v0, j) => {
    const v1 = vb[j];
    if (Array.isArray(c) && c.length >= 4 * (j + 1) && c.length >= 4 * va.length) {
      return bezierAt(t0, v0, c[4 * j], c[4 * j + 1], c[4 * j + 2], c[4 * j + 3], t1, v1, time);
    }
    let u = (time - t0) / (t1 - t0);
    if (typeof c === "number") u = normalizedBezier(c, a.c2 ?? 0, a.c3 ?? 1, a.c4 ?? 1, u);
    else if (Array.isArray(c) && c.length === 4) u = normalizedBezier(c[0], c[1], c[2], c[3], u);
    return v0 + (v1 - v0) * u;
  });
}
function cubic2(p0, p1, p2, p3, s) {
  const u = 1 - s;
  return u * u * u * p0 + 3 * u * u * s * p1 + 3 * u * s * s * p2 + s * s * s * p3;
}
function bezierAt(x0, y0, x1, y1, x2, y2, x3, y3, x) {
  let lo = 0;
  let hi = 1;
  let s = (x - x0) / (x3 - x0);
  for (let k = 0; k < 40; k++) {
    const v = cubic2(x0, x1, x2, x3, s);
    if (Math.abs(v - x) < 1e-7) break;
    if (v < x) lo = s;
    else hi = s;
    s = (lo + hi) / 2;
  }
  return cubic2(y0, y1, y2, y3, s);
}
function normalizedBezier(x1, y1, x2, y2, x) {
  return bezierAt(0, 0, x1, y1, x2, y2, 1, 1, x);
}
function rotateLinear(m, deg) {
  if (!deg) return;
  const cos = Math.cos(deg * DEG3);
  const sin = Math.sin(deg * DEG3);
  const { a, b, c, d } = m;
  m.a = cos * a - sin * b;
  m.b = sin * a + cos * b;
  m.c = cos * c - sin * d;
  m.d = sin * c + cos * d;
}
var axisAngle = (x, y) => Math.atan2(y, x) / DEG3;
function sourceValues(pose, c) {
  if (c.localSource) {
    const t = pose.applied[c.source];
    return { rotate: t.rotation, x: t.x, y: t.y, scaleX: t.scale_x, scaleY: t.scale_y, shearY: t.shear_y ?? 0 };
  }
  const s = pose.world[c.source];
  const [x, y] = s.apply([c.offsets.x, c.offsets.y]);
  const xAngle = axisAngle(s.a, s.b);
  return {
    rotate: xAngle,
    x,
    y,
    scaleX: Math.hypot(s.a, s.b),
    scaleY: Math.hypot(s.c, s.d),
    shearY: wrapDegrees(axisAngle(s.c, s.d) - xAngle - 90)
  };
}
function targetValues(pose, c) {
  const src = sourceValues(pose, c);
  const reflected = !c.localSource && pose.world[c.source].determinant() < 0;
  const out = {};
  for (const p of c.props) {
    const from = src[p.from] - p.offset;
    for (const t of p.to) {
      let v = from * t.scale + t.offset;
      if (c.clamp) v = Math.min(Math.max(v, Math.min(t.offset, t.max)), Math.max(t.offset, t.max));
      const pointOffset = !c.localSource && (t.prop === "x" || t.prop === "y") && (p.from === "x" || p.from === "y");
      let off = pointOffset ? 0 : c.offsets[t.prop];
      if (reflected && (t.prop === "rotate" || t.prop === "shearY")) off = -off;
      out[t.prop] = (out[t.prop] ?? 0) + v + off;
    }
  }
  return out;
}
function solveTransform(pose, c, state) {
  const mix = state.mix;
  if (!PROPS.some((p) => mix[p] !== 0)) return null;
  const v = targetValues(pose, c);
  if (c.localTarget) {
    for (const b of c.bones) {
      const t = pose.applied[b];
      const m = (p) => v[p] === void 0 ? 0 : mix[p];
      if (c.additive) {
        if (m("rotate")) t.rotation += v.rotate * mix.rotate;
        if (m("x")) t.x += v.x * mix.x;
        if (m("y")) t.y += v.y * mix.y;
        if (m("scaleX")) t.scale_x *= (v.scaleX - 1) * mix.scaleX + 1;
        if (m("scaleY")) t.scale_y *= (v.scaleY - 1) * mix.scaleY + 1;
        if (m("shearY")) t.shear_y = (t.shear_y ?? 0) + v.shearY * mix.shearY;
      } else {
        if (m("rotate")) t.rotation += wrapDegrees(v.rotate - t.rotation) * mix.rotate;
        if (m("x")) t.x += (v.x - t.x) * mix.x;
        if (m("y")) t.y += (v.y - t.y) * mix.y;
        if (m("scaleX")) t.scale_x += (v.scaleX - t.scale_x) * mix.scaleX;
        if (m("scaleY")) t.scale_y += (v.scaleY - t.scale_y) * mix.scaleY;
        if (m("shearY")) t.shear_y = (t.shear_y ?? 0) + wrapDegrees(v.shearY - (t.shear_y ?? 0)) * mix.shearY;
      }
    }
    return { local: c.bones };
  }
  const desired = /* @__PURE__ */ new Map();
  for (const b of c.bones) {
    const m = pose.world[b].clone();
    if (v.rotate !== void 0 && mix.rotate) {
      const r = c.additive ? v.rotate : wrapDegrees(v.rotate - axisAngle(m.a, m.b));
      rotateLinear(m, r * mix.rotate);
    }
    if (v.x !== void 0 && mix.x) m.tx += c.additive ? v.x * mix.x : (v.x - m.tx) * mix.x;
    if (v.y !== void 0 && mix.y) m.ty += c.additive ? v.y * mix.y : (v.y - m.ty) * mix.y;
    const scaleAxis = (value, mixValue, ax, ay) => {
      const s = Math.hypot(m[ax], m[ay]);
      if (s < EPSILON) return;
      const f = c.additive ? (value - 1) * mixValue + 1 : (s + (value - s) * mixValue) / s;
      m[ax] *= f;
      m[ay] *= f;
    };
    if (v.scaleX !== void 0 && mix.scaleX) scaleAxis(v.scaleX, mix.scaleX, "a", "b");
    if (v.scaleY !== void 0 && mix.scaleY) scaleAxis(v.scaleY, mix.scaleY, "c", "d");
    if (v.shearY !== void 0 && mix.shearY) {
      const xAngle = axisAngle(m.a, m.b);
      const gap = wrapDegrees(axisAngle(m.c, m.d) - xAngle);
      const want = c.additive ? gap + v.shearY * mix.shearY : gap + wrapDegrees(90 + v.shearY - gap) * mix.shearY;
      const len2 = Math.hypot(m.c, m.d);
      m.c = Math.cos((xAngle + want) * DEG3) * len2;
      m.d = Math.sin((xAngle + want) * DEG3) * len2;
    }
    desired.set(b, m);
  }
  return { world: desired };
}
function solvePath(sk, pose, c, state) {
  const { mixRotate, mixX, mixY } = state;
  if (mixRotate === 0 && mixX === 0 && mixY === 0) return null;
  const att = pose.slotAttachment(sk, c.slot);
  if (!att || att.type !== "path") return null;
  const verts = pose.worldVertices(sk, c.slot, att);
  const path = buildPath(verts, att);
  if (!path) return null;
  const n = c.bones.length;
  const tangents = c.rotateMode === "tangent";
  const chainScale = c.rotateMode === "chainScale";
  const count = tangents ? n : n + 1;
  const lengths = c.bones.map((b) => sk.bones[b].length * Math.hypot(pose.world[b].a, pose.world[b].b));
  const spaces = new Array(count).fill(0);
  const percentSpacing = c.spacingMode === "percent";
  for (let i = 0; i < count - 1; i++) {
    const len2 = lengths[i];
    switch (c.spacingMode) {
      case "percent":
      case "fixed":
        spaces[i + 1] = state.spacing;
        break;
      case "proportional":
        spaces[i + 1] = len2;
        break;
      default:
        spaces[i + 1] = len2 < EPSILON ? 0 : len2 + state.spacing;
    }
  }
  if (c.spacingMode === "proportional") {
    const sum = spaces.reduce((s, v) => s + v, 0);
    if (sum > EPSILON) for (let i = 1; i < count; i++) spaces[i] *= path.length * (1 - Math.min(1, state.spacing)) / sum;
  }
  let position = state.position;
  if (c.positionMode === "percent") position *= path.length;
  const points = [];
  let p = position;
  for (let i = 0; i < count; i++) {
    p += percentSpacing ? spaces[i] * path.length : spaces[i];
    points.push(path.at(p));
  }
  const desired = /* @__PURE__ */ new Map();
  const reflect = (m) => m.determinant() < 0 ? -1 : 1;
  for (let i = 0; i < n; i++) {
    const b = c.bones[i];
    const m = pose.world[b].clone();
    const [x, y, angle] = points[i];
    m.tx += (x - m.tx) * mixX;
    m.ty += (y - m.ty) * mixY;
    if (mixRotate > 0) {
      let r;
      if (tangents) {
        r = angle;
      } else {
        const [nx, ny] = points[i + 1];
        const dx = nx - m.tx;
        const dy = ny - m.ty;
        if (chainScale && lengths[i] >= EPSILON) {
          const s = (Math.hypot(dx, dy) / lengths[i] - 1) * mixRotate + 1;
          m.a *= s;
          m.b *= s;
        }
        r = Math.hypot(dx, dy) > EPSILON ? axisAngle(dx, dy) : angle;
      }
      r = wrapDegrees(r - axisAngle(m.a, m.b) + c.offsetRotation * reflect(m));
      rotateLinear(m, r * mixRotate);
    }
    desired.set(b, m);
  }
  return { world: desired };
}
function buildPath(v, att) {
  const pointCount = Math.floor(v.length / 6);
  if (pointCount < 2 && !(att.closed && pointCount >= 1)) return null;
  const curves = [];
  const curveCount = att.closed ? pointCount : pointCount - 1;
  for (let i = 0; i < curveCount; i++) {
    const o = 6 * i;
    const next = att.closed && i === pointCount - 1 ? 0 : o + 6;
    curves.push([v[o + 2], v[o + 3], v[o + 4], v[o + 5], v[next], v[next + 1], v[next + 2], v[next + 3]]);
  }
  const SEGMENTS = 16;
  const tables = curves.map((cv) => {
    const t = [0];
    let [px, py] = [cv[0], cv[1]];
    for (let s = 1; s <= SEGMENTS; s++) {
      const u = s / SEGMENTS;
      const x = cubic2(cv[0], cv[2], cv[4], cv[6], u);
      const y = cubic2(cv[1], cv[3], cv[5], cv[7], u);
      t.push(t[s - 1] + Math.hypot(x - px, y - py));
      [px, py] = [x, y];
    }
    return t;
  });
  const ends = [];
  if (att.constantSpeed || !att.lengths?.length) {
    let sum = 0;
    for (const t of tables) ends.push(sum += t[SEGMENTS]);
  } else {
    for (let i = 0; i < curveCount; i++) ends.push(att.lengths[i] ?? ends[i - 1] ?? 0);
  }
  const length = ends[ends.length - 1] ?? 0;
  if (length < EPSILON) return null;
  const evaluate = (i, u) => {
    const cv = curves[i];
    const x = cubic2(cv[0], cv[2], cv[4], cv[6], u);
    const y = cubic2(cv[1], cv[3], cv[5], cv[7], u);
    const d = (p0, p1, p2, p3) => 3 * (1 - u) * (1 - u) * (p1 - p0) + 6 * (1 - u) * u * (p2 - p1) + 3 * u * u * (p3 - p2);
    let dx = d(cv[0], cv[2], cv[4], cv[6]);
    let dy = d(cv[1], cv[3], cv[5], cv[7]);
    if (Math.hypot(dx, dy) < EPSILON) [dx, dy] = [cv[6] - cv[0], cv[7] - cv[1]];
    return [x, y, axisAngle(dx, dy)];
  };
  const at = (dist) => {
    if (att.closed) {
      dist %= length;
      if (dist < 0) dist += length;
    } else if (dist < 0) {
      const cv = curves[0];
      const ang = axisAngle(cv[2] - cv[0], cv[3] - cv[1]);
      return [cv[0] + Math.cos(ang * DEG3) * dist, cv[1] + Math.sin(ang * DEG3) * dist, ang];
    } else if (dist > length) {
      const cv = curves[curves.length - 1];
      const ang = axisAngle(cv[6] - cv[4], cv[7] - cv[5]);
      const over = dist - length;
      return [cv[6] + Math.cos(ang * DEG3) * over, cv[7] + Math.sin(ang * DEG3) * over, ang];
    }
    let i = 0;
    while (i < ends.length - 1 && dist > ends[i]) i++;
    const start = i > 0 ? ends[i - 1] : 0;
    const span = ends[i] - start;
    const f = span > EPSILON ? (dist - start) / span : 0;
    if (!(att.constantSpeed || !att.lengths?.length)) return evaluate(i, f);
    const t = tables[i];
    const target = f * t[SEGMENTS];
    let s = 1;
    while (s < SEGMENTS && t[s] < target) s++;
    const segLen = t[s] - t[s - 1];
    const u = (s - 1 + (segLen > EPSILON ? (target - t[s - 1]) / segLen : 0)) / SEGMENTS;
    return evaluate(i, u);
  };
  return { length, at };
}
var FORCE_SCALE = 100;
var MIN_TIP = 10;
function solvePhysics(sk, pose, c, state, sim, delta) {
  const w = c.weights;
  const mix = state.mix;
  const m = pose.world[c.bone];
  const ps = pose.placement ? Math.sqrt(Math.abs(pose.placement.determinant())) || 1 : 1;
  const axis = Math.hypot(m.a, m.b) || 1;
  const len2 = Math.max(MIN_TIP, sk.bones[c.bone].length * axis / ps);
  const origin = [m.tx / ps, m.ty / ps];
  const tip = [origin[0] + m.a / axis * len2, origin[1] + m.b / axis * len2];
  if (!sim.ready) {
    Object.assign(sim, { ready: true, rest: 0, o: [0, 0], ov: [0, 0], t: [0, 0], tv: [0, 0], lastOrigin: origin, lastTip: tip });
  }
  if (delta > 0) {
    const step = 1 / Math.max(1, c.fps);
    sim.rest += delta;
    let steps = Math.floor(sim.rest / step);
    sim.rest -= steps * step;
    steps = Math.min(steps, Math.max(1, c.fps));
    if (steps > 0) {
      for (let k = 0; k < 2; k++) {
        sim.o[k] -= (origin[k] - sim.lastOrigin[k]) * state.inertia;
        sim.t[k] -= (tip[k] - sim.lastTip[k]) * state.inertia;
      }
      const massInv = state.mass > 0 ? 1 / state.mass : 1;
      const keep = Math.pow(Math.min(1, Math.max(0, state.damping)), 60 * step);
      const force = [state.wind * FORCE_SCALE, -state.gravity * FORCE_SCALE];
      for (let n = 0; n < steps; n++) {
        for (const [p, v] of [
          [sim.o, sim.ov],
          [sim.t, sim.tv]
        ]) {
          for (let k = 0; k < 2; k++) v[k] = (v[k] + (force[k] - state.strength * p[k]) * massInv * step) * keep;
          const speed = Math.hypot(v[0], v[1]);
          if (speed > c.limit) {
            v[0] *= c.limit / speed;
            v[1] *= c.limit / speed;
          }
          p[0] += v[0] * step;
          p[1] += v[1] * step;
        }
      }
      sim.lastOrigin = origin;
      sim.lastTip = tip;
    }
  }
  if (mix === 0) return null;
  const out = m.clone();
  out.tx += sim.o[0] * w.x * mix * ps;
  out.ty += sim.o[1] * w.y * mix * ps;
  if (w.rotate || w.scaleX || w.shearX) {
    const from = [tip[0] - origin[0], tip[1] - origin[1]];
    const to = [from[0] + sim.t[0], from[1] + sim.t[1]];
    const angle = wrapDegrees(axisAngle(to[0], to[1]) - axisAngle(from[0], from[1]));
    rotateLinear(out, angle * w.rotate * mix);
    if (w.shearX) {
      const r = angle * w.shearX * mix * DEG3;
      const [a, b] = [out.a, out.b];
      out.a = a * Math.cos(r) - b * Math.sin(r);
      out.b = a * Math.sin(r) + b * Math.cos(r);
    }
    if (w.scaleX) {
      const f = (Math.hypot(to[0], to[1]) / len2 - 1) * w.scaleX * mix + 1;
      out.a *= f;
      out.b *= f;
    }
  }
  return { world: /* @__PURE__ */ new Map([[c.bone, out]]) };
}
function solveSlider(sk, pose, c, state) {
  const anim = sk.animations[c.animation];
  if (!anim || state.mix <= 0) return null;
  let time = state.time;
  if (c.bone !== null) {
    const value = c.local ? localProperty(pose.applied[c.bone], c.property) : worldProperty(pose.world[c.bone], c.property);
    time = value * c.scale + c.offset;
  }
  const d = anim.duration;
  if (d > 0) time = c.loop ? (time % d + d) % d : Math.min(d, Math.max(0, time));
  const local = pose.local;
  pose.local = pose.applied;
  try {
    pose.apply(sk, anim, time, Math.min(1, state.mix), c.additive);
  } finally {
    pose.local = local;
  }
  return { all: true };
}
function localProperty(t, property) {
  switch (property) {
    case "x":
      return t.x;
    case "y":
      return t.y;
    case "scaleX":
      return t.scale_x;
    case "scaleY":
      return t.scale_y;
    case "shearY":
      return t.shear_y ?? 0;
    default:
      return t.rotation;
  }
}
function worldProperty(m, property) {
  switch (property) {
    case "x":
      return m.tx;
    case "y":
      return m.ty;
    case "scaleX":
      return Math.hypot(m.a, m.b);
    case "scaleY":
      return Math.hypot(m.c, m.d);
    case "shearY":
      return wrapDegrees(axisAngle(m.c, m.d) - axisAngle(m.a, m.b) - 90);
    default:
      return axisAngle(m.a, m.b);
  }
}

// ../../home/claude/rg/x/rigby2d-develop/src/core/sequence.js
function sequenceFrameName(att, index2) {
  const s = att.sequence;
  const start = s.start ?? 1;
  const digits = s.digits ?? 0;
  const count = Math.max(1, s.count ?? 1);
  const i = Math.min(count - 1, Math.max(0, index2 | 0));
  return `${att.image ?? att.name}${String(start + i).padStart(digits, "0")}`;
}
function sequenceSetupIndex(att) {
  return att.sequence?.setup ?? 0;
}
function sequenceIndexAt(keys2, time, count) {
  let k = -1;
  let delay = 0;
  for (let i = 0; i < keys2.length && (keys2[i].time ?? 0) <= time; i++) {
    k = i;
    delay = keys2[i].delay ?? delay;
  }
  if (k < 0) return null;
  const key = keys2[k];
  const mode = key.mode ?? "hold";
  const index2 = key.index ?? 0;
  if (mode === "hold" || count <= 1) return Math.min(count - 1, Math.max(0, index2));
  const steps = delay > 0 ? Math.floor((time - (key.time ?? 0)) / delay + 1e-6) : 0;
  const reverse = mode.endsWith("Reverse");
  const base = mode.replace("Reverse", "");
  let f = index2 + steps;
  if (base === "once") f = Math.min(f, count - 1);
  else if (base === "loop") f %= count;
  else if (base === "pingpong") {
    const period = 2 * (count - 1);
    f %= period;
    if (f >= count) f = period - f;
  }
  return reverse ? count - 1 - f : f;
}

// ../../home/claude/rg/x/rigby2d-develop/src/core/pose.js
var DEG4 = Math.PI / 180;
var angleOf = (v) => Math.atan2(v[1], v[0]) / DEG4;
var sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
var len = (v) => Math.hypot(v[0], v[1]);
var LOCAL = new Affine();
var Pose = class {
  constructor(sk) {
    this.applied = [];
    this.world = [];
    this.constraintList = null;
    this.physics = /* @__PURE__ */ new Map();
    this.physicsDelta = 0;
    this.placement = null;
    this.setToSetup(sk);
  }
  /** Resets everything to the setup pose and recomputes world transforms. */
  setToSetup(sk) {
    this.reset(sk);
    this.updateWorld(sk);
  }
  /**
   * Resets local state to the setup pose without computing world transforms (call
   * `updateWorld` after applying animations). Reuses this pose's storage.
   */
  reset(sk) {
    const bones = sk.bones;
    const slots = sk.slots;
    if (!this.local || this.local.length !== bones.length) {
      this.local = bones.map((b) => cloneTransform(b.setup));
      this.inherit = bones.map((b) => b.inherit ?? "normal");
    } else {
      for (let i = 0; i < bones.length; i++) {
        copyTransform(bones[i].setup, this.local[i]);
        this.inherit[i] = bones[i].inherit ?? "normal";
      }
    }
    if (!this.attachment || this.attachment.length !== slots.length) {
      this.attachment = slots.map((s) => s.attachment);
      this.color = slots.map((s) => s.color.slice());
      this.dark = slots.map((s) => s.dark ? s.dark.slice() : null);
      this.drawOrder = slots.map((_, i) => i);
      this.sequence = slots.map(() => -1);
    } else {
      for (let i = 0; i < slots.length; i++) {
        const s = slots[i];
        this.attachment[i] = s.attachment;
        this.sequence[i] = -1;
        const color = this.color[i];
        for (let k = 0; k < 4; k++) color[k] = s.color[k];
        if (s.dark) {
          const dark = this.dark[i] ?? (this.dark[i] = [0, 0, 0]);
          for (let k = 0; k < 3; k++) dark[k] = s.dark[k];
        } else {
          this.dark[i] = null;
        }
        this.drawOrder[i] = i;
      }
    }
    if (this.deform) this.deform.clear();
    else this.deform = /* @__PURE__ */ new Map();
    if (!this.ik || this.ik.length !== sk.ik.length) this.ik = sk.ik.map(() => ({}));
    for (let i = 0; i < sk.ik.length; i++) {
      const c = sk.ik[i];
      const s = this.ik[i];
      s.mix = c.mix;
      s.softness = c.softness;
      s.bendPositive = c.bendPositive;
      s.compress = c.compress;
      s.stretch = c.stretch;
    }
    const list = this.ensureConstraints(sk);
    resetConstraintState(list, this.constraintState);
  }
  /** Transform and path constraints of `sk`, with their animated state reset when they change. */
  ensureConstraints(sk) {
    const list = compileConstraints(sk);
    if (list !== this.constraintList) {
      this.constraintList = list;
      this.constraintState = constraintSetupState(list);
    }
    return list;
  }
  /**
   * Applies `anim` at `time` on top of the current pose, blended by `alpha` (1 = fully). With
   * `add` (additive slider constraints), bone keys and mesh deform add their change from the setup
   * pose, times `alpha`, to the current pose instead of replacing it; other keys replace as usual.
   */
  apply(sk, anim, time, alpha, add = false) {
    const hold = alpha >= 0.5;
    for (const t of anim.bones) {
      const bone = sk.bones[t.bone];
      if (!bone) continue;
      const setup = bone.setup;
      const L = this.local[t.bone];
      if (add) {
        addBoneKeys(t, setup, L, time, alpha);
        if (hold && t.inherit?.length) this.inherit[t.bone] = sample(t.inherit, time) ?? bone.inherit ?? "normal";
        continue;
      }
      let { x, y, rotation, scale_x: sx, scale_y: sy, shear_x: hx, shear_y: hy } = L;
      const has = (keys2) => keys2 !== void 0 && keys2.length > 0;
      if (has(t.rotate)) rotation = setup.rotation + sampleComponent(t.rotate, time, 0);
      if (has(t.translate)) {
        x = setup.x + sampleComponent(t.translate, time, 0);
        y = setup.y + sampleComponent(t.translate, time, 1);
      }
      if (has(t.translateX)) x = setup.x + sampleComponent(t.translateX, time, 0);
      if (has(t.translateY)) y = setup.y + sampleComponent(t.translateY, time, 0);
      if (has(t.scale)) {
        sx = setup.scale_x * sampleComponent(t.scale, time, 0, 1);
        sy = setup.scale_y * sampleComponent(t.scale, time, 1, 1);
      }
      if (has(t.scaleX)) sx = setup.scale_x * sampleComponent(t.scaleX, time, 0, 1);
      if (has(t.scaleY)) sy = setup.scale_y * sampleComponent(t.scaleY, time, 0, 1);
      if (has(t.shear)) {
        hx = (setup.shear_x ?? 0) + sampleComponent(t.shear, time, 0);
        hy = (setup.shear_y ?? 0) + sampleComponent(t.shear, time, 1);
      }
      if (has(t.shearX)) hx = (setup.shear_x ?? 0) + sampleComponent(t.shearX, time, 0);
      if (has(t.shearY)) hy = (setup.shear_y ?? 0) + sampleComponent(t.shearY, time, 0);
      if (hold && has(t.inherit)) this.inherit[t.bone] = sample(t.inherit, time) ?? bone.inherit ?? "normal";
      if (alpha >= 1) {
        L.x = x;
        L.y = y;
        L.rotation = rotation;
        L.scale_x = sx;
        L.scale_y = sy;
        L.shear_x = hx;
        L.shear_y = hy;
      } else {
        L.x = lerp(L.x, x, alpha);
        L.y = lerp(L.y, y, alpha);
        L.rotation = lerp(L.rotation, rotation, alpha);
        L.scale_x = lerp(L.scale_x, sx, alpha);
        L.scale_y = lerp(L.scale_y, sy, alpha);
        L.shear_x = lerp(L.shear_x ?? 0, hx ?? 0, alpha);
        L.shear_y = lerp(L.shear_y ?? 0, hy ?? 0, alpha);
      }
    }
    for (const t of anim.slots) {
      const i = t.slot;
      if (i >= this.attachment.length) continue;
      let s;
      const setup = sk.slots[i];
      if (hold && t.attachment?.length) this.attachment[i] = (s = sample(t.attachment, time)) !== void 0 ? s : setup.attachment;
      const color = this.color[i].slice();
      let dark = this.dark[i] ? this.dark[i].slice() : null;
      if (["color", "rgb", "alpha", "rgba2", "rgb2"].some((c) => beforeFirstKey(t[c], time))) {
        if (beforeFirstKey(t.color, time) || beforeFirstKey(t.rgba2, time)) color.splice(0, 4, ...setup.color);
        if (beforeFirstKey(t.rgb, time) || beforeFirstKey(t.rgb2, time)) color.splice(0, 3, ...setup.color.slice(0, 3));
        if (beforeFirstKey(t.alpha, time)) color[3] = setup.color[3];
        if ((beforeFirstKey(t.rgba2, time) || beforeFirstKey(t.rgb2, time)) && setup.dark) dark = setup.dark.slice();
      }
      if ((s = sample(t.color, time)) !== void 0) color.splice(0, 4, ...s);
      if ((s = sample(t.rgb, time)) !== void 0) color.splice(0, 3, ...s);
      if ((s = sample(t.alpha, time)) !== void 0) color[3] = s;
      if ((s = sample(t.rgba2, time)) !== void 0) {
        color.splice(0, 4, ...s.slice(0, 4));
        dark = s.slice(4, 7);
      }
      if ((s = sample(t.rgb2, time)) !== void 0) {
        color.splice(0, 3, ...s.slice(0, 3));
        dark = s.slice(3, 6);
      }
      const current = this.color[i];
      for (let k = 0; k < 4; k++) current[k] = lerp(current[k], color[k], alpha);
      if (dark) this.dark[i] = (this.dark[i] ?? dark).map((c, k) => lerp(c, dark[k], alpha));
    }
    for (const t of anim.deform) {
      if (!t.keys.length) continue;
      const slot = sk.slots[t.slot];
      const att = slot && sk.attachment(t.slot, t.attachment, t.skin ?? void 0);
      if (!att) continue;
      const source = sk.meshSource(t.slot, att) ?? att;
      const deltas = sampleDeform(t.keys, time, deformLength(source));
      const key = `${t.slot}/${t.attachment}`;
      const prev = this.deform.get(key);
      if (add) this.deform.set(key, prev ? prev.map((p, j) => p + deltas[j] * alpha) : deltas.map((d) => d * alpha));
      else this.deform.set(key, prev && alpha < 1 ? prev.map((p, j) => lerp(p, deltas[j], alpha)) : deltas);
    }
    if (hold && anim.extra?.attachments) {
      for (const [skin, slots] of Object.entries(anim.extra.attachments)) {
        for (const [slotName, atts] of Object.entries(slots)) {
          const slot = sk.slots.findIndex((s) => s.name === slotName);
          if (slot < 0) continue;
          for (const [name, timelines] of Object.entries(atts)) {
            if (!Array.isArray(timelines.sequence) || this.attachment[slot] !== name) continue;
            const att = sk.attachment(slot, name, skin === "default" ? null : skin) ?? sk.attachment(slot, name);
            if (!att?.sequence) continue;
            const index2 = sequenceIndexAt(timelines.sequence, time, att.sequence.count ?? 1);
            if (index2 !== null) this.sequence[slot] = index2;
          }
        }
      }
    }
    if (hold && anim.drawOrder.length) {
      const i = keyIndexAt(anim.drawOrder, time);
      this.drawOrder = i >= 0 ? applyDrawOrder(sk.slots.length, anim.drawOrder[i].value) : sk.slots.map((_, k) => k);
    }
    applyConstraintTimelines(this.ensureConstraints(sk), this.constraintState, anim, time, alpha);
    for (const t of anim.ik) {
      const state = this.ik[t.constraint];
      if (!state) continue;
      const i = keyIndexAt(t.keys, time);
      if (i < 0) {
        const c = sk.ik[t.constraint];
        state.mix = lerp(state.mix, c.mix, alpha);
        state.softness = lerp(state.softness, c.softness, alpha);
        if (hold) [state.bendPositive, state.compress, state.stretch] = [c.bendPositive, c.compress, c.stretch];
        continue;
      }
      const a = t.keys[i];
      const b = t.keys[i + 1];
      const frac = b && b.time > a.time && a.curve !== "stepped" ? (time - a.time) / (b.time - a.time) : 0;
      const num3 = (field, def) => {
        const va = a.value[field] ?? def;
        const vb = b ? b.value[field] ?? def : va;
        return lerp(va, vb, frac);
      };
      state.mix = lerp(state.mix, num3("mix", 1), alpha);
      state.softness = lerp(state.softness, num3("softness", 0), alpha);
      if (hold) {
        state.bendPositive = a.value.bendPositive ?? true;
        state.compress = a.value.compress ?? false;
        state.stretch = a.value.stretch ?? false;
      }
    }
  }
  /** Recomputes world transforms from local transforms, then applies constraints in order. */
  updateWorld(sk) {
    const n = this.local.length;
    for (let i = 0; i < n; i++) this.applied[i] = this.applied[i] ? copyTransform(this.local[i], this.applied[i]) : cloneTransform(this.local[i]);
    this.applied.length = n;
    this.computeWorld(sk);
    const list = this.ensureConstraints(sk);
    const delta = this.physicsDelta;
    this.physicsDelta = 0;
    const steps = this.constraintSteps(sk, list);
    for (let si = 0; si < steps.length; si++) {
      const step = steps[si];
      if (step.ik !== void 0) {
        const c2 = sk.ik[step.ik];
        if (c2.skinRequired && !this.skinActive(sk, (skin) => skin.ik.includes(step.ik))) continue;
        this.solveIk(sk, c2, this.ik[step.ik]);
        continue;
      }
      const c = list[step.other];
      if (!constraintActive(sk, c)) continue;
      const state = this.constraintState[step.other];
      let result;
      if (c.type === "transform") result = solveTransform(this, c, state);
      else if (c.type === "path") result = solvePath(sk, this, c, state);
      else if (c.type === "slider") result = solveSlider(sk, this, c, state);
      else {
        let sim = this.physics.get(c.name);
        if (!sim) this.physics.set(c.name, sim = {});
        result = solvePhysics(sk, this, c, state, sim, delta);
      }
      if (result?.all) this.computeWorld(sk);
      else if (result?.world) this.setWorlds(sk, result.world);
      else if (result?.local) for (const b of result.local) this.updateBranch(sk, b);
    }
  }
  /**
   * IK and the other constraints in solving order. Kept between updates and rebuilt when the
   * constraints change or are reordered (checked without allocating).
   */
  constraintSteps(sk, list) {
    let steps = this._steps;
    let fresh = !steps || this._stepsIk !== sk.ik || this._stepsList !== list || steps.length !== sk.ik.length + list.length;
    if (!fresh) {
      for (let k = 0; k < steps.length; k++) {
        const st = steps[k];
        if ((st.ik !== void 0 ? sk.ik[st.ik]?.order : list[st.other]?.order) !== st.order) {
          fresh = true;
          break;
        }
      }
    }
    if (fresh) {
      steps = [...sk.ik.map((c, i) => ({ order: c.order, ik: i })), ...list.map((c, i) => ({ order: c.order, other: i }))];
      steps.sort((x, y) => x.order - y.order);
      this._steps = steps;
      this._stepsIk = sk.ik;
      this._stepsList = list;
    }
    return steps;
  }
  /** Clears physics so every simulated bone starts again from its animated pose. */
  resetPhysics() {
    this.physics.clear();
  }
  /**
   * Sets the world transforms of some bones (a map of bone -> Affine), updating their applied
   * local transforms to match and moving their descendants along.
   */
  setWorlds(sk, desired) {
    const dirty = this.dirtyFlags(sk);
    const bones = sk.bones;
    let first = bones.length;
    for (const b of desired.keys()) first = Math.min(first, b);
    for (let i = first; i < bones.length; i++) {
      const p = bones[i].parent;
      const want = desired.get(i);
      if (want) {
        this.applied[i] = p === null && this.placement ? localFromWorld(this.placement, want, "normal") : localFromWorld(p === null ? null : this.world[p], want, this.inherit[i]);
        this.world[i] = want;
        dirty[i] = 1;
      } else if (p !== null && dirty[p]) {
        this.updateBone(sk, i);
        dirty[i] = 1;
      }
    }
  }
  /** Cleared per-bone flags, reused between calls. */
  dirtyFlags(sk) {
    const n = sk.bones.length;
    if (!this.dirty || this.dirty.length !== n) this.dirty = new Uint8Array(n);
    else this.dirty.fill(0);
    return this.dirty;
  }
  /** Recomputes the world transform of `root` and its descendants (parents precede children). */
  updateBranch(sk, root) {
    const dirty = this.dirtyFlags(sk);
    const bones = sk.bones;
    dirty[root] = 1;
    this.updateBone(sk, root);
    for (let i = root + 1; i < bones.length; i++) {
      const p = bones[i].parent;
      if (p !== null && dirty[p]) {
        dirty[i] = 1;
        this.updateBone(sk, i);
      }
    }
  }
  /** Recomputes one bone's world transform from its applied local transform, in place. */
  updateBone(sk, i) {
    const p = sk.bones[i].parent;
    const w = this.world[i] ?? (this.world[i] = new Affine());
    if (p === null) {
      if (this.placement) Affine.multiply(this.placement, toAffine(this.applied[i], LOCAL), w);
      else toAffine(this.applied[i], w);
    } else inheritWorld(this.world[p], toAffine(this.applied[i], LOCAL), this.inherit[i], w);
  }
  skinActive(sk, has) {
    return (sk.activeSkins?.() ?? (sk.skin ? [sk.skin] : [])).some((name) => {
      const skin = sk.findSkin(name);
      return !!skin && has(skin);
    });
  }
  computeWorld(sk) {
    this.world.length = sk.bones.length;
    for (let i = 0; i < sk.bones.length; i++) this.updateBone(sk, i);
  }
  /** Rotates (and optionally stretches) the constrained bones so the chain reaches the target. */
  solveIk(sk, c, state) {
    const mix = state.mix;
    if (mix <= 0 || !c.bones.length) return;
    const target = this.world[c.target].apply([0, 0]);
    const parentSign = (b) => {
      const p2 = sk.bones[b].parent;
      return p2 !== null && this.world[p2].determinant() < 0 ? -1 : 1;
    };
    const aim = (b, from, tip2) => {
      const delta2 = turnDegrees(angleOf(sub(target, from)) - angleOf(sub(tip2, from)));
      this.applied[b].rotation += delta2 * mix * parentSign(b);
    };
    if (c.bones.length === 1) {
      const b = c.bones[0];
      const w = this.world[b];
      const origin = w.apply([0, 0]);
      aim(b, origin, w.apply([1, 0]));
      const boneLen = sk.bones[b].length * len([w.a, w.b]);
      const dist = len(sub(target, origin));
      if (boneLen > 1e-4 && (state.compress && dist < boneLen || state.stretch && dist > boneLen)) {
        const s = (dist / boneLen - 1) * mix + 1;
        this.applied[b].scale_x *= s;
        if (c.uniform) this.applied[b].scale_y *= s;
      }
      this.updateBranch(sk, b);
      return;
    }
    const [p, ch] = c.bones;
    const P = this.world[p].apply([0, 0]);
    const C = this.world[ch].apply([0, 0]);
    const tip = this.world[ch].apply([sk.bones[ch].length, 0]);
    const a = len(sub(C, P));
    const bLen = len(sub(tip, C));
    if (a < 1e-4 || bLen < 1e-4) {
      aim(p, P, C.some((v, k) => v !== P[k]) ? C : this.world[p].apply([1, 0]));
      this.updateBranch(sk, p);
      return;
    }
    let d = len(sub(target, P));
    if (state.stretch && d > a + bLen) {
      aim(p, P, C);
      this.updateBranch(sk, p);
      this.finishTwoBone(sk, p, ch, target, mix, state, parentSign);
      const s = (d / (a + bLen) - 1) * mix + 1;
      this.applied[p].scale_x *= s;
      if (c.uniform) this.applied[p].scale_y *= s;
      this.updateBranch(sk, p);
      return;
    }
    const soft = state.softness;
    if (soft > 0 && d > a + bLen - soft) d = a + bLen - soft * Math.exp(-(d - (a + bLen - soft)) / soft);
    d = Math.min(Math.max(d, Math.abs(a - bLen) + 1e-6), a + bLen - 1e-6);
    const cosA = Math.min(1, Math.max(-1, (a * a + d * d - bLen * bLen) / (2 * a * d)));
    const A = Math.acos(cosA) / DEG4;
    const bend = (state.bendPositive ? 1 : -1) * (this.world[p].determinant() < 0 ? -1 : 1);
    const desired = angleOf(sub(target, P)) - bend * A;
    const delta = turnDegrees(desired - angleOf(sub(C, P)));
    this.applied[p].rotation += delta * mix * parentSign(p);
    this.updateBranch(sk, p);
    this.finishTwoBone(sk, p, ch, target, mix, state, parentSign);
  }
  finishTwoBone(sk, p, ch, target, mix, state, parentSign) {
    const C = this.world[ch].apply([0, 0]);
    const tip = this.world[ch].apply([Math.max(sk.bones[ch].length, 1e-3), 0]);
    const delta = turnDegrees(angleOf(sub(target, C)) - angleOf(sub(tip, C)));
    this.applied[ch].rotation += delta * mix * parentSign(ch);
    this.updateBranch(sk, ch);
  }
  /** Image an attachment shows in a slot: its image, or the current frame of its sequence. */
  imageOf(slot, att) {
    if (!att.sequence) return att.image ?? att.name;
    const index2 = this.sequence?.[slot] ?? -1;
    return sequenceFrameName(att, index2 >= 0 ? index2 : sequenceSetupIndex(att));
  }
  /** World transform of a region or point attachment. */
  attachmentWorld(sk, slot, att) {
    return this.world[sk.slots[slot].bone].mul(toAffine(att.offset));
  }
  /** The attachment currently shown in a slot, resolved through the active skin. */
  slotAttachment(sk, slot) {
    return sk.attachment(slot, this.attachment[slot]);
  }
  /** The deform offsets keyed for a mesh-like attachment in a slot, or undefined. */
  deformOf(slot, att) {
    if (!this.deform.size) return void 0;
    return this.deform.get(att.type === "linkedmesh" && att.deform ? `${slot}/${att.parent}` : `${slot}/${att.name}`);
  }
  /**
   * World positions of a mesh-like attachment's vertices as a flat [x, y, ...] array: a new one, or
   * `out` (reused, so a runtime drawing every frame doesn't allocate).
   */
  worldVertices(sk, slot, att, out = []) {
    out.length = 0;
    const source = sk.meshSource(slot, att);
    if (!source) return out;
    const deform = this.deformOf(slot, att);
    const world = this.world;
    if (source.weights) {
      let k = 0;
      const weights = source.weights;
      for (let vi = 0; vi < weights.length; vi++) {
        const v = weights[vi];
        let x = 0;
        let y = 0;
        for (let wi = 0; wi < v.length; wi++) {
          const w = v[wi];
          const bx = w.x + (deform ? deform[k] : 0);
          const by = w.y + (deform ? deform[k + 1] : 0);
          k += 2;
          const m = world[w.bone];
          x += (m.a * bx + m.c * by + m.tx) * w.weight;
          y += (m.b * bx + m.d * by + m.ty) * w.weight;
        }
        out.push(x, y);
      }
    } else {
      const m = this.world[sk.slots[slot].bone];
      const verts = source.vertices ?? [];
      for (let i = 0; i + 1 < verts.length; i += 2) {
        const vx = verts[i] + (deform ? deform[i] : 0);
        const vy = verts[i + 1] + (deform ? deform[i + 1] : 0);
        out.push(m.a * vx + m.c * vy + m.tx, m.b * vx + m.d * vy + m.ty);
      }
    }
    return out;
  }
  /**
   * Visible drawables in draw order. Regions: { kind: 'region', slot, attachment, positions,
   * uvs, color, blend } with positions/UVs in TL, TR, BR, BL order. Meshes: { kind: 'mesh', ...,
   * positions (world vertex pairs), uvs (normalized, per vertex), triangles }.
   */
  quads(sk) {
    const out = [];
    for (const i of this.drawOrder) {
      const slot = sk.slots[i];
      if (!slot) continue;
      const att = this.slotAttachment(sk, i);
      if (!att) continue;
      const tint = this.color[i];
      const color = att.color ? tint.map((c, k) => c * att.color[k]) : tint;
      const blend = slot.blend ?? "normal";
      if (att.type === "region" || att.type === void 0) {
        const m = this.attachmentWorld(sk, i, att);
        const hw = att.width * 0.5;
        const hh = att.height * 0.5;
        out.push({
          kind: "region",
          image: this.imageOf(i, att),
          slot: i,
          attachment: att,
          positions: [[-hw, hh], [hw, hh], [hw, -hh], [-hw, -hh]].map((p) => m.apply(p)),
          uvs: [[0, 0], [1, 0], [1, 1], [0, 1]],
          color,
          blend
        });
      } else if (att.type === "mesh" || att.type === "linkedmesh") {
        const source = sk.meshSource(i, att);
        if (!source) continue;
        const flat = this.worldVertices(sk, i, att);
        const positions = [];
        for (let k = 0; k + 1 < flat.length; k += 2) positions.push([flat[k], flat[k + 1]]);
        out.push({ kind: "mesh", slot: i, attachment: att, image: this.imageOf(i, att.type === "linkedmesh" ? att : source), positions, uvs: uvPairs(source), triangles: source.triangles, color, blend });
      }
    }
    return out;
  }
};
function addBoneKeys(t, setup, L, time, alpha) {
  const has = (keys2) => keys2 !== void 0 && keys2.length > 0;
  if (has(t.rotate)) L.rotation += sampleComponent(t.rotate, time, 0) * alpha;
  if (has(t.translate)) {
    L.x += sampleComponent(t.translate, time, 0) * alpha;
    L.y += sampleComponent(t.translate, time, 1) * alpha;
  }
  if (has(t.translateX)) L.x += sampleComponent(t.translateX, time, 0) * alpha;
  if (has(t.translateY)) L.y += sampleComponent(t.translateY, time, 0) * alpha;
  if (has(t.scale)) {
    L.scale_x += setup.scale_x * (sampleComponent(t.scale, time, 0, 1) - 1) * alpha;
    L.scale_y += setup.scale_y * (sampleComponent(t.scale, time, 1, 1) - 1) * alpha;
  }
  if (has(t.scaleX)) L.scale_x += setup.scale_x * (sampleComponent(t.scaleX, time, 0, 1) - 1) * alpha;
  if (has(t.scaleY)) L.scale_y += setup.scale_y * (sampleComponent(t.scaleY, time, 0, 1) - 1) * alpha;
  if (has(t.shear)) {
    L.shear_x = (L.shear_x ?? 0) + sampleComponent(t.shear, time, 0) * alpha;
    L.shear_y = (L.shear_y ?? 0) + sampleComponent(t.shear, time, 1) * alpha;
  }
  if (has(t.shearX)) L.shear_x = (L.shear_x ?? 0) + sampleComponent(t.shearX, time, 0) * alpha;
  if (has(t.shearY)) L.shear_y = (L.shear_y ?? 0) + sampleComponent(t.shearY, time, 0) * alpha;
}
function sampleDeform(keys2, time, n) {
  const expand = (k) => {
    const d = new Float64Array(n);
    const { offset = 0, vertices = [] } = k.value ?? {};
    for (let j = 0; j < vertices.length && offset + j < n; j++) d[offset + j] = vertices[j];
    return d;
  };
  const i = keyIndexAt(keys2, time);
  if (i < 0) return new Float64Array(n);
  const a = keys2[i];
  const b = keys2[i + 1];
  const from = expand(a);
  if (!b || time <= a.time || a.curve === "stepped") return from;
  const to = expand(b);
  const e = ease(a.curve, (time - a.time) / (b.time - a.time), 0);
  for (let j = 0; j < n; j++) from[j] += (to[j] - from[j]) * e;
  return from;
}
function deformLength(att) {
  if (att.weights) return att.weights.reduce((n, v) => n + v.length * 2, 0);
  return (att.vertices?.length ?? vertexCount(att) * 2) | 0;
}
function localFromWorld(parent, world, mode) {
  if (!parent) return world.decompose();
  const [x, y] = parent.inverse().apply([world.tx, world.ty]);
  const keep = inheritWorld(parent, new Affine(), mode);
  keep.tx = 0;
  keep.ty = 0;
  const linear = keep.inverse().mul(new Affine(world.a, world.b, world.c, world.d, 0, 0));
  linear.tx = x;
  linear.ty = y;
  return linear.decompose();
}
var uvCache = /* @__PURE__ */ new WeakMap();
function uvPairs(source) {
  const hit = uvCache.get(source);
  if (hit && hit.uvs === source.uvs) return hit.pairs;
  const pairs = [];
  for (let k = 0; k + 1 < source.uvs.length; k += 2) pairs.push([source.uvs[k], source.uvs[k + 1]]);
  uvCache.set(source, { uvs: source.uvs, pairs });
  return pairs;
}
function inheritWorld(parent, local, mode, out = new Affine()) {
  if (mode === "normal" || !mode) return Affine.multiply(parent, local, out);
  const tx = parent.a * local.tx + parent.c * local.ty + parent.tx;
  const ty = parent.b * local.tx + parent.d * local.ty + parent.ty;
  const sx = Math.hypot(parent.a, parent.b);
  const det = parent.determinant();
  let pa;
  let pb;
  let pc;
  let pd;
  switch (mode) {
    case "onlyTranslation":
      [pa, pb, pc, pd] = [1, 0, 0, 1];
      break;
    case "noRotationOrReflection":
      [pa, pb, pc, pd] = [sx, 0, 0, sx > 1e-12 ? Math.abs(det) / sx : 0];
      break;
    case "noScale":
    case "noScaleOrReflection": {
      const ux = sx > 1e-12 ? parent.a / sx : 1;
      const uy = sx > 1e-12 ? parent.b / sx : 0;
      const flip = mode === "noScale" && det < 0 ? -1 : 1;
      [pa, pb, pc, pd] = [ux, uy, -uy * flip, ux * flip];
      break;
    }
    default:
      return Affine.multiply(parent, local, out);
  }
  return out.set(pa * local.a + pc * local.b, pb * local.a + pd * local.b, pa * local.c + pc * local.d, pb * local.c + pd * local.d, tx, ty);
}
function applyDrawOrder(count, offsets) {
  const identity = Array.from({ length: count }, (_, i) => i);
  if (!offsets || !offsets.length) return identity;
  const order = new Array(count).fill(-1);
  const unchanged = [];
  let original = 0;
  for (const { slot, offset } of [...offsets].sort((x, y) => x.slot - y.slot)) {
    if (slot >= count) continue;
    while (original < slot) unchanged.push(original++);
    const at = original + offset;
    if (at >= 0 && at < count && order[at] === -1) order[at] = original;
    else unchanged.push(original);
    original++;
  }
  while (original < count) unchanged.push(original++);
  for (let i = count - 1; i >= 0; i--) if (order[i] === -1) order[i] = unchanged.pop();
  return order;
}

// ../../home/claude/rg/x/rigby2d-develop/src/core/scene.js
var DEFAULT_FOCAL = 1e3;
function readClip(c) {
  if (!c || typeof c.animation !== "string" || !c.animation) return null;
  const num3 = (v, def, min = -Infinity) => typeof v === "number" && Number.isFinite(v) && v >= min ? v : def;
  const out = {
    animation: c.animation,
    start: num3(c.start, 0, 0),
    in: num3(c.in, 0, 0),
    out: c.out === null || c.out === void 0 ? null : num3(c.out, null, 0),
    speed: num3(c.speed, 1, 0.01),
    loops: Math.round(num3(c.loops, 1, 0)),
    blend: num3(c.blend, 0.2, 0)
  };
  return out;
}
function readScene(o) {
  if (!o || typeof o !== "object") return null;
  const actors = (Array.isArray(o.actors) ? o.actors : []).filter((a) => a && typeof a.id === "string" && typeof a.name === "string" && typeof a.bone === "string" && typeof a.slot === "string").map((a) => ({
    id: a.id,
    name: a.name,
    bone: a.bone,
    slot: a.slot,
    source: typeof a.source === "string" ? a.source : null,
    skin: typeof a.skin === "string" && a.skin ? a.skin : null,
    flip: !!a.flip,
    ground: typeof a.ground === "number" && Number.isFinite(a.ground) ? a.ground : 0,
    clips: Object.fromEntries(
      Object.entries(a.clips && typeof a.clips === "object" ? a.clips : {}).map(([shot, list]) => [
        shot,
        (Array.isArray(list) ? list : []).map(readClip).filter(Boolean).sort((x, y) => x.start - y.start)
      ])
    )
  }));
  const depth = {};
  for (const [bone, z] of Object.entries(o.depth && typeof o.depth === "object" ? o.depth : {})) if (typeof z === "number" && Number.isFinite(z) && z > -DEFAULT_FOCAL * 0.95) depth[bone] = z;
  const focal = typeof o.focal === "number" && o.focal > 0 ? o.focal : DEFAULT_FOCAL;
  return { actors, depth, focal };
}

// ../../home/claude/rg/x/rigby2d-develop/src/core/machinedata.js
var MACHINE_VERSION = 1;
var clone = (v) => v === void 0 ? void 0 : JSON.parse(JSON.stringify(v));
var isObject2 = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
var isNumber = (v) => typeof v === "number" && Number.isFinite(v);
function readStateMachines(value, warnings = []) {
  if (value === void 0 || value === null) return null;
  if (!isObject2(value)) {
    warnings.push("'stateMachines' is not an object and was ignored");
    return null;
  }
  if (isNumber(value.version) && value.version > MACHINE_VERSION) {
    warnings.push(`state machines use format version ${value.version}, newer than this version of Rigby2D reads (${MACHINE_VERSION}); they are kept but not played`);
  }
  return clone(value);
}
function hasStateMachines(sm) {
  return isObject2(sm) && Object.keys(sm).some((k) => k !== "version" && !(k === "machines" && Array.isArray(sm.machines) && sm.machines.length === 0));
}

// ../../home/claude/rg/x/rigby2d-develop/src/core/atlas.js
var PACK_DEFAULTS = Object.freeze({
  maxWidth: 8192,
  maxHeight: 8192,
  minWidth: 16,
  minHeight: 16,
  pot: true,
  multipleOf4: false,
  square: false,
  packing: "rectangles",
  rotation: false,
  effort: "normal",
  stripX: false,
  stripY: false,
  alphaThreshold: 0,
  alias: true,
  paddingX: 2,
  paddingY: 2,
  edgePadding: true,
  duplicatePadding: false,
  bleed: false,
  scale: 1,
  extraScales: Object.freeze([]),
  resample: "auto",
  autoScale: false,
  pma: false,
  outputFormat: "png",
  jpegQuality: 90,
  pixelFormat: "RGBA8888",
  filterMin: "auto",
  filterMag: "auto",
  repeat: "none",
  atlasExtension: "atlas",
  legacy: "auto",
  debug: false
});
var PACK_SIZES = Object.freeze([16, 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384]);
var PACK_CHOICES = Object.freeze({
  packing: ["rectangles", "polygons"],
  effort: ["fast", "normal", "best"],
  resample: ["auto", "smooth", "nearest"],
  outputFormat: ["png", "jpg"],
  pixelFormat: ["RGBA8888", "RGBA4444", "RGB888", "RGB565", "LuminanceAlpha", "Alpha", "Intensity"],
  filterMin: ["auto", "Nearest", "Linear", "MipMap", "MipMapNearestNearest", "MipMapLinearNearest", "MipMapNearestLinear", "MipMapLinearLinear"],
  filterMag: ["auto", "Nearest", "Linear"],
  repeat: ["none", "x", "y", "xy"],
  atlasExtension: ["atlas", "atlas.txt"],
  legacy: ["auto", "on", "off"]
});
function readPackOptions(o) {
  const d = PACK_DEFAULTS;
  const out = { ...d, extraScales: [] };
  if (!o || typeof o !== "object") return out;
  const src = { ...o };
  if (src.maxSize !== void 0) src.maxWidth = src.maxHeight = src.maxSize;
  if (src.padding !== void 0) src.paddingX = src.paddingY = src.padding;
  if (src.trim !== void 0) src.stripX = src.stripY = src.trim;
  const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  for (const k of ["maxWidth", "maxHeight", "minWidth", "minHeight"]) if (PACK_SIZES.includes(src[k])) out[k] = src[k];
  out.minWidth = Math.min(out.minWidth, out.maxWidth);
  out.minHeight = Math.min(out.minHeight, out.maxHeight);
  for (const k of ["pot", "multipleOf4", "square", "rotation", "stripX", "stripY", "alias", "edgePadding", "duplicatePadding", "bleed", "autoScale", "pma", "debug"]) if (typeof src[k] === "boolean") out[k] = src[k];
  for (const [k, list] of Object.entries(PACK_CHOICES)) if (list.includes(src[k])) out[k] = src[k];
  if (int(src.alphaThreshold, 0, 254)) out.alphaThreshold = src.alphaThreshold;
  if (int(src.paddingX, 0, 32)) out.paddingX = src.paddingX;
  if (int(src.paddingY, 0, 32)) out.paddingY = src.paddingY;
  if (int(src.jpegQuality, 1, 100)) out.jpegQuality = src.jpegQuality;
  const scaleOk = (v) => Number.isFinite(v) && v >= 0.05 && v <= 1;
  if (scaleOk(src.scale)) out.scale = src.scale;
  if (Array.isArray(src.extraScales)) out.extraScales = [...new Set(src.extraScales.filter(scaleOk))].filter((v) => v !== out.scale).slice(0, 4);
  return out;
}
var isDefaultPacking = (o) => JSON.stringify(readPackOptions(o)) === JSON.stringify(readPackOptions(null));

// ../../home/claude/rg/x/rigby2d-develop/src/core/model.js
var FORMAT = "rigby-snapshot/1";
var INHERIT_MODES = ["normal", "onlyTranslation", "noRotationOrReflection", "noScale", "noScaleOrReflection"];
var BLEND_MODES = ["normal", "additive", "multiply", "screen"];
var TEXTURE_FILTERS = ["linear", "nearest"];
var ATTACHMENT_TYPES = ["region", "mesh", "linkedmesh", "boundingbox", "path", "point", "clipping"];
function defaultSettings() {
  return { fps: 30, width: 1920, height: 1080, background: null, frame: null };
}
var LoadError = class extends Error {
  constructor(kind, message) {
    super(kind === "json" ? `invalid JSON: ${message}` : `invalid skeleton: ${message}`);
    this.name = "LoadError";
    this.kind = kind;
  }
};
function makeBone(name, parent, setup, length) {
  return { name, parent, length, setup, inherit: "normal", skinRequired: false, color: null };
}
function vertexCount(att) {
  if (att.weights) return att.weights.length;
  if (att.type === "mesh") return att.uvs.length / 2;
  return att.vertexCount ?? (att.vertices?.length ?? 0) / 2;
}
var Skeleton = class _Skeleton {
  constructor() {
    this.format = FORMAT;
    this.name = "untitled";
    this.bones = [makeBone("root", null, identityTransform(), 0)];
    this.slots = [];
    this.skins = [];
    this.skin = null;
    this.extraSkins = [];
    this.ik = [];
    this.events = [];
    this.animations = [];
    this.images = [];
    this.header = null;
    this.extra = {};
    this.settings = defaultSettings();
    this.settingsInFile = false;
    this.textureFilter = "linear";
    this.atlasPacking = readPackOptions(null);
    this.pixelGrid = 0;
    this.meshLocks = {};
    this.hidden = { bones: [], slots: [] };
    this.locked = { bones: [], slots: [] };
    this.slotGroups = [];
    this.turns = [];
    this.warps = [];
    this.warpBase = {};
    this.poses = [];
    this.controllers = [];
    this.workspace = null;
    this.audio = [];
    this.scene = null;
    this.film = null;
    this.stateMachines = null;
    this.guides = [];
    this.playControls = {};
    this.playMotion = {};
    this.playStage = {};
  }
  static fromJson(json) {
    let obj;
    try {
      obj = JSON.parse(json);
    } catch (e) {
      throw new LoadError("json", e.message);
    }
    const sk = _Skeleton.fromObject(obj);
    const err = sk.validate();
    if (err) throw new LoadError("invalid", err);
    return sk;
  }
  /** Builds a skeleton from parsed JSON, filling defaults. Throws LoadError on bad types. */
  static fromObject(o) {
    try {
      return readSkeleton(o);
    } catch (e) {
      if (e instanceof LoadError) throw e;
      throw new LoadError("json", e.message);
    }
  }
  toObject() {
    return writeSkeleton(this);
  }
  /** Compact JSON of the whole document (used for undo history and change tracking). */
  toSnapshot() {
    return JSON.stringify(this.toObject());
  }
  toJson() {
    return JSON.stringify(this.toObject(), null, 2);
  }
  clone() {
    return _Skeleton.fromObject(this.toObject());
  }
  /** Checks structural invariants (parent ordering and index ranges). Returns an error or null. */
  validate() {
    const nb = this.bones.length;
    const ns = this.slots.length;
    if (nb === 0) return "skeleton has no bones";
    for (let i = 0; i < nb; i++) {
      const p = this.bones[i].parent;
      if (p !== null && p >= i) return `bone '${this.bones[i].name}' must come after its parent`;
    }
    const checkWeights = (att, where) => {
      for (const v of att.weights ?? []) for (const w of v) if (w.bone >= nb) return `${where} references missing bone ${w.bone}`;
      return null;
    };
    for (const s of this.slots) {
      if (s.bone >= nb) return `slot '${s.name}' references missing bone ${s.bone}`;
      for (const a of s.attachments) {
        const e = checkWeights(a, `attachment '${a.name}'`);
        if (e) return e;
      }
    }
    for (const skin of this.skins) {
      for (const e of skin.slots) {
        if (e.slot >= ns) return `skin '${skin.name}' references missing slot ${e.slot}`;
        for (const a of e.attachments) {
          const err = checkWeights(a, `attachment '${a.name}'`);
          if (err) return err;
        }
      }
    }
    for (const c of this.ik) {
      if (c.target >= nb || c.bones.some((b) => b >= nb)) return `IK constraint '${c.name}' references a missing bone`;
    }
    for (const a of this.animations) {
      for (const t of a.bones) if (t.bone >= nb) return `animation '${a.name}' references missing bone ${t.bone}`;
      for (const t of a.slots) if (t.slot >= ns) return `animation '${a.name}' references missing slot ${t.slot}`;
      for (const t of a.deform) if (t.slot >= ns) return `animation '${a.name}' references missing slot ${t.slot}`;
      for (const t of a.ik) if (t.constraint >= this.ik.length) return `animation '${a.name}' references missing IK constraint`;
    }
    return null;
  }
  boneIndex(name) {
    const i = this.bones.findIndex((b) => b.name === name);
    return i < 0 ? null : i;
  }
  slotIndex(name) {
    const i = this.slots.findIndex((s) => s.name === name);
    return i < 0 ? null : i;
  }
  animation(name) {
    return this.animations.find((a) => a.name === name);
  }
  findSkin(name) {
    return this.skins.find((s) => s.name === name);
  }
  /** Attachments a skin defines for a slot (the default skin when `skinName` is null). */
  skinAttachments(slot, skinName) {
    if (skinName === null || skinName === void 0 || skinName === "default") return this.slots[slot]?.attachments ?? [];
    return this.findSkin(skinName)?.slots.find((e) => e.slot === slot)?.attachments ?? [];
  }
  /** The skins shown, `skin` first and then the extra ones (each name once, only existing skins). */
  activeSkins() {
    const out = [];
    for (const name of [this.skin, ...this.extraSkins ?? []]) if (name && !out.includes(name) && this.findSkin(name)) out.push(name);
    return out;
  }
  /**
   * Resolves an attachment by slot and name: in `skinName`, or by default in the active skins (the
   * last one first), then in the default skin.
   */
  attachment(slot, name, skinName = void 0) {
    if (name === null || name === void 0) return void 0;
    const skins = skinName === void 0 ? this.activeSkins().reverse() : skinName ? [skinName] : [];
    for (const skin of skins) {
      const found = this.skinAttachments(slot, skin).find((a) => a.name === name);
      if (found) return found;
    }
    return this.slots[slot]?.attachments.find((a) => a.name === name);
  }
  /** The mesh that holds geometry for `att` (itself, or the parent of a linked mesh). */
  meshSource(slot, att) {
    if (att.type !== "linkedmesh") return att;
    const parent = this.skinAttachments(slot, att.skin).find((a) => a.name === att.parent) ?? this.attachment(slot, att.parent);
    return parent && parent.type === "mesh" ? parent : null;
  }
  children(bone) {
    const out = [];
    this.bones.forEach((b, i) => {
      if (b.parent === bone) out.push(i);
    });
    return out;
  }
  /** Returns true if `bone` is `ancestor` or one of its descendants. */
  isDescendant(bone, ancestor) {
    let cur = bone;
    while (cur !== null && cur !== void 0) {
      if (cur === ancestor) return true;
      cur = this.bones[cur].parent;
    }
    return false;
  }
  /** Returns a name based on `base` that no bone uses yet. */
  uniqueBoneName(base) {
    return uniqueName(base, (n) => this.boneIndex(n) !== null);
  }
  uniqueSlotName(base) {
    return uniqueName(base, (n) => this.slotIndex(n) !== null);
  }
  /**
   * Adds a bone, inserting it right after its parent's subtree so ordering stays valid.
   * Returns the new bone's index.
   */
  addBone(bone) {
    bone.inherit ??= "normal";
    bone.skinRequired ??= false;
    bone.color ??= null;
    let index2;
    if (bone.parent === null) {
      index2 = this.bones.length;
    } else {
      const p = bone.parent;
      index2 = p + 1;
      while (index2 < this.bones.length && this.isDescendant(index2, p)) index2++;
    }
    this.bones.splice(index2, 0, bone);
    const remap = (i) => i >= index2 ? i + 1 : i;
    this.bones.forEach((b, i) => {
      if (i !== index2 && b.parent !== null) b.parent = remap(b.parent);
    });
    this.remapBoneRefs(remap);
    return index2;
  }
  /** Removes a bone and its descendants, together with their slots, constraints and timelines. */
  removeBone(bone) {
    if (bone === 0) return;
    const removed = this.bones.map((_, i) => this.isDescendant(i, bone));
    const newIndex = [];
    let next = 0;
    for (const r of removed) newIndex.push(r ? null : next++);
    this.bones = this.bones.filter((_, i) => !removed[i]);
    for (const b of this.bones) b.parent = b.parent === null ? null : newIndex[b.parent];
    for (let s = this.slots.length - 1; s >= 0; s--) {
      if (removed[this.slots[s].bone]) this.removeSlot(s);
    }
    this.remapBoneRefs((i) => newIndex[i]);
    pruneConstraints(this);
  }
  /** Moves a bone (and its subtree) under a new parent, preserving bone ordering. */
  reparentBone(bone, newParent) {
    if (bone === 0 || this.isDescendant(newParent, bone)) return;
    const all = this.bones.map((_, i) => i);
    const subtree = all.filter((i) => this.isDescendant(i, bone));
    const order = all.filter((i) => !subtree.includes(i));
    let insertAt = order.indexOf(newParent) + 1;
    while (insertAt < order.length && this.isDescendant(order[insertAt], newParent)) insertAt++;
    const newOrder = [...order.slice(0, insertAt), ...subtree, ...order.slice(insertAt)];
    const newIndex = [];
    newOrder.forEach((old, n) => newIndex[old] = n);
    this.bones[bone].parent = newParent;
    this.bones = newOrder.map((o) => this.bones[o]);
    for (const b of this.bones) if (b.parent !== null) b.parent = newIndex[b.parent];
    this.remapBoneRefs((i) => newIndex[i]);
  }
  removeSlot(slot) {
    this.slots.splice(slot, 1);
    this.remapSlotRefs((i) => i === slot ? null : i > slot ? i - 1 : i);
    pruneConstraints(this);
  }
  /** Moves a slot in draw order from `from` to `to`. */
  moveSlot(from, to) {
    if (from === to || from >= this.slots.length || to >= this.slots.length) return;
    const [s] = this.slots.splice(from, 1);
    this.slots.splice(to, 0, s);
    this.remapSlotRefs((i) => {
      if (i === from) return to;
      if (from < to && i > from && i <= to) return i - 1;
      if (to < from && i >= to && i < from) return i + 1;
      return i;
    });
  }
  /** `map` returns the new index of a slot, or null if it was removed. */
  remapSlotRefs(map) {
    const keep = (i) => map(i) !== null && map(i) !== void 0;
    for (const skin of this.skins) {
      skin.slots = skin.slots.filter((e) => keep(e.slot));
      for (const e of skin.slots) e.slot = map(e.slot);
    }
    for (const a of this.animations) {
      a.slots = a.slots.filter((t) => keep(t.slot));
      for (const t of a.slots) t.slot = map(t.slot);
      a.deform = a.deform.filter((t) => keep(t.slot));
      for (const t of a.deform) t.slot = map(t.slot);
      for (const k of a.drawOrder) {
        if (!k.value) continue;
        k.value = k.value.filter((o) => keep(o.slot));
        for (const o of k.value) o.slot = map(o.slot);
      }
    }
    const clipEnd = (att) => {
      if (att.type === "clipping" && att.end !== null && att.end !== void 0) att.end = keep(att.end) ? map(att.end) : null;
    };
    for (const s of this.slots) s.attachments.forEach(clipEnd);
    for (const skin of this.skins) for (const e of skin.slots) e.attachments.forEach(clipEnd);
  }
  /** `map` returns the new index of a bone, or null if it was removed. */
  remapBoneRefs(map) {
    const keep = (i) => map(i) !== null && map(i) !== void 0;
    const remapWeights = (att) => {
      for (const v of att.weights ?? []) for (const w of v) w.bone = map(w.bone) ?? 0;
    };
    for (const s of this.slots) {
      s.bone = map(s.bone) ?? 0;
      s.attachments.forEach(remapWeights);
    }
    for (const skin of this.skins) {
      skin.bones = skin.bones.filter(keep).map(map);
      for (const e of skin.slots) e.attachments.forEach(remapWeights);
    }
    const removedIk = [];
    this.ik = this.ik.filter((c, i) => {
      const ok = keep(c.target) && c.bones.every(keep);
      if (!ok) removedIk.push(i);
      return ok;
    });
    for (const c of this.ik) {
      c.target = map(c.target);
      c.bones = c.bones.map(map);
    }
    for (const a of this.animations) {
      a.bones = a.bones.filter((t) => keep(t.bone));
      for (const t of a.bones) t.bone = map(t.bone);
      if (removedIk.length) {
        a.ik = a.ik.filter((t) => !removedIk.includes(t.constraint));
        for (const t of a.ik) t.constraint -= removedIk.filter((r) => r < t.constraint).length;
      }
    }
  }
};
function uniqueName(base, taken) {
  if (!taken(base)) return base;
  for (let n = 2; ; n++) {
    const name = `${base}${n}`;
    if (!taken(name)) return name;
  }
}
function num2(v, def, what) {
  if (v === void 0 || v === null) {
    if (def === void 0) throw new LoadError("json", `missing field \`${what}\``);
    return def;
  }
  if (typeof v !== "number" || !Number.isFinite(v)) throw new LoadError("json", `\`${what}\` must be a number`);
  return v;
}
function index(v, what, optional = false) {
  if ((v === void 0 || v === null) && optional) return null;
  if (!Number.isInteger(v) || v < 0) throw new LoadError("json", `\`${what}\` must be a non-negative integer`);
  return v;
}
function str2(v, def, what) {
  if (v === void 0 || v === null) {
    if (def === void 0) throw new LoadError("json", `missing field \`${what}\``);
    return def;
  }
  if (typeof v !== "string") throw new LoadError("json", `\`${what}\` must be a string`);
  return v;
}
function arr(v, what) {
  if (v === void 0 || v === null) return [];
  if (!Array.isArray(v)) throw new LoadError("json", `\`${what}\` must be an array`);
  return v;
}
function vec(v, n, what) {
  if (!Array.isArray(v) || n !== null && v.length !== n) throw new LoadError("json", `\`${what}\` must have ${n} numbers`);
  return v.map((x) => num2(x, void 0, what));
}
var optVec = (v, n, what) => v === void 0 || v === null ? null : vec(v, n, what);
var bool = (v, def) => typeof v === "boolean" ? v : def;
var oneOf = (v, list, def) => list.includes(v) ? v : def;
var raw = (v) => v === void 0 ? void 0 : JSON.parse(JSON.stringify(v));
var extraOf = (o) => o.extra && typeof o.extra === "object" && Object.keys(o.extra).length ? { extra: raw(o.extra) } : {};
var writeExtra = (out, o) => {
  if (o.extra && Object.keys(o.extra).length) out.extra = raw(o.extra);
};
function readTransform(o) {
  return {
    x: num2(o.x, 0, "x"),
    y: num2(o.y, 0, "y"),
    rotation: num2(o.rotation, 0, "rotation"),
    scale_x: num2(o.scale_x, 1, "scale_x"),
    scale_y: num2(o.scale_y, 1, "scale_y"),
    shear_x: num2(o.shear_x, 0, "shear_x"),
    shear_y: num2(o.shear_y, 0, "shear_y")
  };
}
function writeTransform(t) {
  const o = { x: t.x, y: t.y, rotation: t.rotation, scale_x: t.scale_x, scale_y: t.scale_y };
  if (t.shear_x) o.shear_x = t.shear_x;
  if (t.shear_y) o.shear_y = t.shear_y;
  return o;
}
function readKeys(list, what, readValue) {
  return arr(list, what).map((k) => makeKey(num2(k.time, void 0, "time"), readValue(k.value), cloneCurve(k.curve ?? LINEAR)));
}
function writeKeys(keys2, writeValue) {
  return keys2.map((k) => {
    const out = { time: k.time, value: writeValue(k.value) };
    if (k.curve !== LINEAR) out.curve = cloneCurve(k.curve);
    return out;
  });
}
var optName = (v) => v === null || v === void 0 ? null : str2(v, void 0, "value");
var copy = (v) => Array.isArray(v) ? v.slice() : v && typeof v === "object" ? raw(v) : v;
var BONE_VALUE = {
  rotate: (v) => num2(v, void 0, "value"),
  translate: (v) => vec(v, 2, "value"),
  scale: (v) => vec(v, 2, "value"),
  shear: (v) => vec(v, 2, "value"),
  translateX: (v) => num2(v, void 0, "value"),
  translateY: (v) => num2(v, void 0, "value"),
  scaleX: (v) => num2(v, void 0, "value"),
  scaleY: (v) => num2(v, void 0, "value"),
  shearX: (v) => num2(v, void 0, "value"),
  shearY: (v) => num2(v, void 0, "value"),
  inherit: (v) => oneOf(v, INHERIT_MODES, "normal")
};
var SLOT_VALUE = {
  attachment: optName,
  color: (v) => vec(v, 4, "value"),
  rgb: (v) => vec(v, 3, "value"),
  alpha: (v) => num2(v, void 0, "value"),
  rgba2: (v) => vec(v, 7, "value"),
  rgb2: (v) => vec(v, 6, "value")
};
function readAttachment(a) {
  const type = oneOf(a.type, ATTACHMENT_TYPES, "region");
  const out = {
    name: str2(a.name, void 0, "name"),
    type,
    image: str2(a.image, a.name, "image"),
    color: a.color === void 0 ? [1, 1, 1, 1] : vec(a.color, 4, "color")
  };
  if (type === "region" || type === "point") out.offset = readTransform(a);
  if (type === "region" || a.width !== void 0) out.width = num2(a.width, void 0, "width");
  if (type === "region" || a.height !== void 0) out.height = num2(a.height, void 0, "height");
  if (type === "mesh") {
    out.uvs = vec(a.uvs, null, "uvs");
    out.triangles = arr(a.triangles, "triangles").map((i) => index(i, "triangles"));
    out.hull = num2(a.hull, 0, "hull");
    out.edges = a.edges ? arr(a.edges, "edges").map((i) => index(i, "edges")) : null;
  }
  if (type === "linkedmesh") {
    out.parent = str2(a.parent, void 0, "parent");
    out.skin = a.skin === void 0 || a.skin === null ? null : str2(a.skin, void 0, "skin");
    out.deform = bool(a.deform, true);
  }
  if (["mesh", "boundingbox", "path", "clipping"].includes(type)) {
    out.vertices = a.vertices ? vec(a.vertices, null, "vertices") : null;
    out.weights = a.weights ? arr(a.weights, "weights").map(
      (v) => arr(v, "weights").map((w) => ({ bone: index(w.bone, "bone"), x: num2(w.x, 0, "x"), y: num2(w.y, 0, "y"), weight: num2(w.weight, 0, "weight") }))
    ) : null;
    if (type !== "mesh") out.vertexCount = index(a.vertexCount ?? 0, "vertexCount");
  }
  if (type === "path") {
    out.closed = bool(a.closed, false);
    out.constantSpeed = bool(a.constantSpeed, true);
    out.lengths = a.lengths ? vec(a.lengths, null, "lengths") : [];
  }
  if (type === "clipping") out.end = index(a.end, "end", true);
  if (a.sequence !== void 0) out.sequence = raw(a.sequence);
  if (a.colorSet) out.colorSet = true;
  Object.assign(out, extraOf(a));
  return out;
}
function writeAttachment(a) {
  const o = { name: a.name };
  if (a.type !== "region") o.type = a.type;
  if (a.image !== a.name) o.image = a.image;
  if (a.offset) Object.assign(o, writeTransform(a.offset));
  if (a.width !== void 0) o.width = a.width;
  if (a.height !== void 0) o.height = a.height;
  if (a.color && a.color.some((c) => c !== 1)) o.color = a.color.slice();
  for (const k of ["uvs", "triangles", "hull", "edges", "vertices", "vertexCount", "parent", "skin", "deform", "closed", "constantSpeed", "lengths", "end"]) {
    if (a[k] !== void 0 && a[k] !== null) o[k] = copy(a[k]);
  }
  if (a.weights) o.weights = a.weights.map((v) => v.map((w) => ({ ...w })));
  if (a.sequence !== void 0) o.sequence = raw(a.sequence);
  if (a.colorSet) o.colorSet = true;
  writeExtra(o, a);
  return o;
}
function readPlayControls(o) {
  const isObject3 = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  if (!isObject3(o)) return {};
  const out = {};
  for (const [machine, inputs] of Object.entries(o)) {
    if (!isObject3(inputs)) continue;
    const kept = Object.fromEntries(Object.entries(inputs).filter(([, b]) => isObject3(b)));
    if (Object.keys(kept).length) out[machine] = raw(kept);
  }
  return out;
}
function readGuides(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((g) => g && ["x", "y", "d", "a"].includes(g.axis) && Number.isFinite(g.pos)).map((g) => g.locked === true ? { axis: g.axis, pos: g.pos, locked: true } : { axis: g.axis, pos: g.pos });
}
function readSkeleton(o) {
  if (o === null || typeof o !== "object") throw new LoadError("json", "expected an object");
  const sk = new Skeleton();
  sk.format = str2(o.format, FORMAT, "format");
  sk.name = str2(o.name, "", "name");
  if (!Array.isArray(o.bones)) throw new LoadError("json", "missing field `bones`");
  sk.bones = o.bones.map((b) => ({
    ...makeBone(str2(b.name, void 0, "name"), index(b.parent, "parent", true), readTransform(b), num2(b.length, 0, "length")),
    inherit: oneOf(b.inherit, INHERIT_MODES, "normal"),
    skinRequired: bool(b.skinRequired, false),
    color: b.color === void 0 || b.color === null ? null : str2(b.color, void 0, "color"),
    ...extraOf(b)
  }));
  sk.slots = arr(o.slots, "slots").map((s) => ({
    name: str2(s.name, void 0, "name"),
    bone: index(s.bone, "bone"),
    attachments: arr(s.attachments, "attachments").map(readAttachment),
    attachment: s.attachment === void 0 || s.attachment === null ? null : str2(s.attachment, void 0, "attachment"),
    color: s.color === void 0 ? [1, 1, 1, 1] : vec(s.color, 4, "color"),
    dark: optVec(s.dark, 3, "dark"),
    blend: oneOf(s.blend, BLEND_MODES, "normal"),
    ...extraOf(s)
  }));
  sk.skins = arr(o.skins, "skins").map((skin) => ({
    name: str2(skin.name, void 0, "name"),
    slots: arr(skin.slots, "slots").map((e) => ({ slot: index(e.slot, "slot"), attachments: arr(e.attachments, "attachments").map(readAttachment) })),
    bones: arr(skin.bones, "bones").map((b) => index(b, "bones")),
    ik: arr(skin.ik, "ik").map((i) => index(i, "ik")),
    color: skin.color ?? null,
    extra: raw(skin.extra) ?? {}
  }));
  sk.skin = o.skin === void 0 || o.skin === null ? null : str2(o.skin, void 0, "skin");
  sk.extraSkins = arr(o.extraSkins, "extraSkins").map((name) => str2(name, void 0, "extraSkins"));
  sk.ik = arr(o.ik, "ik").map((c) => ({
    name: str2(c.name, void 0, "name"),
    order: num2(c.order, 0, "order"),
    skinRequired: bool(c.skinRequired, false),
    bones: arr(c.bones, "bones").map((b) => index(b, "bones")),
    target: index(c.target, "target"),
    mix: num2(c.mix, 1, "mix"),
    softness: num2(c.softness, 0, "softness"),
    bendPositive: bool(c.bendPositive, true),
    compress: bool(c.compress, false),
    stretch: bool(c.stretch, false),
    uniform: bool(c.uniform, false),
    ...extraOf(c)
  }));
  sk.events = arr(o.events, "events").map((e) => ({
    name: str2(e.name, void 0, "name"),
    int: num2(e.int, 0, "int"),
    float: num2(e.float, 0, "float"),
    string: e.string === void 0 || e.string === null ? null : str2(e.string, void 0, "string"),
    audio: e.audio === void 0 || e.audio === null ? null : str2(e.audio, void 0, "audio"),
    volume: num2(e.volume, 1, "volume"),
    balance: num2(e.balance, 0, "balance"),
    ...extraOf(e)
  }));
  sk.animations = arr(o.animations, "animations").map((a) => {
    const anim = new Animation(str2(a.name, void 0, "name"), num2(a.duration, void 0, "duration"));
    anim.bones = arr(a.bones, "bones").map((t) => {
      const tl = emptyBoneTimeline(index(t.bone, "bone"));
      for (const ch of BONE_CHANNELS) tl[ch] = readKeys(t[ch], ch, BONE_VALUE[ch]);
      return tl;
    });
    anim.slots = arr(a.slots, "slots").map((t) => {
      const tl = emptySlotTimeline(index(t.slot, "slot"));
      for (const ch of SLOT_CHANNELS) tl[ch] = readKeys(t[ch], ch, SLOT_VALUE[ch]);
      return tl;
    });
    anim.deform = arr(a.deform, "deform").map((t) => ({
      skin: t.skin ?? null,
      slot: index(t.slot, "slot"),
      attachment: str2(t.attachment, void 0, "attachment"),
      keys: readKeys(t.keys, "keys", (v) => ({ offset: index(v?.offset ?? 0, "offset"), vertices: vec(v?.vertices ?? [], null, "vertices") }))
    }));
    anim.drawOrder = readKeys(
      a.drawOrder,
      "drawOrder",
      (v) => v === null || v === void 0 ? null : arr(v, "value").map((e) => ({ slot: index(e.slot, "slot"), offset: num2(e.offset, 0, "offset") }))
    );
    anim.events = arr(a.events, "events").map((e) => ({ ...raw(e), time: num2(e.time, 0, "time"), name: str2(e.name, void 0, "name") }));
    anim.ik = arr(a.ik, "ik").map((t) => ({ constraint: index(t.constraint, "constraint"), keys: readKeys(t.keys, "keys", (v) => ({ ...raw(v) })) }));
    anim.extra = raw(a.extra) ?? {};
    anim.markers = arr(a.markers, "markers").map((m) => ({ time: num2(m.time, 0, "time"), name: str2(m.name ?? "", void 0, "name") }));
    if (Array.isArray(a.range) && a.range.length === 2) anim.range = [num2(a.range[0], 0, "range"), num2(a.range[1], 0, "range")];
    return anim;
  });
  sk.images = arr(o.images, "images").map((i) => ({
    name: str2(i.name, void 0, "name"),
    path: i.path === void 0 || i.path === null ? null : str2(i.path, void 0, "path"),
    width: index(i.width, "width"),
    height: index(i.height, "height"),
    // Editor only: the version of its pixels (raised each time a re-import replaces them, so undo
    // finds the right ones), and where its top-left sat in the PSD it came from (for re-import).
    ...Number.isInteger(i.rev) && i.rev > 0 ? { rev: i.rev } : {},
    ...i.source && Number.isFinite(i.source.x) && Number.isFinite(i.source.y) ? { source: { x: i.source.x, y: i.source.y } } : {},
    ...i.svgSource && typeof i.svgSource.file === "string" && typeof i.svgSource.key === "string" && [i.svgSource.x, i.svgSource.y, i.svgSource.scale].every(Number.isFinite) && i.svgSource.scale > 0 ? { svgSource: raw(i.svgSource) } : {},
    ...typeof i.vector === "string" && i.vector ? { vector: i.vector } : {}
  }));
  sk.header = raw(o.header) ?? null;
  sk.extra = raw(o.extra) ?? {};
  sk.settings = readSettings(o.settings);
  sk.settingsInFile = o.settings !== void 0;
  sk.textureFilter = oneOf(o.textureFilter, TEXTURE_FILTERS, "linear");
  sk.atlasPacking = readPackOptions(o.atlasPacking);
  sk.pixelGrid = Number.isFinite(o.pixelGrid) && o.pixelGrid > 0 ? o.pixelGrid : 0;
  sk.meshLocks = readMeshLocks(o.meshLocks);
  sk.hidden = readNameSets(o.hidden);
  sk.locked = readNameSets(o.locked);
  sk.slotGroups = readSlotGroups(o.slotGroups);
  sk.warps = Array.isArray(o.warps) ? o.warps.filter((w) => w && typeof w.name === "string" && w.rect && Number.isInteger(w.cols) && Number.isInteger(w.rows)) : [];
  sk.warpBase = o.warpBase && typeof o.warpBase === "object" && !Array.isArray(o.warpBase) ? o.warpBase : {};
  sk.turns = Array.isArray(o.turns) ? o.turns.filter((x) => x && typeof x.name === "string" && typeof x.bone === "string" && Array.isArray(x.parts)) : [];
  sk.poses = readPoses(o.poses);
  sk.controllers = readControllers(o.controllers);
  sk.stateMachines = readStateMachines(o.stateMachines);
  sk.workspace = oneOf(o.workspace, ["game", "film"], null);
  sk.scene = readScene(o.scene);
  sk.film = readFilm(o.film);
  sk.guides = readGuides(o.guides);
  sk.playControls = readPlayControls(o.playControls);
  sk.playMotion = readPlayControls(o.playMotion);
  sk.playStage = o.playStage !== null && typeof o.playStage === "object" && !Array.isArray(o.playStage) ? raw(o.playStage) : {};
  sk.audio = arr(o.audio, "audio").filter((t) => t && typeof t.sound === "string" && typeof t.animation === "string").map((t) => ({ sound: t.sound, animation: t.animation, offset: Number.isFinite(t.offset) ? t.offset : 0, volume: Number.isFinite(t.volume) ? Math.max(0, t.volume) : 1 }));
  return sk;
}
function readSlotGroups(list) {
  if (!Array.isArray(list)) return [];
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const g of list) {
    if (!g || typeof g.name !== "string" || !g.name || seen.has(g.name) || !Array.isArray(g.slots)) continue;
    seen.add(g.name);
    out.push({
      name: g.name,
      slots: [...new Set(g.slots.filter((n) => typeof n === "string"))],
      ...typeof g.parent === "string" && g.parent !== g.name ? { parent: g.parent } : {}
    });
  }
  return out;
}
function readNameSets(o) {
  const names = (list) => Array.isArray(list) ? [...new Set(list.filter((n) => typeof n === "string"))] : [];
  return { bones: names(o?.bones), slots: names(o?.slots) };
}
function readMeshLocks(o) {
  const out = {};
  if (!o || typeof o !== "object" || Array.isArray(o)) return out;
  for (const [key, list] of Object.entries(o)) {
    if (!Array.isArray(list)) continue;
    const ids = [...new Set(list.filter((i) => Number.isInteger(i) && i >= 0))].sort((a, b) => a - b);
    if (ids.length) out[key] = ids;
  }
  return out;
}
function readSettings(o) {
  const d = defaultSettings();
  if (!o || typeof o !== "object") return d;
  const positive = (v, def, max) => typeof v === "number" && Number.isFinite(v) && v > 0 && v <= max ? v : def;
  const color = (c) => Array.isArray(c) && c.length === 4 && c.every((v) => typeof v === "number" && v >= 0 && v <= 1) ? c.slice() : null;
  const f = o.frame;
  const frame = f && typeof f === "object" && [f.x, f.y].every((v) => typeof v === "number" && Number.isFinite(v)) && positive(f.scale, 0, 1e6) > 0 ? { x: f.x, y: f.y, scale: f.scale, ...f.camera ? { camera: true } : {} } : null;
  return {
    fps: positive(o.fps, d.fps, 240),
    width: Math.round(positive(o.width, d.width, 16384)),
    height: Math.round(positive(o.height, d.height, 16384)),
    background: color(o.background),
    frame
  };
}
function writeSkeleton(sk) {
  const out = {
    format: sk.format,
    name: sk.name,
    bones: sk.bones.map((b) => {
      const o = { name: b.name };
      if (b.parent !== null) o.parent = b.parent;
      o.length = b.length;
      Object.assign(o, writeTransform(b.setup));
      if (b.inherit && b.inherit !== "normal") o.inherit = b.inherit;
      if (b.skinRequired) o.skinRequired = true;
      if (b.color) o.color = b.color;
      writeExtra(o, b);
      return o;
    }),
    slots: sk.slots.map((s) => {
      const o = { name: s.name, bone: s.bone, attachments: s.attachments.map(writeAttachment) };
      if (s.attachment !== null) o.attachment = s.attachment;
      o.color = s.color.slice();
      if (s.dark) o.dark = s.dark.slice();
      if (s.blend && s.blend !== "normal") o.blend = s.blend;
      writeExtra(o, s);
      return o;
    })
  };
  if (sk.skins.length) {
    out.skins = sk.skins.map((skin) => {
      const o = { name: skin.name, slots: skin.slots.map((e) => ({ slot: e.slot, attachments: e.attachments.map(writeAttachment) })) };
      if (skin.bones.length) o.bones = skin.bones.slice();
      if (skin.ik.length) o.ik = skin.ik.slice();
      if (skin.color) o.color = skin.color;
      if (Object.keys(skin.extra ?? {}).length) o.extra = raw(skin.extra);
      return o;
    });
  }
  if (sk.skin) out.skin = sk.skin;
  if (sk.extraSkins?.length) out.extraSkins = sk.extraSkins.slice();
  if (sk.ik.length) out.ik = sk.ik.map((c) => ({ ...c, bones: c.bones.slice() }));
  if (sk.events.length) out.events = sk.events.map((e) => ({ ...e }));
  out.animations = sk.animations.map((a) => {
    const o = { name: a.name, duration: a.duration };
    if (a.bones.length) {
      o.bones = a.bones.map((t) => {
        const tl = { bone: t.bone };
        for (const ch of BONE_CHANNELS) if (t[ch].length) tl[ch] = writeKeys(t[ch], copy);
        return tl;
      });
    }
    if (a.slots.length) {
      o.slots = a.slots.map((t) => {
        const tl = { slot: t.slot };
        for (const ch of SLOT_CHANNELS) if (t[ch].length) tl[ch] = writeKeys(t[ch], copy);
        return tl;
      });
    }
    if (a.deform.length) {
      o.deform = a.deform.map((t) => ({
        skin: t.skin,
        slot: t.slot,
        attachment: t.attachment,
        keys: writeKeys(t.keys, (v) => ({ offset: v.offset, vertices: v.vertices.slice() }))
      }));
    }
    if (a.drawOrder.length) o.drawOrder = writeKeys(a.drawOrder, (v) => v ? v.map((e) => ({ ...e })) : null);
    if (a.events.length) o.events = a.events.map((e) => ({ ...e }));
    if (a.ik.length) o.ik = a.ik.map((t) => ({ constraint: t.constraint, keys: writeKeys(t.keys, (v) => ({ ...v })) }));
    if (Object.keys(a.extra).length) o.extra = raw(a.extra);
    if (a.markers?.length) o.markers = a.markers.map((m) => ({ time: m.time, name: m.name }));
    if (a.range) o.range = a.range.slice();
    return o;
  });
  if (sk.images.length) {
    out.images = sk.images.map((i) => {
      const o = { name: i.name };
      if (i.path !== null) o.path = i.path;
      o.width = i.width;
      o.height = i.height;
      if (i.rev > 0) o.rev = i.rev;
      if (i.source) o.source = { x: i.source.x, y: i.source.y };
      if (i.svgSource) o.svgSource = raw(i.svgSource);
      if (i.vector) o.vector = i.vector;
      return o;
    });
  }
  if (sk.header) out.header = raw(sk.header);
  if (Object.keys(sk.extra).length) out.extra = raw(sk.extra);
  if (sk.settingsInFile || JSON.stringify(sk.settings) !== JSON.stringify(defaultSettings())) out.settings = raw(sk.settings);
  if (sk.textureFilter !== "linear") out.textureFilter = sk.textureFilter;
  if (!isDefaultPacking(sk.atlasPacking)) out.atlasPacking = { ...sk.atlasPacking };
  if (sk.pixelGrid > 0) out.pixelGrid = sk.pixelGrid;
  if (Object.keys(sk.meshLocks).length) out.meshLocks = raw(sk.meshLocks);
  if (sk.hidden.bones.length || sk.hidden.slots.length) out.hidden = raw(sk.hidden);
  if (sk.locked.bones.length || sk.locked.slots.length) out.locked = raw(sk.locked);
  if (sk.slotGroups.length) out.slotGroups = raw(sk.slotGroups);
  if (sk.turns.length) out.turns = raw(sk.turns);
  if (sk.warps.length) out.warps = raw(sk.warps);
  if (Object.keys(sk.warpBase).length) out.warpBase = raw(sk.warpBase);
  if (sk.poses.length) out.poses = raw(sk.poses);
  if (sk.controllers.length) out.controllers = raw(sk.controllers);
  if (sk.workspace) out.workspace = sk.workspace;
  if (sk.audio.length) out.audio = raw(sk.audio);
  if (sk.scene) out.scene = raw(sk.scene);
  if (sk.film) out.film = raw(sk.film);
  if (hasStateMachines(sk.stateMachines)) out.stateMachines = raw(sk.stateMachines);
  if (sk.guides.length) out.guides = sk.guides.map((g) => g.locked ? { axis: g.axis, pos: g.pos, locked: true } : { axis: g.axis, pos: g.pos });
  if (Object.keys(sk.playControls).length) out.playControls = raw(sk.playControls);
  if (Object.keys(sk.playMotion).length) out.playMotion = raw(sk.playMotion);
  if (Object.keys(sk.playStage).length) out.playStage = raw(sk.playStage);
  return out;
}

// ../../home/claude/rg/x/rigby2d-develop/src/core/state.js
var TrackEntry = class {
  constructor(track, animation, name, looping, mix, delay) {
    this.track = track;
    this.animation = animation;
    this.name = name;
    this.looping = looping;
    this.mixDuration = mix;
    this.mixTime = 0;
    this.delay = delay;
    this.time = 0;
    this.lastTime = -1;
    this.fresh = true;
    this.alpha = 1;
    this.timeScale = 1;
    this.previous = null;
    this.queue = [];
  }
  /** Mix progress in [0, 1]: how much this entry has replaced the previous one. */
  mix() {
    return this.mixDuration > 0 ? Math.min(1, this.mixTime / this.mixDuration) : 1;
  }
};
var AnimationState = class {
  constructor() {
    this.tracks = [];
    this.speed = 1;
    this.listeners = [];
    this.physicsDelta = 0;
  }
  /**
   * Listens for playback callbacks. A listener may have any of: `start(entry)`, `end(entry)`
   * (replaced or cleared), `complete(entry)` (reached its end; every loop for looping entries)
   * and `event(entry, event)` where event is { name, time, int, float, string, audio, volume,
   * balance }. Returns a function that removes the listener.
   */
  addListener(listener) {
    this.listeners.push(listener);
    return () => {
      const i = this.listeners.indexOf(listener);
      if (i >= 0) this.listeners.splice(i, 1);
    };
  }
  notify(kind, entry, event) {
    for (const l of this.listeners) l[kind]?.(entry, event);
  }
  /** Base track: starts `name`, crossfading over `mix` seconds. Returns false if not found. */
  play(sk, name, looping, mix = 0) {
    return this.setAnimation(sk, 0, name, looping, mix) !== null;
  }
  /**
   * Starts `name` on `track` now, crossfading from what it played over `mix` seconds and
   * dropping anything queued. Returns the entry, or null if no animation has that name.
   */
  setAnimation(sk, track, name, looping, mix = 0) {
    const animation = sk.animations.findIndex((a) => a.name === name);
    if (animation < 0) return null;
    const entry = new TrackEntry(track, animation, name, looping, mix, null);
    const current = this.tracks[track];
    if (current) {
      for (const q of current.queue) this.notify("end", q);
      current.queue = [];
      this.replace(current, entry);
    } else {
      this.tracks[track] = entry;
      this.notify("start", entry);
    }
    return entry;
  }
  /**
   * Queues `name` on `track` after the current entry (or the last queued one): when it ends,
   * or `delay` seconds after it starts. Starts right away on an empty track.
   */
  addAnimation(sk, track, name, looping, mix = 0, delay = null) {
    const current = this.tracks[track];
    if (!current) return this.setAnimation(sk, track, name, looping, mix);
    const animation = sk.animations.findIndex((a) => a.name === name);
    if (animation < 0) return null;
    const entry = new TrackEntry(track, animation, name, looping, mix, delay);
    current.queue.push(entry);
    return entry;
  }
  /** Stops a track (its animation stops affecting the pose). */
  clearTrack(track) {
    const current = this.tracks[track];
    if (!current) return;
    for (const e of [current.previous, current, ...current.queue]) if (e) this.notify("end", e);
    this.tracks[track] = void 0;
  }
  stop() {
    this.tracks.forEach((_, i) => this.clearTrack(i));
    this.tracks = [];
  }
  /** The base track's entry (kept for simple use: `state.current.time`). */
  get current() {
    return this.tracks[0] ?? null;
  }
  currentTime() {
    return this.current ? this.current.time : null;
  }
  replace(from, to) {
    if (from.previous) this.notify("end", from.previous);
    from.previous = null;
    to.previous = to.mixDuration > 0 ? from : null;
    if (!to.previous) this.notify("end", from);
    this.tracks[to.track] = to;
    this.notify("start", to);
  }
  /** Advances time by `dt` seconds, starting queued entries and firing events. */
  update(sk, dt) {
    if (typeof sk === "number") [sk, dt] = [null, sk];
    dt *= this.speed;
    this.physicsDelta += dt;
    for (const entry of [...this.tracks]) {
      if (!entry) continue;
      this.advance(sk, entry, dt);
      const next = entry.queue[0];
      if (next && sk) {
        const anim = sk.animations[entry.animation];
        const start = next.delay ?? Math.max(0, (anim?.duration ?? 0) - next.mixDuration);
        if (entry.time >= start) {
          entry.queue.shift();
          next.queue = entry.queue;
          entry.queue = [];
          next.time = Math.max(0, entry.time - start);
          next.mixTime = next.time;
          next.lastTime = -1;
          next.fresh = false;
          this.replace(entry, next);
          this.fireEvents(sk, next);
        }
      }
    }
  }
  advance(sk, entry, dt) {
    const step = dt * entry.timeScale;
    entry.lastTime = entry.fresh ? -1 : entry.time;
    entry.fresh = false;
    entry.time += step;
    entry.mixTime += step;
    if (sk) this.fireEvents(sk, entry);
    if (entry.previous) {
      entry.previous.lastTime = entry.previous.time;
      entry.previous.time += dt * entry.previous.timeScale;
      if (sk) this.fireEvents(sk, entry.previous);
      if (entry.mixTime >= entry.mixDuration) {
        this.notify("end", entry.previous);
        entry.previous = null;
      }
    }
  }
  /** Fires the events and completions between an entry's last and current time. */
  fireEvents(sk, entry) {
    const anim = sk.animations[entry.animation];
    if (!anim) return;
    const d = anim.duration;
    const from = entry.lastTime;
    const to = entry.time;
    if (to < from) return;
    const fire = (t0, t1, loop) => {
      for (const e of anim.events) {
        if (e.time > t0 && e.time <= t1) this.notify("event", entry, eventData(sk, e, loop));
      }
    };
    if (!entry.looping || d <= 0) {
      fire(from, Math.min(to, d), 0);
      if (from < d && to >= d) this.notify("complete", entry);
      return;
    }
    const startLoop = Math.floor(Math.max(from, 0) / d);
    const endLoop = Math.floor(to / d);
    for (let loop = startLoop; loop <= endLoop; loop++) {
      const t0 = loop === startLoop ? from - loop * d : -1;
      const t1 = loop === endLoop ? to - loop * d : d;
      fire(t0, t1, loop);
      if (loop < endLoop) this.notify("complete", entry);
    }
  }
  /** Resets `pose` to setup, applies every track in order and updates world transforms. */
  apply(sk, pose) {
    pose.reset(sk);
    pose.physicsDelta = this.physicsDelta;
    this.physicsDelta = 0;
    for (const entry of this.tracks) {
      if (!entry) continue;
      const layer = entry.track === 0 ? 1 : entry.alpha;
      if (entry.previous) applyEntry(sk, pose, entry.previous, layer * entry.previous.alpha);
      applyEntry(sk, pose, entry, (entry.previous ? entry.mix() : 1) * (entry.track === 0 ? entry.alpha : layer));
    }
    pose.updateWorld(sk);
  }
};
function eventData(sk, key, loop) {
  const def = sk.events.find((e) => e.name === key.name) ?? {};
  return {
    name: key.name,
    time: key.time,
    loop,
    int: key.int ?? def.int ?? 0,
    float: key.float ?? def.float ?? 0,
    string: key.string ?? def.string ?? null,
    audio: def.audio ?? null,
    volume: key.volume ?? def.volume ?? 1,
    balance: key.balance ?? def.balance ?? 0
  };
}
function remEuclid(a, b) {
  return (a % b + b) % b;
}
function applyEntry(sk, pose, entry, alpha) {
  const anim = sk.animations[entry.animation];
  if (!anim || alpha <= 0) return;
  const time = entry.looping && anim.duration > 0 ? remEuclid(entry.time, anim.duration) : Math.min(entry.time, anim.duration);
  pose.apply(sk, anim, time, Math.min(1, alpha));
}

// ../../home/claude/rg/x/rigby2d-develop/src/core/blend2d.js
var TAU = Math.PI * 2;

// ../../home/claude/rg/x/rigby2d-develop/src/core/statemachine.js
var INPUT = Object.freeze({ bool: 0, number: 1, trigger: 2, enum: 3, vector2: 4 });
var STATE = Object.freeze({ animation: 0, blend1d: 1, blend2d: 2, direct: 3, empty: 4 });
var SYNC = Object.freeze({ normalized: 0, markers: 1, none: 2 });
var OP = Object.freeze({ "==": 0, "!=": 1, "<": 2, "<=": 3, ">": 4, ">=": 5 });
var COND = Object.freeze({ bool: 0, trigger: 1, number: 2, enum: 3, x: 4, y: 5, length: 6 });
var CURVE = Object.freeze({ linear: 0, smooth: 1, bezier: 2 });
var INTERRUPT = Object.freeze({ none: 0, source: 1, target: 2, sourceThenTarget: 3, targetThenSource: 4 });
var ACTION = Object.freeze({ setInput: 0, fire: 1, event: 2 });
var FROM_ANY = -1;
var FORCED = Object.freeze({
  index: -1,
  from: FROM_ANY,
  fromGroup: -1,
  to: 0,
  conditions: [],
  exitTime: -1,
  duration: 0,
  normalizedDuration: false,
  offset: 0,
  curve: CURVE.linear,
  bezier: null,
  inertialize: false,
  syncMarkers: false,
  interrupt: INTERRUPT.none,
  ordered: true,
  self: true,
  actions: []
});

// ../../home/claude/rg/x/rigby2d-develop/src/core/interop.js
function isSkeletonJson(obj) {
  return !!obj && typeof obj === "object" && !!obj.skeleton && typeof obj.skeleton === "object" && Array.isArray(obj.bones);
}
function hexToColor(hex, def) {
  if (typeof hex !== "string" || !/^[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(hex)) return def.slice();
  const c = [];
  for (let i = 0; i < hex.length; i += 2) c.push(parseInt(hex.slice(i, i + 2), 16) / 255);
  if (c.length === 3 && def.length === 4) c.push(1);
  return c;
}
var VERSION_FIELD = "spine";
var WHITE = [1, 1, 1, 1];
var DEFAULT_ATTACHMENT_COLORS = { boundingbox: "60F000FF", path: "FF7F00FF", point: "F1F100FF", clipping: "CE3A3AFF" };
var KNOWN_ATTACHMENT_FIELDS = /* @__PURE__ */ new Set([
  "type",
  "name",
  "path",
  "x",
  "y",
  "rotation",
  "scaleX",
  "scaleY",
  "width",
  "height",
  "color",
  "uvs",
  "triangles",
  "hull",
  "edges",
  "vertices",
  "vertexCount",
  "parent",
  "source",
  "skin",
  "deform",
  "timelines",
  "closed",
  "constantSpeed",
  "lengths",
  "end",
  "sequence"
]);
var rest = (o, known) => {
  const out = {};
  for (const [k, v] of Object.entries(o)) if (!known.has(k)) out[k] = v;
  return Object.keys(out).length ? out : void 0;
};
var clone2 = (v) => v === void 0 ? void 0 : JSON.parse(JSON.stringify(v));
var entries = (o) => o && typeof o === "object" ? Object.entries(o) : [];
function usesAbsoluteCurves(obj) {
  const major = Number(String(obj.skeleton[VERSION_FIELD] ?? "3.8").split(".")[0]);
  if (major !== 0) return major >= 4;
  return entries(obj.animations).some(([, anim]) => entries(anim.bones).some(([, timeline]) => Array.isArray(timeline.rotate) && timeline.rotate.some((key) => typeof key.value === "number")));
}
function decodeVertices(vertices, count) {
  if (!Array.isArray(vertices)) return { vertices: [], weights: null };
  if (vertices.length <= count * 2) return { vertices: vertices.slice(), weights: null };
  const weights = [];
  for (let i = 0; i < vertices.length && weights.length < count; ) {
    const n = vertices[i++];
    const v = [];
    for (let j = 0; j < n; j++) v.push({ bone: vertices[i++], x: vertices[i++], y: vertices[i++], weight: vertices[i++] });
    weights.push(v);
  }
  return { vertices: null, weights };
}
function readSkeletonJson(obj, name = "skeleton") {
  if (!isSkeletonJson(obj)) throw new Error("not a skeleton JSON file");
  const v4 = usesAbsoluteCurves(obj);
  const warnings = [];
  const sk = new Skeleton();
  sk.name = name;
  const { [VERSION_FIELD]: version_, ...header } = obj.skeleton;
  sk.header = { version: version_ ?? null, ...clone2(header) };
  if (typeof header.fps === "number" && header.fps > 0) sk.settings.fps = header.fps;
  for (const key of Object.keys(obj)) {
    if (!["skeleton", "bones", "slots", "constraints", "ik", "transform", "path", "physics", "skins", "events", "animations", "stateMachines"].includes(key)) {
      sk.extra[key] = clone2(obj[key]);
    }
  }
  sk.stateMachines = readStateMachines(obj.stateMachines, warnings);
  const boneIndex = /* @__PURE__ */ new Map();
  sk.bones = obj.bones.map((b, i) => {
    boneIndex.set(b.name, i);
    const parent = b.parent === void 0 ? null : boneIndex.get(b.parent);
    if (parent === void 0) throw new Error(`bone '${b.name}' references unknown parent '${b.parent}'`);
    const bone2 = makeBone(
      b.name,
      parent,
      {
        x: b.x ?? 0,
        y: b.y ?? 0,
        rotation: b.rotation ?? 0,
        scale_x: b.scaleX ?? 1,
        scale_y: b.scaleY ?? 1,
        shear_x: b.shearX ?? 0,
        shear_y: b.shearY ?? 0
      },
      b.length ?? 0
    );
    const inherit = b.inherit ?? b.transform ?? "normal";
    bone2.inherit = INHERIT_MODES.includes(inherit) ? inherit : "normal";
    bone2.skinRequired = !!b.skin;
    bone2.color = b.color ?? null;
    const extra = rest(b, /* @__PURE__ */ new Set(["name", "parent", "length", "x", "y", "rotation", "scaleX", "scaleY", "shearX", "shearY", "inherit", "transform", "skin", "color"]));
    if (extra) bone2.extra = extra;
    return bone2;
  });
  const bone = (n) => {
    const i = boneIndex.get(n);
    if (i === void 0) throw new Error(`unknown bone '${n}'`);
    return i;
  };
  const slotIndex = /* @__PURE__ */ new Map();
  sk.slots = (obj.slots ?? []).map((s, i) => {
    slotIndex.set(s.name, i);
    const slot2 = {
      name: s.name,
      bone: bone(s.bone),
      attachments: [],
      attachment: s.attachment ?? null,
      color: hexToColor(s.color, WHITE),
      dark: s.dark ? hexToColor(s.dark, [0, 0, 0]) : null,
      blend: s.blend ?? "normal"
    };
    const extra = rest(s, /* @__PURE__ */ new Set(["name", "bone", "attachment", "color", "dark", "blend"]));
    if (extra) slot2.extra = extra;
    return slot2;
  });
  const slot = (n) => {
    const i = slotIndex.get(n);
    if (i === void 0) throw new Error(`unknown slot '${n}'`);
    return i;
  };
  const unified = Array.isArray(obj.constraints) ? obj.constraints : null;
  const ikSource = unified ? unified.map((c, i) => ({ ...c, order: c.order ?? i })).filter((c) => c.type === "ik") : obj.ik ?? [];
  if (unified) {
    const others = unified.map((data, index2) => ({ index: index2, data: clone2(data) })).filter((e) => e.data.type !== "ik");
    if (others.length) sk.extra.constraints = others;
    const skipped = others.filter((e) => !["transform", "path", "physics", "slider"].includes(e.data.type)).length;
    if (skipped) warnings.push(`${skipped} constraint(s) of unknown types are kept but not evaluated`);
  }
  sk.ik = ikSource.map((c, i) => {
    const ik = {
      name: c.name,
      order: c.order ?? i,
      skinRequired: !!c.skin,
      bones: (c.bones ?? []).map(bone),
      target: bone(c.target),
      mix: c.mix ?? 1,
      softness: c.softness ?? 0,
      bendPositive: c.bendPositive ?? true,
      compress: !!c.compress,
      stretch: !!c.stretch,
      uniform: !!c.uniform
    };
    const extra = rest(c, /* @__PURE__ */ new Set(["type", "name", "order", "skin", "bones", "target", "mix", "softness", "bendPositive", "compress", "stretch", "uniform"]));
    if (extra) ik.extra = extra;
    return ik;
  });
  const ikIndex = new Map(sk.ik.map((c, i) => [c.name, i]));
  for (const key of ["transform", "path", "physics"]) {
    if (obj[key]?.length) {
      sk.extra[key] = clone2(obj[key]);
    }
  }
  const skins = Array.isArray(obj.skins) ? obj.skins : entries(obj.skins).map(([skinName, attachments]) => ({ name: skinName, attachments }));
  for (const skin of skins) {
    const slotEntries = [];
    for (const [slotName, atts] of entries(skin.attachments)) {
      const s = slot(slotName);
      const list = entries(atts).map(([key, a]) => readAttachment2(key, a, slot));
      if (skin.name === "default") sk.slots[s].attachments.push(...list);
      else slotEntries.push({ slot: s, attachments: list });
    }
    if (skin.name === "default") continue;
    const extra = {};
    for (const key of ["transform", "path", "physics"]) if (skin[key]) extra[key] = clone2(skin[key]);
    const other = rest(skin, /* @__PURE__ */ new Set(["name", "attachments", "bones", "ik", "transform", "path", "physics", "color"]));
    if (other) Object.assign(extra, other);
    sk.skins.push({
      name: skin.name,
      slots: slotEntries,
      bones: (skin.bones ?? []).map(bone),
      ik: (skin.ik ?? []).map((n) => ikIndex.get(n)).filter((i) => i !== void 0),
      color: skin.color ?? null,
      extra
    });
  }
  sk.events = entries(obj.events).map(([eventName, e]) => ({
    name: eventName,
    int: e.int ?? 0,
    float: e.float ?? 0,
    string: e.string ?? null,
    audio: e.audio ?? null,
    volume: e.volume ?? 1,
    balance: e.balance ?? 0
  }));
  const ctx = { v4, bone, slot, ikIndex, sk, warnings };
  sk.animations = entries(obj.animations).map(([animName, a]) => readAnimation(animName, a, ctx));
  adoptMarkers(sk);
  const err = sk.validate();
  if (err) throw new Error(err);
  return { skeleton: sk, warnings };
}
function readAttachment2(key, a, slot) {
  const type = a.type ?? "region";
  const att = { name: key, type, image: a.path ?? a.name ?? key };
  if (a.name !== void 0 && a.name !== key) att.sourceName = a.name;
  att.color = hexToColor(a.color, hexToColor(DEFAULT_ATTACHMENT_COLORS[type], WHITE));
  if (a.color !== void 0 && DEFAULT_ATTACHMENT_COLORS[type]) att.colorSet = true;
  if (type === "region" || type === "point") {
    att.offset = { x: a.x ?? 0, y: a.y ?? 0, rotation: a.rotation ?? 0, scale_x: a.scaleX ?? 1, scale_y: a.scaleY ?? 1, shear_x: 0, shear_y: 0 };
  }
  if (type === "region") {
    att.width = a.width ?? 0;
    att.height = a.height ?? 0;
  }
  if (type === "mesh") {
    att.uvs = (a.uvs ?? []).slice();
    att.triangles = (a.triangles ?? []).slice();
    att.hull = a.hull ?? 0;
    att.edges = a.edges ? a.edges.slice() : null;
    att.width = a.width ?? 0;
    att.height = a.height ?? 0;
    Object.assign(att, decodeVertices(a.vertices, att.uvs.length / 2));
  }
  if (type === "linkedmesh") {
    att.parent = a.parent ?? a.source;
    att.skin = a.skin ?? null;
    att.deform = a.deform ?? a.timelines ?? true;
    att.width = a.width ?? 0;
    att.height = a.height ?? 0;
  }
  if (type === "boundingbox" || type === "path" || type === "clipping") {
    att.vertexCount = a.vertexCount ?? 0;
    Object.assign(att, decodeVertices(a.vertices, att.vertexCount));
  }
  if (type === "path") {
    att.closed = !!a.closed;
    att.constantSpeed = a.constantSpeed ?? true;
    att.lengths = (a.lengths ?? []).slice();
  }
  if (type === "clipping") att.end = a.end === void 0 ? null : slot(a.end);
  if (a.sequence !== void 0) att.sequence = clone2(a.sequence);
  const extra = rest(a, KNOWN_ATTACHMENT_FIELDS);
  if (extra) att.extra = extra;
  return att;
}
function readCurve(key, next, values, nextValues, v4) {
  const c = key.curve;
  if (c === void 0 || c === null) return LINEAR;
  if (c === "stepped") return STEPPED;
  if (typeof c === "number") return { bezier: [c, key.c2 ?? 0, key.c3 ?? 1, key.c4 ?? 1] };
  if (!Array.isArray(c)) return LINEAR;
  if (!v4 && c.length === 4) return { bezier: c.slice() };
  if (!next) return LINEAR;
  const curve = normalizeCurve(c, key, next, values, nextValues);
  if (curve !== LINEAR) curve.src = { curve: c.slice(), t1: key.time ?? 0, t2: next.time ?? 0, v: values.slice(), nv: nextValues.slice() };
  return curve;
}
function normalizeCurve(c, key, next, values, nextValues) {
  const t1 = key.time ?? 0;
  const t2 = next.time ?? 0;
  const dt = t2 - t1 || 1;
  const beziers = [];
  for (let i = 0; i + 3 < c.length && beziers.length < values.length; i += 4) {
    const v1 = values[beziers.length];
    const dv = nextValues[beziers.length] - v1;
    if (Math.abs(dv) <= 1e-9) {
      beziers.push(null);
      continue;
    }
    beziers.push([(c[i] - t1) / dt, (c[i + 1] - v1) / dv, (c[i + 2] - t1) / dt, (c[i + 3] - v1) / dv]);
  }
  if (!beziers.length) return LINEAR;
  const known = beziers.filter(Boolean);
  if (!known.length) return { bezier: [(c[0] - t1) / dt, 0, (c[2] - t1) / dt, 1].map(round5) };
  const shared = known.every((b) => b.every((v, i) => Math.abs(v - known[0][i]) < 1e-4));
  if (beziers.length === 1 || shared) return { bezier: known[0].map(round5) };
  return { beziers: beziers.map((b) => (b ?? known[0]).map(round5)) };
}
var round5 = (v) => Math.round(v * 1e5) / 1e5;
function readNumericKeys(list, valuesOf, v4) {
  const keys2 = list ?? [];
  return keys2.map((k, i) => {
    const values = valuesOf(k);
    const next = keys2[i + 1];
    const curve = readCurve(k, next, values, next ? valuesOf(next) : values, v4);
    return makeKey(k.time ?? 0, values.length === 1 ? values[0] : values, curve);
  });
}
function readAnimation(name, a, { v4, bone, slot, ikIndex, sk, warnings }) {
  const anim = new Animation(name, 0);
  const val = (k, field, def) => k[field] ?? def;
  for (const [boneName, timelines] of entries(a.bones)) {
    const tl = emptyBoneTimeline(bone(boneName));
    for (const [kind, keys2] of entries(timelines)) {
      switch (kind) {
        case "rotate":
          tl.rotate = readNumericKeys(keys2, (k) => [k.value ?? k.angle ?? 0], v4);
          break;
        case "translate":
          tl.translate = readNumericKeys(keys2, (k) => [val(k, "x", 0), val(k, "y", 0)], v4);
          break;
        case "scale":
          tl.scale = readNumericKeys(keys2, (k) => [val(k, "x", 1), val(k, "y", 1)], v4);
          break;
        case "shear":
          tl.shear = readNumericKeys(keys2, (k) => [val(k, "x", 0), val(k, "y", 0)], v4);
          break;
        case "translatex":
        case "translatey":
        case "scalex":
        case "scaley":
        case "shearx":
        case "sheary": {
          const channel = { translatex: "translateX", translatey: "translateY", scalex: "scaleX", scaley: "scaleY", shearx: "shearX", sheary: "shearY" }[kind];
          const def = kind.startsWith("scale") ? 1 : 0;
          tl[channel] = readNumericKeys(keys2, (k) => [k.value ?? def], v4);
          break;
        }
        case "inherit":
        case "transform":
          tl.inherit = (keys2 ?? []).map((k) => makeKey(k.time ?? 0, k.inherit ?? k.value ?? "normal", STEPPED));
          break;
        default:
          (anim.extra.bones ??= {})[boneName] = { ...anim.extra.bones?.[boneName] ?? {}, [kind]: clone2(keys2) };
          warnings.push(`animation '${name}': unsupported bone timeline '${kind}' kept as-is`);
      }
    }
    anim.bones.push(tl);
  }
  for (const [slotName, timelines] of entries(a.slots)) {
    const tl = emptySlotTimeline(slot(slotName));
    for (const [kind, keys2] of entries(timelines)) {
      switch (kind) {
        case "attachment":
          tl.attachment = (keys2 ?? []).map((k) => makeKey(k.time ?? 0, k.name ?? null, STEPPED));
          break;
        case "color":
        case "rgba":
          tl.color = readNumericKeys(keys2, (k) => hexToColor(k.color, WHITE), v4);
          break;
        case "rgb":
          tl.rgb = readNumericKeys(keys2, (k) => hexToColor(k.color, [1, 1, 1]), v4);
          break;
        case "alpha":
          tl.alpha = readNumericKeys(keys2, (k) => [k.value ?? 0], v4);
          break;
        case "twoColor":
        case "rgba2":
          tl.rgba2 = readNumericKeys(keys2, (k) => [...hexToColor(k.light, WHITE), ...hexToColor(k.dark, [0, 0, 0])], v4);
          break;
        case "rgb2":
          tl.rgb2 = readNumericKeys(keys2, (k) => [...hexToColor(k.light, [1, 1, 1]), ...hexToColor(k.dark, [0, 0, 0])], v4);
          break;
        default:
          (anim.extra.slots ??= {})[slotName] = { ...anim.extra.slots?.[slotName] ?? {}, [kind]: clone2(keys2) };
          warnings.push(`animation '${name}': unsupported slot timeline '${kind}' kept as-is`);
      }
    }
    anim.slots.push(tl);
  }
  const readDeform = (skinName, slotName, attName, keys2) => {
    anim.deform.push({
      skin: skinName === "default" ? null : skinName,
      slot: slot(slotName),
      attachment: attName,
      keys: (keys2 ?? []).map((k, i) => {
        const next = keys2[i + 1];
        return makeKey(k.time ?? 0, { offset: k.offset ?? 0, vertices: (k.vertices ?? []).slice() }, readCurve(k, next, [0], [1], v4));
      })
    });
  };
  for (const [skinName, slots] of entries(a.deform)) {
    for (const [slotName, atts] of entries(slots)) for (const [attName, keys2] of entries(atts)) readDeform(skinName, slotName, attName, keys2);
  }
  for (const [skinName, slots] of entries(a.attachments)) {
    for (const [slotName, atts] of entries(slots)) {
      for (const [attName, timelines] of entries(atts)) {
        if (timelines.deform) readDeform(skinName, slotName, attName, timelines.deform);
        const others = rest(timelines, /* @__PURE__ */ new Set(["deform"]));
        if (others) (((anim.extra.attachments ??= {})[skinName] ??= {})[slotName] ??= {})[attName] = clone2(others);
      }
    }
  }
  const drawOrder = a.drawOrder ?? a.draworder;
  anim.drawOrder = (drawOrder ?? []).map(
    (k) => makeKey(k.time ?? 0, k.offsets ? k.offsets.map((o) => ({ slot: slot(o.slot), offset: o.offset ?? 0 })) : null, STEPPED)
  );
  anim.events = (a.events ?? []).map((e) => ({ ...clone2(e), time: e.time ?? 0 }));
  for (const [ikName, keys2] of entries(a.ik)) {
    const constraint = ikIndex.get(ikName);
    if (constraint === void 0) continue;
    anim.ik.push({
      constraint,
      keys: (keys2 ?? []).map((k) => {
        const value = {
          mix: k.mix ?? 1,
          softness: k.softness ?? 0,
          bendPositive: k.bendPositive ?? true,
          compress: !!k.compress,
          stretch: !!k.stretch
        };
        if (k.curve !== void 0) value.curve = clone2(k.curve);
        return makeKey(k.time ?? 0, value, LINEAR);
      })
    });
  }
  for (const key of ["transform", "path", "physics"]) if (a[key]) anim.extra[key] = clone2(a[key]);
  const unknown = rest(a, /* @__PURE__ */ new Set(["bones", "slots", "deform", "attachments", "drawOrder", "draworder", "events", "ik", "transform", "path", "physics"]));
  if (unknown) Object.assign(anim.extra, unknown);
  anim.duration = lastTime(a, anim);
  return anim;
}
function lastTime(raw2, anim) {
  let max = anim.lastKeyTime();
  const scan = (v) => {
    if (Array.isArray(v)) {
      for (const k of v) if (k && typeof k === "object" && typeof k.time === "number") max = Math.max(max, k.time);
      v.forEach(scan);
    } else if (v && typeof v === "object") Object.values(v).forEach(scan);
  };
  for (const key of ["transform", "path", "physics", "attachments"]) scan(raw2[key]);
  return max;
}
function adoptMarkers(sk) {
  const stored = sk.stateMachines?.markers;
  if (!sk.stateMachines || stored === void 0) return;
  delete sk.stateMachines.markers;
  if (!stored || typeof stored !== "object" || Array.isArray(stored)) return;
  for (const anim of sk.animations) {
    const list = stored[anim.name];
    if (!Array.isArray(list) || anim.markers?.length) continue;
    anim.markers = list.filter((m) => m && typeof m.time === "number" && Number.isFinite(m.time)).map((m) => ({ time: m.time, name: typeof m.name === "string" ? m.name : "" }));
  }
}

// ../../home/claude/rg/x/rigby2d-develop/src/core/binary.js
var TRANSFORM_MIXES = [
  ["mixRotate", "rotate"],
  ["mixX", "x"],
  ["mixY", "y", 1],
  ["mixScaleX", "scaleX"],
  ["mixScaleY", "scaleY", 3],
  ["mixShearY", "shearY"]
];
var TRANSFORM_KEY_MIXES = TRANSFORM_MIXES.map(([key]) => key);

// main.js
var D2R = Math.PI / 180;
function keys(list, n) {
  return list.map((k, i) => {
    const nx = list[i + 1], o = { time: k[0] };
    if (n === 1) o.value = k[1];
    else {
      o.x = k[1];
      o.y = k[2];
    }
    if (nx) {
      const dt = nx[0] - k[0], c = [];
      for (let j = 1; j <= n; j++) c.push(k[0] + dt * 0.38, k[j], nx[0] - dt * 0.38, nx[j]);
      o.curve = c;
    }
    return o;
  });
}
var rot = (l) => keys(l, 1);
var mov = (l) => keys(l, 2);
var scl = (l) => keys(l, 2);
// THE WALK, ALL IN RIGBY2D (CB 2026-12-15 "gunakan rigby2d dengan maksimal"): one 1 s gait cycle. The feet move the leg IK targets
// (60 % stance: planted, sliding back under the body; 40 % swing: toe-off, lift, reach to the next heel strike), the two-bone IK bends the knees,
// the hip drops at each heel strike and rises as the legs pass, the chest counter-rotates, the hands swing against the feet (hand physics adds the follow-through).
// makeRigby plays it locked to the gait phase, so the stride always matches the ground speed (no sliding feet).
function walkClip(H = 30, LIFT = 24) {
  const foot = (q) => { q = (q % 1 + 1) % 1; if (q < 0.6) return [H * (1 - 2 * q / 0.6), 0]; const u = (q - 0.6) / 0.4, e = u * u * (3 - 2 * u); return [-H + 2 * H * e, LIFT * Math.sin(Math.PI * Math.pow(u, 0.8))]; };
  const T = Array.from({ length: 21 }, (_, i) => i / 20), K = (fn) => mov(T.map((t) => [t, ...fn(t)]));
  return { bones: {
    foot_ik_r: { translate: K((t) => foot(t)) },
    foot_ik_l: { translate: K((t) => foot(t + 0.5)) },
    hip: { translate: K((t) => [1.5 * Math.sin(2 * Math.PI * t), -2 - 5 * Math.cos(4 * Math.PI * t)]) },
    chest: { rotate: rot(T.map((t) => [t, 2.5 * Math.cos(2 * Math.PI * t)])) },
    head: { rotate: rot(T.map((t) => [t, -1.2 * Math.cos(2 * Math.PI * t)])) },
    hand_r: { translate: K((t) => { const x = -0.55 * foot(t)[0]; return [x, Math.max(0, x) * 0.35]; }) },
    hand_l: { translate: K((t) => { const x = -0.55 * foot(t + 0.5)[0]; return [x, Math.max(0, x) * 0.35]; }) }
  } };
}
function rigSkeleton(m = {}, faces = {}) {
  const hip = m.hip ?? 300, chest = m.chest ?? 560, neck = m.neck ?? 660, head = m.head ?? 180, sh = m.shoulder ?? 70, arm = m.arm ?? 230, leg = hip - 10;
  const B = (name, parent, x, y, length = 0, rotation = 0) => ({ name, ...parent ? { parent } : {}, x, y, length, rotation });
  const bones = [
    B("root", null, 0, 0),
    B("hip", "root", 0, hip, 60, 90),
    B("spine", "hip", 60, 0, chest - hip - 60),
    B("chest", "spine", chest - hip - 60, 0, neck - chest),
    B("head", "chest", neck - chest, 0, head),
    B("hair", "head", head * 0.9, 0, head * 0.4),
    // FACE RIG (CB 2026-12-13 "gunakan rigby2d semua pada ekspresi"): channels the face drawing reads; brow_*: x = arch, y = raise, rotation = tilt (char2d FACES brows), lid: y = lidTilt,
    // blink: scaleY 1 open .. 0 shut, gaze: x = pupil slide, brow_beat: y = speech lift on both brows
    B("face", "head", head * 0.45, 0),
    B("brow_r", "face", 0, 0),
    B("brow_l", "face", 0, 0),
    B("lid", "face", 0, 0),
    B("blink", "face", 0, 0),
    B("gaze", "face", 0, 0),
    B("brow_beat", "face", 0, 0),
    ...[-1, 1].flatMap((s) => {
      const n = s < 0 ? "r" : "l";
      return [
        B("arm_" + n, "chest", neck - chest - 20, -s * sh, arm * 0.5, 180),
        B("forearm_" + n, "arm_" + n, arm * 0.5, 0, arm * 0.5),
        B("hand_" + n, "forearm_" + n, arm * 0.5, 0, 20),
        B("thigh_" + n, "root", s * 22, hip, leg * 0.5, -90),
        B("shin_" + n, "thigh_" + n, leg * 0.5, 0, leg * 0.5),
        B("foot_" + n, "root", s * 34, 6, 36),
        B("foot_ik_" + n, "root", s * 34, 6)
      ];
    })
  ];
  const ik = ["r", "l"].map((n) => ({ name: "leg_ik_" + n, bones: ["thigh_" + n, "shin_" + n], target: "foot_ik_" + n, bendPositive: n === "l" }));
  const physics = [
    { name: "head_follow", bone: "head", rotate: 1, inertia: 0.25, strength: 150, damping: 0.88, mass: 1.4 },
    // the head lags a fast body move and settles
    { name: "chest_follow", bone: "chest", rotate: 0.6, inertia: 0.4, strength: 160, damping: 0.9, mass: 1.2 },
    { name: "hair_follow", bone: "hair", rotate: 1, inertia: 0.8, strength: 70, damping: 0.8, mass: 1, gravity: 30 },
    ...["r", "l"].map((n) => ({ name: "hand_follow_" + n, bone: "hand_" + n, x: 1, y: 1, inertia: 0.3, strength: 130, damping: 0.86, mass: 1.2 }))
  ];
  const A = {
    idle: { bones: {
      // 3.2 s loop: breath, a slow weight shift, the head drifts out of phase
      hip: { translate: mov([[0, 0, 0], [0.8, 3, -3], [1.6, 0, 0], [2.4, -3, -3], [3.2, 0, 0]]) },
      chest: { rotate: rot([[0, 0], [1, 1.2], [2.1, -0.6], [3.2, 0]]), scale: scl([[0, 1, 1], [1.2, 1.012, 1.025], [2.4, 1, 1], [3.2, 1, 1]]) },
      head: { rotate: rot([[0, 0], [1.3, 1.6], [2.4, -1], [3.2, 0]]) },
      hand_r: { translate: mov([[0, 0, 0], [1.4, 2, 3], [3.2, 0, 0]]) },
      hand_l: { translate: mov([[0, 0, 0], [1.8, -2, 2], [3.2, 0, 0]]) }
    } },
    // breath and a slow sway only: holds read as Rick's
    walk: walkClip(),
    // WEIGHT (CB 2026-12-16 "duduk, jongkok" realistis): going DOWN into a sit, crouch or kneel the body drops past the seat, rebounds a little and settles;
    // getting UP it dips first (the push), overshoots tall and settles. Timed to land as the pose tween (8 frames) arrives. The head spring rides on it.
    drop: { bones: {
      hip: { translate: mov([[0, 0, 0], [0.18, 0, -3], [0.3, 0, -13], [0.45, 0, 5], [0.62, 0, -2], [0.8, 0, 0]]) },
      chest: { rotate: rot([[0, 0], [0.2, -2.5], [0.36, 2], [0.6, -0.6], [0.8, 0]]) },
      head: { rotate: rot([[0, 0], [0.22, 2], [0.4, -3], [0.62, 1], [0.8, 0]]) }
    } },
    rise: { bones: {
      hip: { translate: mov([[0, 0, 0], [0.07, 0, -9], [0.3, 0, 10], [0.5, 0, -3], [0.7, 0, 0]]) },
      chest: { rotate: rot([[0, 0], [0.08, 3], [0.3, -2.5], [0.52, 0.8], [0.7, 0]]) },
      head: { rotate: rot([[0, 0], [0.1, -2], [0.32, 3], [0.55, -1], [0.7, 0]]) }
    } },
    settle: { bones: {
      // 0.55 s, any pose change: the hip dips, the chest leads and overshoots, the head lags, all settle
      hip: { translate: mov([[0, 0, 0], [0.1, 0, -5], [0.28, 1, 2], [0.55, 0, 0]]) },
      chest: { rotate: rot([[0, 0], [0.1, -2], [0.28, 1.6], [0.55, 0]]) },
      head: { rotate: rot([[0, 0], [0.14, 1.6], [0.34, -1], [0.55, 0]]) }
    } },
    point: { events: [{ time: 0, name: "face", string: "proud" }, { time: 0.85, name: "face", string: "" }], bones: {
      // 0.9 s: wind up, overshoot past the target, settle and hold
      chest: { rotate: rot([[0, 0], [0.12, -3], [0.32, 4.5], [0.6, 2], [0.9, 2]]) },
      head: { rotate: rot([[0, 0], [0.16, -2], [0.36, 5], [0.7, 3], [0.9, 3]]) },
      hip: { translate: mov([[0, 0, 0], [0.12, -4, -6], [0.32, 6, 2], [0.6, 3, 0], [0.9, 3, 0]]) },
      hand_r: { translate: mov([[0, 0, 0], [0.12, -12, 12], [0.34, 22, -14], [0.62, 6, -4], [0.9, 6, -4]]) }
    } },
    look: { events: [{ time: 0, name: "face", string: "browUp" }, { time: 0.45, name: "face", string: "" }], bones: {
      // 0.6 s: the head leads (a small dip first), the chest follows late, both settle
      head: { rotate: rot([[0, 0], [0.08, -3], [0.26, 7], [0.6, 4]]) },
      chest: { rotate: rot([[0, 0], [0.18, 0], [0.38, 2.5], [0.6, 1.5]]) },
      hip: { translate: mov([[0, 0, 0], [0.1, 0, -4], [0.3, 0, 2], [0.6, 0, 0]]) }
    } },
    react: { events: [{ time: 0, name: "face", string: "surprised" }, { time: 0.7, name: "face", string: "" }], bones: {
      // 0.75 s: squash down, spring up and back, arms fly up, settle
      root: { scale: scl([[0, 1, 1], [0.08, 1.06, 0.9], [0.22, 0.95, 1.08], [0.4, 1.02, 0.98], [0.75, 1, 1]]) },
      hip: { translate: mov([[0, 0, 0], [0.08, 0, -16], [0.22, -6, 20], [0.42, -4, 0], [0.75, 0, 0]]) },
      chest: { rotate: rot([[0, 0], [0.1, 3], [0.24, -6], [0.5, -2], [0.75, 0]]) },
      head: { rotate: rot([[0, 0], [0.12, 4], [0.28, -8], [0.55, -2], [0.75, 0]]) },
      hand_r: { translate: mov([[0, 0, 0], [0.1, 0, -8], [0.26, -16, 34], [0.5, -6, 10], [0.75, 0, 0]]) },
      hand_l: { translate: mov([[0, 0, 0], [0.1, 0, -8], [0.26, 16, 34], [0.5, 6, 10], [0.75, 0, 0]]) }
    } },
    talk: { bones: {
      // 1.6 s loop under speech, kept small (CB 2026-12-15, Rick reference: talkers mostly HOLD their pose; the mouth and face carry the line)
      head: { rotate: rot([[0, 0], [0.4, 1.2], [1, -0.8], [1.6, 0]]) }
    } },
    gesture: { bones: {
      // ONE beat per sentence (at its first word after a pause): lean in, the free hand opens out, then hold
      chest: { rotate: rot([[0, 0], [0.18, 2.4], [0.5, 1.4], [0.9, 1.2]]) },
      head: { rotate: rot([[0, 0], [0.12, 3.5], [0.35, 1], [0.9, 1]]) },
      hip: { translate: mov([[0, 0, 0], [0.2, 3, 2], [0.9, 2, 0]]) },
      hand_l: { translate: mov([[0, 0, 0], [0.16, 16, 20], [0.45, 10, 12], [0.9, 8, 10]]) }
    } },
    // LIFE (CB 2026-12-14 "buat gerakan karakter lebih hidup"): one-shot clips the film drops in at random while a character stands, plus a nod on every spoken word
    nod: { bones: { head: { rotate: rot([[0, 0], [0.07, 5], [0.2, -1], [0.3, 0]]) }, brow_beat: { translate: mov([[0, 0, 0], [0.06, 0, 2.5], [0.3, 0, 0]]) } } },
    glance: { bones: { head: { rotate: rot([[0, 0], [0.15, -1.5], [0.35, 9], [1.2, 7.5], [1.45, 0]]) }, chest: { rotate: rot([[0, 0], [0.4, 1.5], [1.2, 1.2], [1.5, 0]]) }, gaze: { translate: mov([[0, 0, 0], [0.08, 5, 0], [1.2, 5, 0], [1.3, 0, 0]]) } } },
    shift: { bones: { hip: { translate: mov([[0, 0, 0], [0.3, 0, -3], [0.7, 8, 2], [1.4, 8, 0], [1.9, 0, 0]]) }, chest: { rotate: rot([[0, 0], [0.6, -2.5], [1.4, -2], [1.9, 0]]) }, head: { rotate: rot([[0, 0], [0.7, 2], [1.4, 1.5], [1.9, 0]]) } } },
    fidget: { bones: { hand_r: { translate: mov([[0, 0, 0], [0.3, 10, 40], [0.6, 14, 46], [0.9, 8, 40], [1.3, 0, 0]]) }, head: { rotate: rot([[0, 0], [0.35, -2.5], [0.9, -2], [1.3, 0]]) }, chest: { rotate: rot([[0, 0], [0.4, 1], [1.3, 0]]) } } }
    // touches the chin / collar
  };
  for (const [n, F] of Object.entries(faces)) {
    const b = F.brows || [[0, 0, 0], [0, 0, 0]], k = (i) => ({ translate: [{ time: 0, x: (b[i] || b[0])[2] || 0, y: (b[i] || b[0])[0] || 0 }], rotate: [{ time: 0, value: (b[i] || b[0])[1] || 0 }] });
    A["face/" + n] = { bones: { brow_r: k(0), brow_l: k(1), lid: { translate: [{ time: 0, x: 0, y: F.lidTilt || 0 }] } } };
  }
  A.blink = { bones: { blink: { scale: scl([[0, 1, 1], [0.06, 1, 0.05], [0.1, 1, 0.05], [0.2, 1, 1]]) } } };
  A.gaze = { bones: { gaze: { translate: mov([[0, 0, 0], [0.08, 2.6, 0], [1.3, 2.6, 0], [1.38, -2, 0], [2.6, -2, 0], [2.66, 0.8, 0], [3.9, 0.8, 0], [3.98, 0, 0]]) } } };
  A.talk.bones.brow_beat = { translate: mov([[0, 0, 0], [0.18, 0, 3.5], [0.42, 0, 0], [0.78, 0, 2.5], [1.05, 0, 0], [1.6, 0, 0]]) };
  A.look.bones.gaze = { translate: mov([[0, 0, 0], [0.06, 4, 0], [0.5, 3, 0], [0.6, 0, 0]]) };
  return {
    skeleton: { hash: "kit-rigby", spine: "4.2", x: -150, y: 0, width: 300, height: neck + head * 2, rig: "Ricks Clips kit (rigby.mjs)" },
    bones,
    ik,
    physics,
    slots: [],
    skins: [{ name: "default", attachments: {} }],
    events: { face: { string: "" } },
    animations: A
  };
}
var POINT = /point|show|offer|hold_out|wave|reach|present|knock/;
var REACT_POSE = /flinch|shrug|startle|jump|fall|recoil|gasp/;
var REACT_FACE = /shock|scared|surprise|gasp|wow|omg|panic|terror|yell|angry|rage|happy|excited|lol/;
// share of the leg length the body drops for a pose (sit, crouch, kneel ...); film.js passes poses.mjs dropOf, this is the fallback
var DROP_FALLBACK = (n) => /sit_chair/.test(n || "") ? 0.5 : /sit/.test(n || "") ? 0.93 : /crouch_low/.test(n || "") ? 0.68 : /crouch|squat/.test(n || "") ? 0.42 : /kneel/.test(n || "") ? 0.53 : 0;
function makeRigby({ perfAt, perf, end, fps, film, cast, metricsOf, faces = {}, mapFace = (f) => f, dropOf = DROP_FALLBACK }) {
  const cfg = film.rigby && typeof film.rigby === "object" ? film.rigby : {}, amt = cfg.amount ?? 1, walkV = cfg.walk_speed ?? 1.2, out = {}, json = {};
  for (const who of Object.keys(perf)) {
    if ((cast[who] || {}).rigby === false) continue;
    const m = metricsOf(who) || {}, J = cfg.files && cfg.files[who] || rigSkeleton(m, faces);
    json[who] = J;
    const { skeleton: sk } = readSkeletonJson(J, who), pose = new Pose(sk), st = new AnimationState(), dt = 1 / fps;
    const id = (n) => sk.bones.findIndex((b) => b.name === n), I = Object.fromEntries(["root", "hip", "chest", "head", "hand_r", "hand_l", "foot_ik_r", "foot_ik_l", "shin_r", "shin_l", "thigh_r", "thigh_l", "brow_r", "brow_l", "lid", "blink", "gaze", "brow_beat"].map((n) => [n, id(n)]));
    const names = Object.keys(J.animations), nameOf = (e) => e ? names[e.animation] ?? e.animation : null;
    let seed = [...who].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7);
    const rnd = () => ((seed = Math.imul(seed ^ seed >>> 15, 2246822507) + 1 | 0) >>> 0) / 4294967296;
    let gPh = 0, gV = 0, gW = 0, stillF = 0, lastWordEnd = -999, faceNow = null, dblLast = false, lastWord = -999, talkOn = false, lastNod = -99, nextBlink = Math.round(fps * (1 + rnd() * 2)), nextLife = Math.round(fps * (1.5 + rnd() * 3));
    pose.updateWorld(sk);
    const W0 = pose.world.map((a) => ({ ...a }));
    const ang = (a) => Math.atan2(a.b, a.a) / D2R, ppm = m.px_per_m ?? 520, cl = (v, k) => Math.max(-k, Math.min(k, v));
    let prev = null, track0 = "", dist = 0, clipFace = "", lastFace = null, popF = -99;
    // BOUNCY HEAD (CB 2026-12-16 "efek seperti bola memantul pada kepala saat berganti ekspresi, berkedip dan berjalan, duduk, jongkok"): the head is a
    // soft ball on a spring at the neck. hq = squash (-) / stretch (+). It is pushed by the body's own vertical acceleration (each heel strike of the walk,
    // landing in a sit or crouch, the push up out of one: the head keeps moving, squashes, rebounds, settles) and kicked on an expression change
    // (stretch up, squash, small rebound) and on a blink (a small squash). Simulated once per frame here, so every render shows the same shape: no flicker.
    const HB = { hz: 3.2, zeta: 0.34, gain: 0.005, acc: 6000, face: 2.1, blink: -0.7, step: -0.9, max: 0.11, ...cfg.head_bounce || {} }, OM = 2 * Math.PI * HB.hz, LLpx = m.leg_px ?? 273;
    let hq = 0, hv = 0, yb1 = null, yb2 = null, dFrom = 0, dTo = 0, dF = -99, dropNow = 0;
    const rows = new Array(end + 1);
    st.addListener({ event: (entry, e) => {
      if (e.name === "face") clipFace = e.string || "";
    } });
    st.play(sk, "idle", true, 0);
    st.setAnimation(sk, 5, "gaze", true, 0);
    const busy = (t) => {
      const e = st.tracks[t], A = e && sk.animations[e.animation];
      return !!(A && !e.looping && e.time < A.duration);
    };
    for (let f = 0; f <= end; f++) {
      const s = perfAt(perf[who], f) || {}, p = s.pos || [0, 0, 0], q = prev && prev.pos || p, v = Math.hypot(p[0] - q[0], p[1] - q[1]) * fps;
      dist += v / fps;
      pose.placement = new Affine(1, 0, 0, 1, dist * ppm * (s.dir || 1), 0);
      const want0 = v > 0.15 && !/sit|lie|kneel|ride/.test(s.pose || "") ? "walk" : "idle";
      if (want0 !== track0) {
        st.setAnimation(sk, 0, want0, true, 0.28);
        track0 = want0;
      }

      const tw = want0 === "walk" ? 1 : 0;
      if (tw) {
        gV = v;
      }
      const cad = 1.4 + 0.9 * Math.min(gV, 2.6);
      if (tw || gW > 0.02 && Math.abs(gPh * 2 % 1 - 0.5) < 0.46) gPh = (gPh + cad / 2 * dt) % 1;
      else if (!tw) gV *= 0.9;
      gW += (tw - gW) * Math.min(1, dt / (tw ? 0.22 : 0.3));
      { const ph0 = (gPh - cad / 2 * dt + 1) % 1; if (gW > 0.3 && (Math.floor(ph0 * 2) !== Math.floor(gPh * 2))) hv += HB.step * gW; }   // heel strike (twice a gait cycle): the head lands like a ball, squashes, rebounds
      if (track0 === "walk" && st.tracks[0]) { const e = st.tracks[0]; e.timeScale = cad / 2; e.time = ((gPh - cad / 2 * dt) % 1 + 1) % 1; }   // the walk clip runs on the gait phase
      if (prev) {
        const np = s.pose || "", op = prev.pose || "";
        if (np !== op && POINT.test(np)) st.setAnimation(sk, 1, "point", false, 0.12);
        else if (np !== op && REACT_POSE.test(np) || s.face !== prev.face && REACT_FACE.test(s.face || "")) st.setAnimation(sk, 1, "react", false, 0.08);
        else if (s.dir !== prev.dir || s.view !== prev.view || s.face !== prev.face && s.face) st.setAnimation(sk, 1, "look", false, 0.1);
        else if ((np !== op || s.prop !== prev.prop) && track0 !== "walk" && !/^(walk|push)\d$/.test(np)) st.setAnimation(sk, 1, "settle", false, 0.08);
        { const d0 = dropOf(op) || 0, d1 = dropOf(np) || 0; if (np !== op && Math.abs(d1 - d0) > 0.15) st.setAnimation(sk, 1, d1 > d0 ? "drop" : "rise", false, 0.06); }   // sit / crouch / kneel: weight goes down past the seat, or dips then pushes up   // every other pose change: weight dips into it, overshoots and settles (no pose snaps without a body)
        const word = !!(s.mouth && s.mouth !== "closed"), onset = word && !(prev.mouth && prev.mouth !== "closed");
        if (word) lastWord = f;
        const talking = f - lastWord < fps * 0.6;
        if (talking && !talkOn) {
          st.setAnimation(sk, 2, "talk", true, 0.25);
          if (st.tracks[2]) st.tracks[2].alpha = 0.7;
          talkOn = true;
        } else if (!talking && talkOn) {
          st.setAnimation(sk, 2, "idle", true, 0.4);
          st.tracks[2].alpha = 0;
          talkOn = false;
        }
        if (st.tracks[1] && !busy(1) && !(names[st.tracks[1].animation] === "point" && POINT.test(s.pose || ""))) st.clearTrack(1);
        if (st.tracks[6] && !busy(6)) st.clearTrack(6);
        if (onset && f - lastWordEnd > fps * 0.6) {
          st.setAnimation(sk, 6, "gesture", false, 0.1);
          lastNod = f;
        } else if (onset && f - lastNod > fps * 1.8) {
          st.setAnimation(sk, 6, "nod", false, 0.05);
          lastNod = f;
        }
        if (word) lastWordEnd = f;
        const still = s.pose === prev.pose && s.face === prev.face && !word && track0 === "idle";
        stillF = still ? stillF + 1 : 0;
        if (!talking && stillF > fps * 6 && !busy(1) && !busy(6) && f >= nextLife) {
          st.setAnimation(sk, 6, ["glance", "shift", "fidget", "glance"][Math.floor(rnd() * 4)], false, 0.2);
          nextLife = f + Math.round(fps * (6 + rnd() * 3));
        }
      }
      const sf = mapFace(s.face), storyFace = sf && sf.startsWith("k:") ? sf.slice(2) : sf && faces[sf] ? sf : "standard", want = storyFace !== "standard" ? storyFace : clipFace || "standard";
      if (want !== faceNow && J.animations["face/" + want]) {
        st.setAnimation(sk, 3, "face/" + want, true, faceNow === null ? 0 : 0.22);
        if (faceNow !== null) { st.setAnimation(sk, 4, "blink", false, 0); hv += HB.blink * 0.5; }
        faceNow = want;
      }
      if (f >= nextBlink) {
        st.setAnimation(sk, 4, "blink", false, 0);
        hv += HB.blink;   // a blink squashes the head a little
        const dbl = !dblLast && rnd() < 0.15;
        dblLast = dbl;
        nextBlink = f + Math.round(fps * (dbl ? 0.3 : 2 + rnd() * 3));
      }
      st.update(sk, dt);
      st.apply(sk, pose);
      pose.updateWorld(sk);
      const shown = s.face && s.face !== "standard" ? s.face : clipFace;
      if (lastFace !== null && shown !== lastFace) { popF = f; hv += HB.face; }   // a new expression: the head stretches up, squashes, rebounds
      lastFace = shown;
      { const d1 = dropOf(s.pose) || 0; if (d1 !== dTo) { dFrom = dropNow; dTo = d1; dF = f; } const u = Math.min(1, (f - dF + 1) / 9), e = u * u * (3 - 2 * u); dropNow = dFrom + (dTo - dFrom) * e; }   // follows the film's 8-frame pose tween
      { const yb = pose.world[I.hip].ty - W0[I.hip].ty - dropNow * LLpx, acc = yb1 !== null && yb2 !== null ? (yb - 2 * yb1 + yb2) * fps * fps : 0; yb2 = yb1; yb1 = yb;
        hv += (-OM * OM * hq - 2 * HB.zeta * OM * hv - HB.gain * Math.max(-HB.acc, Math.min(HB.acc, acc))) * dt; hq += hv * dt; hq = Math.max(-0.4, Math.min(0.4, hq)); }
      const popOf = (g) => {
        const k = g - popF;
        return k >= 0 && k < 6 ? 0.06 * Math.sin(Math.PI * (k + 1) / 7) * amt : 0;
      };
      const w = pose.world, dd = (i, j) => [w[i].tx - W0[i].tx - (w[j] ? 0 : 0), w[i].ty - W0[i].ty];
      const root = w[I.root], sx = Math.hypot(root.a, root.b), sy = Math.hypot(root.c, root.d);
      const hip = [w[I.hip].tx - W0[I.hip].tx - (root.tx - W0[I.root].tx), w[I.hip].ty - W0[I.hip].ty];
      const leg = (n) => {
        const F = w[I["foot_ik_" + n]], F0 = W0[I["foot_ik_" + n]], kn = ang(w[I["shin_" + n]]) - ang(w[I["thigh_" + n]]) - (ang(W0[I["shin_" + n]]) - ang(W0[I["thigh_" + n]]));   // knee bend from the IK
        return [F.tx - F0.tx - (root.tx - W0[I.root].tx), Math.max(0, F.ty - F0.ty), kn];
      };
      const hand = (n) => {
        const H = w[I["hand_" + n]], H0 = W0[I["hand_" + n]];
        return [cl(H.tx - H0.tx - (root.tx - W0[I.root].tx), 40) * amt, cl(-(H.ty - H0.ty), 40) * amt];
      };
      rows[f] = {
        dy: cl(-hip[1], 24) * amt,
        rot: cl((ang(w[I.chest]) - ang(W0[I.chest])) * -0.8, 7) * amt,
        head: cl((ang(w[I.head]) - ang(w[I.chest]) - (ang(W0[I.head]) - ang(W0[I.chest]))) * -1, 9) * amt,
        face: clipFace,
        pop: 0,   // the old uniform pop (popOf) is replaced by the head squash and stretch below
        hsq: (() => { const q = HB.max * Math.tanh(hq / HB.max) * amt, sy = 1 + q; return [Math.pow(sy, -0.85), sy]; })(),
        faceRig: (() => {
          const L = (n) => pose.local[I[n]], e = st.tracks[3], dom = e && e.previous && e.mix() < 0.5 ? nameOf(e.previous) : nameOf(e), expr = (dom || "face/standard").slice(5), F = faces[expr] || {};
          const bw = (i) => ((F.brows || [])[i] || [])[3] ?? 1, br = (n) => {
            const t = L(n);
            return [t.y + L("brow_beat").y, t.rotation, t.x];
          }, bl = L("blink").scale_y;
          return { expr, brows: [[...br("brow_r"), bw(0)], [...br("brow_l"), bw(1)]], lidTilt: L("lid").y, gaze: L("gaze").x * amt, eyes: bl < 0.35 ? "closed" : bl < 0.75 ? "lidHalf" : void 0 };
        })(),
        legs: gW > 0.01 ? [leg("r"), leg("l")].map((l) => [l[0] * amt, l[1] * amt, l[2] * amt]) : null,
        gait: { phase: gPh, v: gV, w: gW },
        hands: { R: hand("r"), L: hand("l") },
        sq: [sx, sy]
      };
      prev = s;
    }
    out[who] = rows;
  }
  const r1 = (v) => Math.round(v * 10) / 10;
  return {
    at: (who, f) => out[who] && out[who][Math.max(0, Math.min(end, f | 0))] || null,
    key: (who, f) => {
      const r = out[who] && out[who][Math.max(0, Math.min(end, f | 0))];
      return r ? [r1(r.dy), r1(r.rot), r1(r.head), r.legs ? r.legs.flat().map(r1).join(",") : "", r1(r.hands.R[0]), r1(r.hands.R[1]), r1(r.hands.L[0]), r1(r.hands.L[1]), r.face, Math.round(r.pop * 1e3), r.faceRig.expr, r.faceRig.brows.flat().map(r1).join(":"), r1(r.faceRig.lidTilt), r1(r.faceRig.gaze), r.faceRig.eyes || "", Math.round(r.hsq[1] * 400), Math.round(r.gait.phase * 200), Math.round(r.gait.w * 50), r1(r.gait.v)].join(",") : "";
    },
    json: (who) => json[who]
  };
}
export {
  makeRigby,
  rigSkeleton
};
