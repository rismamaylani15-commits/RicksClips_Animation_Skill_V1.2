"""Suara narasi Bahasa Indonesia + waktu tiap kata untuk film.json.

python suara_id.py <naskah.txt> <folder_voice> [--audio VO.wav|.mp3] [--speed 0.92] [--model id_ID-news_tts-medium]

- Tanpa --audio: suara dibuat offline dengan Piper (model Indonesia diunduh sekali ke ~/.cache/piper dari huggingface).
- Dengan --audio: rekaman/VO yang sudah ada dipakai apa adanya (tidak dipotong, tidak dipercepat).
- Waktu kata dari faster-whisper (bahasa id), lalu DIJAJARKAN ke kata naskah, supaya subtitle memakai ejaan naskah,
  bukan tebakan whisper. Kata naskah yang tidak terdengar whisper diberi waktu sisipan di antara tetangganya.
Tulis: voice.wav (48 kHz mono), words.json [{w, s, e}], voice_stats.json.
Teks di dalam [kurung siku] (tag suasana) dibuang sebelum dibaca.
"""
import argparse, difflib, json, os, pathlib, re, subprocess, sys, urllib.request

HF = "https://huggingface.co/rhasspy/piper-voices/resolve/main/id/id_ID/news_tts/medium/"


def norm(w):
    return re.sub(r"[^0-9a-z]", "", w.lower())


def script_words(text):
    return [w for w in re.sub(r"\[[^\]]*\]", " ", text).split() if norm(w)]


def piper(text, wav, model, speed):
    cache = pathlib.Path.home() / ".cache" / "piper"
    cache.mkdir(parents=True, exist_ok=True)
    onnx = cache / f"{model}.onnx"
    for f in (onnx, cache / f"{model}.onnx.json"):
        if not f.exists():
            print("unduh", f.name)
            urllib.request.urlretrieve(HF + f.name, f)
    raw = wav.with_suffix(".raw.wav")
    subprocess.run([sys.executable, "-m", "piper", "-m", str(onnx), "--length-scale", str(speed), "--sentence-silence", "0.25",
                    "-f", str(raw)], input=text.encode(), check=True)
    return raw


def whisper_words(wav, hint=""):
    import numpy as np
    from faster_whisper import WhisperModel
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(wav), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0   # decode lewat ffmpeg: PyAV di sini tidak cocok dgn faster-whisper
    m = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = m.transcribe(audio, language="id", word_timestamps=True, beam_size=5, vad_filter=False,
                           initial_prompt=hint[-600:] or None)   # naskah sbg petunjuk: angka tetap ditulis huruf
    return [(w.word.strip(), float(w.start), float(w.end)) for s in segs for w in s.words]


def align(script, heard, dur):
    """Kata naskah mendapat waktu dari kata whisper yang cocok; sisanya disisipkan merata di antara yang cocok."""
    a, b = [norm(w) for w in script], [norm(w) for w, _, _ in heard]
    times = [None] * len(script)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            times[blk.a + k] = heard[blk.b + k][1:]
    known = [i for i, t in enumerate(times) if t]
    if not known:
        sys.exit("whisper tidak mengenali satu kata pun dari naskah: cek bahasa/rekaman")
    for i, t in enumerate(times):
        if t:
            continue
        lo = max((k for k in known if k < i), default=None)
        hi = min((k for k in known if k > i), default=None)
        s0 = times[lo][1] if lo is not None else 0.0
        s1 = times[hi][0] if hi is not None else dur
        n0 = lo if lo is not None else -1
        n1 = hi if hi is not None else len(script)
        step = (s1 - s0) / (n1 - n0)
        times[i] = (s0 + step * (i - n0 - 1) + 0.01, s0 + step * (i - n0) - 0.01)
    out = [{"w": w, "s": round(s, 3), "e": round(max(e, s + 0.05), 3)} for w, (s, e) in zip(script, times)]
    for p, q in zip(out, out[1:]):                       # waktu harus naik terus
        q["s"] = max(q["s"], p["s"] + 0.02)
        q["e"] = max(q["e"], q["s"] + 0.05)
    return out, len(known) / len(script)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("naskah")
    ap.add_argument("out")
    ap.add_argument("--audio")
    ap.add_argument("--speed", type=float, default=0.92, help="Piper length-scale: < 1 lebih cepat")
    ap.add_argument("--model", default="id_ID-news_tts-medium")
    a = ap.parse_args()
    text = pathlib.Path(a.naskah).read_text(encoding="utf-8")
    out = pathlib.Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    wav = out / "voice.wav"
    src = pathlib.Path(a.audio) if a.audio else piper(re.sub(r"\[[^\]]*\]", " ", text), wav, a.model, a.speed)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-ar", "48000", "-ac", "1", str(wav)], check=True)
    if not a.audio:
        src.unlink(missing_ok=True)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav)],
                               capture_output=True, text=True).stdout)
    words, hit = align(script_words(text), whisper_words(wav, " ".join(script_words(text))), dur)
    json.dump(words, open(out / "words.json", "w", encoding="utf-8"), indent=0, ensure_ascii=False)
    st = {"durasi_s": round(dur, 2), "kata": len(words), "kata_per_detik": round(len(words) / dur, 2), "kata_cocok_whisper": round(hit, 3)}
    json.dump(st, open(out / "voice_stats.json", "w"), indent=1)
    print(json.dumps(st))
    if hit < 0.7:
        print("PERINGATAN: < 70 % kata naskah terdengar; cek apakah VO sama dengan naskah", file=sys.stderr)


if __name__ == "__main__":
    main()
