#!/usr/bin/env python
"""Caption statistics of a finished video (written 2026-11-24 for the Perfect Railroads study).

usage: python tools/measure/caption_stats.py <video.mp4> <words.json> [--y0 0.615 --h 0.115]

Crops the caption band (default: 61.5 %..73 % of the height, the full width), finds white text with a dark
outline, and prints: share of frames that carry a caption, swaps per second, caption length in seconds,
swap time minus the nearest word onset, words per caption, the text rows.
words.json = [{"w","s","e"}, ...] (voice/words.json of a film, or faster-whisper of a reference).
Reference (Why Perfect Railroads Don't Work, 1080x1920): 99.1-99.7 % of frames, 2.69 swaps/s, median 0.37 s,
swap -0.013 s from the word onset (75 % within +-0.1 s), 1.24 words per caption.
Limit: white text only (Rick's style); coloured captions need another threshold. Needs numpy, scipy, ffmpeg."""
import json, subprocess, sys
import numpy as np
from scipy import ndimage as ndi

def main():
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    opt = dict(zip([x for x in sys.argv[1:] if x.startswith("--")], [x for x in sys.argv[1:] if not x.startswith("--")][2:]))
    if len(a) < 2:
        sys.exit(__doc__)
    vid, wj = a[0], a[1]
    y0 = float(sys.argv[sys.argv.index("--y0") + 1]) if "--y0" in sys.argv else 0.615
    hh = float(sys.argv[sys.argv.index("--h") + 1]) if "--h" in sys.argv else 0.115
    pr = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_frames", "-show_entries",
        "stream=width,height,r_frame_rate,nb_read_frames", "-of", "json", vid]))["streams"][0]
    W, H, N = pr["width"], pr["height"], int(pr["nb_read_frames"])
    n, d = map(int, pr["r_frame_rate"].split("/")); fps = n / d
    cy, ch = int(H * y0) // 2 * 2, int(H * hh) // 2 * 2
    ow, oh = W // 2, ch // 2
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-vf", "crop=%d:%d:0:%d,scale=%d:%d,format=gray" % (W, ch, cy, ow, oh),
        "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    b = np.frombuffer(raw, np.uint8).reshape(-1, oh, ow); N = len(b)
    st = np.ones((3, 3))
    M = np.stack([ndi.binary_opening(b[i] >= 252, structure=st) & ndi.binary_dilation(b[i] <= 45, iterations=3) for i in range(N)])
    area = M.sum((1, 2)); has = area > 250
    print("frames %d, fps %.2f, band rows %d-%d of %d" % (N, fps, cy, cy + ch, H))
    print("frames with a caption: %.1f %%  (median text area %d px of %dx%d)" % (100 * has.mean(), np.median(area[has]) if has.any() else 0, ow, oh))
    iou = np.array([(M[i] & M[i + 1]).sum() / max(1, (M[i] | M[i + 1]).sum()) for i in range(N - 1)])
    sw = [i + 1 for i in range(N - 1) if (has[i] or has[i + 1]) and iou[i] < 0.55]
    sws = []
    for f in sw:
        if not sws or f - sws[-1] > 2:
            sws.append(f)
    if len(sws) < 3:
        print("caption swaps: %d (no captions found)" % len(sws)); return
    print("caption swaps: %d = %.2f per second" % (len(sws), len(sws) / (N / fps)))
    dd = np.diff(sws) / fps
    print("caption length s: median %.2f p10 %.2f p90 %.2f min %.2f max %.2f" % (np.median(dd), np.percentile(dd, 10), np.percentile(dd, 90), dd.min(), dd.max()))
    on = np.array([w["s"] for w in json.load(open(wj))])
    off = np.array([f / fps - on[np.argmin(np.abs(on - f / fps))] for f in sws])
    print("swap minus nearest word onset s: median %.3f p10 %.3f p90 %.3f | within +-0.1 s: %.0f %%" % (np.median(off), np.percentile(off, 10), np.percentile(off, 90), 100 * (np.abs(off) <= .1).mean()))
    wc = [int(((on >= x / fps - .05) & (on < y / fps - .05)).sum()) for x, y in zip(sws[:-1], sws[1:])]
    print("words per caption: mean %.2f, %s" % (np.mean(wc), {k: wc.count(k) for k in sorted(set(wc))}))
    prof = M[has].mean((0, 2)); rows = np.where(prof > 0.15 * prof.max())[0]  # rows that carry text in many caption frames
    print("text rows: %.1f %%..%.1f %% of the frame height (centre %.1f %%)" % (100 * (cy + 2 * rows.min()) / H, 100 * (cy + 2 * rows.max()) / H, 100 * (cy + rows.min() + rows.max()) / H))

if __name__ == "__main__":
    main()
