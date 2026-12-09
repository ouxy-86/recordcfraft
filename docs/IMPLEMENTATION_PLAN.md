# Rencana Implementasi — recordcfraft

Tahap 1 selesai: audit dan rencana. Tidak ada kode aplikasi yang ditulis.
Urutan mengikuti `docs/recordcfraft_freebuff_build_guide.md` §9.

---

## 1. Ringkasan keputusan produk (tidak diubah dari PRD)

- Satu pengguna per workspace, data terisolasi RLS.
- 4 artefak: Transcript, Executive Summary, Mind Map, Action Items.
- 5 status note: `uploading → transcribing → analyzing → completed | failed`.
- 7 endpoint, 3 tabel, 4 tab, sidebar 260px, aksen `#2563EB`.
- Tidak ada fitur tambahan: tanpa tim, tanpa billing, tanpa halaman marketing.

---

## 2. Fase kerja

| Fase | Isi | Hasil yang bisa diperiksa |
|---|---|---|
| **0. Fondasi** | `create-next-app`, TypeScript strict, Tailwind, shadcn init, `next/font`, struktur folder, ESLint, `motion`, `@xyflow/react`, `zod`, `@supabase/ssr` | `npm run build` lulus, halaman kosong tampil |
| **1. Desain** | Token dari PRD di `globals.css`, primitives (Button, Input, Card, Badge, Tabs, Dialog, Sheet, Toast, Tooltip, Skeleton, Progress, Checkbox), AppShell statis | Halaman contoh berisi semua primitives, tampil di light + dark |
| **2. Supabase** | Migrasi SQL, RLS, bucket storage, policy, trigger, auth magic link + OTP, middleware, `/auth/callback` | Login di dua akun berbeda, data tidak saling terlihat |
| **3. Notes** | Sidebar + list, upload signed URL, validasi 50MB/5 format, dropzone, progres, `beforeunload`, rename, delete | Unggah file nyata, rename, hapus, cek storage ikut terhapus |
| **4. Pipeline** | Worker `jobs/tick`, STT, LLM, Zod, ambang 10 kata, retry otomatis + manual, status observable | Audio 3 menit → `completed`; audio hening → pesan galat persis PRD |
| **5. Workspace** | Header editable, pemutar + speed, 4 tab lengkap, copy summary, search + seek, mind map, action items optimistic | Semua interaksi di PRD berjalan dengan data database |
| **6. Motion** | Transisi drawer, tab, stepper, dialog, toast, hover/focus; reduced motion | Tanpa animasi yang menghambat |
| **7. QA** | Audit route/state desktop-tablet-mobile, aksesibilitas, dark mode, uji RLS lintas user, build produksi | Checklist DoD §5 terpenuhi |

Setiap fase berhenti untuk persetujuan sebelum fase berikutnya.

---

## 3. Keputusan yang menunggu persetujuan

Detail di `docs/ARCHITECTURE.md` §5.

| Kode | Hal | Rekomendasi |
|---|---|---|
| D1 | Worker pipeline | Tabel `jobs` + Vercel Cron `/api/jobs/tick` |
| D2 | Bentuk mind map | Simpan pohon `{root, children}` |
| D3 | STT | Deepgram Nova-2 dengan diarisasi |
| D4 | LLM | Adapter, default OpenAI Structured Outputs, model final dikonfirmasi |
| D5 | Retry | Lanjut dari tahap gagal |
| D6 | Bahasa UI | Indonesia; string PRD persis |
| D7 | `suggested_title` | Hanya bila judul masih default |
| D8 | Deploy | Vercel + Supabase |
| D9 | Batas daftar sidebar | 50 item terbaru |
| D10 | Tab di URL | `?tab=` agar refresh/back wajar |

Tanpa jawaban, saya pakai rekomendasi di atas dan mencatatnya di commit/PR nanti.

---

## 4. Dependensi yang akan dipasang (fase 0–1)

```
next react react-dom typescript @types/*
tailwindcss @tailwindcss/postcss postcss
class-variance-authority clsx tailwind-merge lucide-react
@supabase/supabase-js @supabase/ssr
zod motion @xyflow/react
sonner next-themes
eslint eslint-config-next
```

Sudah ada: `lucide-react`, `motion`. Tidak dipasang: `framer-motion` (dihapus dari daftar pakai, biarkan di `node_modules`).

---

## 5. Kriteria selesai (dari build guide §10)

- [ ] Login passwordless berfungsi (magic link dan OTP).
- [ ] `/dashboard/*` hanya untuk user dengan sesi.
- [ ] User hanya melihat dan mengubah datanya sendiri (diuji 2 akun).
- [ ] 5 format dan batas 50MB tervalidasi di klien, server, dan bucket.
- [ ] Tampilan proses mengikuti `notes.status`.
- [ ] Transcript punya speaker + timestamp yang bisa diklik.
- [ ] Summary dan decisions dirender sesuai skema; decisions disembunyikan bila kosong.
- [ ] Mind map interaktif: pan, zoom, fit, collapse.
- [ ] Seek dari timestamp memindahkan audio.
- [ ] Action items: optimistic + rollback, progres, assignee, due date.
- [ ] Rename, delete, retry berfungsi.
- [ ] Edge case PRD: audio < 10 kata, `beforeunload`, 1 retry parsing.
- [ ] Responsif 375/768/1024/1440 dan dark mode.
- [ ] Tidak ada secret di client.
- [ ] Lint, typecheck, build lulus.

---

## 6. Pembagian kerja dengan skill

| Kebutuhan | Alat | Cara |
|---|---|---|
| Arah visual, audit UX | ui-ux-pro-max | `--domain style/ux`, `--stack shadcn` |
| Toko komponen (sidebar, stepper, player) | 21st.dev | `npx 21st search` → `npx 21st get` → adaptasi ke token |
| Review UI akhir | `21st-ui-review` | audit kontras, target sentuh, konsistensi |
| Animasi | `motion-*` | `motion/react`, hormati reduced motion |
| Performa animasi | `motion-performance-audit` | sebelum fase 7 selesai |

Aturan adaptasi komponen 21st: buang warna/font bawaan, ganti ke token kita, hapus dependensi yang tidak dipakai, cek lisensi. Jangan menambah library UI kedua.

---

## 7. Risiko utama yang mengubah urutan kerja

1. **Upload 50MB** — harus direct-to-storage. Jika Supabase signed upload menolak, fallback ke `tus` resumable. Ini menentukan desain fase 3.
2. **Pipeline tanpa worker** — jika D1 ditolak, fase 4 tidak bisa dijamin selesai; status bisa macet.
3. **Kredensial belum ada** — fase 2 dan 4 tidak bisa diuji end-to-end sampai Supabase + API key tersedia. UI tetap bisa dibangun dengan data contoh, tetapi tidak akan saya klaim berfungsi.

---

## 8. Langkah berikutnya

Mulai **Fase 0** setelah Anda menyetujui:
1. Rencana ini beserta D1–D10, dan
2. Ketersediaan kredensial (Supabase, STT, LLM) — atau persetujuan untuk membangun UI dulu dengan data contoh.

Tidak ada kode yang ditulis sebelum itu.
