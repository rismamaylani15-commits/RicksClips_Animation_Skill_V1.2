# Music for "Pala" (CB 2026-12-17: "Perbaiki juga musik dan sfx nya"): an island groove of Maluku flavour made here, not a borrowed bed.
#   A (0 -> "Tapi"): tifa-like frame drum, congas, bongos, shaker and tambourine under a kalimba melody in C major pentatonic and a plucked bass
#                    (I - vi - IV - V); it thins out for two bars when Courthope dies.
#   B ("Tapi" -> "New York"): A minor, the drums double, the bass pulses on A, a rising kalimba ostinato, louder bar by bar; it stops dead
#                    a beat before the hit on "New York" (the mix puts the bass drum and the brass there).
#   C (after "York"): a short bright kalimba sting under the card on the lens.
# The music ducks 5 dB under every spoken word. Output: music_pala.wav (44.1 kHz mono, peak -1 dBFS). Run: python music.py
import json, numpy as np, soundfile as sf
SR = 44100
W = json.load(open("../voice/words.json")); K = [w["w"].strip(' .,?!"\';:-').lower() for w in W]
def t(word, n=1): return W[[i for i, k in enumerate(K) if k == word.lower()][n - 1]]["s"]
F = json.load(open("../film.json")); END = (t("York", 2) + 96 / 30) + .5
TAPI, NY, YORK_E = t("Tapi"), t("New", 2), W[-1]["e"]; DIE = t("tewas")
out = np.zeros(int(SR * END) + SR)
def load(f): a, sr = sf.read("kit/" + f, always_2d=True); a = a.mean(1); return a / (np.abs(a).max() + 1e-9)
S = {k: load(k + ".wav") for k in ["frame_drum_deep", "conga_open", "conga_muted", "bongo_high", "bongo_low", "shaker_tick", "tambourine_hit", "kick_soft", "rim_click"]}
def put(sig, at, g):
    i = int(at * SR)
    if i < 0 or i >= len(out): return
    n = min(len(sig), len(out) - i); out[i:i + n] += sig[:n] * g
def note(f, dur, kind):
    n = int(dur * SR); tt = np.arange(n) / SR
    if kind == "kalimba":   # a bright tine: fundamental, a soft octave, an inharmonic ping, fast attack, ringing decay
        s = np.sin(2 * np.pi * f * tt) + .25 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 9) + .18 * np.sin(2 * np.pi * 5.4 * f * tt) * np.exp(-tt * 22)
        env = np.minimum(1, tt / .004) * np.exp(-tt * 3.2)
    else:                   # plucked bass: round, a little growl, short
        s = np.sin(2 * np.pi * f * tt) + .35 * np.sin(2 * np.pi * 2 * f * tt) + .1 * np.sin(2 * np.pi * 3 * f * tt)
        env = np.minimum(1, tt / .006) * np.exp(-tt * 5.5)
    return s * env
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
rng = np.random.default_rng(7)
BEAT = 60 / 100; BAR = BEAT * 4
# --- A: the island groove
PENT = [60, 62, 64, 67, 69, 72, 74, 76, 79]          # C major pentatonic, C4..G5
CHORDS = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [59, 62, 67])]   # C, Am, F, G: bass root, chord tones
bar = 0; x = 0.0
while x < TAPI - .05:
    root, tones = CHORDS[bar % 4]; quiet = DIE - .2 < x < DIE + 2 * BAR   # Courthope's death: drums soft, no melody for two bars
    for e in range(8):   # eighths
        at = x + e * BEAT / 2 + (0.012 if e % 2 else 0)   # a little swing
        if at >= TAPI - .05: break
        gd = .45 if quiet else 1
        if e in (0, 4): put(S["frame_drum_deep"], at, .9 * gd)
        if e == 7 and bar % 2: put(S["frame_drum_deep"], at, .5 * gd)
        if e in (3,): put(S["conga_open"], at, .55 * gd)
        if e in (2, 6): put(S["conga_muted"], at, .45 * gd)
        if e in (1, 5) and not quiet: put(S["bongo_high"], at, .3)
        if e == 7 and not quiet: put(S["bongo_low"], at, .32)
        put(S["shaker_tick"], at, (.28 if e % 2 else .18) * gd)
        if e == 6 and bar % 2 == 1 and not quiet: put(S["tambourine_hit"], at, .3)
    for b, l in ((0, .5), (1.5, .3), (2, .5)):   # bass: beat 1, the and of 2, beat 3
        put(note(hz(root), .7, "bass"), x + b * BEAT, .55 * (.6 if quiet else 1))
    if not quiet and bar >= 1:   # kalimba: chord tones on the strong beats, pentatonic passing notes between
        for e in range(8):
            if rng.random() < (.85 if e % 2 == 0 else .4):
                m = rng.choice([c + 12 for c in tones]) if e % 4 == 0 else rng.choice(PENT)
                put(note(hz(m), 1.1, "kalimba"), x + e * BEAT / 2, .32 if e % 2 == 0 else .22)
    bar += 1; x += BAR
# --- B: tension in A minor, denser and louder each bar, rising ostinato, dead stop a beat before "New York"
x = TAPI; k = 0; OST = [57, 60, 64, 60]
while x < NY - BEAT:
    lift = min(1, .5 + k * .12)
    for e in range(16):   # sixteenths
        at = x + e * BEAT / 4
        if at >= NY - BEAT: break
        if e % 4 == 0: put(S["frame_drum_deep"], at, .9 * lift); put(S["kick_soft"], at, .6 * lift)
        if e % 2 == 1: put(S["conga_muted"], at, .3 * lift)
        if e in (6, 14): put(S["conga_open"], at, .5 * lift)
        if e % 4 == 2: put(S["rim_click"], at, .25 * lift)
        put(S["shaker_tick"], at, .12 * lift)
        if e % 2 == 0: put(note(hz(33), .25, "bass"), at, .5 * lift)   # the bass pulses on A
        if e % 2 == 0: put(note(hz(OST[(e // 2) % 4] + 12 + 2 * min(k, 3)), .5, "kalimba"), at, .22 * lift)   # the ostinato climbs bar by bar
    k += 1; x += BAR
# --- C: the sting under the card
x = YORK_E + .5
for i, m in enumerate([72, 76, 79, 84, 88]): put(note(hz(m), 1.6, "kalimba"), x + i * .12, .4)
put(S["bongo_high"], x, .4); put(S["tambourine_hit"], x + .48, .45); put(note(hz(36), 1.0, "bass"), x, .6)
# --- duck under the voice (-5 dB while a word is spoken, 80 ms in, 250 ms out) and normalise
g = np.ones(len(out)); duck = 10 ** (-5 / 20)
for w in W: g[int((w["s"] - .08) * SR):int((w["e"] + .25) * SR)] = duck
sm = int(.06 * SR); g = np.convolve(g, np.ones(sm) / sm, mode="same")
out = out * g; out = out / (np.abs(out).max() + 1e-9) * 10 ** (-1 / 20)
sf.write("music_pala.wav", out[:int(SR * END)], SR)
print("music_pala.wav", round(END, 2), "s; A to", round(TAPI, 2), "B to", round(NY, 2), "sting at", round(YORK_E + .5, 2))
