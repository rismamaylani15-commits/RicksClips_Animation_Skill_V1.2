#!/usr/bin/env python3
"""Side-by-side preview: the tracked video (skeleton.mp4) on the left, the Rigby2D rig playing the retargeted animation on the right.
  python3 tools/mocap/preview.py <skeleton.mp4> <bones.json> <out.mp4>
The rig is drawn from its own bones (rig units, y up): body and limbs as thick strokes, the head as a circle, a planted foot
(Rigby2D's foot contact) marked green. A ground line and a fixed grid show whether a planted foot holds still."""
import json, sys
import cv2
import numpy as np

vid, bj, out = sys.argv[1:4]
B = json.load(open(bj)); names = B["bones"]; F = B["frames"]; ix = {n: i for i, n in enumerate(names)}
cap = cv2.VideoCapture(vid); W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)); H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)); fps = cap.get(cv2.CAP_PROP_FPS)
pts = np.array([[p for seg in fr for p in (seg[:2], seg[2:])] for fr in F])            # every bone start and end, every frame
rel = pts - pts[:, [ix["root"] * 2], :] * np.array([1, 0])                               # the panel follows the hips sideways (root motion)
DRAWN = [i for i, n in enumerate(names) if n.split("_")[0] in ("body", "hips", "head", "thigh", "shin", "foot", "upperarm", "forearm", "hand")]   # not the IK and marker bones
sel = rel[:, [k for i in DRAWN for k in (2 * i, 2 * i + 1)], :].reshape(-1, 2)
lo, hi = sel.min(0), sel.max(0); hi[1] += 160; span = max(hi - lo) * 1.1                  # + room for the head circle
S = H * 0.9 / span; cx = (lo[0] + hi[0]) / 2; follow = [0.0]
to = lambda p: (int(H * 0.5 + (p[0] - follow[0] - cx) * S), int(H * 0.95 - (p[1] - lo[1]) * S))   # right panel is H x H
LIMBS = [("thigh", "shin", "foot"), ("upperarm", "forearm", "hand")]
vw = cv2.VideoWriter(out, cv2.VideoWriter_fourcc(*"mp4v"), fps, (W + H, H))
for f, fr in enumerate(F):
    ok, img = cap.read()
    if not ok: break
    pan = np.full((H, H, 3), 250, np.uint8)
    follow[0] = fr[ix["root"]][0]
    g0 = int((-follow[0] * S) % 40)                                                          # the grid is fixed to the ground: it slides when the body travels
    for gx in range(g0, H, 40): cv2.line(pan, (gx, 0), (gx, H), (225, 225, 225), 1)
    gy = to((0, lo[1]))[1]; cv2.line(pan, (0, gy), (H, gy), (150, 150, 150), 2)
    seg = lambda n: fr[ix[n]]
    for side, far in (("l", True), ("r", False)):      # the far side first, lighter
        col = (150, 150, 150) if far else (40, 40, 40)
        for chain in LIMBS:
            for b in chain:
                if b + "_" + side in ix:
                    s = seg(b + "_" + side); cv2.line(pan, to(s[:2]), to(s[2:]), col, 6 if b != "foot" else 5, cv2.LINE_AA)
        if f < len(B["contacts"][side]) and B["contacts"][side][f]:
            cv2.circle(pan, to(seg("foot_" + side)[2:]), 9, (60, 190, 60), -1)
    hips, body, head = seg("hips"), seg("body"), seg("head")
    neck = ((seg("upperarm_l")[0] + seg("upperarm_r")[0]) / 2, (seg("upperarm_l")[1] + seg("upperarm_r")[1]) / 2)
    cv2.line(pan, to(body[:2]), to(neck), (40, 40, 40), 8, cv2.LINE_AA)
    cv2.circle(pan, to(head[:2]), int(70 * S), (40, 40, 40), 4, cv2.LINE_AA)
    cv2.putText(pan, f"Rigby2D rig  f{f}", (10, 24), cv2.FONT_HERSHEY_SIMPLEX, .6, (0, 0, 0), 1, cv2.LINE_AA)
    vw.write(np.hstack([img, pan]))
vw.release(); print("preview ->", out)
