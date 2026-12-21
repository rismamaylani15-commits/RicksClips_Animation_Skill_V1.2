// Phase 8: automatic frame QC. (a) every frame of the shot goes through the 10 checks; (b) faults are put into a few
// frames on purpose (camera pushed in until the character is cut, body lifted off the ground, body sunk into it) and the
// QC must find each one with its timestamp and type, repair it, re-check it and list it for re-rendering.
import fs from 'node:fs';
import { Shot } from '../src/shot.mjs';
import { FrameQC, reportMarkdown, QC_CHECKS } from '../src/qc.mjs';
import { loadShot, savePNG, check } from './common.mjs';

export default async function phase8(out) {
  const R = []; const cfg = loadShot();
  const shot = await Shot.create(cfg, { stage: 'full' }); shot.simulate();
  const qc = new FrameQC(shot);
  // (a) clean shot
  const t0 = Date.now();
  const clean = qc.run({ rounds: 0 });
  const sec = (Date.now() - t0) / 1000;
  fs.writeFileSync(`${out}/qc_clean.json`, JSON.stringify(clean.report, null, 2));
  fs.writeFileSync(`${out}/qc_clean.md`, reportMarkdown(clean.report));
  const byCheck = {}; for (const e of clean.report.found) byCheck[e.type] = (byCheck[e.type] ?? 0) + 1;
  check(R, 'all 10 checks run on every frame of the shot', clean.last.size === shot.N && Object.keys(QC_CHECKS).length === 10, `${clean.last.size} frames, ${(sec / shot.N).toFixed(2)} s per frame`);
  check(R, 'the shot passes QC', clean.report.passed, clean.report.passed ? 'no errors' : JSON.stringify(byCheck));
  const vis = [...clean.last.values()].map((r) => r.metrics.visible);
  R.push({ name: 'visible share of the character (info)', ok: true, detail: `${(Math.min(...vis) * 100).toFixed(0)}% to ${(Math.max(...vis) * 100).toFixed(0)}% (tree and cart cover part of it on some frames)` });

  // (b) injected faults
  const faults = { 50: { dist: 0.5 }, 90: { rootY: 0.08 }, 91: { rootY: 0.08 }, 150: { rootY: -0.06 } };
  const expect = { 50: ['karakter_keluar_frame', 'bagian_terpotong', 'tersentuh_tepi_gambar'], 90: ['kaki_melayang'], 91: ['kaki_melayang'], 150: ['kaki_menembus'] };
  const before = {};
  for (const [n, a] of Object.entries(faults)) { shot.adjust[n] = { ...a }; }
  const qc2 = new FrameQC(shot);
  const run = qc2.run({ onFrame: (r, round) => { if (round === 0 && faults[r.n]) before[r.n] = r.image; } });
  const rep = run.report;
  fs.writeFileSync(`${out}/qc_faults.json`, JSON.stringify(rep, null, 2));
  fs.writeFileSync(`${out}/qc_faults.md`, reportMarkdown(rep));
  const found = Object.entries(expect).map(([n, types]) => ({ n: +n, hit: rep.found.filter((e) => e.frame === +n && types.includes(e.type)) }));
  check(R, 'QC finds every injected fault, with timestamp and type', found.every((x) => x.hit.length),
    found.map((x) => `frame ${x.n}: ${x.hit.length ? `${x.hit[0].timestamp} ${x.hit.map((e) => e.type).join('+')}` : 'MISSED'}`).join('; '));
  const extra = rep.found.filter((e) => !faults[e.frame] && !faults[e.frame - 1]);
  check(R, 'no errors reported on untouched frames', !extra.length, extra.length ? extra.slice(0, 5).map((e) => `${e.frame} ${e.type}`).join(', ') : `${shot.N - Object.keys(faults).length} frames clean`);
  check(R, 'every fault repaired and re-checked', rep.passed && rep.found.every((e) => e.status === 'diperbaiki'), `${rep.found.length} errors found, ${rep.open.length} still open; repaired frames ${rep.repaired_frames.join(', ')}`);
  const lifted = Object.keys(faults).map(Number).every((n) => rep.repaired_frames.includes(n));
  check(R, 'repaired frames are listed for re-rendering', lifted, `re-render: ${rep.repaired_frames.join(', ')}`);
  // evidence: fault frames before / after repair (QC renderer, 540x960)
  for (const n of Object.keys(faults).map(Number)) {
    const r = qc2.checkFrame(n);
    if (before[n]) savePNG(`${out}/frame${n}_before.png`, qc2.W, qc2.H, before[n]);
    savePNG(`${out}/frame${n}_after.png`, qc2.W, qc2.H, r.image);
  }
  return R;
}
