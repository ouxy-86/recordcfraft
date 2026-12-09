# Analisis Kebutuhan Website — recordcfraft

**Sumber:** `product_requirements_document_recordcfraft.md` v1.0.0
**Tujuan dokumen:** menerjemahkan PRD menjadi daftar kebutuhan yang bisa dikerjakan, menandai celah, dan menetapkan ruang lingkup rilis pertama.
**Status:** hasil analisis, bukan kontrak baru. Setiap keputusan yang diusulkan ditandai **[Usulan]**.

---

## 1. Ringkasan Produk

recordcfraft adalah aplikasi web AI Notetaker. Satu file audio meeting masuk, empat artefak keluar:

| Artefak | Bentuk data | Kebutuhan interaksi utama |
|---|---|---|
| Transcript | Array `{speaker, start, end, text}` | Cari kata kunci, klik timestamp untuk seek audio |
| Executive Summary | `{overview, key_points[], decisions[]}` | Salin sebagai Markdown |
| Mind Map | Pohon `root → children` | Zoom, pan, collapse/expand node |
| Action Items | Baris tabel relasional | Toggle checkbox, tampil assignee & due date |

Nilai produk ada pada **waktu tunggu yang pendek dan hasil yang langsung bisa dipakai ulang** (salin, centang, lompat ke audio). Semua keputusan UI harus mendukung dua hal itu.

---

## 2. Aktor & Kebutuhan Pengguna

Hanya ada satu peran: **End User** dengan workspace pribadi.

| Kebutuhan pengguna | Wujud di produk |
|---|---|
| Masuk cepat tanpa password | Magic link / OTP 6 digit |
| Unggah rekaman tanpa berpikir | Dropzone di halaman utama, bukan di balik menu |
| Tahu proses tidak macet | Stepper status + polling/Realtime |
| Menemukan catatan lama | Sidebar riwayat, urut terbaru |
| Mengambil inti rapat dalam 30 detik | Tab Summary sebagai tab default |
| Mengubah hasil jadi tugas | Checklist Action Items yang tersimpan |
| Mendengar ulang bagian tertentu | Mini player + timestamp yang bisa diklik |

Kebutuhan yang **tidak** ada di PRD dan tidak perlu dibangun sekarang: kolaborasi, berbagi link publik, komentar, pencarian lintas catatan, ekspor PDF/DOCX, integrasi kalender. Jangan ditambahkan tanpa permintaan baru.

---

## 3. Peta Halaman & Alur

```
/login                     (email) → /login/verify (OTP) → /dashboard
/dashboard                 State A: Empty + Dropzone
/dashboard/notes/[id]      State B: Processing (status != completed)
/dashboard/notes/[id]      State C: Workspace (status == completed, 4 tab)
```

### Alur kritis 1 — Login pertama kali
1. Masuk email → sistem kirim magic link + OTP.
2. Verifikasi → record `users` dibuat otomatis bila email baru → redirect `/dashboard`.
3. Middleware menjaga `/dashboard/*`; tanpa sesi → `/login`.

**Titik gagal yang wajib ditangani:** email tidak terkirim, OTP kedaluwarsa, OTP salah, link dibuka di browser lain, sesi habis saat sedang menulis. PRD belum menyebut satu pun dari ini.

### Alur kritis 2 — Unggah sampai selesai
```
pilih file → validasi (tipe, ≤50MB) → upload ke Storage
→ POST /api/notes/upload → status uploading
→ transcribing → analyzing → completed
                            ↘ failed → tombol Retry
```
Frontend harus berpindah tampilan **berdasarkan `status`**, bukan berdasarkan aksi pengguna. Satu sumber kebenaran: kolom `notes.status`.

### Alur kritis 3 — Pemakaian harian
Buka sidebar → pilih note → baca Summary → cek Action Items → centang satu item → (opsional) buka Transcript dan lompat ke audio.

---

## 4. Kebutuhan Fungsional (dengan prioritas)

Legenda: **M** = wajib untuk rilis pertama, **S** = sebaiknya, **C** = bisa nanti.

### 4.1 Autentikasi — M
- FR-A1 Kirim magic link dan/atau OTP 6 digit ke email. **M**
- FR-A2 Verifikasi OTP, batas percobaan dan masa berlaku. **M**
- FR-A3 Auto-provision user baru tanpa langkah register. **M**
- FR-A4 Middleware proteksi `/dashboard/*`. **M**
- FR-A5 Logout dari footer sidebar. **M**
- FR-A6 Tampilkan email user yang sedang login. **M**
- FR-A7 Auto-refresh token lewat HTTP-only cookie. **M**
- FR-A8 Rate limit pengiriman OTP (mis. 5/menit per email). **S** ← tidak ada di PRD, tapi ini celah penyalahgunaan biaya email.

### 4.2 Unggah & Pipeline — M
- FR-U1 Validasi tipe file (`.mp3 .wav .m4a .webm .ogg`) di klien **dan** server. Tipe dicek dari MIME/isi, bukan hanya ekstensi.
- FR-U2 Validasi ukuran ≤50MB di klien dan server.
- FR-U3 Direct-to-storage upload ke `audio-uploads/{user_id}/{note_id}.{ext}`; API hanya menerima metadata. Ini mencegah file besar melewati batas body request.
- FR-U4 Judul default = nama file tanpa ekstensi.
- FR-U5 Mesin status: `uploading → transcribing → analyzing → completed | failed`.
- FR-U6 Simpan `error_message` dan sediakan `POST /retry`.
- FR-U7 Gagal di satu tahap tidak boleh menghapus data tahap sebelumnya (transcript disimpan → retry mulai dari analyzing).
- FR-U8 Transkrip <10 kata → `failed` sebelum memanggil LLM, pesan sesuai PRD §6.1.
- FR-U9 Validasi keluaran LLM dengan Zod; 1x retry otomatis sebelum `failed`.
- FR-U10 Progress real-time: polling 3 detik atau Realtime. **Pilih polling** untuk rilis pertama (lebih sederhana, cukup untuk 3 tahap). **[Usulan]**

### 4.3 Workspace Catatan — M
- FR-W1 Judul bisa diedit inline, auto-save saat blur/Enter, kembalikan nilai lama bila gagal.
- FR-W2 Metadata: tanggal dibuat dan durasi audio.
- FR-W3 Audio player sticky: play/pause, scrubber, kecepatan 1x / 1.25x / 1.5x / 2x.
- FR-W4 Hapus note + file audio di storage, dengan modal konfirmasi.
- FR-W5 Empat tab; Summary aktif secara default.
- FR-W6 Badge jumlah action item belum selesai di tab Action Items.

### 4.4 Tab Summary — M
- FR-S1 Overview, Key Points, Decisions dalam lebar 760px terpusat.
- FR-S2 Sembunyikan bagian Decisions jika array kosong.
- FR-S3 Tombol Copy Summary → Markdown ke clipboard, dengan umpan balik "tersalin".

### 4.5 Tab Transcript — M
- FR-T1 Pencarian kata kunci di dalam transkrip, sorot hasil, tampilkan jumlah hasil.
- FR-T2 Badge speaker dengan warna stabil per pembicara (warna di-hash dari nama speaker, bukan urutan kemunculan, agar tidak berubah saat filter aktif).
- FR-T3 Timestamp `mm:ss` yang bisa diklik → seek player ke detik itu dan putar.
- FR-T4 Baris yang sedang diputar ditandai (highlight aktif) — turunan dari FR-W3. **S**

### 4.6 Tab Mind Map — M
- FR-M1 Kanvas tinggi ≥500px dengan layout pohon kiri→kanan.
- FR-M2 Zoom in, zoom out, fit to screen.
- FR-M3 Drag dan pan.
- FR-M4 Collapse/expand node cabang.
- FR-M5 Data pohon dari LLM harus **dinormalisasi** ke `{nodes, edges}` datar sebelum masuk React Flow (lihat §9.1).
- FR-M6 Empty state bila `mind_map` null/kosong.

### 4.7 Tab Action Items — M
- FR-I1 Progress bar rasio selesai (`2 of 5 completed`).
- FR-I2 Checkbox memperbarui DB secara optimistic; rollback bila gagal.
- FR-I3 Teks coret + opacity turun saat selesai.
- FR-I4 Badge Assignee dan Due Date bila ada.
- FR-I5 Empty state sesuai teks PRD.
- FR-I6 Urutan stabil memakai kolom `position`.

---

## 5. Kebutuhan Data

Skema PRD dipakai apa adanya. Tambahan yang dibutuhkan agar aman:

| Kebutuhan | Alasan |
|---|---|
| RLS `notes` dan `action_items` berdasarkan `user_id` (via join ke `notes`) | PRD menyebut RLS tapi tidak menulis policy-nya |
| Trigger `updated_at` | Kolom ada, mekanisme tidak ada |
| Policy Storage per folder `{user_id}` | Mencegah unduhan audio user lain |
| Index `notes(user_id, created_at DESC)` | Sidebar selalu query ini |
| Index `action_items(note_id, position)` | Render checklist |
| `due_date` tetap `TEXT` | Sesuai PRD; format bebas dari LLM. Jangan diparse sebagai tanggal absolut. |

Catatan: `notes.user_id` wajib diisi dari sesi server, **tidak pernah** dari body request.

---

## 6. Kebutuhan API

| Endpoint | Kebutuhan tambahan dari PRD |
|---|---|
| `POST /api/notes/upload` | Idempoten per `note_id`; tolak bila tipe/ukuran tidak sah di server |
| `GET /api/notes` | Paginasi (mis. 50) — daftar akan tumbuh tanpa batas |
| `GET /api/notes/[id]` | Kembalikan 404 (bukan 403) untuk note milik user lain |
| `PATCH /api/notes/[id]` | Hanya `title`; batas panjang & trim |
| `DELETE /api/notes/[id]` | Hapus baris dulu, file storage setelahnya, toleran bila file hilang |
| `POST /api/notes/[id]/retry` | Tolak bila status bukan `failed` (cegah job ganda) |
| `PATCH /api/action-items/[id]` | Verifikasi item milik user lewat `note_id` |

Tambahan yang dibutuhkan tapi belum ada di PRD: `GET /api/me` (email untuk footer sidebar) dan `POST /api/auth/logout`.

---

## 7. Kebutuhan Non-Fungsional

- **NFR-1 Kinerja:** dashboard tampil <2 detik; note selesai <1,5 detik. Transcript panjang (1 jam rapat ≈ 8.000 kata) harus tetap responsif — pertimbangkan virtualisasi daftar bila >300 blok.
- **NFR-2 Ketahanan:** semua panggilan AI punya timeout dan error yang bisa dipulihkan lewat Retry.
- **NFR-3 Keamanan:** isolasi data per user di DB dan Storage; audio diakses lewat URL bertanda tangan (signed URL), bukan URL publik permanen.
- **NFR-4 Aksesibilitas:** tab bisa dioperasikan keyboard, checkbox punya label, kontras ≥4.5:1, fokus terlihat.
- **NFR-5 Responsif:** desktop ≥1024px dua kolom; di bawah itu sidebar menjadi drawer.
- **NFR-6 Biaya:** satu file 50MB memakai satu panggilan STT + satu panggilan LLM. Retry berulang adalah pengeluaran nyata → batasi jumlah retry per note.
- **NFR-7 Tema:** light default, dark opsional. Token warna dari PRD §5.1 dipakai sebagai CSS variable, bukan nilai hardcode tersebar.

---

## 8. Kebutuhan UI/UX

**Design token (dari PRD):**

| Token | Light | Dark |
|---|---|---|
| bg-primary | `#FFFFFF` | `#09090B` |
| bg-secondary | `#F8FAFC` | `#121215` |
| border | `#E2E8F0` | `#27272A` |
| accent | `#2563EB` | sama |
| processing | `#F59E0B` | sama |
| completed | `#10B981` | sama |
| failed | `#EF4444` | sama |

Tipografi: Inter/Plus Jakarta Sans untuk UI; JetBrains Mono untuk timestamp dan metadata (tabular numbers agar timestamp tidak bergeser lebarnya).

**Inventaris komponen yang perlu dibuat:**

- Shell: `AppShell`, `Sidebar` (header/body/footer), `MobileDrawer`
- Navigasi: `NoteListItem`, `StatusBadge`, `TabBar`
- Unggah: `Dropzone`, `FileConstraintHint`, `UploadProgress`
- Proses: `Stepper`, `ProcessingPulse`, `FailedPanel`
- Header catatan: `EditableTitle`, `NoteMeta`, `AudioPlayer`, `OverflowMenu`, `ConfirmDialog`
- Summary: `OverviewCard`, `KeyPointsList`, `DecisionsCallout`, `CopyButton`
- Transcript: `SearchField`, `SpeakerBadge`, `TimestampButton`, `TranscriptBlock`
- Mind Map: `MindMapCanvas`, `ZoomControls`, `NodeCard`
- Action Items: `CompletionBar`, `ActionItemRow`, `MetaPill`, `EmptyState`

**Aturan desain yang mengikat:**
1. Satu aksen biru saja; warna status hanya untuk status.
2. Summary adalah halaman baca, bukan dashboard — tanpa kotak-kotak dekoratif.
3. State B (Processing) harus terasa hidup tapi tenang: satu animasi pulse, bukan banyak spinner.
4. Setiap tombol destruktif lewat modal konfirmasi.
5. Semua empty state menuliskan langkah berikutnya, bukan hanya "tidak ada data".

---

## 9. Celah & Ketidakkonsistenan PRD (perlu keputusan)

### 9.1 Bentuk `mind_map` tidak konsisten — **penting**
PRD §3 menyimpan `mind_map` sebagai `{nodes[], edges[]}`, tetapi §4.3 meminta LLM mengembalikan pohon bersarang `{root: {children[]}}`. Keduanya bukan bentuk yang sama.

**[Usulan]** Simpan hasil LLM apa adanya (pohon bersarang, lebih ringkas dan cocok untuk collapse/expand), lalu ubah ke `nodes/edges` datar di klien untuk React Flow. Jangan meminta LLM mengeluarkan edges — edges selalu bisa dihitung dari `parentId`.

### 9.2 Diarisasi suara tidak didukung Whisper — **penting**
`whisper-1` tidak memberi label pembicara. Transcript butuh `speaker`. Tanpa diarisasi, fitur FR-T2 tidak bisa dipenuhi.

**[Usulan]** Pakai Deepgram Nova-2 (sudah disebut PRD sebagai alternatif) atau Whisper + langkah diarisasi terpisah. Pilihan STT harus ditetapkan **sebelum** UI transcript dibangun, karena bentuk keluaran `speaker` bergantung padanya.

### 9.3 Background job pada Next.js perlu wadah
`transcribing` dan `analyzing` bisa berjalan puluhan detik sampai beberapa menit. Route handler serverless punya batas waktu eksekusi. PRD menyebut "background job" tanpa menyebut mekanismenya.

**[Usulan]** Tetapkan satu mekanisme sebelum implementasi: queue (mis. Supabase Edge Function + queue, atau route terpisah yang dipanggil ulang per tahap dengan `note_id`), sehingga setiap langkah pendek dan bisa diulang. Jangan menjalankan seluruh pipeline dalam satu request unggah.

### 9.4 Retry belum punya titik masuk
PRD tidak menjelaskan dari tahap mana proses diulang, dan apa yang terjadi bila transkrip sudah ada. **[Usulan]** Reuse transcript bila ada; mulai ulang dari `analyzing`.

### 9.5 Model AI ditulis dengan nama versi lama
`gpt-4o` / `claude-3-5-sonnet` di PRD sudah bukan model terbaru. Nama model harus dikonfirmasi saat implementasi dan disimpan di konfigurasi, bukan ditulis di dalam kode.

### 9.6 Belum ada keputusan tentang durasi audio
Kolom `duration_seconds` ada, tetapi tidak ada yang mengisinya. **[Usulan]** Ambil dari metadata STT (bukan dari elemen `<audio>` di klien), karena file di klien belum tentu sudah termuat.

### 9.7 Tidak ada batas panjang audio
Batas 50MB tidak membatasi durasi. File 50MB bisa berupa rapat 3 jam, yang membuat transkrip sangat panjang dan biaya LLM melonjak. **[Usulan]** Tetapkan batas durasi (mis. 2 jam) atau strategi potong transkrip sebelum dikirim ke LLM.

### 9.8 Teks antarmuka bercampur bahasa
PRD memakai label Inggris ("Drag & drop audio meeting di sini", "Copy Summary", "Retry") dan kalimat Indonesia. Ini akan terlihat tidak konsisten.

**[Usulan]** Satu bahasa untuk seluruh UI. Karena dokumen dan pengguna berbahasa Indonesia, pakai bahasa Indonesia untuk label dan pesan, dan simpan semua string di satu berkas agar mudah diganti.

---

## 10. Ruang Lingkup Rilis Pertama (MVP)

**Masuk:** login OTP, dashboard + sidebar, unggah + validasi, pipeline 3 tahap dengan polling, workspace 4 tab, edit judul, hapus, retry, toggle action item, tema light.

**Keluar (ditunda):** dark mode, Realtime (ganti polling), pencarian lintas catatan, ekspor, berbagi, kolaborasi, drag urutan action item, virtualisasi transcript (kecuali terbukti lambat).

Alasan: setiap butir yang keluar menambah permukaan uji tanpa menambah kemampuan inti produk.

---

## 11. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| STT tanpa diarisasi | Fitur transcript inti gagal | Tetapkan penyedia diarisasi di awal (§9.2) |
| Job AI melebihi batas waktu | Note tertahan di `transcribing` | Pipeline bertahap + status per tahap (§9.3) |
| Keluaran LLM tidak valid | Data rusak | Zod + 1x retry + tandai `failed` |
| Audio tidak bisa diputar (signed URL kedaluwarsa) | Timestamp tidak berfungsi | Segarkan URL saat player error |
| Biaya AI membengkak dari retry | Kerugian | Batas retry per note, batas durasi |
| Data bocor antar user | Risiko serius | RLS + policy Storage + cek sesi server |

---

## 12. Pertanyaan Terbuka

1. Penyedia STT final: Deepgram (diarisasi langsung) atau Whisper + diarisasi terpisah?
2. Mekanisme background job: queue, cron, atau pemanggilan per tahap?
3. Bahasa UI final: Indonesia, Inggris, atau keduanya?
4. Batas durasi audio selain batas 50MB?
5. Apakah note `failed` boleh dihapus tanpa retry?
6. Apakah dark mode masuk rilis pertama?

---

## 13. Kriteria Selesai (definisi "jadi")

1. User baru bisa login lewat OTP dan mendarat di `/dashboard`.
2. Unggah file 30 menit menghasilkan transkrip berspeaker, summary, mind map, dan action items tanpa intervensi.
3. Setiap timestamp di transcript memindahkan posisi audio ke detik yang benar.
4. Mind map bisa di-zoom, di-pan, dan node-nya bisa dilipat.
5. Checkbox action item tetap tersimpan setelah halaman dimuat ulang.
6. Note yang gagal menampilkan pesan jelas dan bisa lanjut lewat Retry.
7. User A tidak bisa membaca note, transcript, atau audio milik user B.
8. Tampilan desktop 1280px dan mobile 390px sama-sama bisa dipakai tanpa scroll horizontal.
