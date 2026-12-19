// npm run check [-- scene.json frame]: the R3F film draws exactly what render.mjs draws. Renders one frame both ways
// (Remotion + React Three Fiber, and the sculta_env page) as lossless PNG and compares them pixel by pixel.
import { execFileSync } from 'child_process'; import fs from 'fs'; import path from 'path';
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.join(HERE, '..'), ENV = path.join(ROOT, '../sculta_env');
const [scene = 'shadow_test.json', frame = '30'] = process.argv.slice(2), W = 640, H = 360, out = path.join(ROOT, 'out'); fs.mkdirSync(out, { recursive: true });
const browser = ['/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'].find(fs.existsSync);
execFileSync('npx', ['remotion', 'still', 'src/index.ts', 'Scene', path.join(out, 'check_r3f.png'), `--frame=${frame}`, `--props=${JSON.stringify({ scene })}`, `--width=${W}`, `--height=${H}`, '--log=error', ...(browser ? [`--browser-executable=${browser}`] : [])], { cwd: ROOT, stdio: 'ignore' });
execFileSync('node', ['render.mjs', `scenes/${scene}`, '--still', String(+frame / 30), '--size', `${W}x${H}`, '--out', path.join(out, 'check_page.png')], { cwd: ENV, stdio: 'ignore' });
const d = execFileSync('python3', ['-c', `import numpy as np; from PIL import Image
a=np.asarray(Image.open('${out}/check_r3f.png').convert('RGB')).astype(int); b=np.asarray(Image.open('${out}/check_page.png').convert('RGB')).astype(int)
d=np.abs(a-b).max(2); print(round(float(d.mean()),3), round(float((d>16).mean()*100),3))`]).toString().trim().split(' ').map(Number);
console.log(`${scene} frame ${frame}: mean difference ${d[0]}, ${d[1]} % of pixels over 16`);
const ok = d[0] < 1 && d[1] < 0.5; console.log(ok ? 'R3F CHECK: PASS' : 'R3F CHECK: FAIL'); process.exit(ok ? 0 : 1);
