# Ambience for "Norton": wind under every outdoor take, sea waves at the harbours and the beach, 0.25 s fades on each cut. Output: ambience.wav (44.1 kHz mono).
import json, numpy as np, soundfile as sf
SR = 44100; F = json.load(open('../film.json')); END = F['end'] / 30
def load(f):
    a, sr = sf.read('kit/' + f + '.wav', always_2d=True); a = a.mean(1); a = np.interp(np.arange(0, len(a), sr / SR), np.arange(len(a)), a); return a / (np.abs(a).max() + 1e-9)
BED = {'wind': load('wind_blowing'), 'sea': load('sea_waves')}
GAIN = {'jalan': {'wind': .3}, 'pelabuhan': {'wind': .35, 'sea': .5}, 'koran': {}, 'toko': {}, 'senja': {'wind': .5}, 'pemakaman': {'wind': .4}, 'jembatan': {'wind': .35, 'sea': .55}}
out = np.zeros(int(END * SR) + SR); starts = [tk['stations'][0]['at'] / 30 for tk in F['takes']] + [END]
for i, tk in enumerate(F['takes']):
    a, b = int(starts[i] * SR), int(starts[i + 1] * SR); n = b - a; env = np.ones(n); fd = min(int(.25 * SR), n // 2); env[:fd] = np.linspace(0, 1, fd); env[-fd:] = np.linspace(1, 0, fd)
    for k, g in GAIN[F['places'] and tk['place']].items():
        bed = BED[k]; off = int((a * 7919) % (len(bed) - 1)); seg = np.resize(np.roll(bed, -off), n); out[a:b] += seg * env * g
sf.write('ambience.wav', (out[:int(END * SR)] * .5).astype(np.float32), SR); print('ambience.wav', round(END, 2), 's')
