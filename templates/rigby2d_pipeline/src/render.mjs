// Render update: frames go straight from the WebGL read-back into FFmpeg (raw RGBA on stdin), so no PNG sequence is
// written. H.264 yuv420p MP4 (plays everywhere), BT.709 tags; with a WAV the audio is encoded to AAC in the same pass.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export async function renderVideo(shot, file, { renderer, audio = null, crf = 18, preset = 'medium', onFrame = null } = {}) {
  const { width: W, height: H } = shot.cfg, fps = shot.fps;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const args = ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(fps), '-i', '-'];
  if (audio) args.push('-i', audio);
  args.push('-c:v', 'libx264', '-preset', preset, '-crf', String(crf), '-pix_fmt', 'yuv420p',
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv');
  if (audio) args.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest');
  args.push('-movflags', '+faststart', file);
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'pipe'] });
  let err = ''; ff.stderr.on('data', (d) => { err += d; });
  const done = new Promise((res, rej) => ff.on('close', (c) => (c ? rej(new Error(`ffmpeg exit ${c}: ${err}`)) : res())));
  const buf = new Uint8Array(W * H * 4);
  for (let n = 0; n < shot.frames.length; n++) {
    shot.render(renderer, n); renderer.readFrame(buf);
    onFrame?.(n, buf);
    if (!ff.stdin.write(Buffer.from(buf))) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await done;
  return file;
}

export function probe(file) {
  return new Promise((res, rej) => {
    const p = spawn('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-show_format', '-of', 'json', file]);
    let o = ''; p.stdout.on('data', (d) => { o += d; }); p.on('close', (c) => (c ? rej(new Error('ffprobe failed')) : res(JSON.parse(o))));
  });
}

/** Decodes one frame of a video to RGBA (for checking what was encoded). */
export function decodeFrame(file, n, W, H) {
  return new Promise((res, rej) => {
    const p = spawn('ffmpeg', ['-v', 'error', '-i', file, '-vf', `select=eq(n\\,${n})`, '-vframes', '1', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-']);
    const parts = []; p.stdout.on('data', (d) => parts.push(d)); p.on('close', (c) => (c ? rej(new Error('decode failed')) : res(new Uint8Array(Buffer.concat(parts)))));
  });
}
