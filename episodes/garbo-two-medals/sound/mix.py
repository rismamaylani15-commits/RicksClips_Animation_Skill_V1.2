# Mix: voice + quiet music bed + SFX on their words -> mix.wav (loudness -16 LUFS). Times from voice/words.json.
import subprocess
cues = [  # (file, seconds, gain dB)
  ("hit.wav", 3.88, -4), ("whoosh.wav", 4.85, -6), ("hit.wav", 8.7, -6), ("whoosh.wav", 12.9, -8), ("door.wav", 13.6, -2), ("whoosh.wav", 14.25, -6),
  ("pop.wav", 18.8, -4), ("typewriter.wav", 23.9, -10), ("whoosh.wav", 28.1, -8), ("whoosh.wav", 32.0, -8), ("pop.wav", 32.52, -6), ("coin.wav", 37.0, -4),
  ("whoosh.wav", 38.45, -6), ("sea.wav", 38.56, -6), ("horn.wav", 42.3, -12), ("whoosh.wav", 42.95, -6), ("hit.wav", 49.18, -6), ("whoosh.wav", 50.0, -6),
  ("sea.wav", 50.12, -8), ("snore.wav", 51.62, -8), ("whoosh.wav", 52.85, -6), ("sparkle.wav", 54.48, -4), ("whoosh.wav", 55.1, -6), ("sparkle.wav", 56.4, -4),
  ("whoosh.wav", 56.78, -6), ("fanfare.wav", 60.58, -6)]
args = ["ffmpeg", "-y", "-v", "error", "-i", "../voice/voice.wav", "-i", "music.wav"] + sum([["-i", f] for f, _, _ in cues], [])
fl = ["[0:a]aformat=sample_rates=44100:channel_layouts=mono[v]", "[1:a]aformat=sample_rates=44100:channel_layouts=mono,volume=-15dB,afade=t=out:st=60:d=2.5[m]"]
for i, (f, t, g) in enumerate(cues):
    fl.append(f"[{i + 2}:a]aformat=sample_rates=44100:channel_layouts=mono,volume={g}dB,adelay={int(t * 1000)}[c{i}]")
fl.append("[v][m]" + "".join(f"[c{i}]" for i in range(len(cues))) + f"amix=inputs={len(cues) + 2}:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5:LRA=11[out]")
subprocess.run(args + ["-filter_complex", ";".join(fl), "-map", "[out]", "-ar", "44100", "mix.wav"], check=True)
print("mix.wav")
