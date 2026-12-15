// Scene CLI for agents: every SceneBuilder operation on a scene JSON file, one command each.
//   node scene.mjs assets [tag]                                   list the Sculta library (or assets with a tag)
//   node scene.mjs new <scene.json> [--recipe bank|--story "text"] [--look day|morning|dusk|night|interior]
//   node scene.mjs <scene.json> list
//   node scene.mjs <scene.json> place <asset> x,y,z [rotY] [scale] [--id name]
//   node scene.mjs <scene.json> move <id> x,y,z            rotate <id> deg|rx,ry,rz       scale <id> s|sx,sy,sz
//   node scene.mjs <scene.json> duplicate <id> dx,dy,dz [count]    remove <id>
//   node scene.mjs <scene.json> material <id> <material|*> '{"color":"#aa3322","roughness":0.4,"detail":"wood"}'
//   node scene.mjs <scene.json> recipe <name>               look <preset>
//   node scene.mjs <scene.json> character <id> <rig.rigby> <anim> x,y,z [dirDeg] [height]
//   node scene.mjs <scene.json> clips <id> '[{"anim":"walk","at":0,"loop":true},{"anim":"idle","at":4,"loop":true}]'
//   node scene.mjs <scene.json> shot '{"start":0,"end":4,"type":"follow","follow":"garbo","offset":[0,1.4,6]}'   (clear-shots to reset)
import fs from 'fs'; import path from 'path'; import { SceneBuilder, LOOKS } from './env/builder.js';
const HERE = path.dirname(new URL(import.meta.url).pathname), cat = JSON.parse(fs.readFileSync(path.join(HERE, 'assets/catalog.json'), 'utf8'));
const [a0, a1, ...rest] = process.argv.slice(2), v = (s) => s.split(',').map(Number), flag = (k) => { const i = rest.indexOf('--' + k); return i < 0 ? undefined : rest.splice(i, 2)[1]; };
if (!a0 || a0 === 'help') { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter(l => l.startsWith('//')).join('\n')); process.exit(0); }
if (a0 === 'assets') { for (const [n, a] of Object.entries(cat.assets)) if (!a1 || a.tags.includes(a1) || n === a1) console.log(n.padEnd(15), a.size.map(x => x.toFixed(2)).join(' x ').padEnd(20), a.tags.join(','), '|', a.note); process.exit(0); }
if (a0 === 'new') {
  rest.unshift(...process.argv.slice(4)); rest.length = process.argv.slice(4).length;
  const recipe = flag('recipe'), story = flag('story'), look = flag('look'), b = new SceneBuilder(cat, { name: path.basename(a1, '.json'), look: look || 'day' });
  const out = story ? b.fromStory(story) : (recipe && b.recipe(recipe), { recipe }); if (look && (recipe || story)) b.setLook(look);
  fs.writeFileSync(a1, b.save()); console.log(JSON.stringify({ file: a1, ...out, ...b.stats(), per: undefined })); process.exit(0);
}
const file = a0, b = SceneBuilder.load(cat, fs.readFileSync(file, 'utf8')), [op, ...p] = [a1, ...rest]; const id = flag('id');
let r;
switch (op) {
  case 'list': for (const o of b.doc.objects) console.log(o.id.padEnd(22), o.asset.padEnd(15), o.pos.join(','), 'rot', o.rot[1], o.material ? 'material*' : ''); for (const c of b.doc.characters) console.log(c.id.padEnd(22), 'character', c.rig, c.anim || ''); console.log(JSON.stringify(b.stats().objects), 'objects,', b.doc.camera.shots.length, 'shots'); process.exit(0);
  case 'place': r = b.place(p[0], { pos: v(p[1]), rot: p[2] ? (p[2].includes(',') ? v(p[2]) : +p[2]) : 0, scale: p[3] ? (p[3].includes(',') ? v(p[3]) : +p[3]) : 1, id }); break;
  case 'move': r = b.move(p[0], v(p[1])); break;
  case 'rotate': r = b.rotate(p[0], p[1].includes(',') ? v(p[1]) : +p[1]); break;
  case 'scale': r = b.scale(p[0], p[1].includes(',') ? v(p[1]) : +p[1]); break;
  case 'duplicate': r = b.duplicate(p[0], { offset: v(p[1]), count: +(p[2] || 1) }); break;
  case 'remove': r = b.remove(p[0]); break;
  case 'material': r = b.setMaterial(p[0], p[1], JSON.parse(p[2])); break;
  case 'recipe': b.recipe(p[0]); r = b.stats(); break;
  case 'look': if (!LOOKS[p[0]]) throw new Error('looks: ' + Object.keys(LOOKS).join(', ')); b.setLook(p[0]); r = p[0]; break;
  case 'character': r = b.addCharacter(p[0], p[1], { anim: p[2], pos: v(p[3]), dir: +(p[4] || 0), height: +(p[5] || 1.75) }); break;
  case 'clips': b.get(p[0]).clips = JSON.parse(p[1]); r = p[0]; break;
  case 'shot': b.shot(JSON.parse(p[0])); r = b.doc.camera.shots.length + ' shots'; break;
  case 'clear-shots': b.doc.camera.shots = []; r = 0; break;
  default: console.log('unknown op', op, '(node scene.mjs help)'); process.exit(2);
}
fs.writeFileSync(file, b.save()); console.log(JSON.stringify(r));
