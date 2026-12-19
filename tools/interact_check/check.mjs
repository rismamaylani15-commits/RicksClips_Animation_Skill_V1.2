#!/usr/bin/env node
// interact_check: automatic checks of the character-prop interactions (film.json "interact", templates/threejs_film/interact.mjs). Numbers, not looking.
//   node tools/interact_check/check.mjs <film.json> [--frames a-b] [--step 1] [--scale 0.25] [--software] [--out dir]
// Checks every frame (or every --step) while an interaction prop is in the film; the list of checks is at the top of page_interact.js.
// Writes out/interact_check.md, out/interact_check.json and out/interact_events.json (every contact with its frame, for the sound). Exit 1 on any FAIL.
import fs from 'fs'; import path from 'path'; import os from 'os'; import { fileURLToPath } from 'url'; import { spawnSync } from 'child_process';
import { compileInteract } from '../../templates/threejs_film/interact.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), KIT = path.resolve(HERE, '..', '..', 'templates', 'threejs_film');
const A = process.argv.slice(2), has = k => A.includes(k), val = (k, d) => { const i = A.indexOf(k); return i >= 0 && A[i + 1] !== undefined ? A[i + 1] : d; };
if (!A[0] || A[0].startsWith('--')) { console.log('usage: node tools/interact_check/check.mjs <film.json> [--frames a-b] [--step 1] [--software]'); process.exit(2); }
const FILM = path.resolve(A[0]), EP = path.dirname(FILM), film = JSON.parse(fs.readFileSync(FILM, 'utf8')), OUT = path.resolve(val('--out', path.join(EP, 'out')));
if (!film.interact || !film.interact.length) { console.log('interact_check: the film has no "interact" entries.'); process.exit(0); }
compileInteract(film.interact);   // a step that cannot be compiled stops here with its message
const cam = (j => j.frames || j)(JSON.parse(fs.readFileSync(path.join(EP, 'out', 'plan', 'camera_baked.json'), 'utf8'))), N = cam.length;
const m = /^(\d+)(?:-(\d+))?$/.exec(val('--frames', '')), F0 = m ? +m[1] : 0, F1 = m ? Math.min(N - 1, +(m[2] ?? m[1])) : N - 1, step = Math.max(1, +val('--step', 1));
const frames = []; for (let f = F0; f <= F1; f += step) frames.push(f);
const cfg = { frames, slide: +val('--slide', .02), spin: +val('--spin', 30), surf: +val('--surf', .015), tip: +val('--tip', .015), plane: +val('--plane', .3) };
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'interact_check_')), evalFile = path.join(TMP, 'eval.js');
fs.writeFileSync(evalFile, 'window.__IC = ' + JSON.stringify(cfg) + ';\n' + fs.readFileSync(path.join(HERE, 'page_interact.js'), 'utf8'));
const args = ['render_gpu.mjs', FILM, '--frames', String(frames[0]), '--scale', val('--scale', '0.25'), '--seed', '7', '--no-captions', '--stills-dir', path.join(TMP, 'still'), '--eval', evalFile, ...(has('--software') ? ['--software'] : [])];
const run = spawnSync(process.execPath, args, { cwd: KIT, encoding: 'utf8', maxBuffer: 1 << 29 });
const line = (run.stdout || '').split(/\r?\n/).find(l => l.startsWith('eval {'));
if (!line) { console.error('interact_check: the film page gave no result.\n' + (run.stdout || '').split(/\r?\n/).slice(-15).join('\n') + '\n' + (run.stderr || '').slice(-1500)); process.exit(2); }
const res = JSON.parse(line.slice(5)); fs.rmSync(TMP, { recursive: true, force: true });
// one row per prop and check: the worst frame, how many frames failed
const G = new Map(); for (const r of res.rows) { const k = r.obj + '|' + r.check, g = G.get(k) || { obj: r.obj, who: r.who, check: r.check, n: 0, bad: 0, worst: null }; g.n++; if (r.status === 'FAIL') { g.bad++; if (!g.worst || (r.value ?? 1e9) > (g.worst.value ?? -1)) g.worst = r; } else if (!g.any) g.any = r; G.set(k, g); }
const rows = [...G.values()].map(g => ({ obj: g.obj, who: g.who, check: g.check, status: g.bad ? 'FAIL' : 'PASS', frames: g.n, bad_frames: g.bad, worst: g.worst ? { f: g.worst.f, value: g.worst.value, detail: g.worst.detail } : null, example: g.any ? g.any.detail : '' })).sort((a, b) => (a.status === 'FAIL' ? 0 : 1) - (b.status === 'FAIL' ? 0 : 1) || a.obj.localeCompare(b.obj));
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'interact_check.json'), JSON.stringify({ frames: frames.length, rows, raw: res.rows }, null, 1));
fs.writeFileSync(path.join(OUT, 'interact_events.json'), JSON.stringify(res.events, null, 1));
const fail = rows.filter(r => r.status === 'FAIL').length;
const md = `# Interaction checks: ${path.basename(EP)}\n\n${fail} FAIL, ${rows.length - fail} PASS over ${frames.length} frames (f${F0}-${F1}, step ${step}).\n\n| result | prop | check | bad frames | worst | what |\n|---|---|---|---|---|---|\n` +
  rows.map(r => `| ${r.status} | ${r.obj} | ${r.check} | ${r.bad_frames}/${r.frames} | ${r.worst ? 'f' + r.worst.f : ''} | ${r.worst ? r.worst.detail : r.example} |`).join('\n') + `\n\nEvents (${res.events.length}): ` + res.events.map(e => `${e.type} ${e.obj} f${e.f}`).join(', ') + '\n';
fs.writeFileSync(path.join(OUT, 'interact_check.md'), md);
for (const r of rows) console.log(`${r.status.padEnd(5)} ${r.obj.padEnd(8)} ${r.check.padEnd(15)} ${String(r.bad_frames + '/' + r.frames).padEnd(8)} ${r.worst ? 'f' + r.worst.f + ' ' + r.worst.detail : r.example}`);
console.log(`${fail} FAIL, ${rows.length - fail} PASS  ->  ${path.join(OUT, 'interact_check.md')}`);
process.exit(fail ? 1 : 0);
