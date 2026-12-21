// FrameQC: automatic quality control of every frame (spec section 9). Ten checks per frame, each mapped to a spec question:
//   1 karakter terlihat        whole character inside the picture and not mostly hidden
//   2 bagian terpotong         every vertex of every part inside the safe frame, no part missing
//   3 posisi dunia             root where the plan puts it, no jump between frames
//   4 kaki di tanah            planted feet on the terrain (no floating, no sinking)
//   5 oklusi benar             per pixel: character hidden exactly where the world is nearer (depth comparison)
//   6 tepi alpha               no light halo on soft edges; transparent objects ordered around the character
//   7 bayangan                 shadow falls away from the sun, lies on the ground, contact spot under planted feet
//   8 framing kamera           character size and camera distance change smoothly
//   9 flicker                  no sudden brightness change of the picture or the character
//  10 sinkron                  planted feet stay put (character and world move together), timestamp = frame / fps
// Pixel checks run on a small renderer of their own (default 540x960, no AA). repair() writes per-frame corrections into
// shot.adjust (camera distance, root height); run() re-checks the repaired frames and returns them for re-rendering.
import * as THREE from 'three';
import { makeRenderer } from './gl.mjs';

export const QC_CHECKS = {
  1: 'karakter terlihat', 2: 'bagian terpotong', 3: 'posisi dunia', 4: 'kaki di tanah', 5: 'oklusi benar',
  6: 'tepi alpha', 7: 'bayangan', 8: 'framing kamera', 9: 'flicker', 10: 'sinkron gerak',
};
const LIMITS = { visible: 0.25, gap: 0.02, pen: 0.02, step: 0.05, occl: 0.01, halo: 0.005, shadowDeg: 2, shadowLift: 0.02, size: 0.015, dist: 0.01, flicker: 3, slip: 0.005 };
const lum = (p, i) => 0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2];
const unpack = (p, i) => (255 / 256) * (p[i] / 255 / 16777216 + p[i + 1] / 255 / 65536 + p[i + 2] / 255 / 256 + p[i + 3] / 255);
export const stamp = (t) => { const ms = Math.round(t * 1000); return `${String(Math.floor(ms / 3600000)).padStart(2, '0')}:${String(Math.floor(ms / 60000) % 60).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}`; };

export class FrameQC {
  constructor(shot, { width = 540, height = 960, limits = {} } = {}) {
    this.shot = shot; this.W = width; this.H = height; this.L = { ...LIMITS, ...limits };
    this.r = makeRenderer(width, height, { antialias: false });
    this.metrics = new Map(); // frame -> measurements (for checks that compare with the previous frame)
    this.black = new THREE.MeshBasicMaterial({ color: 0 });
    this.depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  }

  /** One render with parts of the scene swapped out (same idea as the phase 4 test). */
  pass({ worldMat = null, worldOn = true, charOn = true, flat = 0, bg = null }) {
    const sh = this.shot, sc = sh.scene, ch = sh.character, U = ch.grade.uFlat;
    const mine = new Set(); ch.root.traverse((o) => mine.add(o));
    const world = []; sc.traverse((o) => { if ((o.isMesh || o.isLineSegments) && !mine.has(o)) world.push(o); });
    const saved = world.map((m) => [m, m.visible, m.material]);
    world.forEach((m) => { m.visible = worldOn && m.visible; if (worldMat && m.isMesh) m.material = worldMat; });
    ch.root.visible = charOn; U.value = flat;
    for (const m of ch.materials.values()) { m.userData.blending ??= m.blending; m.blending = flat ? THREE.NoBlending : m.userData.blending; }
    const bg0 = sc.background, fog0 = sc.fog; if (bg !== null) { sc.background = new THREE.Color(bg); sc.fog = null; } // test passes: no fog tint
    this.r.render(sc, sh.camCtl.camera);
    const px = this.r.readFrame();
    saved.forEach(([m, v, mat]) => { m.visible = v; m.material = mat; });
    ch.root.visible = true; U.value = 0; sc.background = bg0; sc.fog = fog0;
    for (const m of ch.materials.values()) m.blending = m.userData.blending;
    return px;
  }

  /** Runs the 10 checks on frame n. Returns { n, time, timestamp, errors: [{ check, type, value, limit }], metrics, image }. */
  checkFrame(n) {
    const sh = this.shot, L = this.L, f = sh.frames[n], ch = sh.character, T = sh.terrain, s = sh.s, W = this.W, H = this.H;
    const cam = sh.pose(n), prev = this.metrics.get(n - 1), err = [];
    const add = (check, type, value, limit) => err.push({ check, type, value: +value.toFixed(4), limit });
    const m = { time: n / sh.fps };
    // geometry: every vertex of every drawn part
    let maxNdc = 0, y0 = Infinity, y1 = -Infinity, drawn = 0;
    const v = new THREE.Vector3();
    ch.root.updateMatrixWorld(true);
    f.parts.forEach((p) => {
      if (!p.positions.length) return; drawn++;
      for (let k = 0; k < p.positions.length; k += 2) {
        ch.toWorld(p.positions[k], p.positions[k + 1], v).project(cam);
        maxNdc = Math.max(maxNdc, Math.abs(v.x), Math.abs(v.y)); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
      }
    });
    m.size = y1 - y0; m.dist = cam.position.distanceTo(f.target); m.root = ch.root.position.clone();
    // 2 + 1 (geometry part)
    if (maxNdc > 1) add(1, 'karakter_keluar_frame', maxNdc, 1);
    else if (maxNdc > sh.cfg.camera.safe + 1e-6) add(2, 'bagian_terpotong', maxNdc, sh.cfg.camera.safe);
    // key parts (head, tail, body, legs from the shot file) must be drawn on every frame
    const keys = Object.values(sh.cfg.character.keyParts ?? {}).flat();
    const missing = keys.filter((k) => !f.parts.some((p) => p.slotName === k && p.positions.length));
    if (missing.length || !Number.isFinite(maxNdc)) add(2, 'bagian_hilang', missing.length, 0);
    // 3 world position: root on the planned path, no jump
    const xz = Math.hypot(m.root.x - f.root.x, m.root.z - f.root.z);
    if (xz > 1e-3) add(3, 'posisi_dunia_salah', xz, 1e-3);
    if (prev) { const step = Math.hypot(m.root.x - prev.root.x, m.root.z - prev.root.z); if (step > L.step) add(3, 'posisi_lompat', step, L.step); }
    // 4 feet on the ground (near feet that are planted)
    const near = sh.cfg.character.feet.map((ft, i) => (ft.far ? -1 : i)).filter((i) => i >= 0 && f.soles[i]);
    const gaps = near.map((i) => { const w = ch.toWorld(f.soles[i].x, f.soles[i].y); return { i, w, g: w.y - T.raycast(w.x, w.z) }; });
    const planted = gaps.filter((g) => f.planted.includes(g.i));
    m.gap = planted.length ? Math.min(...planted.map((g) => g.g)) : 0;
    if (planted.length && m.gap > L.gap) add(4, 'kaki_melayang', m.gap, L.gap);
    const pen = -Math.min(0, ...gaps.map((g) => g.g)); if (pen > L.pen) add(4, 'kaki_menembus', pen, L.pen);
    // 7 shadow
    if (sh.shadow) {
      const Ls = sh.sunDir.clone().normalize(); let dirErr = 0, lift = 0;
      sh.shadow.meshes.forEach((mesh, pi) => {
        if (!mesh.visible || !f.parts[pi]) return; const a = mesh.geometry.attributes.position, P = f.parts[pi].positions;
        for (let j = 0; j < a.count; j += 9) {
          const src = ch.toWorld(P[2 * j], P[2 * j + 1]), dst = new THREE.Vector3(a.getX(j), a.getY(j), a.getZ(j));
          lift = Math.max(lift, Math.abs(dst.y - T.raycast(dst.x, dst.z)));
          const d = src.sub(dst); if (d.length() > 0.05) dirErr = Math.max(dirErr, THREE.MathUtils.radToDeg(d.normalize().angleTo(Ls)));
        }
      });
      if (dirErr > L.shadowDeg) add(7, 'bayangan_arah_salah', dirErr, L.shadowDeg);
      if (lift > L.shadowLift) add(7, 'bayangan_tidak_di_tanah', lift, L.shadowLift);
      const spot = planted.length ? Math.min(...planted.map((g) => sh.shadow.spots[g.i].material.opacity)) : 1;
      if (spot < 0.2) add(7, 'bayangan_kontak_hilang', spot, 0.2);
    }
    // 8 framing: size and distance change smoothly
    if (prev) {
      const ds = Math.abs(m.size / prev.size - 1), dd = Math.abs(m.dist / prev.dist - 1);
      if (ds > L.size) add(8, 'ukuran_karakter_lompat', ds, L.size);
      if (dd > L.dist) add(8, 'jarak_kamera_lompat', dd, L.dist);
    }
    // 10 sync: timestamp and planted feet fixed in the world
    if (Math.abs(f.time - n / sh.fps) > 1e-9) add(10, 'timestamp_salah', f.time, n / sh.fps);
    m.feet = Object.fromEntries(gaps.map((g) => [g.i, g.w]));
    if (prev && sh.frames[n - 1]) {
      for (const g of planted) {
        const firm = (f.soles[g.i].y - sh.foot.groundPx) <= sh.foot.epsPx / 3;
        if (!firm || !sh.frames[n - 1].planted.includes(g.i) || !prev.feet[g.i]) continue;
        const d = Math.hypot(g.w.x - prev.feet[g.i].x, g.w.z - prev.feet[g.i].z); if (d > L.slip) add(10, 'kaki_tergelincir', d, L.slip);
      }
    }
    // pixels: picture, occlusion (id / depth passes), alpha edges
    const img = this.pass({});
    const id = this.pass({ worldMat: this.black, flat: 1, bg: 0 });
    const wd = this.pass({ worldMat: this.depthMat, charOn: false, bg: 0xffffff });
    const cd = this.pass({ worldOn: false, flat: 2, bg: 0xffffff });
    const cov = this.pass({ worldOn: false, flat: 1, bg: 0 });
    const kb = this.pass({ worldOn: false, bg: 0 }), kw = this.pass({ worldOn: false, bg: 0xffffff });
    let c = 0, vis = 0, mis = 0, edge = 0, halo = 0, cl = 0, bl = 0, nb = 0, border = 0;
    const alpha = (j) => 1 - ((kw[j] - kb[j]) + (kw[j + 1] - kb[j + 1]) + (kw[j + 2] - kb[j + 2])) / (3 * 255);
    for (let i = 0; i < W * H * 4; i += 4) {
      const x = (i / 4) % W, y = Math.floor(i / 4 / W);
      if (cov[i] < 128) { bl += lum(img, i); nb++; continue; }
      c++; cl += lum(img, i);
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) border++;
      const exp = unpack(cd, i) < unpack(wd, i), act = id[i] > 128;
      if (exp) vis++; if (exp !== act) mis++;
    }
    for (let i = 0; i < W * H * 4; i += 4) {
      const a = alpha(i); if (a <= 0.1 || a >= 0.9) continue;
      edge++; const x = (i / 4) % W, y = Math.floor(i / 4 / W), l = lum(kb, i) / a / 255; let mx = 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const j = (yy * W + xx) * 4; if (alpha(j) > 0.95) mx = Math.max(mx, lum(kb, j) / 255);
      }
      if (mx > 0 && l > mx + 0.12) halo++;
    }
    m.visible = c ? vis / c : 0; m.bg = nb ? bl / nb : 0; m.char = c ? cl / c : 0;
    if (!c || m.visible < L.visible) add(1, 'karakter_tertutup_hampir_semua', m.visible, L.visible);
    if (border) add(2, 'tersentuh_tepi_gambar', border, 0);
    if (c && mis / c > L.occl) add(5, 'oklusi_salah', mis / c, L.occl);
    if (edge && halo / edge > L.halo) add(6, 'halo_tepi_alpha', halo / edge, L.halo);
    for (const o of sh.order ?? []) { // transparent objects: the side of the character they are drawn on matches their depth
      const obj = sh.scene.getObjectByName(o.name); if (!obj) continue;
      const camDir = cam.getWorldDirection(new THREE.Vector3());
      const behind = obj.getWorldPosition(new THREE.Vector3()).sub(cam.position).dot(camDir) > ch.root.position.clone().sub(cam.position).dot(camDir);
      if (behind !== o.behind) add(6, 'urutan_transparan_salah', 1, 0);
    }
    if (prev) {
      const db = Math.abs(m.bg - prev.bg), dc = Math.abs(m.char - prev.char);
      if (db > L.flicker) add(9, 'flicker_gambar', db, L.flicker);
      if (dc > L.flicker) add(9, 'flicker_karakter', dc, L.flicker);
    }
    this.metrics.set(n, m);
    return { n, time: m.time, timestamp: stamp(m.time), errors: err, metrics: { visible: m.visible, maxNdc, gap: m.gap, size: m.size, dist: m.dist }, image: img };
  }

  /** Writes corrections for the errors it knows how to fix. Returns the frames it changed. */
  repair(results) {
    const sh = this.shot, changed = new Set(), eff = (n) => sh.frames[n].dist * (sh.adjust[n]?.dist ?? 1);
    for (const r of results) {
      const n = r.n, f = sh.frames[n], adj = (sh.adjust[n] ??= {}), types = new Set(r.errors.map((e) => e.type));
      // feet: move the body by the measured gap (float -> down, sink -> up)
      if (types.has('kaki_melayang') || types.has('kaki_menembus')) {
        const pen = r.errors.find((e) => e.type === 'kaki_menembus')?.value ?? 0;
        adj.rootY = (adj.rootY ?? 0) - (types.has('kaki_melayang') ? r.metrics.gap : 0) + pen; changed.add(n);
      }
      // framing: camera far enough for the whole silhouette, and no spike against the neighbours
      if (['karakter_keluar_frame', 'bagian_terpotong', 'tersentuh_tepi_gambar', 'jarak_kamera_lompat', 'ukuran_karakter_lompat'].some((t) => types.has(t))) {
        const need = sh.camCtl.requiredDistance(f.corners, f.target, f.ang, f.pad);
        const a = sh.frames[n - 1] ? eff(n - 1) : eff(n), b = sh.frames[n + 1] ? eff(n + 1) : eff(n), cur = eff(n);
        const spike = (cur < a * (1 - this.L.dist) && cur < b * (1 - this.L.dist)) || (cur > a * (1 + this.L.dist) && cur > b * (1 + this.L.dist));
        const want = Math.max(need * 1.01, spike ? (a + b) / 2 : cur);
        if (Math.abs(want / cur - 1) > 1e-6) { adj.dist = want / sh.frames[n].dist; changed.add(n); }
      }
    }
    return [...changed];
  }

  /** QC over frames (default all), repair, re-check repaired frames (and the frame after each, which compares with them),
   *  up to `rounds` times. Returns { report, rerender }: rerender = frames whose picture changed and must be rendered again. */
  run({ frames = this.shot.frames.map((f) => f.n), rounds = 3, onFrame = null } = {}) {
    const log = [], last = new Map();
    let todo = frames.slice().sort((a, b) => a - b);
    const rerender = new Set();
    for (let round = 0; round <= rounds && todo.length; round++) {
      const results = todo.map((n) => { const r = this.checkFrame(n); onFrame?.(r, round); return r; });
      for (const r of results) { last.set(r.n, r); for (const e of r.errors) log.push({ round, frame: r.n, timestamp: r.timestamp, ...e, check_name: QC_CHECKS[e.check] }); }
      const bad = results.filter((r) => r.errors.length);
      if (!bad.length || round === rounds) break;
      const fixed = this.repair(bad);
      fixed.forEach((n) => rerender.add(n));
      todo = [...new Set(fixed.flatMap((n) => [n, n + 1]).filter((n) => n < this.shot.frames.length))].sort((a, b) => a - b);
      // a frame is only re-checked after the one before it (its comparisons use the previous frame)
      for (const n of todo) if (n > 0 && !todo.includes(n - 1)) this.checkFrame(n - 1);
    }
    const open = [...last.values()].filter((r) => r.errors.length);
    const found = log.filter((e) => e.round === 0);
    const report = {
      frames: frames.length, fps: this.shot.fps, checks: QC_CHECKS, limits: this.L,
      found: found.map(({ round, ...e }) => ({ ...e, status: last.get(e.frame).errors.some((x) => x.type === e.type) ? 'belum_teratasi' : 'diperbaiki' })),
      open: open.flatMap((r) => r.errors.map((e) => ({ frame: r.n, timestamp: r.timestamp, ...e, check_name: QC_CHECKS[e.check] }))),
      repaired_frames: [...rerender].sort((a, b) => a - b),
      adjust: Object.fromEntries([...rerender].sort((a, b) => a - b).map((n) => [n, this.shot.adjust[n]])),
      passed: !open.length,
    };
    return { report, rerender: report.repaired_frames, last };
  }
}

/** Markdown version of the report (Indonesian, for the user). */
export function reportMarkdown(rep) {
  const L = [`# Laporan QC frame`, '', `${rep.frames} frame diperiksa (${rep.fps} FPS), 10 pemeriksaan per frame.`, '',
    `Hasil akhir: **${rep.passed ? 'LULUS' : 'ADA MASALAH'}**. Ditemukan ${rep.found.length} kesalahan, ${rep.found.filter((e) => e.status === 'diperbaiki').length} diperbaiki, ${rep.open.length} belum teratasi.`, ''];
  if (rep.found.length) {
    L.push('| Waktu | Frame | Pemeriksaan | Jenis | Nilai | Batas | Status |', '|---|---|---|---|---|---|---|');
    for (const e of rep.found) L.push(`| ${e.timestamp} | ${e.frame} | ${e.check}. ${e.check_name} | ${e.type} | ${e.value} | ${e.limit} | ${e.status} |`);
    L.push('');
  }
  if (rep.repaired_frames.length) L.push(`Frame yang dirender ulang setelah perbaikan: ${rep.repaired_frames.join(', ')}.`, '');
  return L.join('\n');
}
