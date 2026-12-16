# The Crookes tube's hum for "Sinar X": a smooth mains-style hum (100 Hz and its harmonics) with a slow flutter and a faint high whine,
# 20 s with no loop seam. Replaces the looped laser beam, whose 1 s crackle loop read as a saw on wood. Output: tube_hum.wav. Run: python gen_hum.py
import numpy as np, soundfile as sf
SR, D = 44100, 20.0; t = np.arange(int(SR * D)) / SR; rng = np.random.default_rng(3)
flut = 1 + .08 * np.sin(2 * np.pi * .7 * t) + .05 * np.sin(2 * np.pi * 2.3 * t + 1)
hum = sum(a * np.sin(2 * np.pi * f * t + p) for f, a, p in ((100, 1, 0), (200, .45, .7), (300, .22, 1.9), (400, .1, .4)))
whine = .03 * np.sin(2 * np.pi * 7200 * t) * (1 + .5 * np.sin(2 * np.pi * .4 * t))
air = np.convolve(rng.normal(0, 1, len(t)), np.ones(40) / 40, mode='same') * .02
out = (hum * flut + whine + air); fade = np.minimum(1, np.minimum(t, D - t) / .5); out *= fade
sf.write('tube_hum.wav', out / np.abs(out).max() * .7, SR); print('tube_hum.wav', D, 's')
