# Audit Project — recordcfraft

Tanggal: 9 Desember 2026. Tahap 1, tanpa perubahan kode.

---

## 1. Audit isi project

### 1.1 File yang ada

```
D:\Project-Video\web-ui-ux\
├── AGENTS.md                      (dibuat pada tahap ini — sebelumnya tidak ada)
├── ANALISIS-KEBUTUHAN.md          (analisis awal, sudah ada)
├── package.json                   (hanya 2 dependensi)
├── package-lock.json
├── skills-lock.json               (9 skill 21st.dev)
├── docs/
│   ├── PRD-recordcfraft.md                      ← sumber kebenaran
│   ├── product_requirements_document_recordcfraft.md  (duplikat PRD)
│   └── recordcfraft_freebuff_build_guide.md     ← panduan tahap
├── design-system/recordcfraft/MASTER.md
├── .agents/skills/                (24 skill)
├── .claude/skills/                (7 skill)
├── .cloud-attachments/
├── .freebuff/
└── node_modules/
```

### 1.2 Status teknis

| Aspek | Kondisi | Dampak |
|---|---|---|
| Framework | **Tidak ada.** Tidak ada `next`, `react-dom`, `typescript`, konfigurasi Tailwind | Semua fondasi harus dibuat di Tahap C |
| `package.json` | Hanya `lucide-react` dan `motion`. Tidak ada `name`, `scripts`, `devDependencies` | Harus ditulis ulang |
| `node_modules` | Berisi `react`, `framer-motion`, `motion`, `lucide-react` (sisa eksperimen animasi) | `react` hanya dependensi tak langsung; belum bisa dipakai untuk Next.js |
| Konfigurasi | Tidak ada `tsconfig.json`, `next.config`, `tailwind.config`, `components.json`, `.env`, `.env.example`, `.gitignore` project | Semua dibuat di Tahap C |
| Git | Repo berada di `D:\Project-Video` (induk), bukan di `web-ui-ux`. Banyak folder lain ikut terlacak | **Jangan** jalankan `git add .` dari induk. Commit hanya path `web-ui-ux` |
| Test / lint | Tidak ada | Disiapkan di Tahap C |
| Dokumentasi desain | `MASTER.md` sudah ada (di-tune: density 9, variance 2, motion 2) | Dipakai sebagai basis design system |

### 1.3 Duplikasi yang perlu dibereskan

- `docs/PRD-recordcfraft.md` dan `docs/product_requirements_document_recordcfraft.md` berisi PRD yang sama. **Pakai `PRD-recordcfraft.md`.** Yang satunya jangan dihapus dulu, catat saja.
- `ANALISIS-KEBUTUHAN.md` di root sebagian tumpang tindih dengan dokumen tahap ini. Pertahankan sebagai catatan awal, jangan dijadikan acuan teknis.

**Kesimpulan:** project hampir kosong. Tidak ada kode yang bisa dirusak. Urutan kerja dimulai dari fondasi, bukan dari refactor.

---

## 2. Audit skill dan MCP

### 2.1 Skill UI UX Pro Max — tersedia

- Lokasi: `.agents/skills/ui-ux-pro-max` dan `.claude/skills/ui-ux-pro-max`.
- Mesin: `scripts/search.py` (BM25 di atas CSV lokal), butuh Python. `python` berfungsi, `python3` gagal (alias Microsoft Store).
- Data: 79 style, 192 palet produk, 119 panduan UX, 74 pasangan font, 22 stack.
- Sudah diuji pada tahap ini:
  - `--domain style` → **Minimalism & Swiss Style** (cocok: dashboard, SaaS, alat profesional; risiko aksesibilitas rendah).
  - `--domain product` → Productivity Tool: **Flat Design + Micro-interactions**, sekunder Minimalism.
  - `--domain ux` → aturan search, keyboard, skip link.
  - `--stack shadcn` → pakai `Tabs` bawaan shadcn, jangan tab buatan sendiri; `TooltipProvider` di level app.
- **Catatan:** generator `--design-system` pernah mengusulkan pola landing page dan palet ungu/pink. Itu sudah ditolak dan diganti sesuai PRD. Jangan jalankan ulang tanpa `--force` ke folder yang sama.

### 2.2 Skill 21st.dev — tersedia, CLI aktif

- Skill: `21st-ai`, `21st-cli-use`, `21st-ui-build`, `21st-ui-explore`, `21st-ui-reference`, `21st-ui-review`, `21st-design-sync`, `21st-registry`, `21st-video`.
- CLI: `npx 21st ...` berjalan. Sudah login sebagai `dyandra144`.
- Perintah yang akan dipakai: `21st search`, `21st get <id>`, `21st theme <id>`.
- **Batasan:** ini CLI, bukan MCP. Hasil pencarian harus dipilih manual, lalu kodenya diadaptasi ke token design system kita. Jangan menyalin komponen mentah yang membawa warna atau font lain.

### 2.3 Motion AI Kit — tersedia

- Skill: `motion`, `motion-animate`, `motion-transition-preview`, `motion-modal`, `motion-add-component`, `motion-performance-audit`, `motion-docs`, `motion-upgrade`, `motion-css-spring`.
- Paket: `motion@^15` sudah terpasang. Import yang benar: `import { motion, AnimatePresence } from 'motion/react'`.
- Jangan pakai `framer-motion` (ada di `node_modules` sebagai sisa, tidak dipakai).

### 2.4 MCP — tidak ada yang aktif

Tidak ada server MCP yang terhubung pada sesi ini. Konsekuensi:

| Kebutuhan | Tanpa MCP | Rencana |
|---|---|---|
| Komponen 21st.dev | lewat CLI | `npx 21st search` → `npx 21st get` |
| Supabase | tidak ada tool MCP | SQL migration + dashboard manual |
| Docs library | ambil sendiri | baca dokumentasi resmi saat implementasi |

Laporan ini tidak mengklaim ada MCP aktif. Jika nanti Supabase MCP dipasang, migrasi bisa dijalankan langsung; rencana tidak bergantung pada itu.

---

## 3. Analisis arsitektur

Rincian ada di `docs/ARCHITECTURE.md`. Ringkas:

- **Next.js App Router**, server components untuk baca data, route handler untuk mutasi.
- **Supabase** untuk auth passwordless, Postgres + RLS, dan Storage privat.
- **Pipeline AI** dipecah per tahap karena satu request serverless tidak cukup untuk STT + LLM (rekaman 1 jam).
- **Status note = sumber kebenaran UI.** Frontend memantau `notes.status`, tidak menebak dari timer.
- **Mind map** disimpan sebagai pohon bersarang, dikonversi ke node/edge React Flow di klien.

---

## 4. Kebutuhan Supabase dan AI API

Rincian ada di `docs/DATA-API.md`. Ringkas:

**Supabase**
- 3 tabel PRD: `users`, `notes`, `action_items`. Usul tambahan: tabel `jobs` untuk worker.
- RLS aktif di ketiga tabel. `action_items` diverifikasi lewat `note_id → notes.user_id`.
- Bucket privat `audio-uploads`, path `{user_id}/{note_id}.{ext}`, akses signed URL 60 menit.
- Trigger `updated_at` dan sinkronisasi `auth.users → public.users`.
- Realtime opsional; polling 3 detik cukup dan lebih murah.

**AI**
- STT: **Deepgram Nova-2** direkomendasikan karena PRD butuh label pembicara; `whisper-1` tidak memberi diarisasi.
- LLM: adapter OpenAI/Anthropic dengan Structured Outputs + validasi Zod + 1 retry otomatis.
- Nama model di PRD (`gpt-4o`, `claude-3-5-sonnet`) sudah usang; nama model final perlu persetujuan.

**Yang harus diputuskan pemilik project:** lihat `docs/IMPLEMENTATION_PLAN.md` §3 (D1–D8).

---

## 5. Risiko implementasi

| # | Risiko | Dampak | Mitigasi |
|---|---|---|---|
| R1 | Upload 50MB lewat route handler Vercel (batas body ~4.5MB) | Upload gagal | Direct-to-storage: signed upload URL Supabase, server hanya menerima metadata |
| R2 | Satu request tidak cukup untuk STT + LLM | Status macet `transcribing` | Pipeline per tahap + worker terpisah (D1) |
| R3 | `whisper-1` tanpa diarisasi | Transcript tanpa "Speaker A/B", melanggar PRD | Pakai Deepgram atau STT berdiarisasi |
| R4 | Batas 25MB Whisper untuk audio panjang | Gagal pada rekaman > ~40 menit | Batas 50MB + STT streaming/async Deepgram |
| R5 | Bentuk `mind_map` tidak konsisten (SQL vs JSON schema) | Data tidak bisa dirender | Simpan pohon; konversi di klien (D2) |
| R6 | OTP/magic link butuh email template dan rate limit | Login gagal atau spam | Konfigurasi Supabase Auth + batas kirim ulang 60 detik |
| R7 | Kebocoran audio antar user | Pelanggaran privasi | RLS + bucket privat + signed URL + cek `user_id` di setiap route |
| R8 | RLS salah tulis = data terlihat atau error senyap | Blokir fitur / kebocoran | Uji dengan dua akun sebelum lanjut |
| R9 | `duration_seconds` tidak ada pengisinya | Metadata kosong | Ambil di klien (Web Audio) + simpan; fallback dari STT |
| R10 | Teks UI PRD campur Indonesia/Inggris | Inkosistensi | Semua UI Indonesia; string PRD yang eksplisit dipakai persis (D6) |
| R11 | React Flow menambah bundle besar | Muat lambat | Dynamic import, hanya di tab Mind Map |
| R12 | Latensi polling 3 detik membebani DB | Biaya dan lambat | Index `notes(user_id, created_at)`, polling berhenti saat `completed`/`failed` |
| R13 | Model AI di PRD usang | Error 404 dari API | Konfirmasi nama model saat mulai Tahap E |
| R14 | Repo git di folder induk | Commit tidak sengaja ke project lain | Stage per path, cek `git status` dulu |
| R15 | Biaya AI per menit audio | Tagihan membengkak | Batas 50MB, satu job per note, tidak ada pemrosesan ganda (idempotency) |
