"""Real-person video -> MediaPipe Pose Landmarker (33 points, CPU) -> JSON + CSV + skeleton video + report.

python3 -I tools/track.py VIDEO OUTDIR [--model models/pose_landmarker_heavy.task] [--hands models/hand_landmarker.task]

Writes in OUTDIR:
  input.<ext>        the input video, unchanged copy
  tracked-skeleton.mp4  the video with the tracked skeleton drawn on it (red dots = raw, green = smoothed,
                     grey = estimated, missing line = not observed; boxes = tracked objects)
  landmarks.json     every frame: timestamp, raw image points [x,y,z,visibility,presence], world points (m), smoothed points
  landmarks.csv      one row per frame per landmark
  tracking-report.json  CPU speed, missing landmarks, jitter, timestamps, foot contacts, objects
Landmark state per frame: observed (visibility and presence >= 0.5, inside the picture), estimated
(gap <= 0.5 s, filled from neighbours), unobserved (longer gap: smooth value is null, never invented).
Objects (--objects file.json): [{"name": "palu", "frame": 0, "box": [x, y, w, h]}] in pixels; each box is
followed with OpenCV's CSRT tracker from its frame on. A hand touches an object when at least 3 of its
21 hand points fall inside the box grown by 10 %: a 2D estimate, the camera gives no depth.
Coordinates in JSON/CSV: x, y in 0..1 of the picture (y down), z as MediaPipe gives it.
"""
import argparse, json, os, shutil, subprocess, sys, time
import cv2
import numpy as np
from scipy.signal import savgol_filter
import mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision
import math


def _clean(o):
    if isinstance(o, float) and not math.isfinite(o): return None
    if isinstance(o, dict): return {k: _clean(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)): return [_clean(v) for v in o]
    return o

NAMES = ['nose', 'left_eye_inner', 'left_eye', 'left_eye_outer', 'right_eye_inner', 'right_eye', 'right_eye_outer',
         'left_ear', 'right_ear', 'mouth_left', 'mouth_right', 'left_shoulder', 'right_shoulder', 'left_elbow',
         'right_elbow', 'left_wrist', 'right_wrist', 'left_pinky', 'right_pinky', 'left_index', 'right_index',
         'left_thumb', 'right_thumb', 'left_hip', 'right_hip', 'left_knee', 'right_knee', 'left_ankle', 'right_ankle',
         'left_heel', 'right_heel', 'left_foot_index', 'right_foot_index']
EDGES = [(11, 12), (11, 13), (13, 15), (12, 14), (14, 16), (11, 23), (12, 24), (23, 24), (23, 25), (25, 27),
         (24, 26), (26, 28), (27, 29), (29, 31), (27, 31), (28, 30), (30, 32), (28, 32), (15, 19), (16, 20), (0, 11), (0, 12)]
HAND_EDGES = [(0, 1), (1, 2), (2, 3), (3, 4), (0, 5), (5, 6), (6, 7), (7, 8), (5, 9), (9, 10), (10, 11), (11, 12),
              (9, 13), (13, 14), (14, 15), (15, 16), (13, 17), (0, 17), (17, 18), (18, 19), (19, 20)]
MIN_VIS = 0.5
GROUPS = {'legs': [(25, 26), (27, 28), (29, 30), (31, 32)], 'arms': [(13, 14), (15, 16), (17, 18), (19, 20), (21, 22)]}


def fix_swaps(R, Wd, Wpx, Hpx):
    """Side views fool the tracker: it may label the left leg as the right one for a few frames.
    Per frame and per group (legs, arms), keep or swap the left/right labels, whichever lands
    nearer the constant-velocity prediction from the frames before. Changes R, Wd in place."""
    n = len(R); count = {g: 0 for g in GROUPS}; hist = []
    for f in range(n):
        if np.isnan(R[f, 0, 0]): continue
        if len(hist) >= 2:
            a, b = R[hist[-2]], R[hist[-1]]
            pred = b[:, :2] + (b[:, :2] - a[:, :2]) * min(1.0, (f - hist[-1]) / max(1, hist[-1] - hist[-2]))
            for g, pairs in GROUPS.items():
                P = lambda j: R[f, j, :2] * [Wpx, Hpx]; Q = lambda j: pred[j] * [Wpx, Hpx]
                keep = sum(np.linalg.norm(P(l) - Q(l)) + np.linalg.norm(P(r) - Q(r)) for l, r in pairs)
                swap = sum(np.linalg.norm(P(l) - Q(r)) + np.linalg.norm(P(r) - Q(l)) for l, r in pairs)
                if swap < 0.6 * keep:
                    count[g] += 1
                    for l, r in pairs:
                        R[f, [l, r]] = R[f, [r, l]]
                        if Wd[f] is not None: Wd[f][l], Wd[f][r] = Wd[f][r], Wd[f][l]
        hist.append(f)
    return count


def one_euro(v, fps, min_cutoff, beta, d_cutoff=1.0):
    """One Euro filter on a 1D array (adaptive: little smoothing when the point moves fast)."""
    out = np.empty_like(v); out[0] = v[0]; dx = 0.0
    alpha = lambda c: 1.0 / (1.0 + fps / (2 * np.pi * c))
    for i in range(1, len(v)):
        d = (v[i] - out[i - 1]) * fps
        dx = dx + alpha(d_cutoff) * (d - dx)
        out[i] = out[i - 1] + alpha(min_cutoff + beta * abs(dx)) * (v[i] - out[i - 1])
    return out


def zero_lag(v, fps, min_cutoff, beta):
    """Forward then backward One Euro: no lag (offline only)."""
    return one_euro(one_euro(v, fps, min_cutoff, beta)[::-1], fps, min_cutoff, beta)[::-1]


def fill(v, ok, max_gap):
    """Linear fill of gaps up to max_gap frames. Returns (filled, still_missing)."""
    v = v.copy(); idx = np.flatnonzero(ok); miss = ~ok
    if len(idx) == 0: return v, miss
    for a, b in zip(idx[:-1], idx[1:]):
        if 1 < b - a <= max_gap + 1:
            v[a + 1:b] = np.interp(np.arange(a + 1, b), [a, b], [v[a], v[b]]); miss[a + 1:b] = False
    v[:idx[0]] = v[idx[0]]; v[idx[-1] + 1:] = v[idx[-1]]
    return v, miss


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video'); ap.add_argument('outdir')
    ap.add_argument('--model', default='models/pose_landmarker_heavy.task')
    ap.add_argument('--hands', default=None, help='hand_landmarker.task: also track fingers')
    ap.add_argument('--objects', default=None, help='JSON list of {name, frame, box:[x,y,w,h]} to track')
    ap.add_argument('--min-cutoff', type=float, default=1.2); ap.add_argument('--beta', type=float, default=0.02)
    a = ap.parse_args()
    os.makedirs(a.outdir, exist_ok=True)
    inp = os.path.join(a.outdir, 'input' + os.path.splitext(a.video)[1].lower())
    if os.path.abspath(a.video) != os.path.abspath(inp): shutil.copyfile(a.video, inp)

    cap = cv2.VideoCapture(a.video)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    W, H = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    base = lambda p: mpt.BaseOptions(model_asset_path=p, delegate=mpt.BaseOptions.Delegate.CPU)
    pose = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(
        base_options=base(a.model), running_mode=vision.RunningMode.VIDEO, num_poses=1,
        min_pose_detection_confidence=0.5, min_pose_presence_confidence=0.5, min_tracking_confidence=0.5))
    hands = vision.HandLandmarker.create_from_options(vision.HandLandmarkerOptions(
        base_options=base(a.hands), running_mode=vision.RunningMode.VIDEO, num_hands=2)) if a.hands else None

    imgs, ts, raw, world, hand_frames, t_pose, t_hand = [], [], [], [], [], [], []
    last_ts = -1; t_all0 = time.perf_counter(); i = 0
    while True:
        ok, bgr = cap.read()
        if not ok: break
        t_ms = cap.get(cv2.CAP_PROP_POS_MSEC)
        if not np.isfinite(t_ms) or t_ms <= last_ts: t_ms = i * 1000.0 / fps  # container gave no usable time
        ts_i = int(round(t_ms)); ts_i = max(ts_i, last_ts + 1); last_ts = ts_i
        img = mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB))
        t0 = time.perf_counter(); r = pose.detect_for_video(img, ts_i); t_pose.append(time.perf_counter() - t0)
        if r.pose_landmarks:
            raw.append([[p.x, p.y, p.z, p.visibility or 0.0, p.presence or 0.0] for p in r.pose_landmarks[0]])
            world.append([[p.x, p.y, p.z] for p in r.pose_world_landmarks[0]])
        else:
            raw.append(None); world.append(None)
        if hands:
            t0 = time.perf_counter(); hr = hands.detect_for_video(img, ts_i); t_hand.append(time.perf_counter() - t0)
            hand_frames.append([{'side': h[0].category_name, 'score': round(h[0].score, 3),
                                 'points': [[round(p.x, 5), round(p.y, 5), round(p.z, 5)] for p in lm]}
                                for h, lm in zip(hr.handedness, hr.hand_landmarks)])
        imgs.append(bgr); ts.append(ts_i); i += 1
    t_all = time.perf_counter() - t_all0
    n = len(imgs)

    # ---- arrays, gap fill, adaptive smoothing (pixels, so x and y are treated alike)
    R = np.full((n, 33, 5), np.nan)
    for f, p in enumerate(raw):
        if p is not None: R[f] = p
    det = np.array([p is not None for p in raw])
    swaps = fix_swaps(R, world, W, H)
    raw = [R[f].tolist() if det[f] else None for f in range(n)]
    vis_ok = det[:, None] & (R[:, :, 3] >= MIN_VIS) & (R[:, :, 4] >= MIN_VIS)
    inside = (R[:, :, 0] >= 0) & (R[:, :, 0] <= 1) & (R[:, :, 1] >= 0) & (R[:, :, 1] <= 1)
    ok = vis_ok & inside
    px = np.stack([R[:, :, 0] * W, R[:, :, 1] * H], -1)
    S = np.full_like(px, np.nan); still = np.zeros((n, 33), bool)
    for j in range(33):
        for c in range(2):
            v, m = fill(np.nan_to_num(px[:, j, c]), ok[:, j], max_gap=int(0.5 * fps))
            S[:, j, c] = zero_lag(v, fps, a.min_cutoff, a.beta) if ok[:, j].any() else np.nan
            still[:, j] = m
    S[still] = np.nan  # gaps longer than 0.5 s stay unobserved: no invented points
    state = np.where(ok, 'observed', np.where(still, 'unobserved', 'estimated'))

    # ---- body size and jitter (residual against a 0.3 s local cubic fit: what is left is shake)
    mid_ank = (S[:, 27] + S[:, 28]) / 2
    height = float(np.nanmedian(np.linalg.norm(S[:, 0] - mid_ank, axis=1)) * 1.12)
    height_from = 'nose to ankles x 1.12'
    if not np.isfinite(height):  # feet out of the picture: a torso is about 0.3 of a body height
        height = float(np.nanmedian(np.linalg.norm((S[:, 11] + S[:, 12]) / 2 - (S[:, 23] + S[:, 24]) / 2, axis=1)) / 0.3)
        height_from = 'shoulders to hips / 0.3 (feet not seen)'
    win = max(5, int(0.3 * fps) | 1)
    def jitter(P, mask):
        # fit each unbroken run of finite values on its own, so a gap never counts as shake
        res = []
        for j in range(33):
            m = mask[:, j] & np.isfinite(P[:, j]).all(1); err = []
            for a, b in zip(*np.where(np.diff(np.r_[0, m.astype(int), 0]) != 0)[0].reshape(-1, 2).T):
                if b - a < win * 2: continue
                v = P[a:b, j]; fit = np.stack([savgol_filter(v[:, c], win, 3) for c in range(2)], -1)
                err.append(np.sum((v - fit) ** 2, axis=1))
            res.append(float(np.sqrt(np.mean(np.concatenate(err)))) if err else np.nan)
        return np.array(res)
    jit_raw, jit_s = jitter(px, ok), jitter(S, ok)
    # Fast moves kept: p99 speed after smoothing over p99 speed of the raw track with only single-frame
    # spikes removed (3-frame median), so tracker shake does not count as motion.
    from scipy.signal import medfilt
    spd = lambda P: np.nanpercentile(np.linalg.norm(np.diff(P, axis=0), axis=2), 99, axis=0)
    rawm = np.where(ok[..., None], px, np.nan).copy()
    for j in range(33):
        for c in range(2):
            v = rawm[:, j, c]; m = np.isfinite(v)
            if m.sum() > 3: v[m] = medfilt(v[m], 3)
    speed_kept = spd(S) / np.maximum(spd(rawm), 1e-6)
    acc = lambda P: np.nanpercentile(np.linalg.norm(np.diff(P, 2, axis=0), axis=2), 99, axis=0)
    acc_raw, acc_s = acc(np.where(ok[..., None], px, np.nan)), acc(S)

    # ---- foot contacts: foot near its lowest line and moving like the ground under it. On normal
    # ground that is standing still; on a treadmill it is the belt speed, found as the usual speed of
    # whichever foot is lowest.
    feet = {'left': (29, 31), 'right': (30, 32)}
    fx = {k: (S[:, h, 0] + S[:, t, 0]) / 2 for k, (h, t) in feet.items()}
    fy = {k: np.maximum(S[:, h, 1], S[:, t, 1]) for k, (h, t) in feet.items()}
    fv = {k: np.gradient(fx[k]) * fps for k in feet}
    low = np.where(fy['left'] > fy['right'], fv['left'], fv['right'])
    ground_v = float(np.nanmedian(low))
    contacts = {'ground_speed_px_s': round(ground_v, 1), 'ground_speed_body_per_s': round(ground_v / height, 3)}
    for side in feet:
        y = fy[side]; ground = np.nanpercentile(y, 95)
        c = (ground - y < 0.025 * height) & (np.abs(fv[side] - ground_v) < 0.35 * height)
        # drop flickers shorter than 0.1 s
        k = max(2, int(0.1 * fps)); c2 = c.copy(); i0 = None
        for i in range(n + 1):
            if i < n and c[i]:
                i0 = i if i0 is None else i0
            elif i0 is not None:
                if i - i0 < k: c2[i0:i] = False
                i0 = None
        c = c2
        slip = np.abs(fv[side][c] - ground_v)
        contacts[side] = {'frames': int(c.sum()), 'share': round(float(c.mean()), 3),
                          'slip_vs_ground_median_px_s': round(float(np.median(slip)), 1) if c.any() else None,
                          'slip_vs_ground_median_body_per_s': round(float(np.median(slip)) / height, 3) if c.any() else None,
                          '_mask': c}

    # ---- objects (CSRT) and hand contact
    objects = {}
    if a.objects:
        for ob in json.load(open(a.objects)):
            boxes = [None] * n; f0 = int(ob['frame']); tr = cv2.TrackerCSRT_create()
            tr.init(imgs[f0], tuple(int(v) for v in ob['box'])); boxes[f0] = list(map(float, ob['box']))
            for f in range(f0 + 1, n):
                okb, b = tr.update(imgs[f]); boxes[f] = list(map(float, b)) if okb else None
            objects[ob['name']] = boxes
    hand_owner = []  # per frame: list of 'left'/'right' (actor's own side, by nearest pose wrist)
    for f in range(n if hands else 0):
        own = []
        for h in hand_frames[f]:
            w0 = np.array(h['points'][0][:2]) * [W, H]
            dl, dr = (np.linalg.norm(w0 - px[f, j]) if det[f] else np.inf for j in (15, 16))
            own.append('left' if dl <= dr else 'right'); h['actor_side'] = own[-1]
        hand_owner.append(own)
    contact = {}
    for name, boxes in objects.items():
        for side in ('left', 'right'):
            c = np.zeros(n, bool)
            for f in range(n):
                b = boxes[f]
                if b is None or not hands: continue
                x, y, w, h = b; x -= 0.05 * w; y -= 0.05 * h; w *= 1.1; h *= 1.1
                for hd in hand_frames[f]:
                    if hd['actor_side'] != side: continue
                    inside = sum(1 for p in hd['points'] if x <= p[0] * W <= x + w and y <= p[1] * H <= y + h)
                    c[f] |= inside >= 3
            contact[(name, side)] = c

    # ---- skeleton video
    out_mp4 = os.path.join(a.outdir, 'tracked-skeleton.mp4')
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', f'{fps}',
                           '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', out_mp4], stdin=subprocess.PIPE)
    lw = max(2, round(H / 240))
    for f in range(n):
        im = imgs[f].copy()
        if det[f]:
            for x0, y0 in [(px[f, j, 0], px[f, j, 1]) for j in range(33)]:
                cv2.circle(im, (int(x0), int(y0)), lw, (0, 0, 255), -1)
        for s, e in EDGES:
            if np.isfinite(S[f, s]).all() and np.isfinite(S[f, e]).all():
                col = (60, 220, 60) if (ok[f, s] and ok[f, e]) else (160, 160, 160)
                cv2.line(im, tuple(S[f, s].astype(int)), tuple(S[f, e].astype(int)), col, lw, cv2.LINE_AA)
        for side, col in (('left', (255, 200, 0)), ('right', (0, 200, 255))):
            if contacts[side]['_mask'][f]:
                j = 31 if side == 'left' else 32
                cv2.circle(im, tuple(S[f, j].astype(int)), lw * 4, col, lw)
        if hands:
            for h in hand_frames[f]:
                pts = [(int(p[0] * W), int(p[1] * H)) for p in h['points']]
                for s, e in HAND_EDGES: cv2.line(im, pts[s], pts[e], (255, 0, 255), 1, cv2.LINE_AA)
        for k, (name, boxes) in enumerate(objects.items()):
            if boxes[f] is None: continue
            x, y, w, h = map(int, boxes[f]); touch = any(contact[(name, s)][f] for s in ('left', 'right'))
            cv2.rectangle(im, (x, y), (x + w, y + h), (0, 0, 255) if touch else (255, 255, 0), lw)
            cv2.putText(im, name + (' PEGANG' if touch else ''), (x, y - 4), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 255, 0), 1, cv2.LINE_AA)
        txt = f'{f:4d}  {ts[f] / 1000:6.2f}s  ' + ('pose ok' if det[f] else 'NO POSE') + f'  miss {int((~ok[f]).sum())}/33'
        cv2.putText(im, txt, (8, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 0, 0), 3, cv2.LINE_AA)
        cv2.putText(im, txt, (8, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 1, cv2.LINE_AA)
        ff.stdin.write(im.tobytes())
    ff.stdin.close(); ff.wait()

    # ---- JSON + CSV
    r5 = lambda v: None if v is None or not np.isfinite(v) else round(float(v), 5)
    frames = []
    for f in range(n):
        frames.append({'i': f, 't_ms': ts[f], 'detected': bool(det[f]),
                       'image': raw[f] and [[round(x, 5) for x in p] for p in raw[f]],
                       'world': world[f] and [[round(x, 5) for x in p] for p in world[f]],
                       'smooth': [[r5(S[f, j, 0] / W), r5(S[f, j, 1] / H)] for j in range(33)],
                       'ok': [bool(x) for x in ok[f]], 'state': [str(x) for x in state[f]],
                       **({'objects': {k: v[f] for k, v in objects.items()}} if objects else {}),
                       **({'contact': {f'{k[0]}:{k[1]}': bool(v[f]) for k, v in contact.items()}} if contact else {}),
                       **({'hands': hand_frames[f]} if hands else {})})
    json.dump({'source': os.path.basename(a.video), 'fps': fps, 'width': W, 'height': H, 'model': os.path.basename(a.model),
               'names': NAMES, 'coords': 'x,y 0..1 of picture, y down; world in metres about the hips', 'frames': frames},
              open(os.path.join(a.outdir, 'landmarks.json'), 'w'))
    with open(os.path.join(a.outdir, 'landmarks.csv'), 'w') as fh:
        fh.write('frame,t_ms,detected,id,name,x,y,z,visibility,presence,state,x_smooth,y_smooth,world_x,world_y,world_z\n')
        for f in range(n):
            for j in range(33):
                p = raw[f][j] if raw[f] else [None] * 5; w = world[f][j] if world[f] else [None] * 3
                vals = [f, ts[f], int(det[f]), j, NAMES[j], *[r5(x) for x in p], state[f, j],
                        r5(S[f, j, 0] / W), r5(S[f, j, 1] / H), *[r5(x) for x in w]]
                fh.write(','.join('' if x is None else str(x) for x in vals) + '\n')

    # ---- report
    dts = np.diff(ts)
    worst = lambda arr: [{'id': int(j), 'name': NAMES[j], 'px': round(float(arr[j]), 2)} for j in np.argsort(-np.nan_to_num(arr))[:5]]
    body = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32]
    rep = {
        'video': os.path.basename(a.video), 'frames': n, 'fps_video': round(fps, 3), 'size': [W, H], 'model': os.path.basename(a.model),
        'cpu': {'threads': os.cpu_count(), 'pose_ms_per_frame_mean': round(1000 * float(np.mean(t_pose)), 1),
                'pose_ms_per_frame_p95': round(1000 * float(np.percentile(t_pose, 95)), 1),
                'pose_fps': round(1 / float(np.mean(t_pose)), 1),
                **({'hand_ms_per_frame_mean': round(1000 * float(np.mean(t_hand)), 1)} if hands else {}),
                'decode_and_track_fps': round(n / t_all, 1)},
        'timestamps': {'first_ms': ts[0], 'last_ms': ts[-1], 'dt_mean_ms': round(float(dts.mean()), 3),
                       'dt_min_ms': int(dts.min()), 'dt_max_ms': int(dts.max()), 'non_increasing': int((dts <= 0).sum()),
                       'dt_off_by_more_than_2ms': int((np.abs(dts - 1000 / fps) > 2).sum())},
        'missing': {'frames_without_pose': int((~det).sum()), 'frames_without_pose_pct': round(100 * float((~det).mean()), 2),
                    'body_points_missing_pct': round(100 * float((~ok[:, body]).mean()), 2),
                    'body_points_estimated_pct': round(100 * float((state[:, body] == 'estimated').mean()), 2),
                    'body_points_still_missing_after_fill_pct': round(100 * float(still[:, body].mean()), 2),
                    'per_landmark_missing_pct': {NAMES[j]: round(100 * float((~ok[:, j]).mean()), 1) for j in range(33)}},
        'body_height_px': round(height, 1), 'body_height_from': height_from,
        'jitter': {'method': 'RMS of the track minus a 0.3 s local cubic fit, body points, px',
                   'raw_body_px_median': round(float(np.nanmedian(jit_raw[body])), 2),
                   'smooth_body_px_median': round(float(np.nanmedian(jit_s[body])), 2),
                   'raw_body_pct_of_height': round(100 * float(np.nanmedian(jit_raw[body])) / height, 3),
                   'smooth_body_pct_of_height': round(100 * float(np.nanmedian(jit_s[body])) / height, 3),
                   'worst_raw': worst(jit_raw), 'worst_smooth': worst(jit_s),
                   'accel_p99_px_per_frame2_raw_median': round(float(np.nanmedian(acc_raw[body])), 2),
                   'accel_p99_px_per_frame2_smooth_median': round(float(np.nanmedian(acc_s[body])), 2),
                   'fast_motion_kept_pct': round(100 * float(np.nanmedian(speed_kept[body])), 1),
                   'fast_motion_kept_note': 'p99 frame-to-frame speed after smoothing / before; near 100 means fast moves survive'},
        'foot_contacts': {k: ({kk: vv for kk, vv in v.items() if kk != '_mask'} if isinstance(v, dict) else v) for k, v in contacts.items()},
        'left_right_swaps_fixed': swaps,
        'smoothing': {'filter': 'One Euro, forward+backward (zero lag)', 'min_cutoff_hz': a.min_cutoff, 'beta': a.beta, 'gap_fill_max_s': 0.5},
    }
    if objects:
        rep['objects'] = {k: {'tracked_frames': int(sum(b is not None for b in v)), 'first_frame': next(i for i, b in enumerate(v) if b is not None)} for k, v in objects.items()}
        rep['hand_object_contact'] = {f'{k[0]}:{k[1]}': {'frames': int(v.sum()), 'first_s': round(ts[int(np.argmax(v))] / 1000, 3) if v.any() else None,
                                      'last_s': round(ts[n - 1 - int(np.argmax(v[::-1]))] / 1000, 3) if v.any() else None} for k, v in contact.items()}
        rep['hand_object_contact_note'] = '2D estimate (hand points inside the object box); no ground truth, no depth'
    if hands:
        hf = np.array([len(h) for h in hand_frames])
        rep['hands'] = {'frames_with_0': int((hf == 0).sum()), 'frames_with_1': int((hf == 1).sum()), 'frames_with_2': int((hf >= 2).sum())}
    json.dump(_clean(rep), open(os.path.join(a.outdir, 'tracking-report.json'), 'w'), indent=1)
    print(json.dumps({k: rep[k] for k in ('frames', 'cpu', 'timestamps', 'missing', 'jitter')}, indent=1)[:2500])


if __name__ == '__main__':
    main()
