// Phase 9: render the test sequence the way the final render works: simulate -> frame QC (+ repairs) -> render every frame
// at 1080x1920 straight into FFmpeg. Checks the file, that what was encoded matches what was rendered, and that a frame
// rendered again (in another process state, in another order) is bit-identical (deterministic timestamps).
import fs from 'node:fs';
import crypto from 'node:crypto';
import { Shot } from '../src/shot.mjs';
import { FrameQC, reportMarkdown } from '../src/qc.mjs';
import { renderVideo, probe, decodeFrame } from '../src/render.mjs';
import { makeRenderer } from '../src/gl.mjs';
import { loadShot, savePNG, check, sheet } from './common.mjs';

const psnr = (a, b) => { let se = 0, n = 0; for (let i = 0; i < a.length; i += 4) for (let k = 0; k < 3; k++) { const d = a[i + k] - b[i + k]; se += d * d; n++; } return 10 * Math.log10((255 * 255) / (se / n)); };
const sha = (b) => crypto.createHash('sha1').update(b).digest('hex');

export default async function phase9(out) {
  const R = []; const cfg = loadShot(), W = cfg.width, H = cfg.height;
  const shot = await Shot.create(cfg, { stage: 'full' }); shot.simulate();
  const qc = new FrameQC(shot).run();
  fs.writeFileSync(`${out}/qc.json`, JSON.stringify(qc.report, null, 2)); fs.writeFileSync(`${out}/qc.md`, reportMarkdown(qc.report));
  check(R, 'frame QC passes before rendering', qc.report.passed, `${qc.report.found.length} errors found, ${qc.report.open.length} open, ${qc.report.repaired_frames.length} frames repaired`);
  const r = makeRenderer(W, H), picks = [0, 60, 120, 180, 239], kept = {}, hashes = {};
  const file = `${out}/test_sequence.mp4`, t0 = Date.now(); let rss = 0;
  await renderVideo(shot, file, { renderer: r, onFrame: (n, buf) => { rss = Math.max(rss, process.memoryUsage().rss); if (picks.includes(n)) { kept[n] = buf.slice(); hashes[n] = sha(buf); } } });
  const sec = (Date.now() - t0) / 1000;
  const p = await probe(file), v = p.streams.find((s) => s.codec_type === 'video');
  check(R, 'file is 1080x1920, 30 FPS, H.264 yuv420p MP4', v.width === 1080 && v.height === 1920 && v.r_frame_rate === '30/1' && v.codec_name === 'h264' && v.pix_fmt === 'yuv420p' && p.format.format_name.includes('mp4'),
    `${v.width}x${v.height}, ${v.r_frame_rate} fps, ${v.codec_name} ${v.pix_fmt}, ${(fs.statSync(file).size / 1e6).toFixed(1)} MB`);
  check(R, 'every frame is in the file', +v.nb_read_frames === shot.N && Math.abs(+p.format.duration - cfg.seconds) < 0.05, `${v.nb_read_frames} frames, ${(+p.format.duration).toFixed(3)} s`);
  const q = [];
  for (const n of [0, 120, 239]) q.push({ n, db: psnr(kept[n], await decodeFrame(file, n, W, H)) });
  check(R, 'encoded frames match the rendered frames (right order, good quality)', q.every((x) => x.db > 35), q.map((x) => `frame ${x.n}: ${x.db.toFixed(1)} dB`).join(', '));
  // determinism: fresh shot, frames in reverse order, same bytes
  const shot2 = await Shot.create(loadShot(), { stage: 'full' }); shot2.simulate(); new FrameQC(shot2).run({ frames: [] });
  shot2.adjust = JSON.parse(JSON.stringify(shot.adjust));
  const same = [239, 120, 0].map((n) => { shot2.render(r, n); return sha(r.readFrame()) === hashes[n]; });
  check(R, 'same frame renders bit-identical (deterministic, any order)', same.every(Boolean), `frames 239, 120, 0 re-rendered in a new scene: ${same.map((x) => (x ? 'identical' : 'DIFFERENT')).join(', ')}`);
  R.push({ name: 'render cost (info)', ok: true, detail: `${sec.toFixed(1)} s for ${shot.N} frames (${(sec / shot.N).toFixed(2)} s/frame incl. encoding), peak RAM ${(rss / 1e9).toFixed(2)} GB, software GL` });
  sheet(`${out}/sheet.png`, picks.map((n) => kept[n]), W, H, 4, 5);
  savePNG(`${out}/frame120.png`, W, H, kept[120]);
  return R;
}
