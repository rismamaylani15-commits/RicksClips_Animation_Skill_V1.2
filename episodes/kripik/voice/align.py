# words.json for "Kripik Kentang": faster-whisper word times on voice.wav, aligned to script.txt (the script's spelling wins; a word whisper
# missed gets a time spread between its matched neighbours). Output: words_raw.json (whisper), words.json [{w, s, e}]. Run: python voice/align.py
import json, re, difflib
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
import soundfile as sf, numpy as np, scipy.signal as ss
a, sr = sf.read("voice/voice.wav", dtype="float32"); a = ss.resample_poly(a if a.ndim == 1 else a.mean(1), 160, 441).astype("float32")   # 16 kHz array: avoids the av file reader
segs, _ = m.transcribe(a, language="id", word_timestamps=True, beam_size=5)
raw = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
json.dump(raw, open("voice/words_raw.json", "w"), ensure_ascii=False, indent=0)
script = open("script.txt").read().split(); key = lambda t: re.sub(r"[^\w]", "", t.lower())
sm = difflib.SequenceMatcher(a=[key(w) for w in script], b=[key(w["w"]) for w in raw], autojunk=False)
T = [None] * len(script)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): T[a + k] = (raw[b + k]["s"], raw[b + k]["e"])
for op, a0, a1, b0, b1 in sm.get_opcodes():   # replaced spans: share the whisper span evenly
    if op == "replace" and b1 > b0:
        s, e = raw[b0]["s"], raw[b1 - 1]["e"]; n = a1 - a0
        for k in range(n): T[a0 + k] = (s + (e - s) * k / n, s + (e - s) * (k + 1) / n)
i = 0
while i < len(T):   # words whisper never heard: spread between the neighbours
    if T[i] is None:
        j = i
        while j < len(T) and T[j] is None: j += 1
        s = T[i - 1][1] if i else 0.0; e = T[j][0] if j < len(T) else s + .3 * (j - i); n = j - i
        for k in range(n): T[i + k] = (s + (e - s) * k / n, s + (e - s) * (k + 1) / n)
        i = j
    else: i += 1
json.dump([{"w": w, "s": round(t[0], 3), "e": round(t[1], 3)} for w, t in zip(script, T)], open("voice/words.json", "w"), ensure_ascii=False, indent=0)
print(len(raw), "heard,", len(script), "script words; match", round(sm.ratio(), 2)); print(" ".join(w["w"] for w in raw))
