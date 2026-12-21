# Audit 4 repositori (21 Des 2026)

Diperiksa dari kode sumber yang di-clone hari ini. "Diuji" berarti benar-benar dijalankan di kontainer ini (Linux, CPU saja, tanpa kartu grafis).

| Repo | Versi / commit | Lisensi | Runtime dan dependensi | Diuji di sini | Keputusan |
|---|---|---|---|---|---|
| **Rigby2D** (jaisurya-dev-art/rigby2d) | 0.6.2, commit d073a78 (18 Des). Yang dipakai: fork kamu, commit 20b1f6e, tidak diubah | MIT atau Apache-2.0 | `src/core` JS murni, tanpa dependensi, jalan di Node | Ya: IK dua tulang (juga dicerminkan), fisika, mocap dari video, memutar rig Bone 2D | **Tetap dipakai.** Sudah punya IK dengan softness, fisika, campur pose + Inertia, mocap MediaPipe 33 titik, lipsync, retarget. Tidak ada alasan teknis menggantinya |
| **OpenBone** (UXCentury/open-bone) | 0.4.21, commit aa8749b (19 Des) | MIT | Monorepo TypeScript, Node 22+, pnpm. Runtime sendiri `@openbone/runtime` + renderer WebGL/Canvas/Pixi/Phaser/Three. Pelacak video = MediaPipe di peramban (butuh WebGL) | Tidak dijalankan, hanya dibaca | **Tidak digabung.** Format `.obone` dan runtime sendiri; bisa impor Spine tapi tidak ekspor, jadi rig-nya hanya bisa diputar oleh runtime-nya sendiri = runtime kedua yang bertabrakan dengan Rigby2D. Ide pembersihan gerak (penghalusan Gaussian, kunci kaki, cari loop) sudah ada padanannya di Rigby2D |
| **Bone 2D** (iamgatz/Bone-2D) | 1.7.3, commit 5be9e6b (20 Des) | MIT | Editor peramban (React 19, renderer WebGL2 sendiri) + CLI. Menulis Spine 4.3 JSON/skel. `spine-core` hanya untuk uji (lisensi Spine bukan open source, jangan ikut dikirim) | Ya: ekspor rubah demo "Kit" (25 tulang, 2 IK, 7 fisika, 4 animasi) lalu diputar Rigby2D 60 bingkai per animasi: tanpa galat | **Dipakai sebagai editor** untuk menggambar dan me-rig tokoh sendiri. Ekspor JSON, Rigby2D yang memutar. Tidak ada runtime kedua |
| **boneyard** (thomasdullien/boneyard) | commit a011ae6 (16 Jul) | Tidak ada berkas LICENSE di akar repo; `package.json` paketnya menulis MIT. Tanya pembuatnya sebelum menyalin kode | Deformasi ARAP dari 6 gambar acuan, renderer **WebGL2** saja. Validasi pose opsional dengan ML berat | Diuji tidak langsung: headless-gl di sini hanya WebGL 1.0 (dicek), jadi renderernya tidak bisa jalan di jalur CPU ini | **Tidak digabung.** Model gerak lain (menekuk gambar), runtime lain, butuh WebGL2. Ide "beberapa sudut pandang acuan" dipakai sebagai gambar tokoh multi-sudut |

Pustaka lain yang diuji sebelum dipakai:

| Pustaka | Lisensi | Hasil uji |
|---|---|---|
| three.js 0.162 + headless-gl 8.1.6 | MIT / BSD-2 | Render 720x1280 di CPU: 934 bingkai dalam 68 detik |
| @napi-rs/canvas | MIT | Menggambar tokoh tinta 2D per bingkai, tanpa peramban |
| Sculta (`sculta-3d` 0.4.7) | GPL-3.0 | Membuat meriam, bola, tong, peti, tiang, penumbuk sebagai GLB. Dipanggil sebagai program terpisah, kodenya tidak disalin ke prototipe |
| MediaPipe Pose (Python, CPU) | Apache-2.0 | Jalan setelah memasang `libegl1`. Video referensi 63,6 detik pada 10 fps: 22,8 detik |

## Yang bisa dipakai langsung vs dibangun sendiri

- **Langsung dari Rigby2D:** kerangka dan FK, IK kaki, fisika ikat kepala dan rambut, mocap video ke rig (`cleanTrack`, `footContacts`, `solveMotion`).
- **Langsung dari Bone 2D:** menggambar dan me-rig tokoh baru di editor, ekspor ke Rigby2D.
- **Dibangun sendiri (`src/motion`, `src/draw.mjs`):** penyusun adegan (jalan/lari/angkut/berbalik dengan langkah putar), kunci kaki di dek 3D, IK lengan 3D dengan arah siku tetap, jangkauan seluruh tubuh (punggung membungkuk lalu lutut menekuk), pegas gerak sekunder, wajah di bola kepala + arah pandang, interaksi tangan dengan benda, suara dari kejadian, pemeriksa otomatis.
