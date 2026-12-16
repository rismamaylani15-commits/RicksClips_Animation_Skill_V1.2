// MATERIAL MAKER -> material library (phase 2 of the production system, 2026-12-17). Exports Material Maker .ptex materials headless and adds
// them to assets/textures as sets the MaterialLibrary already understands (albedo.jpg, normal.jpg, orm.jpg + sets.json: tile size, means).
//   node tools/material_maker.mjs                 every set in LIST
//   node tools/material_maker.mjs mm_rock mm_wood  only those
// Needs: Material Maker source (MM, default /home/user/rodzill4/material-maker, github.com/RodZill4/material-maker), Godot 4.7 (GODOT,
// default /home/user/tools/godot/Godot_v4.7-stable_linux.x86_64), Xvfb and a Vulkan driver (lavapipe on a machine without a GPU:
// apt-get install mesa-vulkan-drivers). Material Maker renders with compute shaders, so the opengl3 driver gives blank maps.
// Binding: a Sculta material named mm_<set> (for example mm_rock, mm_rusted_metal) gets that set (env/materials.js SET_BY_NAME).
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const here = path.dirname(new URL(import.meta.url).pathname), TEX = path.join(here, '..', 'assets', 'textures');
const MM = process.env.MM || '/home/user/rodzill4/material-maker', GODOT = process.env.GODOT || '/home/user/tools/godot/Godot_v4.7-stable_linux.x86_64';
const LIST = [   // [set, Material Maker example, metres per tile, description]
  ['mm_rock', 'rock', 2.0, 'natural rock, cracked plates (Material Maker)'], ['mm_rusted_metal', 'rusted_metal', 1.2, 'rusted steel (Material Maker)'],
  ['mm_wood', 'wood', 1.2, 'wood grain (Material Maker)'], ['mm_wooden_floor', 'wooden_floor', 2.0, 'worn wooden floor (Material Maker)'],
  ['mm_stone_wall', 'stone_wall', 2.5, 'stone wall (Material Maker)'], ['mm_dry_earth', 'dry_earth', 3.0, 'dry cracked earth (Material Maker)'],
  ['mm_grass', 'grass_with_flowers', 2.0, 'grass with flowers (Material Maker)'], ['mm_bricks', 'improved_brick', 1.8, 'bricks (Material Maker)'],
  ['mm_marble', 'marble', 1.5, 'marble (Material Maker)'], ['mm_tiles', 'tiles', 1.2, 'floor tiles (Material Maker)'], ['mm_medieval_wall', 'medieval_wall', 2.5, 'old plastered wall (Material Maker)']];
// own graphs (tools/mm_graphs.py -> assets/mm_src/*.ptex + index.json) join the list; an entry's 2nd field is a Material Maker example name or a .ptex path
const SRC = path.join(here, '..', 'assets', 'mm_src'), own = fs.existsSync(path.join(SRC, 'index.json')) ? Object.entries(JSON.parse(fs.readFileSync(path.join(SRC, 'index.json')))).map(([s, o]) => [s, path.join(SRC, s + '.ptex'), o.size, o.desc]) : [];
const want = process.argv.slice(2), todo = [...LIST, ...own].filter(([s]) => !want.length || want.includes(s));
const out = fs.mkdtempSync('/tmp/mm-'), files = todo.map(([, ex]) => ex.endsWith('.ptex') ? ex : path.join('material_maker/examples', ex + '.ptex')), base = ex => path.basename(ex, '.ptex');
execFileSync('xvfb-run', ['-a', '-s', '-screen 0 1280x720x24', GODOT, '--rendering-driver', 'vulkan', '--path', MM, '--export-material', '-o', out, '--size', '1024', ...files],
  { cwd: MM, stdio: 'ignore', timeout: 3600e3, env: { ...process.env, VK_ICD_FILENAMES: process.env.VK_ICD_FILENAMES || '/usr/share/vulkan/icd.d/lvp_icd.json' } });
const sets = JSON.parse(fs.readFileSync(path.join(TEX, 'sets.json'))); let ok = 0;
for (const [set, ex, size, desc] of todo) {
  const src = n => path.join(out, base(ex) + '_' + n + '.png'); if (!['albedo', 'normal', 'orm'].every(n => fs.existsSync(src(n)))) { console.log('FAIL', set, '(no maps from', ex + ')'); process.exitCode = 1; continue; }
  const dir = path.join(TEX, set); fs.mkdirSync(dir, { recursive: true });
  const stats = execFileSync('python3', ['-I', '-c', `
import sys, json, numpy as np
from PIL import Image
o = {}
for n in ('albedo', 'normal', 'orm'):
    im = Image.open(sys.argv[1] + '_' + n + '.png').convert('RGB'); im.save(sys.argv[2] + '/' + n + '.jpg', quality=92)
    a = np.asarray(im).astype(float) / 255
    if n == 'albedo': o['mean'] = [float(x) for x in a.mean((0, 1)) ** 2.2]; o['std'] = float(a.std())
    if n == 'orm': o['roughMean'] = float(a[..., 1].mean())
print(json.dumps(o))`, path.join(out, base(ex)), dir]).toString();
  const s = JSON.parse(stats); if (s.std < .01) { console.log('FAIL', set, '(flat albedo: the renderer gave a blank map)'); process.exitCode = 1; continue; }
  sets[set] = { size, mean: s.mean, roughMean: s.roughMean, desc, res: 1024, albedoStrength: 1.0, normalStrength: 1.0, source: 'material-maker:' + base(ex) }; ok++;
  console.log('PASS', set, '<-', base(ex) + '.ptex', 'rough', s.roughMean.toFixed(2));
}
fs.writeFileSync(path.join(TEX, 'sets.json'), JSON.stringify(sets, null, 1)); fs.rmSync(out, { recursive: true, force: true });
console.log(ok + ' of ' + todo.length + ' Material Maker sets in assets/textures');
