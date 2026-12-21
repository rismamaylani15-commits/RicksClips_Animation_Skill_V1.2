// Environment: terrain (FastNoiseLite heights, flattened along the walk), PBR ground material
// (Material Maker export if present, else a FastNoiseLite procedural texture), and 3D props
// (trees, rocks, a hut, a cart) that go through GLB -> gltfpack (meshoptimizer) -> GLTFLoader + MeshoptDecoder,
// cached in cache/ so each prop is built and optimised once. Props keep a fixed id and world coordinates
// (manifest), and objects near the path are tagged as occluders for the depth/occlusion checks.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import * as THREE from 'three';
import FastNoiseLite from 'fastnoise-lite';
import { PNG } from 'pngjs';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

export class Terrain {
  constructor({ seed = 7, size = 140, segments = 180, amp = 1.4, path: walk = { z: 0, halfWidth: 3 }, materials = path.join(ROOT, 'assets/materials') } = {}) {
    const n = new FastNoiseLite(seed);
    n.SetNoiseType(FastNoiseLite.NoiseType.OpenSimplex2); n.SetFractalType(FastNoiseLite.FractalType.FBm);
    n.SetFractalOctaves(4); n.SetFrequency(0.025);
    this.noise = n; this.amp = amp; this.walk = walk;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, this.height(p.getX(i), p.getZ(i)));
    geo.computeVertexNormals();
    this.mesh = new THREE.Mesh(geo, groundMaterial(seed, size, path.join(materials, 'ground'))); this.mesh.name = 'terrain';
    this.mesh.receiveShadow = true; this.mesh.userData.terrain = true;
    this.grid = { size, segments, h: Float32Array.from({ length: p.count }, (_, i) => p.getY(i)) };
  }
  /** Analytic height (the mesh is built from it). */
  height(x, z) {
    const d = Math.abs(z - this.walk.z);
    const flat = THREE.MathUtils.smoothstep(d, this.walk.halfWidth, this.walk.halfWidth * 3);
    return this.noise.GetNoise(x, z) * this.amp * (0.12 + 0.88 * flat) + 0.15 * Math.sin(x * 0.12);
  }
  /** Height of the actual triangles (what the camera sees) at x,z: same answer as a downward raycast, much faster.
   *  PlaneGeometry grid, rotated flat: row iy grows with z; each cell splits a-b-d / b-c-d. */
  raycast(x, z) {
    const { size, segments: S, h } = this.grid, cell = size / S, row = S + 1;
    const gx = (x + size / 2) / cell, gz = (z + size / 2) / cell;
    if (gx < 0 || gz < 0 || gx >= S || gz >= S) return this.height(x, z);
    const ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz;
    const a = h[iz * row + ix], d = h[iz * row + ix + 1], b = h[(iz + 1) * row + ix], c = h[(iz + 1) * row + ix + 1];
    return fx + fz <= 1 ? a + (d - a) * fx + (b - a) * fz : c + (b - c) * (1 - fx) + (d - c) * (1 - fz);
  }
}

function groundMaterial(seed, size, dir) {
  const tex = (name, srgb) => {
    const f = ['png'].map((e) => path.join(dir, `${name}.${e}`)).find((f) => fs.existsSync(f));
    if (!f) return null;
    const png = PNG.sync.read(fs.readFileSync(f));
    const t = new THREE.DataTexture(new Uint8Array(png.data), png.width, png.height); t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(size / 4, size / 4); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
  };
  // Material Maker export (File > Export > ... : albedo / normal / roughness PNGs) goes in assets/materials/ground/.
  const albedo = tex('albedo', true);
  if (albedo) return Object.assign(new THREE.MeshStandardMaterial({ map: albedo, normalMap: tex('normal', false), roughnessMap: tex('roughness', false), roughness: 1 }), { name: 'ground-materialmaker' });
  // Fallback: grass/earth albedo from FastNoiseLite.
  const S = 512, n = new FastNoiseLite(seed + 1), c = new FastNoiseLite(seed + 2);
  n.SetFrequency(0.05); n.SetFractalType(FastNoiseLite.FractalType.FBm); n.SetFractalOctaves(5);
  c.SetNoiseType(FastNoiseLite.NoiseType.Cellular); c.SetFrequency(0.03);
  const data = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    // tileable: sample a torus in 4D-ish by mixing wrapped coordinates
    const a = n.GetNoise(x, y) * 0.5 + 0.5, b = c.GetNoise(x, y) * 0.5 + 0.5;
    const dirt = THREE.MathUtils.smoothstep(b, 0.62, 0.8);
    const g = [0.30 + 0.12 * a, 0.42 + 0.16 * a, 0.18 + 0.06 * a], d = [0.42 + 0.1 * a, 0.34 + 0.08 * a, 0.24 + 0.05 * a];
    const i = (y * S + x) * 4;
    for (let k = 0; k < 3; k++) data[i + k] = 255 * (g[k] * (1 - dirt) + d[k] * dirt);
    data[i + 3] = 255;
  }
  const t = new THREE.DataTexture(data, S, S); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(size / 6, size / 6);
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true;
  return Object.assign(new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, metalness: 0 }), { name: 'ground-procedural' });
}

// ---------- props: built once, saved as GLB, optimised with gltfpack (meshoptimizer), loaded back ----------
const flat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true });
// glTF stores no flatShading flag, so bake faceted normals into the geometry before export.
const facet = (o) => { o.traverse((m) => { if (m.isMesh) { const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry; g.computeVertexNormals(); m.geometry = g; } }); return o; };
const PROP_BUILDERS = {
  tree() {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.6, 8), flat(0x6b4a2f)); trunk.position.y = 1.3; g.add(trunk);
    [[0, 3.4, 0, 1.6], [0.6, 2.8, 0.3, 1.1], [-0.5, 3.0, -0.2, 1.2]].forEach(([x, y, z, r]) => {
      const f = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), flat(0x3f7a35)); f.position.set(x, y, z); g.add(f);
    });
    return g;
  },
  rock() { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9, 1), flat(0x8a8780)); m.scale.set(1.3, 0.7, 1); m.position.y = 0.35; const g = new THREE.Group(); g.add(m); return g; },
  hut() {
    const g = new THREE.Group();
    const w = new THREE.Mesh(new THREE.BoxGeometry(4, 2.6, 3.2), flat(0xc9b48a)); w.position.y = 1.3; g.add(w);
    const r = new THREE.Mesh(new THREE.ConeGeometry(3.3, 1.8, 4), flat(0x8c3b2a)); r.position.y = 3.5; r.rotation.y = Math.PI / 4; g.add(r);
    return g;
  },
  cart() {
    const g = new THREE.Group();
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.6, 1.4), flat(0x7a5634)); bed.position.y = 1.0; g.add(bed);
    for (const [x, z] of [[-0.8, 0.75], [0.8, 0.75], [-0.8, -0.75], [0.8, -0.75]]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 16), flat(0x3b2a1c)); w.rotation.x = Math.PI / 2; w.position.set(x, 0.5, z); g.add(w);
    }
    return g;
  },
};

/** A prop straight from its builder (no GLB round trip), for tests on the flat ground stage. */
export const simpleProp = (kind) => PROP_BUILDERS[kind]();

// GLTFExporter uses the browser FileReader; Node has Blob but no FileReader, so add the two calls it needs.
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class {
    readAsArrayBuffer(b) { b.arrayBuffer().then((r) => { this.result = r; this.onload?.({ target: this }); this.onloadend?.({ target: this }); }); }
    readAsDataURL(b) { b.arrayBuffer().then((r) => { this.result = `data:${b.type || 'application/octet-stream'};base64,${Buffer.from(r).toString('base64')}`; this.onload?.({ target: this }); this.onloadend?.({ target: this }); }); }
  };
}

/** Exports a prop to GLB, runs gltfpack -cc (meshopt compression) once, caches both. */
export async function propGLB(name) {
  const cache = path.join(ROOT, 'cache/props'); fs.mkdirSync(cache, { recursive: true });
  const raw = path.join(cache, `${name}.glb`), opt = path.join(cache, `${name}.opt.glb`);
  if (!fs.existsSync(opt)) {
    const obj = facet(PROP_BUILDERS[name]());
    const glb = await new Promise((res, rej) => new GLTFExporter().parse(obj, res, rej, { binary: true }));
    fs.writeFileSync(raw, Buffer.from(glb));
    execFileSync(process.execPath, [path.join(ROOT, 'node_modules/gltfpack/cli.js'), '-i', raw, '-o', opt, '-cc', '-kn'], { stdio: 'pipe' });
  }
  return { raw, opt };
}

export async function loadGLB(file) {
  await MeshoptDecoder.ready;
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const buf = fs.readFileSync(file);
  const gltf = await new Promise((res, rej) => loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', res, rej));
  return gltf.scene;
}

/** Places props: a few fixed ones beside the path (occluders) + scattered ones from FastNoiseLite. Returns { group, manifest }. */
export async function buildProps(terrain, { seed = 7, fixed = [], scatter = 70, avoidZ = 4 } = {}) {
  const proto = {};
  for (const k of Object.keys(PROP_BUILDERS)) proto[k] = await loadGLB((await propGLB(k)).opt);
  const group = new THREE.Group(); group.name = 'props';
  const manifest = [];
  const place = (id, kind, x, z, rotY = 0, s = 1, occluder = false) => {
    const o = proto[kind].clone(true);
    o.name = id; o.userData = { id, kind, occluder };
    o.rotation.y = rotY; o.scale.setScalar(s); o.position.set(x, 0, z); o.updateMatrixWorld(true);
    // stand on the lowest ground under the base (the vertices within 5 cm of the bottom), so nothing floats on a slope
    const v = new THREE.Vector3(), pts = []; let minY = Infinity;
    o.traverse((m) => { if (!m.isMesh) return; const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); pts.push(v.clone()); minY = Math.min(minY, v.y); } });
    o.position.y = Math.min(...pts.filter((p) => p.y < minY + 0.05).map((p) => terrain.raycast(p.x, p.z) - (p.y - minY))) - minY;
    o.updateMatrixWorld(true);
    o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.userData.occluder = occluder; m.userData.propId = id; } });
    group.add(o); manifest.push({ id, kind, position: [o.position.x, o.position.y, o.position.z], rotY, scale: s, occluder });
  };
  for (const f of fixed) place(f.id, f.kind, f.x, f.z, f.rotY ?? 0, f.scale ?? 1, f.occluder ?? true);
  const n = new FastNoiseLite(seed + 9); n.SetFrequency(0.08);
  const j = new FastNoiseLite(seed + 10); j.SetNoiseType(FastNoiseLite.NoiseType.Value); j.SetFrequency(0.5);
  let count = 0;
  for (let gz = -60; gz <= 60 && count < scatter; gz += 3.5) for (let gx = -60; gx <= 60 && count < scatter; gx += 3.5) {
    const x = gx + j.GetNoise(gx, gz) * 1.5, z = gz + j.GetNoise(gz, gx) * 1.5;
    if ((z > -avoidZ - 2 && z < 45) || n.GetNoise(gx, gz) < 0.35) continue; // keep the walk and the camera side clear
    const kind = n.GetNoise(gx * 3, gz * 3) > 0.1 ? 'tree' : 'rock';
    place(`${kind}-s${count++}`, kind, x, z, j.GetNoise(gx * 7, gz) * Math.PI, 0.8 + 0.5 * (j.GetNoise(gx, gz * 7) * 0.5 + 0.5));
  }
  return { group, manifest };
}
