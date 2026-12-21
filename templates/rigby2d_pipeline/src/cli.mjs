// Render one shot file to MP4: simulate -> frame QC (+ repairs) -> footsteps WAV -> frames into FFmpeg.
// Usage: node src/cli.mjs shots/mammoth_test.json out/final/video.mp4   (Linux without a screen: xvfb-run -a node ...)
import fs from 'node:fs';
import path from 'node:path';
import { Shot } from './shot.mjs';
import { FrameQC, reportMarkdown } from './qc.mjs';
import { footstepWav } from './audio.mjs';
import { renderVideo } from './render.mjs';
import { makeRenderer } from './gl.mjs';

const [shotFile = 'shots/mammoth_test.json', outFile = 'out/final/video.mp4'] = process.argv.slice(2);
const cfg = JSON.parse(fs.readFileSync(shotFile, 'utf8'));
const shot = await Shot.create(cfg, { stage: 'full' });
const frames = shot.simulate();
const { report } = new FrameQC(shot).run();
const base = outFile.replace(/\.mp4$/i, '');
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(`${base}_qc.json`, JSON.stringify(report, null, 2));
fs.writeFileSync(`${base}_qc.md`, reportMarkdown(report));
console.log(`QC: ${report.found.length} errors found, ${report.open.length} still open, repaired frames: ${report.repaired_frames.join(', ') || '-'}`);
const wav = footstepWav(`${base}_footsteps.wav`, { events: frames.flatMap((f) => f.events), fps: shot.fps, seconds: cfg.seconds });
await renderVideo(shot, outFile, { renderer: makeRenderer(cfg.width, cfg.height), audio: wav, onFrame: (n) => { if (n % 30 === 0) process.stdout.write(`\rframe ${n}/${shot.N}`); } });
console.log(`\n${outFile}`);
if (!report.passed) { console.log('QC still has open errors, see the _qc.md report'); process.exitCode = 1; }
