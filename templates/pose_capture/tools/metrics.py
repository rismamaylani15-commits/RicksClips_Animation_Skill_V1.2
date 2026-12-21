"""Motion measures from landmarks.json, added to tracking-report.json under "motion", plus joint-angles.csv.
python3 -I tools/metrics.py OUTDIR TEST   (TEST: running, jump-landing, bending, sitting-standing, body-turning,
                                           arm-raising, picking-object, hammer-action, walking)
Every number is an estimate from one camera; there is no ground truth here, so nothing is an accuracy claim.
Angles come from MediaPipe's world points (metres about the hips); points not observed give no angle (empty).
"""
import json, os, sys
import math
def _clean(o):
    if isinstance(o, float) and not math.isfinite(o): return None
    if isinstance(o, dict): return {k: _clean(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)): return [_clean(v) for v in o]
    return o
import numpy as np
from scipy.signal import savgol_filter

d, test = sys.argv[1], sys.argv[2]
L = json.load(open(os.path.join(d, 'landmarks.json')))
rp = os.path.join(d, 'tracking-report.json'); R = json.load(open(rp))
W, H, fps = L['width'], L['height'], L['fps']
F = L['frames']; n = len(F)
t = np.array([f['t_ms'] for f in F]) / 1000.0
det = np.array([f['detected'] for f in F])
obs = np.array([[s == 'observed' for s in f['state']] for f in F])
seen = np.array([[s != 'unobserved' for s in f['state']] for f in F])
vis = np.array([[p[3] for p in f['image']] if f['image'] else [np.nan] * 33 for f in F], float)
Wd = np.array([f['world'] if f['world'] else [[np.nan] * 3] * 33 for f in F], float)
Im = np.array([[[np.nan if v is None else v for v in p] for p in f['smooth']] for f in F], float) * [W, H]
Wd[~seen] = np.nan

REG = {'head': list(range(11)), 'arms': list(range(11, 23)), 'torso': [11, 12, 23, 24], 'legs': list(range(23, 33))}
win = max(5, int(0.2 * fps) | 1)
def sg(v):
    out = v.copy(); m = np.isfinite(v)
    if m.sum() > win: out[m] = savgol_filter(v[m], win, 2)
    return out
def ang(a, b, c, P=Wd):  # angle at b, degrees
    u, v = P[:, a] - P[:, b], P[:, c] - P[:, b]
    cos = np.sum(u * v, 1) / (np.linalg.norm(u, axis=1) * np.linalg.norm(v, axis=1))
    return np.degrees(np.arccos(np.clip(cos, -1, 1)))
mid = lambda P, a, b: (P[:, a] + P[:, b]) / 2

A = {
    'knee_l': ang(23, 25, 27), 'knee_r': ang(24, 26, 28),
    'hip_l': ang(11, 23, 25), 'hip_r': ang(12, 24, 26),
    'elbow_l': ang(11, 13, 15), 'elbow_r': ang(12, 14, 16),
    'shoulder_l': ang(23, 11, 13), 'shoulder_r': ang(24, 12, 14),
}
sp = mid(Im, 11, 12) - mid(Im, 23, 24)  # picture: spine from hips to shoulders, y down
A['spine_tilt'] = np.degrees(np.arctan2(np.abs(sp[:, 0]), -sp[:, 1]))  # 0 upright, 90 horizontal
# Yaw of the shoulder and hip lines seen from above (world x, z), -180..180; smoothed as sin/cos so
# the wrap at +-180 never reads as a spin.
YAW = {}
for k, (a, b) in {'shoulder_yaw': (11, 12), 'hip_yaw': (23, 24)}.items():
    YAW[k] = np.arctan2(Wd[:, b, 2] - Wd[:, a, 2], Wd[:, b, 0] - Wd[:, a, 0])
raw = {k: v.copy() for k, v in A.items()}
A = {k: sg(v) for k, v in A.items()}
for k, r_ in YAW.items():
    raw[k] = np.degrees(r_); A[k] = np.degrees(np.arctan2(sg(np.sin(r_)), sg(np.cos(r_))))

with open(os.path.join(d, 'joint-angles.csv'), 'w') as fh:
    fh.write('frame,t_s,' + ','.join(A) + '\n')
    for i in range(n):
        fh.write(f'{i},{t[i]:.3f},' + ','.join('' if not np.isfinite(A[k][i]) else f'{A[k][i]:.2f}' for k in A) + '\n')

def rng(v):
    m = np.isfinite(v)
    return None if not m.any() else [round(float(np.nanpercentile(v, 2)), 1), round(float(np.nanpercentile(v, 98)), 1)]
def jit(v):
    m = np.isfinite(v)
    if m.sum() < 3 * win: return None
    return round(float(np.sqrt(np.mean((v[m] - savgol_filter(v[m], max(7, int(0.3 * fps) | 1), 3)) ** 2))), 2)

height = R.get('body_height_px') or 1
hipY = mid(Im, 23, 24)[:, 1]
up = lambda y: -(y - np.nanmedian(y)) / height  # picture height in body heights, up positive
ev = lambda m: [(int(a), int(b)) for a, b in zip(*np.where(np.diff(np.r_[0, m.astype(int), 0]) != 0)[0].reshape(-1, 2).T)]
def foot_still(side, thr=0.6):
    h, toe = (29, 31) if side == 'l' else (30, 32)
    p = (Im[:, h] + Im[:, toe]) / 2; v = np.linalg.norm(np.gradient(p, axis=0), axis=1) * fps / height
    return (v < thr) & np.isfinite(v)

M = {
    'detection_success_pct': round(100 * float(det.mean()), 2),
    'observed_pct_by_region': {k: round(100 * float(obs[:, v].mean()), 1) for k, v in REG.items()},
    'unobserved_pct_by_region': {k: round(100 * float((~seen[:, v]).mean()), 1) for k, v in REG.items()},
    'mean_visibility_by_region': {k: round(float(np.nanmean(vis[:, v])), 3) for k, v in REG.items()},
    'angle_range_deg_p2_p98': {k: rng(v) for k, v in A.items()},
    'angle_jitter_deg_rms': {k: jit(raw[k]) for k in A},
    'note': 'single camera, no ground truth: values are estimates, not accuracy figures',
}
S = {}
def camera_shift():
    """Per-frame movement of the background (px), from optical flow on corners outside the person."""
    import cv2
    cap = cv2.VideoCapture(os.path.join(d, 'input.mp4')); prev = None; out = [np.zeros(2)]; i = 0
    while True:
        ok_, img = cap.read()
        if not ok_: break
        g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        if prev is not None:
            mask = np.full(g.shape, 255, np.uint8); pts = Im[i - 1][np.isfinite(Im[i - 1]).all(1)]
            if len(pts):
                (x0, y0), (x1, y1) = pts.min(0) - 0.2 * height, pts.max(0) + 0.2 * height
                mask[max(0, int(y0)):max(0, int(y1)), max(0, int(x0)):max(0, int(x1))] = 0
            p0 = cv2.goodFeaturesToTrack(prev, 300, 0.01, 8, mask=mask); dv = np.full(2, np.nan)
            if p0 is not None:
                p1, st_, _ = cv2.calcOpticalFlowPyrLK(prev, g, p0, None); gd = st_.ravel() == 1
                if gd.sum() >= 6: dv = np.median((p1 - p0)[gd].reshape(-1, 2), 0)
            out.append(dv)
        prev = g; i += 1
    return np.array(out[:n])

if test == 'jump-landing':
    cam = camera_shift(); cam_ok = np.isfinite(cam).all(1)
    cam = np.nan_to_num(cam)
    def contact(side, thr=0.6):
        h, toe = (29, 31) if side == 'l' else (30, 32)
        seen_ = obs[:, h] | obs[:, toe]
        p = (Im[:, h] + Im[:, toe]) / 2; dp = np.vstack([np.zeros(2), np.diff(p, axis=0)]) - cam
        v = np.linalg.norm(dp, axis=1) * fps / height
        return (v < thr) & seen_, seen_
    (gl, sl), (gr, sr) = contact('l'), contact('r')
    air = sl & sr & ~gl & ~gr & cam_ok
    air = np.convolve(air, np.ones(3), 'same') >= 2  # at least ~2 frames
    S0 = {'camera_moves_px_per_s_median': round(float(np.median(np.linalg.norm(cam, axis=1)) * fps), 1),
          'feet_seen_pct': round(100 * float((sl & sr).mean()), 1), 'background_flow_ok_pct': round(100 * float(cam_ok.mean()), 1),
          'contact_pct': {'l': round(100 * float(gl.mean()), 1), 'r': round(100 * float(gr.mean()), 1)}}
    hu = up(hipY); jumps = []
    for a, b in ev(air):
        if b - a < 2: continue
        pre = slice(max(0, a - int(0.8 * fps)), a); post = slice(b, min(n, b + int(0.6 * fps)))
        kn = np.fmin(A['knee_l'], A['knee_r'])
        jumps.append({'takeoff_s': round(float(t[a]), 2), 'landing_s': round(float(t[min(b, n - 1)]), 2),
                      'flight_s': round(float(t[min(b, n - 1)] - t[a]), 3),
                      'crouch_knee_min_deg': None if not np.isfinite(kn[pre]).any() else round(float(np.nanmin(kn[pre])), 1),
                      'hip_rise_body_heights': round(float(np.nanmax(hu[a:b]) - np.nanmin(hu[pre])), 3) if np.isfinite(hu[pre]).any() else None,
                      'landing_knee_min_deg': None if not np.isfinite(kn[post]).any() else round(float(np.nanmin(kn[post])), 1)})
    S = {'method': 'camera motion taken out with background optical flow; flight = both feet seen and neither still (< 0.6 body heights/s against the background) for >= 2 frames; feet not seen = unknown, never counted as flight; landing absorption = smallest knee angle in 0.6 s after landing',
         **S0, 'jumps': jumps, 'jump_count': len(jumps)}
elif test == 'bending':
    st = A['spine_tilt']; i = int(np.nanargmax(st)) if np.isfinite(st).any() else None
    bent = st > 45
    S = {'spine_tilt_max_deg': None if i is None else round(float(st[i]), 1), 'at_s': None if i is None else round(float(t[i]), 2),
         'knee_at_max_deg': None if i is None else [round(float(A['knee_l'][i]), 1) if np.isfinite(A['knee_l'][i]) else None, round(float(A['knee_r'][i]), 1) if np.isfinite(A['knee_r'][i]) else None],
         'bent_over_45deg_pct': round(100 * float(np.nanmean(bent)), 1),
         'bend_events': [{'start_s': round(float(t[a]), 2), 'end_s': round(float(t[min(b, n - 1)]), 2)} for a, b in ev(bent)],
         'returned_upright': bool(np.isfinite(st).any() and np.nanmin(st[i:]) < 20) if i is not None else None,
         'head_below_hips_pct': round(100 * float(np.nanmean(Im[:, 0, 1] > hipY)), 1)}
elif test == 'sitting-standing':
    leg = np.nanmedian(np.linalg.norm(Im[:, 23] - Im[:, 27], axis=1) + np.linalg.norm(Im[:, 24] - Im[:, 28], axis=1)) / 2
    ank = np.nanmax(np.stack([Im[:, 27, 1], Im[:, 28, 1]]), 0)
    hh = (ank - hipY) / leg  # hip height over the ankles, in leg lengths
    kn = np.nanmean(np.stack([A['knee_l'], A['knee_r']]), 0)
    sitting = kn < 135
    k = int(0.5 * fps)  # runs shorter than 0.5 s are flicker at the threshold: give them the neighbours' state
    for a_, b_ in ev(sitting) + ev(~sitting):
        if b_ - a_ < k and a_ > 0 and b_ < n: sitting[a_:b_] = sitting[a_ - 1]
    com = (mid(Im, 23, 24) + mid(Im, 11, 12)) / 2
    tr = []
    for a, b in ev(sitting):
        if b < n: tr.append({'stand_up_starts_s': round(float(t[b - 1]), 2)})
        if a > 0: tr.append({'sit_down_ends_s': round(float(t[a]), 2)})
    up_at = next((x['stand_up_starts_s'] for x in tr if 'stand_up_starts_s' in x), None)
    S = {'method': 'sitting = mean knee angle < 135 deg', 'hip_height_leg_lengths': rng(hh), 'sitting_pct': round(100 * float(np.nanmean(sitting)), 1), 'transitions': tr,
         'knee_range_deg': [rng(A['knee_l']), rng(A['knee_r'])],
         'com_estimate': 'mean of hip and shoulder midpoints (rough, no body-segment masses)',
         'com_shift_body_heights': [round(float(np.nanmax(com[:, k]) - np.nanmin(com[:, k])) / height, 3) for k in (0, 1)],
         'stand_up_duration_s': None}
    if up_at is not None:
        i0 = int(np.searchsorted(t, up_at)); straight = np.flatnonzero(kn[i0:] > 160)
        S['stand_up_duration_s'] = round(float(t[i0 + straight[0]] - up_at), 2) if len(straight) else None
elif test == 'body-turning':
    sy, hy = A['shoulder_yaw'], A['hip_yaw']
    face = obs[:, :11].mean(1)
    back = face < 0.3
    # facing from the shoulder line: near 0 or 180 = square to the camera, near +-90 = side on
    side_on = np.abs(np.abs(sy) - 90) < 30
    step = max(1, int(round(fps / 2)))
    S = {'shoulder_yaw_every_0_5s_deg': [None if not np.isfinite(v) else round(float(v)) for v in sy[::step]],
         'hip_yaw_every_0_5s_deg': [None if not np.isfinite(v) else round(float(v)) for v in hy[::step]],
         'side_on_pct': round(100 * float(np.nanmean(side_on)), 1),
         'shoulder_vs_hip_twist_deg_p95': None if not np.isfinite(sy - hy).any() else round(float(np.nanpercentile(np.abs((sy - hy + 180) % 360 - 180), 95)), 1),
         'face_points_observed_pct_over_time': [round(float(face[i]) * 100) for i in range(0, n, max(1, n // 20))],
         'back_to_camera_pct': round(100 * float(back.mean()), 1),
         'back_to_camera_events': [{'start_s': round(float(t[a]), 2), 'end_s': round(float(t[min(b, n - 1)]), 2)} for a, b in ev(back)],
         'note': 'MediaPipe still outputs points it cannot see; points below visibility 0.5 are counted as not observed, and gaps over 0.5 s are left empty'}
elif test == 'arm-raising':
    el = {s: ang(23 + k, 11 + k, 13 + k, np.dstack([Im, np.zeros((n, 33))])) for k, s in ((0, 'l'), (1, 'r'))}
    el = {s: sg(v) for s, v in el.items()}
    above = {s: Im[:, 15 + k, 1] < Im[:, 0, 1] for k, s in ((0, 'l'), (1, 'r'))}
    up_ = {s: el[s] > 120 for s in el}
    both = up_['l'] & up_['r']
    S = {'arm_elevation_range_deg': {s: rng(v) for s, v in el.items()},
         'wrist_above_head_pct': {s: round(100 * float(np.nanmean(v)), 1) for s, v in above.items()},
         'raise_events': {s: [{'start_s': round(float(t[a]), 2), 'end_s': round(float(t[min(b, n - 1)]), 2)} for a, b in ev(up_[s])] for s in up_},
         'both_up_pct': round(100 * float(both.mean()), 1),
         'one_arm_only_pct': round(100 * float((up_['l'] ^ up_['r']).mean()), 1),
         'method': 'elevation = picture angle hip-shoulder-elbow; raised when > 120 deg'}
elif test in ('picking-object', 'hammer-action'):
    S = {'object_contact': R.get('hand_object_contact'), 'wrist_lowest_s': round(float(t[int(np.nanargmax(np.fmax(Im[:, 15, 1], Im[:, 16, 1])))]), 2) if det.any() else None}
    if test == 'hammer-action':
        ws = {s: np.linalg.norm(np.gradient(Im[:, 15 + k], axis=0), axis=1) * fps / height for k, s in ((0, 'l'), (1, 'r'))}
        S['wrist_speed_peak_body_per_s'] = {s: round(float(np.nanmax(v)), 2) for s, v in ws.items()}
        S['impact_estimate'] = 'needs a tracked hammer head and target box; not computed from body points alone'
M[test] = S
R['motion'] = M
json.dump(_clean(R), open(rp + '.tmp', 'w'), indent=1); os.replace(rp + '.tmp', rp)
print(json.dumps({k: M[k] for k in ('detection_success_pct', 'observed_pct_by_region', test)}, indent=1)[:2500])
