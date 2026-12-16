# Music for "Sinar X", made here (no borrowed bed).
#   A (0 -> "Lalu"): the lab at night, D minor, a curious kalimba arpeggio over a soft frame drum and rim clicks.
#   B ("Lalu" -> "kematianku"): tension, sixteenths louder bar by bar, dead stop a beat before "kematianku".
#   C ("Dunia" -> end): F major groove, bright and proud; D: a kalimba sting on "semua orang".
# The music ducks 5 dB under every spoken word. Output: music_sinar.wav. Run: python music.py
import json, numpy as np, soundfile as sf
SR = 44100
W = json.load(open("../voice/words.json")); K = [w["w"].strip(' .,?!"\';:-').lower() for w in W]
def t(word, n=1): return W[[i for i, k in enumerate(K) if k == word.lower()][n - 1]]["s"]
F = json.load(open("../film.json")); END = t("orang") + 75 / 30 + .5
LALU, DEATH, DUNIA, ORANG_E = t("Lalu"), t("kematianku"), t("Dunia"), W[-1]["e"]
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
BEAT = 60 / 96; BAR = BEAT * 4
# --- A: the lab at night, D minor, a curious tiptoe: soft frame drum, rim clicks, a kalimba arpeggio that wonders
CH_A = [(38, [62, 65, 69]), (34, [62, 65, 70]), (41, [60, 65, 69]), (33, [61, 64, 69])]   # Dm, Bb, F, A
bar = 0; x = 0.0
while x < LALU - .05:
    root, tones = CH_A[bar % 4]
    for e in range(8):
        at = x + e * BEAT / 2
        if at >= LALU - .05: break
        if e == 0: put(S["frame_drum_deep"], at, .7)
        if e in (2, 6): put(S["rim_click"], at, .28)
        if e == 4: put(S["conga_muted"], at, .35)
        put(S["shaker_tick"], at, .1 if e % 2 else .16)
        put(note(hz(tones[[0, 1, 2, 1][e % 4]] + 12), .9, "kalimba"), at, .2 if e % 2 else .28)
    put(note(hz(root), 1.2, "bass"), x, .5); put(note(hz(root + 7), .7, "bass"), x + 2 * BEAT, .3)
    bar += 1; x += BAR
# --- B: Bertha's hand, tension in D minor, sixteenths, louder bar by bar, dead stop a beat before "kematianku"
x = LALU; k = 0; OST = [62, 65, 69, 65]
while x < DEATH - BEAT:
    lift = min(1, .45 + k * .13)
    for e in range(16):
        at = x + e * BEAT / 4
        if at >= DEATH - BEAT: break
        if e % 4 == 0: put(S["frame_drum_deep"], at, .85 * lift); put(S["kick_soft"], at, .55 * lift)
        if e % 2 == 1: put(S["conga_muted"], at, .25 * lift)
        if e % 4 == 2: put(S["rim_click"], at, .25 * lift)
        put(S["shaker_tick"], at, .1 * lift)
        if e % 2 == 0: put(note(hz(38), .25, "bass"), at, .45 * lift)
        if e % 2 == 0: put(note(hz(OST[(e // 2) % 4] + 12 + min(k, 4)), .45, "kalimba"), at, .2 * lift)
    k += 1; x += BAR
# --- C: the world goes wild, then the Nobel: F major groove, bright and proud
CH_C = [(41, [65, 69, 72]), (38, [62, 65, 69]), (34, [62, 65, 70]), (36, [64, 67, 72])]   # F, Dm, Bb, C
PENT = [65, 67, 69, 72, 74, 77, 79, 81]
bar = 0; x = DUNIA - .1
while x < ORANG_E + .3:
    root, tones = CH_C[bar % 4]
    for e in range(8):
        at = x + e * BEAT / 2 + (0.012 if e % 2 else 0)
        if at >= ORANG_E + .3: break
        if e in (0, 4): put(S["frame_drum_deep"], at, .8)
        if e == 3: put(S["conga_open"], at, .5)
        if e in (2, 6): put(S["conga_muted"], at, .4)
        if e in (1, 5): put(S["bongo_high"], at, .28)
        put(S["shaker_tick"], at, .24 if e % 2 else .16)
        if e == 6 and bar % 2: put(S["tambourine_hit"], at, .3)
    for b in (0, 1.5, 2): put(note(hz(root), .7, "bass"), x + b * BEAT, .5)
    for e in range(8):
        if rng.random() < (.8 if e % 2 == 0 else .35):
            m = rng.choice([c + 12 for c in tones]) if e % 4 == 0 else rng.choice(PENT)
            put(note(hz(m), 1.1, "kalimba"), x + e * BEAT / 2, .3 if e % 2 == 0 else .2)
    bar += 1; x += BAR
# --- D: the sting on "semua orang"
x = ORANG_E + .35
for i, m in enumerate([65, 69, 72, 77, 81]): put(note(hz(m), 1.8, "kalimba"), x + i * .11, .42)
put(S["frame_drum_deep"], x, .8); put(S["tambourine_hit"], x + .45, .45); put(note(hz(41), 1.2, "bass"), x, .6)
g = np.ones(len(out)); duck = 10 ** (-5 / 20)
for w in W: g[int((w["s"] - .08) * SR):int((w["e"] + .25) * SR)] = duck
sm = int(.06 * SR); g = np.convolve(g, np.ones(sm) / sm, mode="same")
out = out * g; out = out / (np.abs(out).max() + 1e-9) * 10 ** (-1 / 20)
sf.write("music_sinar.wav", out[:int(SR * END)], SR)
print("music_sinar.wav", round(END, 2), "s; A to", round(LALU, 2), "B to", round(DEATH, 2), "C from", round(DUNIA, 2))
