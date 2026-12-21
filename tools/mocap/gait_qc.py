"""gait_qc.py: is a mocap walk realistic? Compares hip and knee angles per gait cycle against a normal-gait reference.

  python3 tools/mocap/gait_qc.py <track.json> <rig/bones.json> <ideal.csv> <out_dir>

Reference: ideal_data/angles_174.csv from nihalanas/gait-analysis (MIT); columns time, right_hip, right_knee (degrees,
hip = thigh from vertical, + = forward; knee = shin from thigh line, - = flexed). The same angles are measured on the
MediaPipe track (person) and on the Rigby2D bones after retarget (rig); each signal is cut into cycles at the hip's
upward zero crossings (as the repo does), resampled to 0..100 % and averaged. Writes gait_qc.md and gait_qc.png.
"""
import json, sys, os
import numpy as np, pandas as pd
import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt

track_p, bones_p, ideal_p, out = sys.argv[1:5]
os.makedirs(out, exist_ok=True)

def ang(v):  # angle of a vector from straight down, degrees (+ = toward +x)
    return np.degrees(np.arctan2(v[..., 0], -v[..., 1]))

def wrap(a):
    return (a + 180) % 360 - 180

def hip_knee(H, K, A, fwd):
    th, sh = ang(K - H), ang(A - K)
    return fwd * wrap(th), -np.abs(wrap(sh - th))

# person: MediaPipe image points (px, y down -> flip), smoothed track; right leg 24/26/28
T = json.load(open(track_p)); fps = T["fps"]
pts = np.array([f["smooth"] if f.get("smooth") else [[np.nan] * 4] * 33 for f in T["frames"]], float)[..., :2] * [1, -1]
P = {}
for s, (h, k, a) in {"r": (24, 26, 28), "l": (23, 25, 27)}.items():
    P[s] = (pts[:, h], pts[:, k], pts[:, a])
fwd_p = np.sign(np.nanmedian(pts[:, 32, 0] - pts[:, 30, 0]))  # toe ahead of heel = facing
person = {s: hip_knee(*P[s], fwd_p) for s in P}

# rig: bone segments [x0, y0, x1, y1], y up
B = json.load(open(bones_p)); names = B["bones"]; F = np.array(B["frames"], float)
def seg(n): i = names.index(n); return F[:, i, :2], F[:, i, 2:]
rig = {}
for s in "rl":
    H, K = seg("thigh_" + s); _, A = seg("shin_" + s)
    ft0, ft1 = seg("foot_" + s)
    fwd = np.sign(np.nanmedian(ft1[:, 0] - ft0[:, 0]))
    rig[s] = hip_knee(H, K, A, fwd)

ideal = pd.read_csv(ideal_p); ifps = 1 / np.median(np.diff(ideal["time"]))
ref = (ideal["right_hip"].to_numpy(), ideal["right_knee"].to_numpy())

def cycles(hip, knee, rate, min_s=.6, max_s=3.0):
    h = hip - np.nanmean(hip)
    up = np.where((h[:-1] < 0) & (h[1:] >= 0))[0]
    out = []
    for a, b in zip(up[:-1], up[1:]):
        if not (min_s * rate <= b - a <= max_s * rate) or np.isnan(hip[a:b]).any(): continue
        x = np.linspace(0, 1, b - a); g = np.linspace(0, 1, 101)
        out.append((np.interp(g, x, hip[a:b]), np.interp(g, x, knee[a:b]), (b - a) / rate))
    return out

def summary(c):
    H = np.array([x[0] for x in c]); K = np.array([x[1] for x in c]); d = np.array([x[2] for x in c])
    return dict(n=len(c), cycle_s=float(np.median(d)), hip_rom=float(np.median(H.max(1) - H.min(1))),
                knee_rom=float(np.median(K.max(1) - K.min(1))), knee_peak=float(np.median(K.min(1))),
                hip=H.mean(0), knee=K.mean(0))

res = {"reference (gait-analysis)": summary(cycles(*ref, ifps)),
       "person (MediaPipe, right)": summary(cycles(*person["r"], fps)),
       "rig (Rigby2D, right)": summary(cycles(*rig["r"], fps)),
       "rig (Rigby2D, left)": summary(cycles(*rig["l"], fps))}

def corr(a, b):  # best match over a phase shift (cycles start where the hip crosses its mean)
    return max(np.corrcoef(np.roll(a, s), b)[0, 1] for s in range(0, 101, 2))

R = res["reference (gait-analysis)"]
rows = ["| source | cycles | cycle s | hip range deg | knee range deg | knee peak flex deg | hip shape r | knee shape r |", "|---|---|---|---|---|---|---|---|"]
for k, v in res.items():
    rows.append(f"| {k} | {v['n']} | {v['cycle_s']:.2f} | {v['hip_rom']:.1f} | {v['knee_rom']:.1f} | {v['knee_peak']:.1f} | {corr(v['hip'], R['hip']):.2f} | {corr(v['knee'], R['knee']):.2f} |")
pr, rr = res["person (MediaPipe, right)"], res["rig (Rigby2D, right)"]
keep = [f"- Rig keeps the person's hip range {100 * rr['hip_rom'] / pr['hip_rom']:.0f} %, knee range {100 * rr['knee_rom'] / pr['knee_rom']:.0f} %; shape match person vs rig: hip r {corr(rr['hip'], pr['hip']):.2f}, knee r {corr(rr['knee'], pr['knee']):.2f}."]
open(os.path.join(out, "gait_qc.md"), "w").write("# Gait QC: hip and knee per gait cycle\n\n" + "\n".join(rows) + "\n\n" + "\n".join(keep) + "\n\nr = correlation of the mean cycle curve with the reference (best phase shift). Reference: nihalanas/gait-analysis ideal_data (MIT), its source is not stated.\n")
print("\n".join(rows + keep))

fig, ax = plt.subplots(1, 2, figsize=(11, 4)); g = np.arange(101)
for k, v in res.items():
    for i, key in enumerate(("hip", "knee")):
        ax[i].plot(g, v[key], label=k, lw=2 if k.startswith("rig (Rigby2D, right") else 1.3)
for i, t in enumerate(("hip (+ forward)", "knee (- flexed)")): ax[i].set_title(t); ax[i].set_xlabel("% gait cycle"); ax[i].set_ylabel("deg")
ax[1].legend(fontsize=7); fig.tight_layout(); fig.savefig(os.path.join(out, "gait_qc.png"), dpi=110)
