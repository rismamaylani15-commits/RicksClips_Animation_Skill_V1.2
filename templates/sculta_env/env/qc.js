// QUALITY GATE (2026-12-17, CB: "pemeriksaan kualitas otomatis sebelum render akhir"). Runs in the page on the built scene, stepping the timeline
// without drawing (fast), and returns rows { check, status: PASS | WARN | FAIL, detail }. render.mjs runs it before every video and stops on a FAIL
// (--no-qc skips it, --force renders anyway). The ten checks of the production list:
//  1 textures loaded   2 object scale   3 objects on the ground   4 shadows   5 characters' feet on the ground   6 smooth camera
//  7 objects through each other, characters inside objects, the camera inside an object or under the ground   8 frame time   9 resolution / fps
import { heightAt } from './terrain.js';
export async function runQC({ THREE, world, chars, cine, doc, catalog, W, H, fps = 30, final = false, renderMs }) {
  const rows = [], add = (check, status, detail = '') => rows.push({ check, status, detail }), T = doc.terrain, ground = (x, z) => T ? heightAt(T, x, z) : 0;
  // 1. textures: every texture the material library asked for has an image (a missing file leaves it empty)
  await new Promise(r => setTimeout(r, 300)); const missing = [...world.mats.tex].filter(([, t]) => !(t.image && (t.image.width || t.image.data))).map(([k]) => k);
  add('textures loaded', missing.length ? 'FAIL' : 'PASS', missing.length ? 'missing: ' + missing.slice(0, 6).join(', ') : world.mats.tex.size + ' textures');
  // 2. scale: real-world size by tag; a scale far from 1 stretches the model's detail
  const odd = [];
  for (const o of doc.objects) { const a = catalog.assets[o.asset]; if (!a) { odd.push(o.id + ' (unknown asset)'); continue; } const s = Math.max(...o.scale), h = a.size[1] * o.scale[1], tags = a.tags || '';
    if (s <= 0 || s > 4 || s < .25) odd.push(`${o.id} scale ${s}`);
    else if (/vehicle/.test(tags) && (h < .7 || h > 4.5)) odd.push(`${o.id} vehicle ${h.toFixed(1)} m tall`);
    else if (/\btree\b|poplar/.test(o.asset) && (h < 1.5 || h > 30)) odd.push(`${o.id} tree ${h.toFixed(1)} m tall`); }
  add('object scale', odd.length ? 'WARN' : 'PASS', odd.slice(0, 6).join('; ') || doc.objects.length + ' objects at believable sizes');
  // 3. objects on the ground: on terrain every floor object's base must meet the ground (floating or sunk > 0.4 m)
  const off = []; if (T) for (const o of doc.objects) { const d = o.pos[1] - ground(o.pos[0], o.pos[2]); if (Math.abs(d) > .4) off.push(`${o.id} ${d > 0 ? 'floats' : 'sunk'} ${Math.abs(d).toFixed(2)} m`); }
  add('objects on the ground', off.length ? 'FAIL' : 'PASS', off.slice(0, 6).join('; ') || (T ? 'all on the terrain' : 'flat ground'));
  // 4. shadows: shadows on, a sun above the horizon by day (one light direction for the whole shot)
  const sun = world.sunDir || new THREE.Vector3(0, 1, 0), night = doc.look.preset === 'night';
  add('shadows', world.renderer.shadowMap.enabled && (night || sun.y > .03) ? 'PASS' : 'WARN', `sun ${(Math.asin(Math.min(1, sun.y)) * 180 / Math.PI).toFixed(0)} deg up, shadow map ${world.renderer.shadowMap.enabled ? 'on' : 'off'}`);
  // 5, 6, 7 over the timeline: feet, camera path, the camera and characters inside things
  const boxes = []; world.root.updateMatrixWorld(true);
  for (const n of world.root.children) { if (!n.name || /ground|terrain|road|sidewalk|grass|flowers|paper/.test(n.name) || n.isInstancedMesh) continue; const b = new THREE.Box3().setFromObject(n); if (b.isEmpty()) continue;
    const sz = b.getSize(new THREE.Vector3()); if (sz.x * sz.y * sz.z > .3 && sz.y > .3) boxes.push({ id: n.name, b: b.clone().expandByScalar(-.08) }); }
  world.root.traverse(m => { if (!m.isInstancedMesh || /grass|flower|blade|petal|leaf|ground/.test(m.name)) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();   // scattered trees, rocks, bushes: one box per instance
    const mt = new THREE.Matrix4(); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, mt); const b = m.geometry.boundingBox.clone().applyMatrix4(mt.premultiply(m.matrixWorld)); const sz = b.getSize(new THREE.Vector3());
      if (sz.x * sz.y * sz.z > .3 && sz.y > .3) boxes.push({ id: m.name + '#' + i, b: b.expandByScalar(-.08), inst: true }); } });
  const dur = cine.duration(), step = 1 / fps, feet = [], inside = [], cams = []; let worstFoot = 0;
  for (let t = 0; t <= dur + 1e-6; t += step) { window.stepAt(t, step); const c = world.camera.position.clone(); cams.push(c);
    if (c.y < ground(c.x, c.z) + .15) inside.push(`camera under the ground at ${t.toFixed(2)} s`);
    for (const bx of boxes) if (bx.b.containsPoint(c)) { inside.push(`camera inside ${bx.id} at ${t.toFixed(2)} s`); break; }
    for (const ch of chars) { if (!ch.group.visible) continue; const p = ch.group.position;
      const d = ch.footGap !== undefined ? (ch.footSink < -0.005 ? ch.footSink : ch.footGap) : p.y - ground(p.x, p.z); if (d === null) continue;   // the card measures its own feet (env/feet.js); null = in the air
      worstFoot = Math.max(worstFoot, Math.abs(d));
      if (Math.abs(d) > .05) feet.push(`${ch.spec.id} ${d > 0 ? 'floats' : 'sinks'} ${Math.abs(d).toFixed(2)} m at ${t.toFixed(2)} s`);
      const mid = p.clone(); mid.y += .9; for (const bx of boxes) if (bx.b.containsPoint(mid)) { inside.push(`${ch.spec.id} inside ${bx.id} at ${t.toFixed(2)} s`); break; } } }
  add('feet on the ground', feet.length ? 'FAIL' : 'PASS', feet.length ? [...new Set(feet)].slice(0, 4).join('; ') : chars.length ? `worst ${(worstFoot * 100).toFixed(1)} cm` : 'no characters');
  const sp = cams.slice(1).map((c, i) => c.distanceTo(cams[i])), med = [...sp].sort((a, b) => a - b)[Math.floor(sp.length / 2)] || 0, cuts = new Set((doc.camera.shots || []).map(s => Math.round(s.start * fps)));
  const jumps = sp.map((v, i) => [v, i + 1]).filter(([v, f]) => v > Math.max(.25, med * 6) && ![...cuts].some(c => Math.abs(c - f) <= 1));
  add('smooth camera', jumps.length ? 'WARN' : 'PASS', jumps.length ? jumps.slice(0, 4).map(([v, f]) => `${v.toFixed(2)} m jump at ${(f / fps).toFixed(2)} s`).join('; ') : `median ${(med * fps).toFixed(2)} m/s, no jumps outside cuts`);
  add('nothing inside anything', inside.length ? 'FAIL' : 'PASS', [...new Set(inside)].slice(0, 4).join('; ') || `${boxes.length} solid objects, camera and characters clear`);
  const over = []; for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { if (boxes[i].inst && boxes[j].inst && boxes[i].id.split(':')[0] === boxes[j].id.split(':')[0] && boxes[i].id.split('#')[1] === boxes[j].id.split('#')[1]) continue; if (/leaves|leaf|crown/.test(boxes[i].id) && /leaves|leaf|crown/.test(boxes[j].id)) continue; const a = boxes[i].b, b = boxes[j].b; if (!a.intersectsBox(b)) continue;   /* tree crowns may mingle; the parts of one instanced object (trunk, leaves) are separate meshes: compare different objects only */
    const k = a.clone().intersect(b).getSize(new THREE.Vector3()), v = k.x * k.y * k.z, sa = a.getSize(new THREE.Vector3()), sb = b.getSize(new THREE.Vector3()), m = Math.min(sa.x * sa.y * sa.z, sb.x * sb.y * sb.z);
    if (v > m * .35) over.push(`${boxes[i].id} / ${boxes[j].id} ${(v / m * 100).toFixed(0)} %`); }
  add('objects through each other', over.length ? 'WARN' : 'PASS', over.slice(0, 5).join('; ') || 'no deep overlaps');
  // 8. frame time (the caller passes the measured ms of a few drawn frames) and 9. resolution / fps
  if (renderMs != null) add('frame time', renderMs > 30000 ? 'WARN' : 'PASS', `${(renderMs / 1000).toFixed(1)} s a frame`);
  add('resolution', fps < 30 || (final && !(W === 1920 && H === 1080)) ? 'FAIL' : W * H < 1920 * 1080 ? 'WARN' : 'PASS', `${W}x${H} at ${fps} fps (30+ fps always${final ? ', final 1920x1080' : ''})`);   // CB 2026-12-17: minimal 30 fps
  return rows;
}
