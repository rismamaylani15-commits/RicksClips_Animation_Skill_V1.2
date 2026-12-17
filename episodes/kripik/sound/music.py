# Music for "Kripik Kentang", made here (no borrowed bed).
#   A (0 -> "Lalu"): a cheeky C major kitchen groove. B ("Lalu" -> "kosong"): A minor tension, louder bar by bar, dead stop before the empty plate.
#   C ("kosong" -> second "Tapi"): a happy F major groove (famous). D (second "Tapi" -> the end): D minor tension rising to the last word, then a sting.
# The music ducks 5 dB under every spoken word. Output: music_kripik.wav. Run: python music.py
import json, numpy as np, soundfile as sf
SR = 44100
W = json.load(open("../voice/words.json")); K = [w["w"].strip(' .,?!"\';:-').lower() for w in W]
def t(word, n=1): return W[[i for i, k in enumerate(K) if k == word.lower()][n - 1]]["s"]
F = json.load(open("../film.json")); END = t("terkenal") + 75 / 30 + .5
LALU, KOSONG, TAPI2, END_W = t("Lalu"), t("kosong"), t("Tapi", 2), W[-1]["e"]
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
BEAT = 60 / 104; BAR = BEAT * 4
def groove(x0, x1, CH, PENT, quiet=False):   # a bright plucked groove: frame drum, congas, shaker, bass, kalimba chords and passing notes
    bar = 0; x = x0
    while x < x1 - .05:
        root, tones = CH[bar % 4]
        for e in range(8):
            at = x + e * BEAT / 2 + (0.012 if e % 2 else 0)
            if at >= x1 - .05: break
            if e in (0, 4): put(S["frame_drum_deep"], at, .7)
            if e == 3: put(S["conga_open"], at, .45)
            if e in (2, 6): put(S["conga_muted"], at, .38)
            if e in (1, 5) and not quiet: put(S["bongo_high"], at, .26)
            put(S["shaker_tick"], at, .22 if e % 2 else .14)
        for b in (0, 1.5, 2): put(note(hz(root), .7, "bass"), x + b * BEAT, .5)
        for e in range(8):
            if rng.random() < (.8 if e % 2 == 0 else .35):
                m = rng.choice([c + 12 for c in tones]) if e % 4 == 0 else rng.choice(PENT)
                put(note(hz(m), 1.0, "kalimba"), x + e * BEAT / 2, .28 if e % 2 == 0 else .18)
        bar += 1; x += BAR
def tension(x0, x1, root, OST):   # sixteenths, louder bar by bar, a climbing ostinato, dead stop a beat before x1
    x = x0; k = 0
    while x < x1 - BEAT:
        lift = min(1, .45 + k * .13)
        for e in range(16):
            at = x + e * BEAT / 4
            if at >= x1 - BEAT: break
            if e % 4 == 0: put(S["frame_drum_deep"], at, .85 * lift); put(S["kick_soft"], at, .55 * lift)
            if e % 2 == 1: put(S["conga_muted"], at, .25 * lift)
            if e % 4 == 2: put(S["rim_click"], at, .25 * lift)
            put(S["shaker_tick"], at, .1 * lift)
            if e % 2 == 0: put(note(hz(root), .25, "bass"), at, .45 * lift); put(note(hz(OST[(e // 2) % 4] + 12 + min(k, 5)), .45, "kalimba"), at, .2 * lift)
        k += 1; x += BAR
# A: the kitchen, a cheeky C major groove; B: the plates come back, A minor tension to the empty plate
groove(0.0, LALU, [(36, [60, 64, 67]), (41, [60, 65, 69]), (43, [59, 62, 67]), (36, [60, 64, 67])], [60, 62, 64, 67, 69, 72, 74, 76])
tension(LALU, KOSONG, 33, [57, 60, 64, 60])
# C: famous, a happy F major groove; D: "but there is a problem", D minor tension to the end, then the sting under the card
groove(KOSONG + .1, TAPI2, [(41, [65, 69, 72]), (38, [62, 65, 69]), (34, [62, 65, 70]), (36, [64, 67, 72])], [65, 67, 69, 72, 74, 77, 79, 81])
tension(TAPI2, END_W + .4, 38, [62, 65, 69, 65])
x = END_W + .45
for i, m in enumerate([60, 64, 67, 72, 76]): put(note(hz(m), 1.8, "kalimba"), x + i * .11, .42)
put(S["frame_drum_deep"], x, .8); put(S["tambourine_hit"], x + .45, .45); put(note(hz(36), 1.2, "bass"), x, .6)
g = np.ones(len(out)); duck = 10 ** (-5 / 20)
for w in W: g[int((w["s"] - .08) * SR):int((w["e"] + .25) * SR)] = duck
sm = int(.06 * SR); g = np.convolve(g, np.ones(sm) / sm, mode="same")
out = out * g; out = out / (np.abs(out).max() + 1e-9) * 10 ** (-1 / 20)
sf.write("music_kripik.wav", out[:int(SR * END)], SR)
print("music_kripik.wav", round(END, 2), "s; tension", round(LALU, 2), "-", round(KOSONG, 2), "and", round(TAPI2, 2), "- end")
