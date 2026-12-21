// Phase 10: final render, 1080x1920 (9:16), 30 FPS, MP4 with sound, through FFmpeg. Footsteps come from the foot-contact
// events, so they must land on the frame each foot touches down. The decoded video is checked once more for flicker.
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { Shot } from '../src/shot.mjs';
import { FrameQC, reportMarkdown } from '../src/qc.mjs';
import { renderVideo, probe } from '../src/render.mjs';
import { footstepWav } from '../src/audio.mjs';
import { makeRenderer } from '../src/gl.mjs';
import { loadShot, check, rel } from './common.mjs';

const pipe = (args) => new Promise((res, rej) => { const p = spawn('ffmpeg', args); const b = []; p.stdout.on('data', (d) => b.push(d)); p.on('close', (c) => (c ? rej(new Error('ffmpeg ' + c)) : res(Buffer.concat(b)))); });

export default async function phase10(out) {
  const R = []; const cfg = loadShot(), W = cfg.width, H = cfg.height;
  const shot = await Shot.create(cfg, { stage: 'full' }); const frames = shot.simulate();
  const qc = new FrameQC(shot).run();
  fs.writeFileSync(`${out}/qc.json`, JSON.stringify(qc.report, null, 2)); fs.writeFileSync(`${out}/qc.md`, reportMarkdown(qc.report));
  check(R, 'frame QC passes', qc.report.passed, `${qc.report.found.length} errors, ${qc.report.open.length} open`);
  const events = frames.flatMap((f) => f.events);
  const wav = footstepWav(`${out}/footsteps.wav`, { events, fps: shot.fps, seconds: cfg.seconds });
  const file = rel('out/final/mammoth_test_1080x1920_30fps.mp4');
  await renderVideo(shot, file, { renderer: makeRenderer(W, H), audio: wav });
  const p = await probe(file), v = p.streams.find((s) => s.codec_type === 'video'), a = p.streams.find((s) => s.codec_type === 'audio');
  check(R, 'final file: 1080x1920, 30 FPS, H.264 + AAC, MP4', v?.width === 1080 && v.height === 1920 && v.r_frame_rate === '30/1' && v.codec_name === 'h264' && a?.codec_name === 'aac' && +a.sample_rate === 48000,
    `${v.width}x${v.height} ${v.r_frame_rate} ${v.codec_name} ${v.pix_fmt}; audio ${a?.codec_name} ${a?.sample_rate} Hz ${a?.channels} ch; ${(fs.statSync(file).size / 1e6).toFixed(1)} MB`);
  check(R, 'sound and picture are the same length', +v.nb_read_frames === shot.N && Math.abs(+a.duration - +v.duration) <= 1 / shot.fps,
    `video ${(+v.duration).toFixed(3)} s (${v.nb_read_frames} frames), audio ${(+a.duration).toFixed(3)} s`);
  // footsteps in the encoded audio: onsets of the low band, matched to the contact events
  const pcm = await pipe(['-v', 'error', '-i', file, '-vn', '-ac', '1', '-ar', '48000', '-af', 'lowpass=f=150', '-f', 's16le', '-']);
  const smp = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length / 2), win = 240; // 5 ms windows
  const env = []; for (let i = 0; i + win <= smp.length; i += win) { let e = 0; for (let k = 0; k < win; k++) e += smp[i + k] ** 2; env.push(Math.sqrt(e / win)); }
  const peak = Math.max(...env), onsets = [];
  for (let i = 1; i < env.length; i++) if (env[i] > 0.12 * peak && env[i - 1] <= 0.12 * peak && (!onsets.length || i * 0.005 - onsets.at(-1) > 0.1)) onsets.push(i * 0.005);
  const near = events.filter((e) => !e.far).map((e) => e.frame / shot.fps);
  const off = near.map((t) => Math.min(...onsets.map((o) => Math.abs(o - t))));
  check(R, 'footsteps land on the frame the foot touches down', near.length >= 4 && off.every((d) => d <= 1 / shot.fps),
    `${near.length} near-foot contacts, ${onsets.length} sound onsets; worst offset ${(Math.max(...off) * 1000).toFixed(0)} ms (1 frame = ${(1000 / shot.fps).toFixed(0)} ms)`);
  // flicker in the encoded video: mean brightness per frame (decoded at 1/10 size)
  const gray = await pipe(['-v', 'error', '-i', file, '-vf', 'scale=108:192', '-f', 'rawvideo', '-pix_fmt', 'gray', '-']);
  const fsz = 108 * 192, means = []; for (let o = 0; o + fsz <= gray.length; o += fsz) { let s = 0; for (let k = 0; k < fsz; k++) s += gray[o + k]; means.push(s / fsz); }
  const jump = Math.max(...means.slice(1).map((m, i) => Math.abs(m - means[i])));
  check(R, 'no flicker in the final video', jump < 2, `largest frame-to-frame change of mean brightness ${jump.toFixed(2)}/255 over ${means.length} frames`);
  return R;
}
