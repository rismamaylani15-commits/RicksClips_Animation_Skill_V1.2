"""Footsteps on the picture: the sound of a render from its foot events, then the final MP4 (FFmpeg).

render.mjs writes <out>.events.json: every foot landing and lift of every Rigby2D character, with its time and place,
taken from the same frames the picture was drawn from. Each landing gets a footstep (a seeded small change of pitch and
level per step, so no two are the same and every run is the same), every physics impact a wooden thud by its speed,
a body fall its thud, a seamless ambience bed
runs under it, and FFmpeg brings the mix to -16 LUFS (measured, one gain, true peak under -1.5 dB) and joins it to the video without re-encoding the picture.

  python3 tools/foley.py out/scene.mp4 [--surface lawn|pebbles] [--fall 8.6] [--bed forest_morning] [--out out/final.mp4]
"""
import argparse, json, os, random, subprocess, sys, tempfile
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__)); SFX = os.path.join(HERE, 'sfx'); SR = 48000
# where the loud part of each sound starts (s): placed so the step's attack lands on the frame the foot lands
ONSET = {'step_lawn': 0.0, 'step_pebbles': 0.10, 'person_fall': 0.69, 'land_wood': 0.27}


def load(name):
    a, sr = sf.read(os.path.join(SFX, name + '.wav'), always_2d=True); a = a.mean(axis=1)
    if sr != SR: a = np.interp(np.arange(0, len(a) * SR / sr) * sr / SR, np.arange(len(a)), a)
    return a


def highpass(x, hz):
    k = np.exp(-2 * np.pi * hz / SR); y = np.zeros_like(x); prev_x = prev_y = 0.0
    for i, v in enumerate(x): prev_y = k * (prev_y + v - prev_x); prev_x = v; y[i] = prev_y
    return y


def place(mix, snd, t, gain):
    i = int(round(t * SR)); j = max(0, i); s = snd[j - i:] if i < 0 else snd; n = min(len(s), len(mix) - j)
    if n > 0: mix[j:j + n] += s[:n] * gain


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('video'); ap.add_argument('--surface', default='lawn'); ap.add_argument('--fall', type=float, action='append', default=[])
    ap.add_argument('--bed', default='forest_morning'); ap.add_argument('--out'); a = ap.parse_args()
    ev_path = os.path.splitext(a.video)[0] + '.events.json'
    if not os.path.exists(ev_path): sys.exit(f'no {ev_path}: render the video with render.mjs first')
    events = json.load(open(ev_path))
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', a.video]).decode())
    mix = np.zeros(int(dur * SR) + SR)
    bed = load(a.bed); reps = int(np.ceil(len(mix) / len(bed))); place(mix, np.tile(bed, reps)[:len(mix)], 0, 1.0)
    step, rng = highpass(load('step_' + a.surface), 140), random.Random(7); n = 0   # no boom under a step on grass
    for e in sorted(events, key=lambda e: e['time']):
        if e['type'] != 'down': continue
        k = 1 + rng.uniform(-0.06, 0.06); s = np.interp(np.arange(0, len(step) / k) * k, np.arange(len(step)), step)   # pitch by resampling
        place(mix, s, e['time'] - ONSET['step_' + a.surface] / k, 10 ** (rng.uniform(-15, -11) / 20)); n += 1   # under the ambience's level, as a step is
    # physics impacts (env/physics.js): a wooden thud, louder for a harder hit, never twice for one body within 0.12 s
    thud, last = load('land_wood'), {}; n_imp = 0
    for e in sorted((e for e in events if e['type'] == 'impact'), key=lambda e: e['time']):
        if e['time'] - last.get(e['id'], -1) < 0.12: continue
        last[e['id']] = e['time']; k = 1 + rng.uniform(-0.08, 0.08); s = np.interp(np.arange(0, len(thud) / k) * k, np.arange(len(thud)), thud)
        place(mix, s, e['time'] - ONSET['land_wood'] / k, 10 ** ((min(0, -14 + 6 * np.log2(max(e['speed'], 0.8)))) / 20)); n_imp += 1
    fall = load('person_fall')
    for t in a.fall: place(mix, fall, t - ONSET['person_fall'], 10 ** (-8 / 20))
    peak = np.abs(mix).max() or 1; mix = mix / peak * 0.8; mix[:int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR)); mix[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
    wav = tempfile.mktemp(suffix='.wav'); sf.write(wav, mix[:int(dur * SR)], SR)
    out = a.out or os.path.splitext(a.video)[0] + '_sound.mp4'
    # -16 LUFS: measure, then one gain and a true-peak limiter (one-pass loudnorm lands low on a short clip)
    meas = subprocess.run(['ffmpeg', '-v', 'info', '-i', wav, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float([l for l in meas.splitlines() if l.strip().startswith('I:')][-1].split()[1]); gain = -16 - I
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', a.video, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                           '-af', f'volume={gain:.2f}dB,alimiter=limit=0.84:level=false', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', out])
    os.unlink(wav); print(f'{out}: {n} footsteps, {n_imp} physics impacts, {len(a.fall)} falls, {dur:.2f} s')


if __name__ == '__main__':
    main()
