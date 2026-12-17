// Today: a modern living room (the kit's "home" place) with a bowl of chips and bags of potato chips on the coffee table (anchor "bag"), the
// bag label reads KERIPIK KENTANG. Built on the kit's props.js home so it passes the dressing gate.
import { build as home } from '/kit/sets/props.js';
export async function build(THREE, scene, film, ctx) {
  const base = (await home(THREE, scene, film, { ...ctx, place: { ...(ctx.place || {}), demo: 'home' } })) || {}, { B2T } = ctx;
  const lc = document.createElement('canvas'); lc.width = 256; lc.height = 384; const x = lc.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 384); g.addColorStop(0, '#e8302e'); g.addColorStop(1, '#a81c1a'); x.fillStyle = g; x.fillRect(0, 0, 256, 384);
  x.fillStyle = '#ffd23f'; x.beginPath(); x.ellipse(128, 230, 90, 70, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = '900 44px Arial Black, Arial'; x.fillText('KERIPIK', 128, 80); x.fillText('KENTANG', 128, 130);
  x.fillStyle = '#e9b24a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(98 + (i % 3) * 30, 215 + Math.floor(i / 3) * 30, 22, 14, i, 0, 7); x.fill(); }
  const lt = new THREE.CanvasTexture(lc); lt.colorSpace = THREE.SRGBColorSpace;
  const bagM = [0, 1, 2, 3].map(i => new THREE.MeshStandardMaterial({ color: '#c82a28', roughness: .35, metalness: .3 })); bagM.splice(4, 0, new THREE.MeshStandardMaterial({ map: lt, roughness: .35, metalness: .2 }), new THREE.MeshStandardMaterial({ color: '#c82a28', roughness: .35 }));
  const table = new THREE.Mesh(new THREE.BoxGeometry(1.2, .45, .7), new THREE.MeshStandardMaterial({ color: '#6a4a32', roughness: .6 })); table.position.copy(B2T([0, 1.0, .225])); table.name = 'coffee_table'; table.castShadow = table.receiveShadow = true; scene.add(table);
  for (const [px, ry] of [[-.5, .4]]) {   /* one bag lies at the table's end; the kid holds his own (drawn at the hand) */ const b = new THREE.Mesh(new THREE.BoxGeometry(.26, .38, .1), bagM); b.position.copy(B2T([px, .9, .5])); b.rotation.set(-1.4, ry, 0); b.name = 'chip_bag'; b.castShadow = true; scene.add(b); }
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(.16, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f4f0e8', roughness: .4, side: THREE.DoubleSide })); bowl.position.copy(B2T([.42, 1.0, .62])); bowl.name = 'chip_bowl'; scene.add(bowl);
  const cg = new THREE.SphereGeometry(.035, 12, 6); cg.scale(1, .14, 1); const cm = new THREE.MeshStandardMaterial({ color: '#efc25e', roughness: .45, side: THREE.DoubleSide });
  for (let i = 0; i < 18; i++) { const c = new THREE.Mesh(cg, cm); const a = i * 2.4, r = .03 + (i % 4) * .025; c.position.copy(B2T([.42 + Math.cos(a) * r, 1.0 + Math.sin(a) * r, .6 + (i % 3) * .02])); c.rotation.set(i, i * .7, i * .3); c.name = 'chip'; scene.add(c); }
  return { anchors: { ...(base.anchors || {}), bag: [0, .95, .7], bowl: [0, 1.05, .62] }, update: base.update };
}
