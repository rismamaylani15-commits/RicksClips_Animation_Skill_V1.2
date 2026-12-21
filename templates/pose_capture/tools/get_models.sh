#!/bin/sh
# MediaPipe models (Apache-2.0, Google)
mkdir -p models
for m in pose_landmarker_full pose_landmarker_heavy; do
  curl -L -o models/$m.task https://storage.googleapis.com/mediapipe-models/pose_landmarker/$m/float16/latest/$m.task
done
curl -L -o models/hand_landmarker.task https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task
