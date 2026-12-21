# Lompat dan mendarat

Status: **sebagian**. Badan atas terlacak baik. Kaki hanya terlihat di 34 % bingkai, jadi fase melayang dan mendarat hanya perkiraan, dan kaki tokoh Rigby2D tidak digerakkan (retarget lompat gagal).

## Video
- Berkas: 7674511-uhd_4096_2160_25fps.mp4 (isinya 2732x1440) (1280x674 setelah diperkecil, 25.0 fps, 401 bingkai)
- Sumber: diunggah Risma 2026-12-21; nama berkas mirip unduhan Pexels (dugaan dari nama saja)
- Lisensi: belum dipastikan
- Isi: perempuan box jump di gym, kamera rendah dan bergerak, kaki sering keluar bingkai

## Pelacakan (MediaPipe Pose heavy + Hand Landmarker, CPU 4 inti)
- Deteksi berhasil: 100.0 % bingkai
- Titik teramati per bagian: kepala 93.5 %, lengan 83.4 %, badan 99.6 %, kaki 47.6 %
- Tidak teramati (dibiarkan kosong, tidak dikarang): {'head': 2.7, 'arms': 14.7, 'torso': 0.0, 'legs': 51.6}
- Visibilitas rata-rata: {'head': 0.989, 'arms': 0.81, 'torso': 0.998, 'legs': 0.549}
- Getar titik tubuh: mentah 0.448 % tinggi badan -> halus 0.222 %
- Gerak cepat yang tersisa setelah dihaluskan: 100.9 %
- Getar sudut sendi (derajat RMS): {'knee_l': 2.72, 'knee_r': 4.85, 'hip_l': 5.56, 'hip_r': 2.69, 'elbow_l': 3.83, 'elbow_r': 2.47, 'shoulder_l': 3.67, 'shoulder_r': 2.17, 'spine_tilt': 0.2, 'shoulder_yaw': 3.22, 'hip_yaw': 1.1}
- Kecepatan CPU: pose 15.0 fps (66.5 ms per bingkai), tangan 27.3 ms, total 10.2 fps
- Timestamp: {'first_ms': 0, 'last_ms': 16000, 'dt_mean_ms': 40.0, 'dt_min_ms': 40, 'dt_max_ms': 40, 'non_increasing': 0, 'dt_off_by_more_than_2ms': 0}
- Tukar kiri-kanan diperbaiki: {'legs': 0, 'arms': 11}
- Tangan terdeteksi: {'frames_with_0': 197, 'frames_with_1': 145, 'frames_with_2': 59}

## Ukuran khusus gerakan
```json
{
 "method": "camera motion taken out with background optical flow; flight = both feet seen and neither still (< 0.6 body heights/s against the background) for >= 2 frames; feet not seen = unknown, never counted as flight; landing absorption = smallest knee angle in 0.6 s after landing",
 "camera_moves_px_per_s_median": 38.8,
 "feet_seen_pct": 33.7,
 "background_flow_ok_pct": 100.0,
 "contact_pct": {
  "l": 16.0,
  "r": 15.0
 },
 "jumps": [
  {
   "takeoff_s": 0.88,
   "landing_s": 1.08,
   "flight_s": 0.2,
   "crouch_knee_min_deg": 55.0,
   "hip_rise_body_heights": 0.286,
   "landing_knee_min_deg": 31.1
  },
  {
   "takeoff_s": 2.24,
   "landing_s": 2.56,
   "flight_s": 0.32,
   "crouch_knee_min_deg": 31.1,
   "hip_rise_body_heights": 0.402,
   "landing_knee_min_deg": 89.6
  },
  {
   "takeoff_s": 5.68,
   "landing_s": 5.84,
   "flight_s": 0.16,
   "crouch_knee_min_deg": 43.2,
   "hip_rise_body_heights": 0.328,
   "landing_knee_min_deg": 29.9
  },
  {
   "takeoff_s": 7.08,
   "landing_s": 7.56,
   "flight_s": 0.48,
   "crouch_knee_min_deg": 30.8,
   "hip_rise_body_heights": 0.492,
   "landing_knee_min_deg": 118.0
  },
  {
   "takeoff_s": 10.88,
   "landing_s": 11.0,
   "flight_s": 0.12,
   "crouch_knee_min_deg": 39.5,
   "hip_rise_body_heights": 0.278,
   "landing_knee_min_deg": 31.5
  },
  {
   "takeoff_s": 11.36,
   "landing_s": 12.2,
   "flight_s": 0.84,
   "crouch_knee_min_deg": 32.3,
   "hip_rise_body_heights": 0.48,
   "landing_knee_min_deg": 119.1
  },
  {
   "takeoff_s": 12.44,
   "landing_s": 12.92,
   "flight_s": 0.48,
   "crouch_knee_min_deg": 44.7,
   "hip_rise_body_heights": 0.497,
   "landing_knee_min_deg": 134.8
  }
 ],
 "jump_count": 7
}
```

## Rentang sudut sendi (p2-p98, derajat)
```json
{"knee_l": [36.9, 167.4], "knee_r": [31.1, 158.1], "hip_l": [39.2, 164.9], "hip_r": [34.2, 171.9], "elbow_l": [95.2, 176.3], "elbow_r": [95.6, 176.9], "shoulder_l": [9.5, 126.2], "shoulder_r": [17.3, 107.8], "spine_tilt": [3.7, 31.9], "shoulder_yaw": [-146.2, -76.3], "hip_yaw": [-135.9, -93.3]}
```

## Retarget ke Rigby2D
- Bagian tidak digerakkan karena kebanyakan tidak teramati: ['leg_l', 'leg_r']
- Tampak: side, sisi dekat kamera: r, skala rig: 1
- Diputar runtime Rigby2D: 401 bingkai, NaN 0, panjang tulang berubah 0 %
- Kaki menapak bergeser: kiri n/a: leg not driven (mostly unobserved), kanan n/a: leg not driven (mostly unobserved)
- Percepatan sendi rig (px/bingkai²): {'p50': 0.08, 'p99': 9.32, 'max': 94.73}, sentakan > 6: 135
- Sinkron waktu: selisih terbesar 0 ms

## Catatan
Gerak kamera dikoreksi dengan aliran optik latar. Sudut lutut minimum 30-45 derajat dari titik dunia MediaPipe terlihat terlalu kecil dibanding gambar; anggap kasar. Perlu klip lompat dengan kamera diam dan kaki selalu masuk bingkai.

Semua angka adalah perkiraan dari satu kamera tanpa data pembanding (ground truth), jadi bukan klaim akurasi.
