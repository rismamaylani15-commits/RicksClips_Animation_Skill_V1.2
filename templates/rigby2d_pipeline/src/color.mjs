// HDRI lighting + ColorMatchController.
// - Reads any equirectangular Radiance .hdr (e.g. a Poly Haven HDRI you download on your PC) with three's RGBELoader.
// - Lights the 3D world from it: 9-coefficient spherical harmonics -> THREE.LightProbe (diffuse sky light),
//   the brightest spot -> the sun (DirectionalLight with shadow maps for 3D objects), and an 8-bit tone-mapped copy as the sky dome.
// - Matches the flat 2D character to that light: tint from the sky light reaching the card (front and top) plus the sun,
//   colour temperature from the sky's warm/cool balance, and brightness / contrast / saturation from the sun-to-sky ratio.
//   The character is not lit per pixel (it has no normals); this is a grade of the whole character, per shot.
// makeProceduralHDR writes a simple sky .hdr so the pipeline runs with no download (cloud test box can't reach HDRI sites).
import fs from 'node:fs';
import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

export function loadHDR(file) {
  const buf = fs.readFileSync(file);
  const l = new RGBELoader(); l.setDataType(THREE.FloatType);
  const t = l.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  return { width: t.width, height: t.height, data: t.data }; // RGBA float, row 0 = top (+y)
}

/** Equirect texel direction, the same convention three uses for equirect maps on a sphere. */
function texelDir(x, y, w, h) {
  const u = (x + 0.5) / w, v = (y + 0.5) / h;
  const phi = u * 2 * Math.PI, th = v * Math.PI; // same as THREE.SphereGeometry's uv layout
  return new THREE.Vector3(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th));
}

const SH_CAP = 8;

export class ColorMatchController {
  constructor(hdr, { override = {} } = {}) {
    this.hdr = hdr;
    const { width: w, height: h, data } = hdr;
    const sh = new THREE.SphericalHarmonics3();
    const coef = new Array(9).fill(0).map(() => new THREE.Vector3());
    let best = -1, bx = 0, by = 0, wsum = 0;
    const avg = new THREE.Vector3();
    const basis = new Array(9);
    for (let y = 0; y < h; y++) {
      const th = ((y + 0.5) / h) * Math.PI, sa = Math.sin(th) * (2 * Math.PI / w) * (Math.PI / h);
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2];
        const d = texelDir(x, y, w, h);
        THREE.SphericalHarmonics3.getBasisAt(d, basis);
        // the sun disk is carried by the directional light, so the probe gets it capped (no double light)
        const cap = Math.min(1, SH_CAP / Math.max(r, g, b, 1e-9));
        for (let k = 0; k < 9; k++) { coef[k].x += r * cap * basis[k] * sa; coef[k].y += g * cap * basis[k] * sa; coef[k].z += b * cap * basis[k] * sa; }
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        if (lum > best) { best = lum; bx = x; by = y; }
        if (d.y > 0) { avg.x += r * cap * sa; avg.y += g * cap * sa; avg.z += b * cap * sa; wsum += sa; } // sky without the sun disk
      }
    }
    sh.coefficients = coef;
    this.sh = sh;
    // direction TO the sun: luminance-weighted centre of the texels at least half as bright as the brightest one
    const sd = new THREE.Vector3();
    for (let y = Math.max(0, by - 8); y <= Math.min(h - 1, by + 8); y++) for (let x = bx - 16; x <= bx + 16; x++) {
      const xx = ((x % w) + w) % w, i = (y * w + xx) * 4, l = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      if (l >= best * 0.5) sd.addScaledVector(texelDir(xx, y, w, h), l);
    }
    this.sunDir = sd.normalize();
    const sunPix = new THREE.Color(data[(by * w + bx) * 4], data[(by * w + bx) * 4 + 1], data[(by * w + bx) * 4 + 2]);
    this.sunColor = sunPix.clone().multiplyScalar(1 / Math.max(sunPix.r, sunPix.g, sunPix.b));
    this.skyAvg = avg.multiplyScalar(1 / wsum);
    this.sunToSky = best / Math.max(1e-6, 0.2126 * this.skyAvg.x + 0.7152 * this.skyAvg.y + 0.0722 * this.skyAvg.z);
    this.override = override;
    this.sunIntensity = Math.min(3.0, 0.15 * this.sunToSky);
    this.refLum = 0.9; // light level at which the character keeps its own colours (a clear midday is about this)
  }

  /** Lights for the 3D world. */
  lights() {
    const probe = new THREE.LightProbe(this.sh, 1.0);
    const sun = new THREE.DirectionalLight(this.sunColor, this.sunIntensity);
    sun.position.copy(this.sunDir).multiplyScalar(60);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 140 });
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
    return { probe, sun };
  }

  /** Sky dome: 8-bit tone-mapped equirect on a big inward sphere (no float render targets needed). */
  skyDome(radius = 400) {
    const { width: w, height: h, data } = this.hdr;
    const ldr = new Uint8Array(w * h * 4);
    const exp = 1 / Math.max(1e-6, 0.2126 * this.skyAvg.x + 0.7152 * this.skyAvg.y + 0.0722 * this.skyAvg.z) * 0.55;
    // below the horizon the dome shows the haze colour of the horizon (the HDR's ground part only lights the scene),
    // so the far edge of the terrain fades into it with the fog instead of showing a dark band
    const horizonRow = Math.floor(h / 2) - 1;
    const hz = [0, 0, 0];
    for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) hz[c] += data[(horizonRow * w + x) * 4 + c] / w;
    const map = (v) => { v *= exp; const t = v / (1 + v); return Math.round(255 * Math.pow(Math.min(1, t * 1.6), 1 / 2.2)); };
    for (let i = 0; i < w * h; i++) {
      const row = Math.floor(i / w), o = ((h - 1 - row) * w + (i % w)) * 4; // rows flipped: GL row 0 = bottom = sphere uv.y 0
      for (let c = 0; c < 3; c++) ldr[o + c] = map(row > horizonRow ? hz[c] : data[i * 4 + c]);
      ldr[o + 3] = 255;
    }
    this.horizon = new THREE.Color().setRGB(map(hz[0]) / 255, map(hz[1]) / 255, map(hz[2]) / 255, THREE.SRGBColorSpace);
    const tex = new THREE.DataTexture(ldr, w, h); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true;
    const geo = new THREE.SphereGeometry(radius, 64, 32);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false, fog: false }));
    m.name = 'sky'; m.renderOrder = -1000; m.userData.sky = true;
    return m;
  }

  /**
   * Grade for a card whose normal faces `normal` (toward the camera). The light reaching the character is worked out the
   * way three.js lights a Lambert surface (sun * cos + sky irradiance from the probe, over pi), for a normal halfway between
   * the card's and straight up (a rounded body catches both). Its colour becomes the tint, its brightness scales the tint
   * (never above 1, so nothing clips); a little contrast/saturation goes with hard sun, less with overcast.
   * override.cast (default 0.5) sets how much of the light's colour the character takes.
   */
  grade(normal = new THREE.Vector3(0, 0, 1)) {
    const n = normal.clone().setY(0).normalize().multiplyScalar(0.35).add(new THREE.Vector3(0, 1, 0)).normalize();
    const L = this.lightAt(n, 0.5);
    const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    // colour of the light (brightest channel = 1), taken at `cast` strength so the art stays readable under a strong cast
    const cast = this.override.cast ?? 0.5;
    const c = L.clone().multiplyScalar(1 / Math.max(1e-6, L.r, L.g, L.b));
    const chroma = new THREE.Color(1 + (c.r - 1) * cast, 1 + (c.g - 1) * cast, 1 + (c.b - 1) * cast);
    const k = THREE.MathUtils.clamp(lum(L) / this.refLum, 0.55, 1);
    const sunny = THREE.MathUtils.clamp((Math.log10(this.sunToSky) - 1) / 2, 0, 1); // 0 overcast .. 1 hard sun
    const g = {
      tint: chroma.multiplyScalar(k), temperature: 0,
      brightness: -0.03 + 0.03 * sunny, contrast: 0.94 + 0.08 * sunny, saturation: 0.88 + 0.12 * sunny,
    };
    const { cast: _c, ...rest } = this.override;
    return { ...g, ...rest };
  }

  /** Light on a Lambert surface with normal n, as three.js computes it (sun + probe irradiance, over pi).
   *  wrap > 0 lets the sun reach a little past 90 degrees, as for thin drawn art lit from behind. */
  lightAt(n, wrap = 0) {
    const E = this.sh.getIrradianceAt(n, new THREE.Vector3());
    const d = Math.max(0, (n.dot(this.sunDir) + wrap) / (1 + wrap)) * this.sunIntensity;
    return new THREE.Color(E.x + this.sunColor.r * d, E.y + this.sunColor.g * d, E.z + this.sunColor.b * d).multiplyScalar(1 / Math.PI);
  }

  apply(character, normal) {
    const g = this.grade(normal);
    const u = character.grade;
    u.uTint.value.copy(g.tint); u.uTemperature.value = g.temperature; u.uBrightness.value = g.brightness; u.uContrast.value = g.contrast; u.uSaturation.value = g.saturation;
    return g;
  }
}

/** Writes a simple sky HDRI (Radiance RGBE, equirect): blue-to-haze gradient, warm sun, darker ground. */
export const HDR_PRESETS = {
  noon: {},
  sunset: { sunElDeg: 6, sunColor: [1, 0.55, 0.25], zenith: [0.18, 0.22, 0.45], horizon: [1.1, 0.6, 0.35], ground: [0.22, 0.16, 0.12] },
  overcast: { sunPower: 25, sunColor: [1, 1, 1], zenith: [0.55, 0.58, 0.62], horizon: [0.7, 0.72, 0.75], ground: [0.2, 0.2, 0.19] },
};

export function makeProceduralHDR(file, { w = 512, h = 256, sunAzDeg = 135, sunElDeg = 35, sunColor = [1, 0.93, 0.8], sunPower = 4000,
  zenith = [0.25, 0.45, 0.95], horizon = [0.8, 0.9, 1.05], ground = [0.28, 0.26, 0.2] } = {}) {
  const sunAz = (sunAzDeg * Math.PI) / 180, sunEl = (sunElDeg * Math.PI) / 180;
  const sun = new THREE.Vector3(Math.cos(sunEl) * Math.sin(sunAz), Math.sin(sunEl), Math.cos(sunEl) * Math.cos(sunAz));
  const rows = [];
  for (let y = 0; y < h; y++) {
    const row = Buffer.alloc(w * 4);
    for (let x = 0; x < w; x++) {
      const d = texelDir(x, y, w, h);
      let r, g, b;
      if (d.y >= 0) {
        const t = Math.pow(1 - d.y, 3);
        r = zenith[0] + (horizon[0] - zenith[0]) * t; g = zenith[1] + (horizon[1] - zenith[1]) * t; b = zenith[2] + (horizon[2] - zenith[2]) * t;
        const c = d.dot(sun), k = sunPower / 4000;
        const disk = c > 0.9995 ? sunPower : 0, glow = (Math.pow(Math.max(0, c), 64) * 6 + Math.pow(Math.max(0, c), 8) * 0.6) * Math.min(1, k * 4);
        r += (disk + glow) * sunColor[0]; g += (disk + glow) * sunColor[1]; b += (disk + glow) * sunColor[2];
      } else { const t = Math.min(1, -d.y * 3); r = ground[0] * (1 - 0.35 * t); g = ground[1] * (1 - 0.35 * t); b = ground[2] * (1 - 0.35 * t); }
      const m = Math.max(r, g, b), e = Math.ceil(Math.log2(m)) + 1, s = 256 / 2 ** e;
      row[x * 4] = Math.min(255, Math.floor(r * s)); row[x * 4 + 1] = Math.min(255, Math.floor(g * s)); row[x * 4 + 2] = Math.min(255, Math.floor(b * s)); row[x * 4 + 3] = e + 128;
    }
    rows.push(row);
  }
  const head = Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${h} +X ${w}\n`, 'ascii');
  fs.mkdirSync(file.replace(/\/[^/]+$/, ''), { recursive: true });
  fs.writeFileSync(file, Buffer.concat([head, ...rows]));
  return sun;
}
