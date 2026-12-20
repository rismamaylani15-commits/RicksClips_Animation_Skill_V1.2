// Hand-held things for "Norton" (held3d builders). Each returns { group, grip, tip } in group-local metres, long axis +Y (grips.mjs standard):
// the fist sits on "grip", the working end is "tip". Chunky on purpose so they read at 9:16 on a flat card; papers are two crossed sheets.
const M = (THREE, c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? .5, metalness: o.m ?? 0, side: o.side ?? THREE.FrontSide, map: o.map || null });
const out = (THREE, g, grip, tip) => { g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return { group: g, grip: new THREE.Vector3(...grip), tip: new THREE.Vector3(...tip) }; };
const tex = (THREE, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const sheets = (THREE, g, w, h, map, y) => { for (const r of [0, Math.PI / 2]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M(THREE, '#ffffff', { r: .9, side: THREE.DoubleSide, map })); p.position.y = y; p.rotation.y = r; g.add(p); } };
export function buildLetter(THREE) {   // Norton's letter to the paper, held at the bottom edge, sealed in red
  const g = new THREE.Group(), map = tex(THREE, 256, 320, x => { x.fillStyle = '#f4ecd6'; x.fillRect(0, 0, 256, 320); x.fillStyle = '#2a1a10'; x.font = 'italic 900 30px Georgia, serif'; x.textAlign = 'center'; x.fillText('Kepada', 128, 50); x.fillText('Redaksi', 128, 86);
    x.font = 'italic 18px Georgia, serif'; for (let i = 0; i < 6; i++) x.fillText('~~~~~ ~~~ ~~~~~~', 128, 130 + i * 26); x.fillStyle = '#b8202e'; x.beginPath(); x.arc(128, 286, 18, 0, 7); x.fill(); });
  sheets(THREE, g, .2, .26, map, .14); return out(THREE, g, [0, 0, 0], [0, .27, 0]); }
export function buildNote(THREE) {   // an Imperial banknote, 50 cents
  const g = new THREE.Group(), map = tex(THREE, 256, 128, x => { x.fillStyle = '#e8e0c0'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#3a5a3a'; x.lineWidth = 8; x.strokeRect(6, 6, 244, 116);
    x.fillStyle = '#2a3a2a'; x.textAlign = 'center'; x.font = '900 26px Georgia, serif'; x.fillText('KEKAISARAN', 128, 40); x.font = '900 40px Georgia, serif'; x.fillText('50 SEN', 128, 86); x.font = '700 16px Georgia, serif'; x.fillText('NORTON I', 128, 112); });
  sheets(THREE, g, .24, .12, map, .07); return out(THREE, g, [0, 0, 0], [0, .13, 0]); }
export function buildScroll(THREE) {   // a decree: a sheet unrolled between two wooden rods, held by the lower rod
  const g = new THREE.Group(), map = tex(THREE, 256, 320, x => { x.fillStyle = '#f4ecd6'; x.fillRect(0, 0, 256, 320); x.fillStyle = '#1f3a7a'; x.textAlign = 'center'; x.font = '900 34px Georgia, serif'; x.fillText('DEKRIT', 128, 60);
    x.fillStyle = '#2a1a10'; x.font = '900 24px Georgia, serif'; x.fillText('NORTON I', 128, 100); x.font = 'italic 18px Georgia, serif'; for (let i = 0; i < 6; i++) x.fillText('~~~~~ ~~~ ~~~~~', 128, 140 + i * 26); });
  sheets(THREE, g, .26, .34, map, .19);
  for (const y of [.01, .37]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .32, 10), M(THREE, '#6a4428', { r: .6 })); r.rotation.z = Math.PI / 2; r.position.y = y; g.add(r); }
  return out(THREE, g, [0, 0, 0], [0, .38, 0]); }
export function buildGrip(THREE) {   // nothing to see: the press lever's knob is in the set, so the fist simply rides the knob (tip = grip)
  const g = new THREE.Group(); return out(THREE, g, [0, 0, 0], [0, .001, 0]); }
