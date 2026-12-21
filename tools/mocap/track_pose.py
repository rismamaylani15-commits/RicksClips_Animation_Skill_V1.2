#!/usr/bin/env python3
"""Real-person video -> MediaPipe Pose Landmarker (33 points, CPU) -> landmark JSON + CSV, a skeleton overlay video and a report.

  python3 tools/mocap/track_pose.py <video> --model <pose_landmarker_*.task> --out <dir> [--hands <hand_landmarker.task>]

Writes in <out>:
  track.json      Rigby2D mocap track (templates/rigby2d_core/core/mocap.js cleanTrack input):
                  { width, height, fps, frames: [ { t_ms, image: [[x, y, z, visibility] x 33] (px, y down), presence: [33],
                    world: [[x, y, z] x 33] (m, hip centre origin), smooth: [[x, y] x 33] } | null ] }
  landmarks.csv   one row per frame and point: frame, t_ms, point, name, x, y, z, visibility, presence, x_s, y_s, missing
  skeleton.mp4    the input with the raw skeleton (thin, grey) and the smoothed skeleton (thick, colour) drawn on it
  report.md       CPU frames per second, missing frames and points, jitter raw vs smoothed, timestamp check
Smoothing here: a One Euro filter per coordinate (adaptive: smooth when slow, follows when fast; Casiez et al. 2012).
Rigby2D cleans the raw image points again its own way (forward-backward One Euro, swap fix, gap fill) when it retargets.
"""
import argparse, csv, json, math, os, platform, sys, time
import cv2
import numpy as np
import mediapipe as mp
from mediapipe.tasks.python import BaseOptions, vision

NAMES = ["nose", "eye_in_l", "eye_l", "eye_out_l", "eye_in_r", "eye_r", "eye_out_r", "ear_l", "ear_r", "mouth_l", "mouth_r",
         "shoulder_l", "shoulder_r", "elbow_l", "elbow_r", "wrist_l", "wrist_r", "pinky_l", "pinky_r", "index_l", "index_r",
         "thumb_l", "thumb_r", "hip_l", "hip_r", "knee_l", "knee_r", "ankle_l", "ankle_r", "heel_l", "heel_r", "toe_l", "toe_r"]
BONES = [(11, 12), (11, 23), (12, 24), (23, 24), (11, 13), (13, 15), (12, 14), (14, 16), (15, 19), (16, 20), (23, 25), (25, 27),
         (24, 26), (26, 28), (27, 29), (29, 31), (27, 31), (28, 30), (30, 32), (28, 32), (0, 7), (0, 8)]
VIS_MIN = 0.5   # a point under this visibility counts as missing (hidden or guessed)


class OneEuro:
    """One Euro filter for one value. min_cutoff (Hz): smoothing at rest; beta: how fast the cutoff rises with speed."""
    def __init__(self, fps, min_cutoff=1.5, beta=0.05, d_cutoff=1.0):
        self.fps, self.mc, self.beta, self.dc, self.x, self.dx = fps, min_cutoff, beta, d_cutoff, None, 0.0
    @staticmethod
    def _a(cut, fps):
        tau = 1.0 / (2 * math.pi * cut); return 1.0 / (1.0 + tau * fps)
    def __call__(self, x):
        if self.x is None: self.x = x; return x
        dx = (x - self.x) * self.fps; a_d = self._a(self.dc, self.fps); self.dx = a_d * dx + (1 - a_d) * self.dx
        a = self._a(self.mc + self.beta * abs(self.dx), self.fps); self.x = a * x + (1 - a) * self.x; return self.x


def jitter(series, ok):
    """median |second difference| (px/frame^2) over runs of 3 good frames: the frame-to-frame shake that is not motion"""
    d = [abs(series[i + 1] - 2 * series[i] + series[i - 1]) for i in range(1, len(series) - 1) if ok[i - 1] and ok[i] and ok[i + 1]]
    return float(np.median(d)) if d else float("nan")


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("--model", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--hands", default=None); ap.add_argument("--min-cutoff", type=float, default=1.5); ap.add_argument("--beta", type=float, default=0.05)
    A = ap.parse_args(); os.makedirs(A.out, exist_ok=True)
    cap = cv2.VideoCapture(A.video)
    if not cap.isOpened(): sys.exit(f"cannot open {A.video}")
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0; W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)); H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    opts = vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=A.model, delegate=BaseOptions.Delegate.CPU),
                                        running_mode=vision.RunningMode.VIDEO, num_poses=1,
                                        min_pose_detection_confidence=0.5, min_pose_presence_confidence=0.5, min_tracking_confidence=0.5)
    land = vision.PoseLandmarker.create_from_options(opts)
    hands = None
    if A.hands:
        hands = vision.HandLandmarker.create_from_options(vision.HandLandmarkerOptions(
            base_options=BaseOptions(model_asset_path=A.hands, delegate=BaseOptions.Delegate.CPU), running_mode=vision.RunningMode.VIDEO, num_hands=2))
    vw = cv2.VideoWriter(os.path.join(A.out, "skeleton.mp4"), cv2.VideoWriter_fourcc(*"mp4v"), fps, (W, H))
    filt = [[OneEuro(fps, A.min_cutoff, A.beta) for _ in range(2)] for _ in range(33)]
    frames, t_infer, stamps, n = [], [], [], 0
    while True:
        ok, bgr = cap.read()
        if not ok: break
        t_ms = int(round(n * 1000.0 / fps))          # from the frame index: CAP_PROP_POS_MSEC is not reliable on every container
        stamps.append(t_ms)
        img = mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB))
        t0 = time.perf_counter(); res = land.detect_for_video(img, t_ms); hr = hands.detect_for_video(img, t_ms) if hands else None; t_infer.append(time.perf_counter() - t0)
        rec = None
        if res.pose_landmarks:
            L = res.pose_landmarks[0]; Wl = res.pose_world_landmarks[0]
            image = [[p.x * W, p.y * H, p.z * W, float(p.visibility or 0.0)] for p in L]
            sm = [[filt[i][0](image[i][0]), filt[i][1](image[i][1])] for i in range(33)]
            rec = {"t_ms": t_ms, "image": image, "presence": [float(p.presence or 0.0) for p in L], "world": [[p.x, p.y, p.z] for p in Wl], "smooth": sm}
            if hr and hr.hand_landmarks:
                rec["hands"] = [{"side": h[0].category_name, "score": h[0].score, "image": [[q.x * W, q.y * H, q.z * W] for q in hl]} for h, hl in zip(hr.handedness, hr.hand_landmarks)]
            for a, b in BONES:   # raw: thin grey; smoothed: thick, colour by visibility
                pa, pb = image[a], image[b]; cv2.line(bgr, (int(pa[0]), int(pa[1])), (int(pb[0]), int(pb[1])), (160, 160, 160), 1, cv2.LINE_AA)
            for a, b in BONES:
                v = min(image[a][3], image[b][3]); col = (60, 200, 60) if v >= VIS_MIN else (40, 40, 230)
                cv2.line(bgr, (int(sm[a][0]), int(sm[a][1])), (int(sm[b][0]), int(sm[b][1])), col, 3, cv2.LINE_AA)
            for i, p in enumerate(sm): cv2.circle(bgr, (int(p[0]), int(p[1])), 4, (0, 220, 255) if image[i][3] >= VIS_MIN else (40, 40, 230), -1, cv2.LINE_AA)
            for h in rec.get("hands", []):
                for q in h["image"]: cv2.circle(bgr, (int(q[0]), int(q[1])), 2, (255, 120, 0), -1)
        else:
            for i in range(33): filt[i][0].x = filt[i][1].x = None   # a lost frame restarts the filter
        cv2.putText(bgr, f"f{n} {t_ms} ms {'POSE' if rec else 'NO POSE'}", (8, 22), cv2.FONT_HERSHEY_SIMPLEX, .6, (255, 255, 255), 2, cv2.LINE_AA)
        vw.write(bgr); frames.append(rec); n += 1
    cap.release(); vw.release(); land.close()
    if hands: hands.close()
    json.dump({"width": W, "height": H, "fps": fps, "source": os.path.basename(A.video), "model": os.path.basename(A.model), "frames": frames},
              open(os.path.join(A.out, "track.json"), "w"))
    with open(os.path.join(A.out, "landmarks.csv"), "w", newline="") as fh:
        w = csv.writer(fh); w.writerow(["frame", "t_ms", "point", "name", "x", "y", "z", "visibility", "presence", "x_s", "y_s", "missing"])
        for f, r in enumerate(frames):
            for i in range(33):
                if r is None: w.writerow([f, stamps[f], i, NAMES[i], "", "", "", "", "", "", "", 1]); continue
                x, y, z, v = r["image"][i]; w.writerow([f, r["t_ms"], i, NAMES[i], f"{x:.2f}", f"{y:.2f}", f"{z:.2f}", f"{v:.3f}", f"{r['presence'][i]:.3f}", f"{r['smooth'][i][0]:.2f}", f"{r['smooth'][i][1]:.2f}", int(v < VIS_MIN)])
    # report
    found = [r is not None for r in frames]; N = len(frames)
    gaps, run = [], 0
    for ok in found + [True]:
        if not ok: run += 1
        elif run: gaps.append(run); run = 0
    low = {NAMES[i]: sum(1 for r in frames if r and r["image"][i][3] < VIS_MIN) for i in range(33)}
    rows = []
    for i in (0, 11, 12, 15, 16, 23, 24, 25, 26, 27, 28, 31, 32):
        ok = [bool(r and r["image"][i][3] >= VIS_MIN) for r in frames]
        raw = [r["image"][i] if r else [0, 0] for r in frames]; sm = [r["smooth"][i] if r else [0, 0] for r in frames]
        jr = math.hypot(jitter([p[0] for p in raw], ok), jitter([p[1] for p in raw], ok)); js = math.hypot(jitter([p[0] for p in sm], ok), jitter([p[1] for p in sm], ok))
        rows.append((NAMES[i], jr, js))
    d = np.diff(stamps); ti = np.array(t_infer)
    leg = [math.dist(r["image"][23][:2], r["image"][27][:2]) for r in frames if r]
    rep = [f"# Pose tracking report: {os.path.basename(A.video)}", "",
           f"- Input: {W}x{H}, {fps:.3f} fps, {N} frames ({N / fps:.2f} s). Model: {os.path.basename(A.model)}, delegate CPU, {platform.processor() or platform.machine()}, {os.cpu_count()} cores.",
           f"- CPU speed: {1 / ti.mean():.1f} frames/s mean, {1 / np.median(ti):.1f} median ({ti.mean() * 1000:.1f} ms/frame{', pose + hands' if hands else ''}); real time needs {fps:.0f}.",
           f"- Pose found in {sum(found)}/{N} frames ({100 * sum(found) / N:.1f} %). Lost runs: {len(gaps)} (longest {max(gaps) if gaps else 0} frames).",
           f"- Timestamps: from the frame index, monotonic {'yes' if (d > 0).all() else 'NO'}, step {d.mean():.2f} ms (std {d.std():.3f}, min {d.min()}, max {d.max()}).",
           f"- Actor scale: hip to ankle about {np.median(leg):.0f} px (jitter below is in px; relative to the leg it is jitter / {np.median(leg):.0f}).", "",
           "## Points under visibility 0.5 (counted as missing)", "", "| point | frames | % |", "|---|---|---|"]
    rep += [f"| {k} | {v} | {100 * v / max(1, sum(found)):.1f} |" for k, v in low.items() if v]
    rep += ["", f"## Jitter: median |second difference| per frame, px (One Euro min_cutoff {A.min_cutoff}, beta {A.beta})", "", "| point | raw | smoothed | cut |", "|---|---|---|---|"]
    rep += [f"| {k} | {a:.2f} | {b:.2f} | {100 * (1 - b / a) if a else 0:.0f} % |" for k, a, b in rows]
    open(os.path.join(A.out, "report.md"), "w").write("\n".join(rep) + "\n")
    print("\n".join(rep[:8]))


if __name__ == "__main__":
    main()
