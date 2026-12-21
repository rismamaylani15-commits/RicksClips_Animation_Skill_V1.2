#!/bin/sh
# MediaPipe Pose Landmarker model (Apache-2.0, Google) for tools/video2motion.py
mkdir -p models
curl -L -o models/pose_landmarker_full.task https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task
