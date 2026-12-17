# Scene-change "woooss": a wind rush passing the lens. Pink noise through a band that opens and climbs as the air rushes in, peaks, then falls
# and closes (a gentle doppler), a soft low body under it, panned left to right, no tones. Scene change: 1.0 s (peak at 0.42 s); whip pan: 0.7 s. Writes woosh_scene.wav (stereo, 44.1 kHz).
import sys, numpy as np, soundfile as sf, scipy.signal as ss
SR, D = 44100, float(sys.argv[2]) if len(sys.argv) > 2 else 1.0; n = int(SR * D); t = np.arange(n) / SR; rng = np.random.default_rng(11)
w = rng.normal(0, 1, n + 8192); b, a = ss.butter(1, 1200 / (SR / 2)); pink = ss.lfilter(b, a, w) * .6 + w * .15   # breathy, not hissy
u = t / D; peak = .42; env = np.where(u < peak, (u / peak) ** 1.8, ((1 - u) / (1 - peak)) ** 1.3)   # rushes in, falls away slower
fc = 350 + 2200 * np.where(u < peak, (u / peak) ** 1.4, 1 - .75 * ((u - peak) / (1 - peak)))   # the band climbs, then drops (doppler)
bw = .55 + .9 * env; out = np.zeros(n); hop = 256
for i in range(0, n, hop):
    k = min(i, n - 1); lo, hi = max(60, fc[k] / (1 + bw[k])), min(SR / 2 - 200, fc[k] * (1 + bw[k])); bb, aa = ss.butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band')
    seg = ss.lfilter(bb, aa, pink[i:i + 4096 + hop])[4096:4096 + hop]; m = min(hop, n - i); out[i:i + m] = seg[:m]
body = ss.lfilter(*ss.butter(2, 180 / (SR / 2)), pink[:n]) * .8; out = (out + body * env ** 1.5) * env
out = np.convolve(out, np.hanning(64) / np.hanning(64).sum(), 'same'); out /= np.abs(out).max() + 1e-9
pan = np.clip(.15 + .7 * u, 0, 1); L, R = out * np.cos(pan * np.pi / 2), out * np.sin(pan * np.pi / 2)
sf.write(sys.argv[1] if len(sys.argv) > 1 else 'woosh_scene.wav', (np.stack([L, R], 1) * .85).astype('float32'), SR); print('woosh', D, 's')
