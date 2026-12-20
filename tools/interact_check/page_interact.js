// page_interact.js: runs INSIDE the film page (render_gpu.mjs --eval). check.mjs puts "window.__IC = {...};" in front of it.
// For every interaction prop (film.json "interact") on every checked frame it measures, in metres and degrees, from the live scene:
//   hand_slide     the arm end is off the fist that holds or touches the prop (the prop slides in the hand / the arm cannot reach)   > 2 cm FAIL
//   grip_off       the prop's grip anchor is off its fist                                                                     > 0.6 fist radius FAIL
//   two_hand       a two-hand prop with only one fist on it, or the fists off its two anchors                                 FAIL
//   spin_jump      a held prop turns more than 30 deg in one frame (orientation error, snap)                                  FAIL
//   rest_float     a prop at rest more than 1.5 cm above the surface under it (floating)                                       FAIL
//   rest_sink      a prop at rest more than 1.5 cm into the surface under it                                                   FAIL
//   in_surface     a held prop more than 1.5 cm inside a set surface (not at a planned contact)                                FAIL
//   tip_miss       on a planned contact frame the working end is more than 1.5 cm off its target                              FAIL
//   tip_in         the working end more than 1 cm below its target (into the thing it works on)                               FAIL
//   contact_timing an impact / cut / set-down event whose real contact is not on its frame (+-1)                              FAIL
//   scale          the prop's real size outside the preset's range                                                             FAIL
//   off_plane      the grip more than 30 cm in front of or behind the character's card (the flat fist cannot really reach)     FAIL
//   grip_fit       the thing in the fist is thicker than the fist closes round (fingers through it), or too big to pinch        FAIL
(async () => {
  const THREE = await import('/kit/vendor/three.module.js');
  const C = window.__IC, R = window.__R(); R.renderer.render = function () {};
  const rows = [], add = (r) => rows.push(r), V = a => new THREE.Vector3(a[0], a[2], -a[1]), P = v => [v.x, -v.z, v.y];
  const rc = new THREE.Raycaster(), skip = o => { for (let p = o; p; p = p.parent) if (p.userData && p.userData.noExport) return true; return false; };
  const solids = sc => { const out = []; sc.traverse(o => { if (o.isMesh && o.visible && !skip(o) && !/sky|dome|haze|fog|glow|halo|beam|backdrop|grass|horizon/i.test(o.name)) out.push(o); }); return out; };
  const below = (sc, at, list) => { rc.set(V([at[0], at[1], at[2] + .6]), new THREE.Vector3(0, -1, 0)); rc.far = 3; const h = rc.intersectObjects(list, false)[0]; return h ? h.point.y : null; };   // the highest set surface under a plan point (three y = plan z)
  const ent = E => E && E.main && E.main.g, prev = new Map(), evs = window.interactEvents(), objs = {};
  for (const E of R.h3o || []) if (E.hd.from_interact) objs[E.hd.obj] = E;
  const lists = new Map(); const listFor = place => { if (!lists.has(place)) lists.set(place, solids(R.places[place].scene)); return lists.get(place); };
  const contactFrames = {};   // obj -> frames where the tip is on a tip target or the prop sits on its surface
  for (const f of C.frames) {
    await window.renderFrame(f);   // places the props and fists exactly as drawn
    const place = R.cam[f].place, sc = R.places[place].scene, list = listFor(place);
    for (const r of window.interactAll(f)) {
      const E = objs[r.obj], tag = (check, value, status, detail) => add({ f, obj: r.obj, who: r.who, state: r.state, check, value: value == null ? null : +(+value).toFixed(4), status, detail: detail || '' });
      // hands on the prop
      const need = r.state === 'held' || (r.state === 'rest' && r.reach_w >= .98);
      if (need) { if (!r.fists.length) tag('hand_slide', null, 'FAIL', 'no fist on it');
        for (const x of r.fists) tag('hand_slide', x.gap, x.gap > C.slide ? 'FAIL' : 'PASS', `${x.hand} arm end ${(x.gap * 100).toFixed(1)} cm off the fist`);
        if (r.state === 'held' && (r.kind !== 'box')) { const g = r.fists[0]; if (g) { const d = Math.hypot(g.at[0] - r.grip[0], g.at[1] - r.grip[1], g.at[2] - r.grip[2]); tag('grip_off', d / g.r, d > g.r * .6 ? 'FAIL' : 'PASS', `grip ${(d * 100).toFixed(1)} cm off the fist (r ${(g.r * 100).toFixed(1)} cm)`); } }
        if (r.kind === 'box') tag('two_hand', r.fists.length, r.fists.length === 2 && r.fists.every(x => x.gap <= C.slide) ? 'PASS' : 'FAIL', r.fists.map(x => `${x.hand} ${(x.gap * 100).toFixed(1)} cm`).join(', ')); }
      // orientation steps
      const pk = r.obj, pq = prev.get(pk); if (pq && pq.f === f - 1 && pq.state === 'held' && r.state === 'held') { const a = new THREE.Quaternion(...pq.q), b = new THREE.Quaternion(...r.q), deg = 2 * Math.acos(Math.min(1, Math.abs(a.dot(b)))) * 180 / Math.PI; tag('spin_jump', deg, deg > C.spin ? 'FAIL' : 'PASS', `${deg.toFixed(1)} deg in one frame`); }
      prev.set(pk, { f, q: r.q, state: r.state });
      // surfaces
      const cx = (r.box[0][0] + r.box[1][0]) / 2, cy = (r.box[0][1] + r.box[1][1]) / 2, zmin = r.box[0][2], zmax = r.box[1][2], g = E && ent(E);
      const was = g ? g.visible : false; if (g) g.visible = false; const surf = below(sc, [cx, cy, zmax], list); if (g) g.visible = was;
      if (r.state === 'rest' && surf != null) { const d = zmin - surf; tag(d > 0 ? 'rest_float' : 'rest_sink', Math.abs(d), Math.abs(d) > C.surf ? 'FAIL' : 'PASS', `${(d * 100).toFixed(1)} cm ${d > 0 ? 'above' : 'into'} the surface`); if (Math.abs(d) <= C.surf) (contactFrames[r.obj] ||= new Set()).add('rest:' + f); }
      if (r.state === 'held' && surf != null && !r.tip_target) { const d = surf - zmin; if (d > -.5) tag('in_surface', Math.max(0, d), d > C.surf ? 'FAIL' : 'PASS', `${(d * 100).toFixed(1)} cm inside the surface under it`); }
      // the working end
      if (r.tip_target && r.tip) { const d = Math.hypot(r.tip[0] - r.tip_target[0], r.tip[1] - r.tip_target[1], r.tip[2] - r.tip_target[2]), dz = r.tip_target[2] - r.tip[2];
        tag('tip_miss', d, d > C.tip ? 'FAIL' : 'PASS', `tip ${(d * 100).toFixed(1)} cm off its target`); tag('tip_in', Math.max(0, dz), dz > .01 ? 'FAIL' : 'PASS', `${(dz * 100).toFixed(1)} cm below the target`); if (d <= C.tip) (contactFrames[r.obj] ||= new Set()).add('tip:' + f); }
      // scale and plane
      if (r.size) tag('scale', r.long, r.long < r.size[0] * .9 || r.long > r.size[1] * 1.1 ? 'FAIL' : 'PASS', `${(r.long * 100).toFixed(0)} cm long, ${r.preset} is ${r.size.map(v => v * 100).join('-')} cm`);
      if (need) tag('off_plane', Math.abs(r.off_plane), Math.abs(r.off_plane) > C.plane ? 'FAIL' : 'PASS', `grip ${(r.off_plane * 100).toFixed(0)} cm off the card plane`);
      // grip fit: the thickness of the prop across its shaft at the grip, against the fist
      if (r.state === 'held' && r.fists[0] && g) { const sh = V(r.shaft).normalize(), cam = R.camera.position, gp = r.style === 'sphere' ? V([(r.box[0][0] + r.box[1][0]) / 2, (r.box[0][1] + r.box[1][1]) / 2, (r.box[0][2] + r.box[1][2]) / 2]) : V(r.grip), side = sh.clone().cross(cam.clone().sub(gp)).normalize(); let th = 0;
        const meshes = []; g.traverse(o => { if (o.isMesh) meshes.push(o); }); g.updateMatrixWorld(true);
        for (const s of [1, -1]) { rc.set(gp.clone().addScaledVector(side, .4 * s), side.clone().multiplyScalar(-s)); rc.far = .8; const h = rc.intersectObjects(meshes, false)[0]; if (h) th += Math.max(0, .4 - h.distance); }
        const D = 2 * r.fists[0].r,   /* sphere: measured across the ball's middle */ st = r.style, bad = st === 'pinch' ? th > .05 : st === 'sphere' ? (th > D * 2.6 || th < D * .4) : st === 'flat' || r.kind === 'handle' ? false : th > D * 1.15;
        tag('grip_fit', th, bad ? 'FAIL' : 'PASS', `${(th * 100).toFixed(1)} cm thick at the grip, fist ${(D * 100).toFixed(1)} cm (${st})`); }
    }
  }
  // contact timing: each event against the frames the contact was really measured
  for (const e of evs) { if (!['impact', 'cut', 'set_down'].includes(e.type) || e.physics) continue;   /* physics impacts are Rapier's own measured contacts */ const S = contactFrames[e.obj] || new Set(), key = e.type === 'set_down' ? 'rest:' : 'tip:';
    if (!C.frames.includes(e.f)) continue; const hit = [e.f - 1, e.f, e.f + 1].some(f => S.has(key + f));
    add({ f: e.f, obj: e.obj, who: e.who, state: e.type, check: 'contact_timing', value: hit ? 0 : 1, status: hit ? 'PASS' : 'FAIL', detail: `${e.type} event on f${e.f}: ${hit ? 'contact measured there' : 'no contact within 1 frame'}` }); }
  return { rows, events: evs };
})();
