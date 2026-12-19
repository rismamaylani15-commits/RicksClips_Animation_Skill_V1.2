#!/usr/bin/env python3
"""events_mix.py: put a sound on every measured contact (interact_check out/interact_events.json), so the sound lands on the frame the
hand, tool or prop really touches. The loudest moment of each sound (its transient) is placed ON the event frame; louder for heavier props
and harder hits (event "strength", "mass").

  python3 tools/interact_check/events_mix.py <events.json> <map.json> <out.wav> [--fps 30] [--seconds N]

map.json: { "<obj>:<type>" or "<type>": { "wav": "path", "db": -12, "max": 0.6 } }   (obj:type wins over type; paths relative to map.json)
Types: grab, release, set_down, impact, cut, open, close, scrape_start, scrape_stop.
"""
import json, sys, os, numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly

SR = 48000
def load(p):
    sr, x = wavfile.read(p); x = x.astype(np.float64)
    if x.dtype.kind != 'f' and np.abs(x).max() > 1.5: x /= 32768.0
    if x.ndim > 1: x = x.mean(axis=1)
    if sr != SR: x = resample_poly(x, SR, sr)
    return x

def main(a):
    ev_p, map_p, out_p = a[0], a[1], a[2]; opt = lambda k, d: float(a[a.index(k) + 1]) if k in a else d
    fps = opt('--fps', 30.0); evs = json.load(open(ev_p)); M = json.load(open(map_p)); base = os.path.dirname(os.path.abspath(map_p))
    end = opt('--seconds', max([e['f'] for e in evs] + [0]) / fps + 2.0); mix = np.zeros(int(end * SR) + SR); cache = {}; n = 0
    for e in evs:
        spec = M.get(f"{e['obj']}:{e['type']}") or M.get(e['type'])
        if not spec: continue
        p = os.path.join(base, spec['wav'])
        if p not in cache:
            x = load(p); mx = int(spec.get('max', 0) * SR)
            if mx and len(x) > mx: x = x[:mx]; x[-int(.03 * SR):] *= np.linspace(1, 0, int(.03 * SR))   # cut long takes, 30 ms fade
            x[:int(.004 * SR)] *= np.linspace(0, 1, int(.004 * SR))   # 4 ms fade-in: no click
            cache[p] = (x, int(np.argmax(np.abs(x))))
        x, pk = cache[p]
        g = 10 ** (spec.get('db', -12) / 20) * (0.6 + 0.4 * e.get('strength', .7)) * min(1.4, 0.8 + 0.25 * np.sqrt(e.get('mass', .5)))
        at = int(e['f'] / fps * SR) - pk   # the transient ON the contact frame
        if at < 0: x, at = x[-at:], 0
        mix[at:at + len(x)] += g * x[:len(mix) - at]; n += 1
    pk = np.abs(mix).max()
    if pk > .89: mix *= .89 / pk
    wavfile.write(out_p, SR, (mix * 32767).astype(np.int16))
    print(f"{out_p}: {n} contact sounds, {len(mix) / SR:.1f} s")

if __name__ == '__main__':
    if len(sys.argv) < 4: print(__doc__); sys.exit(2)
    main(sys.argv[1:])
