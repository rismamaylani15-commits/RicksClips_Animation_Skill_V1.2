// KEEP-OUT + FRAME QC (CB 2026-12-18 "tidak ada bagian tubuh yang menembus layar 3d"). Pure three.js maths, no browser needed: node tests it (tools/horse_check/keepout_test.mjs).
// 1. solidsOf(THREE, scene) -> the boxes a character must not stand inside: every mesh of the set that rises from near the floor
//    (a wall, a crate, a table, a fence, a tree trunk...), one box per mesh, or per instance of an InstancedMesh. Skipped: the ground and anything
//    flat or huge (floor, road, terrain, water, sky), see-through things, and any object (or parent) with userData.walk_through / noCollide,
//    or whose name matches film.json "keep_out": { "ignore": ["rug", "grass"] }.
// 2. keepOut(p, r, h, boxes) -> the character's foot point pushed out of every box it stands in (circle of radius r around the feet, body height h),
//    the smallest way out, three passes so a corner between two boxes resolves too. p is three.js world [x, y, z] (y up). Returns { p, moved, hit, stuck }.
// 3. groundAt(THREE, scene, p, skip) -> the height of the floor under a foot point (ray down from knee height): for foot contact on steps, slopes, stages.
// 4. qcLine(...) -> one QC row with a timestamp (mm:ss.ff and the frame), for qc_report.json / .txt (render.mjs --qc).
export const SKIP_NAMES = /ground|floor|terrain|road|street|pavement|water|sea|ocean|sky|horizon|cloud|grass|lawn|rug|carpet|decal|shadow|glow|light|fog|rain|snow|dust|particle|caption|card/i;

export function solidsOf(THREE, scene, opt = {}) {
  const out = [], ign = (opt.ignore || []).map(s => new RegExp(s, 'i')), box = new THREE.Box3(), m4 = new THREE.Matrix4(), skipCards = opt.skip || new Set();
  const skipObj = o => { for (let q = o; q; q = q.parent) { if (skipCards.has(q) || q.userData.walk_through || q.userData.noCollide || q.userData.noExport) return true;
      if (q.name && (SKIP_NAMES.test(q.name) || ign.some(r => r.test(q.name)))) return true; } return false; };
  const keep = (b, name) => { const sx = b.max.x - b.min.x, sz = b.max.z - b.min.z, sy = b.max.y - b.min.y, floorY = opt.floorY ?? 0;
    if (!isFinite(sx) || sy < .15 || sx * sz > (opt.maxArea ?? 40) || sx > 12 || sz > 12) return;   // flat (a floor tile, a mat) or huge (a merged set, a hill): not a wall to bump into
    if (b.min.y > floorY + 1.4) return;                     // hangs above head height minus a bit (a lamp, a sign, a branch): people walk under it
    if (sx < .04 && sz < .04) return;                       // a wire, a thin pole: too thin to matter for a card
    out.push({ min: [b.min.x, b.min.y, b.min.z], max: [b.max.x, b.max.y, b.max.z], name: name || '' }); };
  scene.updateMatrixWorld(true);
  scene.traverse(o => { if (!o.isMesh || !o.visible || skipObj(o)) return; const mat = Array.isArray(o.material) ? o.material[0] : o.material;
    if (mat && ((mat.transparent && (mat.opacity ?? 1) < .5) || mat.alphaTest > .3)) return;   // glass, leaves on a card, sprites
    const g = o.geometry; if (!g) return; if (!g.boundingBox) g.computeBoundingBox();
    if (o.isInstancedMesh) { const n = Math.min(o.count, opt.maxInstances ?? 4000); for (let i = 0; i < n; i++) { o.getMatrixAt(i, m4); m4.premultiply(o.matrixWorld); keep(box.copy(g.boundingBox).applyMatrix4(m4), o.name + '#' + i); } }
    else keep(box.copy(g.boundingBox).applyMatrix4(o.matrixWorld), o.name || (o.parent && o.parent.name)); });
  return out;
}

// push a foot circle (centre p = [x, y, z], radius r, body from y to y + h) out of every box it overlaps, in the floor plane (x, z)
export function keepOut(p, r, h, boxes, passes = 3) {
  let x = p[0], z = p[2], hit = null; const y0 = p[1] + .35, y1 = p[1] + h;   // a step, kerb or low stage (up to 35 cm) is stepped onto, not a wall ("snap_feet" lifts the feet)
  for (let k = 0; k < passes; k++) { let any = false;
    for (const b of boxes) { if (b.max[1] < y0 || b.min[1] > y1) continue;
      const cx = Math.max(b.min[0], Math.min(x, b.max[0])), cz = Math.max(b.min[2], Math.min(z, b.max[2])), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz);
      if (d >= r) continue; any = true; hit ||= b.name;
      if (d > 1e-6) { x = cx + dx / d * r; z = cz + dz / d * r; }
      else { const opts = [[b.min[0] - r - x, 0], [b.max[0] + r - x, 0], [0, b.min[2] - r - z], [0, b.max[2] + r - z]].sort((a, c) => Math.hypot(...a) - Math.hypot(...c));   // centre inside: out the nearest side
        x += opts[0][0]; z += opts[0][1]; } }
    if (!any) break; }
  const stuck = boxes.some(b => !(b.max[1] < y0 || b.min[1] > y1) && Math.hypot(x - Math.max(b.min[0], Math.min(x, b.max[0])), z - Math.max(b.min[2], Math.min(z, b.max[2]))) < r - .01);
  const moved = Math.hypot(x - p[0], z - p[2]); return { p: [x, p[1], z], moved, hit, stuck };
}

// height of the floor under a foot point: ray straight down from knee height (so a table top is never taken for the floor); null = nothing below
export function groundAt(THREE, scene, p, skip, rc = new THREE.Raycaster()) {
  rc.set(new THREE.Vector3(p[0], p[1] + .45, p[2]), new THREE.Vector3(0, -1, 0)); rc.far = 3;
  for (const h of rc.intersectObject(scene, true)) { let s = false; for (let q = h.object; q; q = q.parent) if ((skip && skip.has(q)) || q.userData.noExport || q.userData.walk_through) { s = true; break; }
    const mat = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material; if (s || !h.object.visible || (mat && mat.transparent && (mat.opacity ?? 1) < .5)) continue;
    return h.point.y; }
  return null;
}

export const stamp = (f, fps) => { const t = f / fps, m = Math.floor(t / 60), s = t - m * 60; return `${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`; };
export const qcLine = (f, fps, who, kind, detail) => ({ f, t: stamp(f, fps), who, kind, ...detail });
// the text report: one line per run of the same problem (frames a..b), worst value first
export function qcText(rows, fps, title = 'FRAME QC') {
  const runs = []; for (const r of rows) { const L = runs[runs.length - 1]; if (L && L.who === r.who && L.kind === r.kind && r.f <= L.f1 + 1) { L.f1 = r.f; L.worst = Math.max(L.worst, r.by || 0); L.what ||= r.what; } else runs.push({ who: r.who, kind: r.kind, f0: r.f, f1: r.f, worst: r.by || 0, what: r.what }); }
  const fails = runs.filter(r => r.kind !== 'pushed'), lines = [`${title}: ${rows.length ? runs.length + ' runs, ' + fails.length + ' to look at' : 'nothing found'}`];
  for (const r of runs) lines.push(`${stamp(r.f0, fps)}-${stamp(r.f1, fps)}  f${r.f0}-${r.f1}  ${r.who}  ${r.kind.toUpperCase()}${r.worst ? ' ' + r.worst.toFixed(2) + ' m' : ''}${r.what ? '  (' + r.what + ')' : ''}`);
  lines.push('', 'PUSHED = the path walked into a solid; keep-out moved the character out (fixed in the render, move the path to be clean).',
    'STUCK = boxed in, could not be pushed out: change the path. HEAD_CUT = the top of the head leaves the frame on a wide shot.',
    'FLOAT / SINK = the feet are above / below the floor under them by more than 3 cm ("snap_feet": true lands them).');
  return lines.join('\n');
}
