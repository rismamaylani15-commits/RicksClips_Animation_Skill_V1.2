"""Musik + efek suara buatan kode (tanpa pustaka suara), dicampur di bawah narasi. Untuk sesi cloud atau PC tanpa pustaka.

python musik_sfx.py <folder_film> [--durasi 62.5] [--balik 41.2] [--lufs -16]

Baca:  <folder_film>/voice/voice.wav, <folder_film>/out/plan/sound_events.json (dibuat film_plan.py check).
Tulis: <folder_film>/sound/mix.wav (48 kHz stereo, panjang = durasi film), sound/cues.md (daftar bunyi + waktu).
- Musik: SATU tema jenaka (pizzicato + kotak musik + pad), diulang; mulai --balik (detik kalimat "Soalnya..."/"Ternyata...")
  tema dimainkan lebih terang dengan glockenspiel; turun di bawah suara, naik di jeda.
- Efek: tiap event dipetakan dari kata di namanya ke bunyi sintetis (whoosh, pukulan, denting, tawa, langkah, ...).
Pakai pustaka suara asli (templates/sound_kit, SOUND_AND_MUSIC.md) bila ada; skrip ini cadangan.
"""
import argparse, json, os, pathlib, subprocess, sys

HERE = pathlib.Path(__file__).resolve()
KIT = next((p for p in [pathlib.Path(os.environ.get("RICKS_KIT", "/nonexistent")), *HERE.parents] if (p / "templates/audio/dsp.py").exists()), None)
if KIT is None:
    sys.exit("kit tidak ketemu: set RICKS_KIT ke folder RicksClips_Animation_Skill")
sys.path.insert(0, str(KIT / "templates/audio"))
import numpy as np  # noqa: E402
from dsp import SR, ns, rng, st, lp, fades  # noqa: E402
import instruments as I  # noqa: E402
import sfx_gen as X  # noqa: E402

# kata di nama event -> pembuat bunyi (mono atau stereo), urutan = prioritas
SFX = [
    (("whip", "swish", "whoosh", "fly", "jump", "fall", "swing", "zoom", "run", "throw", "dash"), lambda r: X.whoosh(0.55, r) * 0.6),
    (("laugh", "crowd", "murmur", "talk", "tawa"), lambda r: X.babble(1.6, r, 170, 1.0) * 0.5 + X.babble(1.6, r, 230, 1.1) * 0.4),
    (("cheer", "applause", "clap"), lambda r: X.applause(1.8, r) * 0.25),
    (("coin", "money", "cash", "click", "tick", "clink", "glass", "key", "bell", "ding", "flash", "spark", "shine"), lambda r: X.clink(r) * 0.7),
    (("hit", "crash", "slam", "bang", "punch", "stamp", "smash", "knock", "impact", "dig", "hammer", "break"), lambda r: X.hammer_hit(r) * 0.45),
    (("step", "walk", "foot", "stomp"), lambda r: np.concatenate([X.stroll_step(r), X.stroll_step(r), X.stroll_step(r)]) * 0.5),
    (("bird", "morning"), lambda r: X.bird_chirps(2.5, r) * 0.4),
    (("wind", "breeze"), lambda r: X.breeze(2.5, r) * 0.5),
    (("drop", "land", "thump", "sit", "push", "pop", "dust"), lambda r: X.push_thump(r) * 0.6),
]


def sfx_for(name, r):
    n = name.lower()
    for keys, make in SFX:
        if any(k in n for k in keys):
            return keys[0], make(r)
    return "thump", X.push_thump(r) * 0.4


def add(buf, x, t):
    x = st(x)
    i = ns(t)
    if i >= buf.shape[1]:
        return
    j = min(buf.shape[1], i + x.shape[1])
    buf[:, i:j] += x[:, :j - i]


def music(dur, balik):
    """tema 8 ketukan per akor, C mayor I-vi-IV-V, 104 bpm; lebih terang sesudah `balik`"""
    r, beat = rng(7), 60 / 104
    chords = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [59, 62, 67])]
    tune = [72, 76, 79, 76, 74, 72, 74, 76, 69, 72, 76, 72, 71, 69, 71, 72, 65, 69, 72, 69, 67, 65, 67, 69, 67, 71, 74, 71, 74, 76, 79, 79]
    out = np.zeros((2, ns(dur + 3)))
    t, k = 0.0, 0
    while t < dur:
        bass, tri = chords[(k // 8) % 4]
        if k % 8 == 0:
            add(out, I.pad([I.m2f(m) for m in tri], beat * 8, 0.18, r), t)
        if k % 2 == 0:
            add(out, I.pluck(I.m2f(bass if k % 4 == 0 else bass + 7), 0.5, r), t)
        note = I.m2f(tune[k % len(tune)])
        if k % 2 == 0 or t >= balik:
            add(out, I.musicbox(note, 0.35, r), t)
        if t >= balik:
            add(out, I.glock(note, 0.22, r), t)
        t, k = t + beat, k + 1
    return out[:, :ns(dur)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("film")
    ap.add_argument("--durasi", type=float)
    ap.add_argument("--balik", type=float, default=1e9, help="detik mulai bagian 'Soalnya...' (tema lebih terang)")
    ap.add_argument("--lufs", type=float, default=-16.0)
    a = ap.parse_args()
    d = pathlib.Path(a.film)
    voice_f = d / "voice/voice.wav"
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(voice_f), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    voice = np.frombuffer(pcm, np.float32).astype(float)
    dur = a.durasi or len(voice) / SR + 1.0
    n = ns(dur)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]

    # musik: -22 dB di bawah suara saat bicara, naik 8 dB di jeda (amplop suara dihaluskan 0.25 s)
    m = music(dur, a.balik)
    env = np.sqrt(np.convolve(voice ** 2, np.ones(ns(0.05)) / ns(0.05), "same"))
    talk = lp((env > 0.01).astype(float), 4.0)
    m *= (10 ** (-22 / 20) * talk + 10 ** (-14 / 20) * (1 - talk)) / (np.abs(m).max() + 1e-9)
    m[:, -ns(1.5):] *= np.linspace(1, 0, ns(1.5))

    fx = np.zeros((2, n))
    ev = d / "out/plan/sound_events.json"
    lines = ["| detik | event | bunyi |", "|---|---|---|"]
    for i, e in enumerate(json.load(open(ev)) if ev.exists() else []):
        kind, x = sfx_for(e["name"], rng(100 + i))
        add(fx, fades(x, 0.002, 0.05) * 10 ** (e.get("gain", 0) / 20), e["t"])
        lines.append(f"| {e['t']:.2f} | {e['name']} | {kind} (sintetis) |")
    fx *= 10 ** (-12 / 20) / (np.abs(fx).max() + 1e-9) if np.abs(fx).max() > 0 else 0

    mix = st(voice) + m + fx
    out = d / "sound"
    out.mkdir(exist_ok=True)
    raw = out / "mix_raw.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                    str(raw)], input=mix.T.astype(np.float32).tobytes(), check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", f"loudnorm=I={a.lufs}:TP=-1.0:LRA=7",
                    "-ar", str(SR), "-t", f"{dur:.3f}", str(out / "mix.wav")], check=True)
    raw.unlink()
    (out / "cues.md").write_text("# Bunyi film (semua sintetis, dibuat kode)\n\n" + "\n".join(lines) + "\n", encoding="utf-8")
    print(f"mix.wav {dur:.2f} s, {len(lines) - 2} efek, musik balik @ {a.balik if a.balik < 1e8 else '-'}")


if __name__ == "__main__":
    main()
