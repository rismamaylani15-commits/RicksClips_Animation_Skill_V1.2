// Runs atmos.mjs (the real code) with a tiny stand-in for three.js and writes what it built: the light per time and weather, and the
// sky and rain / snow shaders with their uniform values. sky_preview.py compiles those shaders on the CPU (Mesa) and draws test stills.
//   node tools/sky_preview/dump.mjs <out.json> [time+weather ...]      default: the 9 looks below
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const KIT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'templates', 'threejs_film');
const ATM = await import(path.join(KIT, 'atmos.mjs'));
const lin = c => c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4);
class Color { constructor(h) { this.r = this.g = this.b = 1; if (h !== undefined) this.set(h); }
  set(h) { if (h instanceof Color) { Object.assign(this, { r: h.r, g: h.g, b: h.b }); return this; } const c = parseInt(String(h).replace('#', ''), 16); this.r = lin((c >> 16 & 255) / 255); this.g = lin((c >> 8 & 255) / 255); this.b = lin((c & 255) / 255); return this; }
  clone() { const c = new Color(); return c.set(this); } lerp(o, k) { this.r += (o.r - this.r) * k; this.g += (o.g - this.g) * k; this.b += (o.b - this.b) * k; return this; }
  multiplyScalar(k) { this.r *= k; this.g *= k; this.b *= k; return this; } toJSON() { return [this.r, this.g, this.b]; } }
class Vector3 { constructor(x = 0, y = 0, z = 0) { Object.assign(this, { x, y, z }); } normalize() { const l = Math.hypot(this.x, this.y, this.z) || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
  copy(v) { Object.assign(this, { x: v.x, y: v.y, z: v.z }); return this; } toJSON() { return [this.x, this.y, this.z]; } }
class Vector2 { constructor(x = 0, y = 0) { Object.assign(this, { x, y }); } toJSON() { return [this.x, this.y]; } }
const mats = [];
class ShaderMaterial { constructor(p) { Object.assign(this, p); mats.push(this); } }
class Geo { constructor() { this.attributes = {}; this.parameters = {}; } setAttribute(k, v) { this.attributes[k] = v; } }
class PlaneGeometry extends Geo { constructor() { super(); this.index = null; this.attributes = { position: 'quad', uv: 'quad' }; } }
class Mesh { constructor(g, m) { this.geometry = g; this.material = m; this.userData = {}; } }
const THREE = { Color, Vector3, Vector2, ShaderMaterial, Mesh, SphereGeometry: Geo, PlaneGeometry, InstancedBufferGeometry: Geo, InstancedBufferAttribute: class { constructor(a, n) { this.array = a; this.itemSize = n; } }, Group: class { constructor() { this.userData = {}; } }, BackSide: 1, DoubleSide: 2 };
const LIGHTS = { day: { top: '#3e7fd2', hor: '#b8d0ec', sun: '#ffffff', si: 2.6, amb: '#b9c8de', ai: 1.3, dir: [-3, 10, 4], tint: '#ffffff' }, interior: { top: '#2a2420', hor: '#5a4a3c', sun: '#ffd9a0', si: 1.8, amb: '#6a5a4c', ai: 1.2, dir: [-3, 8, 4], tint: '#ffeedd' } };
const [out, ...want] = process.argv.slice(2), looks = want.length ? want : ['siang+cerah', 'pagi+cerah', 'senja+cerah', 'malam+cerah', 'siang+mendung', 'siang+hujan', 'malam+hujan', 'siang+salju', 'pagi+kabut'];
const res = [];
for (const k of looks) { const [time, weather] = k.split('+'), pl = { time, weather }, sky = ATM.resolve({}, pl, 'jalan_kota', '');
  const L = ATM.light(LIGHTS, pl, sky); mats.length = 0; const scene = { add() {}, getObjectByName() {} };
  ATM.skyDome(THREE, scene, L); const fall = ATM.precip(THREE, scene, L); if (fall) fall(0, 3.2);
  const pack = m => m && { vs: m.vertexShader, fs: m.fragmentShader, u: Object.fromEntries(Object.entries(m.uniforms).map(([n, v]) => [n, v.value])) };
  res.push({ look: k, time, weather, L: { ...L, sky: undefined }, fogCol: new Color(L.fogCol), amb: new Color(L.amb), sun: new Color(L.sun), sky: pack(mats[0]), fall: pack(mats[1]), splash: pack(mats[2]), n: fall ? (weather === 'hujan' ? 14000 : 9000) : 0 }); }
fs.writeFileSync(out, JSON.stringify(res)); console.log('wrote ' + out + ': ' + res.map(r => r.look).join(', '));
