// Frame QC: the ten questions of the production list, asked of every frame for every Rigby2D character (steps the scene
// without drawing; deterministic). Each problem is { t, frame, char, type, status: FAIL | WARN, detail }; render.mjs writes
// them to <out>.frameqc.json, prints a summary and stops on FAIL (--force renders anyway, --frames re-renders a list).
//  1 whole character visible   2 no body part cut by the frame edge   3 in the right place in the world
//  4 feet on the ground   5 hidden by the right things   6 clean alpha edges   7 shadows   8 framing kept
//  9 no flicker (popping, jumps)   10 movement in sync with the animation (no foot slide)
import { characterBox } from './framing.js';

export function runFrameQC({ THREE, world, chars, cine, W, H, fps = 30 }) {
  const out = [], add = (t, f, ch, type, status, detail) => out.push({ t: +t.toFixed(3), frame: f, char: ch.spec.id, type, status, detail });
  const cam = world.camera, shots = cine.shots, n = Math.round(cine.duration() * fps), rc = new THREE.Raycaster(), prev = new Map();
  const cutAt = new Set(shots.filter(s => !s.blend).map(s => Math.round(s.start * fps)));
  // 6 alpha: a card is alpha-tested (hard edge, no blending): no sorting errors and no dark or light halo
  for (const ch of chars) if (!(ch.mat.alphaTest >= 0.5) || ch.mat.transparent) add(0, 0, ch, 'alpha edges', 'FAIL', `alphaTest ${ch.mat.alphaTest}, transparent ${ch.mat.transparent}: blended edges sort wrongly and halo`);
  for (let f = 0; f <= n; f++) {
    const t = f / fps; window.stepAt(t, 1 / fps); cam.updateMatrixWorld(); const shot = cine.shotAt(t), cut = cutAt.has(f) || f === 0;
    for (const ch of chars) {
      const id = ch.spec.id, p = prev.get(id) || {}, now = { visible: ch.group.visible };
      if (!ch.group.visible) { if (p.visible && !cut) add(t, f, ch, 'flicker', 'FAIL', 'disappears mid-shot'); prev.set(id, now); continue; }
      if (p.visible === false && !cut) add(t, f, ch, 'flicker', 'FAIL', 'pops in mid-shot');
      // 3 place in the world
      const pos = ch.group.position; if (![pos.x, pos.y, pos.z].every(Number.isFinite)) { add(t, f, ch, 'world position', 'FAIL', 'position is not a number'); continue; }
      if (ch.floorY !== undefined && Math.abs(pos.y - ch.floorY) > 1.5) add(t, f, ch, 'world position', 'FAIL', `${(pos.y - ch.floorY).toFixed(2)} m from the ground under it`);
      // 1, 2, 8 visibility, edge cuts and framing (characters the shot is about: its follow target and frame list)
      const corners = characterBox(ch, t, { look: 0, pad: 0 }).map(c => c.project(cam)), inside = corners.filter(c => Math.abs(c.x) <= 1 && Math.abs(c.y) <= 1 && c.z < 1).length;
      const about = shot.follow === id || (Array.isArray(shot.frame) && shot.frame.includes(id)), ys = corners.map(c => c.y), hFrac = (Math.max(...ys) - Math.min(...ys)) / 2;
      if (inside > 0 && inside < 4) add(t, f, ch, 'cut by the frame edge', about ? 'FAIL' : 'WARN', `${4 - inside} of 4 corners outside the frame`);
      if (about && inside === 0) add(t, f, ch, 'not visible', 'FAIL', 'the shot is about this character and it is out of frame');
      if (about && inside === 4 && hFrac < 0.08) add(t, f, ch, 'framing', 'WARN', `only ${(hFrac * 100).toFixed(0)} % of the frame tall`);
      // 4 feet: planted feet on the ground, no foot below it
      if (ch.footSink !== undefined && ch.footSink < -0.01) add(t, f, ch, 'feet on the ground', 'FAIL', `a foot ${(-ch.footSink * 100).toFixed(1)} cm into the ground`);
      if (ch.footGap != null && ch.footGap > 0.03) add(t, f, ch, 'feet on the ground', 'FAIL', `planted foot ${(ch.footGap * 100).toFixed(1)} cm above the ground`);
      // 5 occlusion: rays from the lens to head, chest and feet; all three blocked = the character is hidden behind something
      if (inside) { const blockers = []; for (const k of [0.92, 0.55, 0.05]) { const pt = pos.clone().setY(pos.y + ch.height * k), d = pt.distanceTo(cam.position); rc.set(cam.position, pt.clone().sub(cam.position).normalize()); rc.far = d - 0.15;
          const hit = rc.intersectObject(world.root, true).find(h => h.object.visible && !/grass|flower|blade|petal|leaf/.test(h.object.name)); if (hit) blockers.push(hit.object.name || 'set'); }
        if (blockers.length === 3) add(t, f, ch, 'occlusion', about ? 'FAIL' : 'WARN', `head, chest and feet behind ${[...new Set(blockers)].join(', ')}`); }
      // 7 shadows: the silhouette casts, the sun casts, each planted foot has its contact shadow
      if (!ch.caster.castShadow || !ch.caster.visible || !world.sunLight?.castShadow) add(t, f, ch, 'shadow', 'FAIL', 'no silhouette shadow');
      const feet = ch.lastFeet || []; for (const ft of feet) if (ft.planted && ch.footShadow?.[ft.side] && !(ch.footShadow[ft.side].visible && ch.footShadow[ft.side].material.opacity > 0.3)) add(t, f, ch, 'shadow', 'FAIL', `no contact shadow under the planted ${ft.side} foot`);
      // 9 flicker: a jump on screen, or of the body height, between two frames of one shot
      const cx = (Math.max(...corners.map(c => c.x)) + Math.min(...corners.map(c => c.x))) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2; now.cx = cx; now.cy = cy; now.y = pos.y;
      if (p.visible && !cut && inside && p.cx !== undefined && Math.hypot((cx - p.cx) * W / H, cy - p.cy) > 0.16) add(t, f, ch, 'flicker', 'WARN', `jumps ${(Math.hypot((cx - p.cx) * W / H, cy - p.cy) * 50).toFixed(0)} % of the frame height in one frame`);
      if (p.visible && !cut && p.y !== undefined && Math.abs(pos.y - p.y) > 0.06) add(t, f, ch, 'flicker', 'WARN', `body height jumps ${(Math.abs(pos.y - p.y) * 100).toFixed(0)} cm in one frame`);
      // 10 sync: a planted foot (same contact corner) stays put in the world
      now.feet = {};
      // while it travels (root over 0.15 m/s; a slip inside a fall or a turn on the spot is acted): a slide is sustained,
      // 3 frames in a row over 2 cm (one frame alone is a heel-to-toe roll)
      for (const ft of feet) { const w = pos.clone().addScaledVector(ch.dirV, ft.xs[ft.k] * ch.mpu), q = p.feet?.[ft.side]; let run = 0;
        if (q && q.planted && ft.planted && q.k === ft.k && !cut && Math.hypot(ch.velocity.x, ch.velocity.z) > 0.15) { const d = Math.hypot(w.x - q.w.x, w.z - q.w.z); if (d > 0.02 && d < 0.3) { run = q.run + 1; if (run === 3) add(t, f, ch, 'movement sync', 'FAIL', `planted ${ft.side} foot slides ${(d * 100).toFixed(1)} cm a frame`); } }
        now.feet[ft.side] = { planted: ft.planted, k: ft.k, w, run }; }
      prev.set(id, now);
    }
  }
  return out;
}

/** Problems grouped: { fails, warns, byType: { type: { FAIL, WARN, first: [t...] } }, badFrames: [...] } */
export function summarise(problems) {
  const byType = {}; for (const p of problems) { const b = byType[p.type] ||= { FAIL: 0, WARN: 0, first: [] }; b[p.status]++; if (b.first.length < 5) b.first.push(p.t); }
  return { fails: problems.filter(p => p.status === 'FAIL').length, warns: problems.filter(p => p.status === 'WARN').length, byType, badFrames: [...new Set(problems.filter(p => p.status === 'FAIL').map(p => p.frame))] };
}
