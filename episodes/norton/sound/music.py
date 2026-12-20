# Music for "Norton", made here (pattern: episodes/dexter/sound/music.py). A pompous little Emperor march (C major pizzicato groove) for the hook, the wharf,
# the paper and the decrees; A minor tension on the crash, on the arrest, and from his fall to the end, each louder bar by bar so the film gets tenser
# toward the end; a dead stop before "benar-benar dibangun", then the reveal sting.
# The music ducks 5 dB under every spoken word. Output: music_dexter.wav. Run: python music.py
import json, numpy as np, soundfile as sf
SR = 44100
W = json.load(open("../voice/words.json")); K = [w["w"].strip(' .,?!"\';:-').lower() for w in W]
def t(word, n=1): return W[[i for i, k in enumerate(K) if k == word.lower()][n - 1]]["s"]
F = json.load(open("../film.json")); END = F["end"] / 30
W_ = lambda i: W[i]["s"]
out = np.zeros(int(SR * END) + SR)
def load(f): a, sr = sf.read("kit/" + f + ".wav", always_2d=True); a = a.mean(1); return a / (np.abs(a).max() + 1e-9)
S = {k: load(k) for k in ["frame_drum_deep", "cajon_bass", "kick_soft", "rim_click", "snare_tight", "tom_mid", "clock_ticktock", "bass_drum_orchestral", "heart_beat", "braam_brass"]}
def put(sig, at, g):
    i = int(at * SR)
    if i < 0 or i >= len(out): return
    n = min(len(sig), len(out) - i); out[i:i + n] += sig[:n] * g
def note(f, dur, kind):
    n = int(dur * SR); tt = np.arange(n) / SR
    if kind == "pizz":   # plucked string: a few harmonics, quick decay
        s = sum(np.sin(2 * np.pi * f * h * tt) / h ** 1.3 for h in range(1, 6)); env = np.minimum(1, tt / .003) * np.exp(-tt * 7)
    elif kind == "pad":  # low string pad for tension
        s = sum(np.sin(2 * np.pi * f * h * tt + h) / h for h in (1, 2, 3)) * (1 + .2 * np.sin(2 * np.pi * 5 * tt)); env = np.minimum(1, tt / .3) * np.minimum(1, (dur - tt) / .3)
    else:                # bass
        s = np.sin(2 * np.pi * f * tt) + .35 * np.sin(2 * np.pi * 2 * f * tt); env = np.minimum(1, tt / .006) * np.exp(-tt * 5.5)
    return s * env
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
rng = np.random.default_rng(3)
BEAT = 60 / 112; BAR = BEAT * 4
def groove(x0, x1, CH, SCALE, g=1.0):   # sneaky pizzicato walk: kick, cajon, rim, bass, pizz melody
    bar = 0; x = x0
    while x < x1 - .05:
        root, tones = CH[bar % 4]
        for e in range(8):
            at = x + e * BEAT / 2 + (.015 if e % 2 else 0)
            if at >= x1 - .05: break
            if e in (0, 4): put(S["kick_soft"], at, .55 * g)
            if e in (2, 6): put(S["rim_click"], at, .3 * g)
            if e == 3: put(S["cajon_bass"], at, .35 * g)
            if e % 2 == 0: put(note(hz(root if e in (0, 4) else root + 7), .5, "bass"), at, .45 * g)
            if rng.random() < (.7 if e % 2 == 0 else .3): put(note(hz(rng.choice(SCALE)), .4, "pizz"), at, .22 * g)
        bar += 1; x += BAR
def tension(x0, x1, root, OST, k0=0):   # sixteenths, louder bar by bar, a climbing ostinato, a pad, dead stop a beat before x1
    x = x0; k = k0
    while x < x1 - BEAT:
        lift = min(1.2, .5 + k * .1)
        put(note(hz(root + 12), BAR, "pad"), x, .12 * lift)
        for e in range(16):
            at = x + e * BEAT / 4
            if at >= x1 - BEAT: break
            if e % 4 == 0: put(S["frame_drum_deep"], at, .8 * lift); put(S["kick_soft"], at, .5 * lift)
            if e in (4, 12): put(S["snare_tight"], at, .3 * lift)
            if e % 2 == 1: put(S["rim_click"], at, .14 * lift)
            if e % 2 == 0: put(note(hz(root), .25, "bass"), at, .4 * lift); put(note(hz(OST[(e // 2) % 4] + 12 + min(k, 6)), .3, "pizz"), at, .2 * lift)
        if k % 2 == 1: put(S["tom_mid"], x + BAR - BEAT / 2, .4 * lift); put(S["tom_mid"], x + BAR - BEAT / 4, .45 * lift)
        k += 1; x += BAR
MARCH = [(36, [60, 64, 67]), (41, [60, 65, 69]), (43, [59, 62, 67]), (36, [60, 64, 67])]; CMAJ = [60, 62, 64, 65, 67, 69, 71, 72]
put(S["braam_brass"], 0.0, .8); put(S["bass_drum_orchestral"], 0.0, .7)
groove(0.15, W_(25), MARCH, CMAJ, .85)                                  # hook, San Francisco, the rich merchant, the rice
tension(W_(25), W_(34) + .6, 33, [57, 60, 64, 60])                      # the ships, the crash, he loses everything
groove(W_(35), W_(59), MARCH, CMAJ, .7)                                 # years later: the letter, the proclamation, the laughing town
put(S["braam_brass"], W_(51), .5)                                       # "Kaisar Amerika Serikat"
groove(W_(59), W_(97), MARCH, CMAJ, 1.0)                                # serious: the uniform, the decrees, the money, the shops
tension(W_(97), W_(107), 33, [57, 60, 64, 60], k0=2)                    # the arrest, the angry town
for i, m in enumerate([60, 64, 67, 72, 76]): put(note(hz(m), 1.0, "pizz"), W_(107) + i * .09, .35)
put(S["bass_drum_orchestral"], W_(107), .5)
groove(W_(107) + .8, W_(119), MARCH, CMAJ, .9)                          # freed, the salute
tension(W_(119), W_(141) - .35, 33, [57, 60, 64, 60], k0=3)             # 1880 to the bridge: the tensest stretch, louder to the end
for b in np.arange(W_(119), W_(141) - .4, BEAT): put(S["heart_beat"][:int(.45 * SR)], b, .18)
x = W_(141)                                                             # dead stop, then the reveal on "benar-benar dibangun"
put(S["braam_brass"], x, .7); put(S["bass_drum_orchestral"], x, .8)
for i, m in enumerate([60, 64, 67, 72, 76, 79]): put(note(hz(m), 1.8, "pizz"), x + .9 + i * .1, .4)
groove(x + 1.6, END, MARCH, CMAJ, .6)
g = np.ones(len(out)); duck = 10 ** (-5 / 20)
for w in W: g[int(max(0, w["s"] - .08) * SR):int((w["e"] + .25) * SR)] = duck
sm = int(.06 * SR); g = np.convolve(g, np.ones(sm) / sm, mode="same")
out = out * g; out = out / (np.abs(out).max() + 1e-9) * 10 ** (-1 / 20)
sf.write("music_norton.wav", out[:int(SR * END)], SR)
print("music_norton.wav", round(END, 2), "s")
