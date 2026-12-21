"""Writes REPORT.md in every test folder of human-motion-tests/ and RINGKASAN.md at the top.
python3 -I tools/suite_report.py human-motion-tests sources.json
sources.json: {"test": {"file": ..., "source": ..., "license": ..., "note": ...}}
A folder without landmarks.json gets tracking-report.json {"status": "belum diuji"} and says why."""
import json, os, sys

root, src = sys.argv[1], json.load(open(sys.argv[2]))
TESTS = ['running', 'jump-landing', 'bending', 'bending/klip-2', 'sitting-standing', 'body-turning', 'arm-raising', 'picking-object', 'hammer-action']
NAMA = {'running': 'Lari', 'jump-landing': 'Lompat dan mendarat', 'bending': 'Membungkuk', 'bending/klip-2': 'Membungkuk (klip 2)',
        'sitting-standing': 'Duduk dan berdiri', 'body-turning': 'Memutar badan', 'arm-raising': 'Mengangkat tangan',
        'picking-object': 'Mengambil benda', 'hammer-action': 'Memakai palu'}
rows = []
for tname in TESTS:
    d = os.path.join(root, tname); os.makedirs(d, exist_ok=True)
    s = src.get(tname, {})
    if not os.path.exists(os.path.join(d, 'landmarks.json')):
        why = s.get('note', 'Belum ada video manusia asli dengan lisensi yang jelas untuk gerakan ini.')
        json.dump({'test': tname, 'status': 'belum diuji', 'reason': why}, open(os.path.join(d, 'tracking-report.json'), 'w'), indent=1)
        open(os.path.join(d, 'REPORT.md'), 'w').write(f'# {NAMA[tname]}\n\n**Status: belum diuji.** {why}\n')
        rows.append(f'| {NAMA[tname]} | belum diuji | - | - | - | - | - |'); continue
    r = json.load(open(os.path.join(d, 'tracking-report.json'))); m = r.get('motion', {})
    q = json.load(open(os.path.join(d, 'rigby2d-qc.json'))) if os.path.exists(os.path.join(d, 'rigby2d-qc.json')) else None
    ob = m.get('observed_pct_by_region', {})
    lines = [f'# {NAMA[tname]}', '',
             f'Status: **{s.get("status", "diuji")}**. {s.get("verdict", "")}', '',
             '## Video', f'- Berkas: {s.get("file", "?")} ({r["size"][0]}x{r["size"][1]} setelah diperkecil, {r["fps_video"]} fps, {r["frames"]} bingkai)',
             f'- Sumber: {s.get("source", "?")}', f'- Lisensi: {s.get("license", "?")}', f'- Isi: {s.get("content", "?")}', '',
             '## Pelacakan (MediaPipe Pose heavy + Hand Landmarker, CPU 4 inti)',
             f'- Deteksi berhasil: {m.get("detection_success_pct")} % bingkai',
             f'- Titik teramati per bagian: kepala {ob.get("head")} %, lengan {ob.get("arms")} %, badan {ob.get("torso")} %, kaki {ob.get("legs")} %',
             f'- Tidak teramati (dibiarkan kosong, tidak dikarang): {m.get("unobserved_pct_by_region")}',
             f'- Visibilitas rata-rata: {m.get("mean_visibility_by_region")}',
             f'- Getar titik tubuh: mentah {r["jitter"]["raw_body_pct_of_height"]} % tinggi badan -> halus {r["jitter"]["smooth_body_pct_of_height"]} %',
             f'- Gerak cepat yang tersisa setelah dihaluskan: {r["jitter"]["fast_motion_kept_pct"]} %',
             f'- Getar sudut sendi (derajat RMS): {m.get("angle_jitter_deg_rms")}',
             f'- Kecepatan CPU: pose {r["cpu"]["pose_fps"]} fps ({r["cpu"]["pose_ms_per_frame_mean"]} ms per bingkai), tangan {r["cpu"].get("hand_ms_per_frame_mean")} ms, total {r["cpu"]["decode_and_track_fps"]} fps',
             f'- Timestamp: {r["timestamps"]}',
             f'- Tukar kiri-kanan diperbaiki: {r["left_right_swaps_fixed"]}', f'- Tangan terdeteksi: {r.get("hands")}', '',
             '## Ukuran khusus gerakan', '```json', json.dumps(m.get(tname.split('/')[0], {}), indent=1, ensure_ascii=False), '```', '',
             '## Rentang sudut sendi (p2-p98, derajat)', '```json', json.dumps(m.get('angle_range_deg_p2_p98'), ensure_ascii=False), '```', '']
    if q:
        sl = q['foot_slide_while_planted']
        lines += ['## Retarget ke Rigby2D', f'- Bagian tidak digerakkan karena kebanyakan tidak teramati: {q.get("not_driven_mostly_unobserved") or "tidak ada"}',
                  f'- Tampak: {q["view"]}, sisi dekat kamera: {q["near_side"]}, skala rig: {q["scale_rig_px_per_video_px"]}',
                  f'- Diputar runtime Rigby2D: {q["frames"]} bingkai, NaN {q["nan_values"]}, panjang tulang berubah {q["bone_length_change_worst_pct"]} %',
                  f'- Kaki menapak bergeser: kiri {sl["l"]}, kanan {sl["r"]}',
                  f'- Percepatan sendi rig (px/bingkai²): {q["joint_accel_rig_px_per_frame2"]}, sentakan > 6: {q["jerk_flags_over_6px_per_frame2"]}',
                  f'- Sinkron waktu: selisih terbesar {q["timestamp_vs_frame_clock_worst_ms"]} ms', '']
    lines += ['## Catatan', s.get('notes', '-'), '', 'Semua angka adalah perkiraan dari satu kamera tanpa data pembanding (ground truth), jadi bukan klaim akurasi.']
    open(os.path.join(d, 'REPORT.md'), 'w').write('\n'.join(lines) + '\n')
    rows.append(f'| {NAMA[tname]} | {s.get("status", "diuji")} | {m.get("detection_success_pct")} % | kaki {ob.get("legs")} %, lengan {ob.get("arms")} % | {r["cpu"]["pose_fps"]} | '
                f'{r["jitter"]["smooth_body_pct_of_height"]} % | {"ya" if q else "tidak"} |')
open(os.path.join(root, 'RINGKASAN.md'), 'w').write(
    '# Ringkasan uji gerak manusia\n\n| Gerakan | Status | Deteksi | Teramati | Pose fps CPU | Getar (halus) | Rigby2D |\n|---|---|---|---|---|---|---|\n'
    + '\n'.join(rows) + '\n\nRincian per gerakan ada di REPORT.md tiap folder. Angka adalah perkiraan, tanpa ground truth.\n')
print('ok')
