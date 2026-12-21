"""Video -> body points (MediaPipe Pose, 33 points) on CPU, written as JSON for Rigby2D's mocap.cleanTrack.
Usage: python3 -I tools/video2motion.py VIDEO OUT.json [--fps 30] [--model models/pose_landmarker_full.task]
Output: {fps, width, height, frames:[{t, points:[[x,y,z,visibility]*33] | null}]}, x,y in 0..1 image space (y down).
"""
import json, sys, argparse
import cv2
import mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision

ap = argparse.ArgumentParser()
ap.add_argument('video'); ap.add_argument('out')
ap.add_argument('--fps', type=float, default=30)
ap.add_argument('--model', default='models/pose_landmarker_full.task')
ap.add_argument('--start', type=float, default=0); ap.add_argument('--end', type=float, default=1e9)
a = ap.parse_args()

opts = vision.PoseLandmarkerOptions(
    base_options=mpt.BaseOptions(model_asset_path=a.model, delegate=mpt.BaseOptions.Delegate.CPU),
    running_mode=vision.RunningMode.VIDEO, num_poses=1,
    min_pose_detection_confidence=0.5, min_pose_presence_confidence=0.5, min_tracking_confidence=0.5)
cap = cv2.VideoCapture(a.video)
src_fps = cap.get(cv2.CAP_PROP_FPS) or 30
W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)); H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
frames, next_t, i = [], a.start, 0
with vision.PoseLandmarker.create_from_options(opts) as lm:
    while True:
        ok, img = cap.read()
        if not ok: break
        t = i / src_fps; i += 1
        if t + 1e-6 < next_t: continue
        if t > a.end: break
        next_t += 1 / a.fps
        res = lm.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(img, cv2.COLOR_BGR2RGB)), int(t * 1000))
        pts = None
        if res.pose_landmarks:
            pts = [[round(p.x, 5), round(p.y, 5), round(p.z, 5), round(p.visibility or 0, 3)] for p in res.pose_landmarks[0]]
        frames.append({'t': round(t, 4), 'points': pts})
json.dump({'fps': a.fps, 'width': W, 'height': H, 'source': a.video, 'frames': frames}, open(a.out, 'w'))
found = sum(1 for f in frames if f['points'])
print(f'{found}/{len(frames)} frames with a body ({100*found/max(1,len(frames)):.0f}%)')
