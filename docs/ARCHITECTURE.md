# Arsitektur recordcfraft

Diturunkan dari `docs/PRD-recordcfraft.md`. Setiap keputusan yang tidak diatur PRD ditandai **[D#]** dan menunggu persetujuan.

---

## 1. Prinsip

1. PRD adalah kontrak. Warna, alur, route, skema, dan status tidak berubah.
2. Status `notes.status` adalah satu-satunya sumber kebenaran progres. UI tidak menebak dari timer.
3. Semua AI di server. Klien tidak pernah melihat API key.
4. Data terisolasi per user di tiga lapis: RLS database, cek kepemilikan di route, dan signed URL storage.
5. Setiap tahap AI idempoten: boleh dijalankan ulang tanpa membuat data ganda.

---

## 2. Stack final

| Lapis | Pilihan | Alasan |
|---|---|---|
| Framework | Next.js 15 App Router + TypeScript strict | Ditentukan PRD |
| UI | Tailwind CSS + shadcn/ui + Lucide | Ditentukan PRD |
| Animasi | `motion/react` (Motion 15) | Sudah terpasang; skill Motion tersedia |
| Auth + DB + Storage | Supabase (Postgres, Auth, Storage) | Ditentukan PRD |
| Mind map | `@xyflow/react` (React Flow) | PRD mengizinkan; kontrol zoom/fit/collapse lebih matang dari Markmap |
| Validasi | Zod | Diminta PRD untuk output LLM |
| STT | Deepgram Nova-2 **[D3]** | Whisper tidak memberi label pembicara |
| LLM | Adapter OpenAI/Anthropic dengan Structured Outputs **[D4]** | PRD mengizinkan keduanya |

Yang **tidak** dipakai: Prisma (Supabase client cukup), Redux (state server ringan), library chart, library animasi tambahan.

---

## 3. Struktur folder

```
app/
├── layout.tsx                     root, font, ThemeProvider, TooltipProvider, Toaster
├── page.tsx                       redirect → /dashboard atau /login
├── (auth)/login/page.tsx
├── (app)/dashboard/
│   ├── layout.tsx                 shell: sidebar dempet, proteksi sesi
│   ├── page.tsx                   State A — empty/upload
│   └── notes/[id]/page.tsx        State B/C — processing atau workspace
├── api/
│   ├── notes/route.ts             GET list
│   ├── notes/upload/route.ts      POST metadata setelah unggah storage
│   ├── notes/[id]/route.ts        GET, PATCH, DELETE
│   ├── notes/[id]/retry/route.ts  POST
│   ├── action-items/[id]/route.ts PATCH
│   └── jobs/tick/route.ts         worker **[D1]**
└── auth/callback/route.ts          tukar kode magic link

components/
├── shell/          sidebar, sidebar-note-item, user-footer, mobile-drawer, top-bar
├── upload/         dropzone, file-constraints, upload-progress
├── processing/     stepper, status-pill, retry-panel
├── player/         audio-player, speed-toggle, scrubber
├── tabs/           note-tabs
├── summary/        summary-document, key-points, decisions-callout, copy-summary
├── transcript/     transcript-search, transcript-list, transcript-block, speaker-badge
├── mindmap/        mindmap-canvas, map-controls, map-node
├── actions/        action-progress, action-row, action-empty
└── ui/             shadcn primitives

lib/
├── supabase/{client,server,admin}.ts
├── api/{notes,action-items}.ts
├── ai/{stt,llm,schema.ts,pipeline.ts}
├── audio/duration.ts
└── utils/{format,cn,speaker-color}.ts
```

---

## 4. Alur data

### 4.1 Unggah dan pemrosesan

```
Klien                     Route                    Storage / DB / AI
  │  pilih file              │                          │
  │  validasi ext + 50MB     │                          │
  ├─ minta signed upload ────►│                          │
  │◄── token + path ─────────┤                          │
  ├─ PUT file langsung ──────────────────────────────────► Storage (privat)
  │  (progress bar)          │                          │
  ├─ POST /api/notes/upload ►│ cek sesi + metadata      │
  │                          ├─ INSERT notes (uploading)► DB
  │                          ├─ INSERT job               ► DB
  │◄── { id } ───────────────┤                          │
  ├─ router.push(/notes/id)  │                          │
  │  polling 3 dtk           │                          │
  │                          │  worker (cron/tick)      │
  │                          ├─ transcribing ──────────► STT
  │                          ├─ simpan transcript       ► DB
  │                          ├─ analyzing ─────────────► LLM
  │                          ├─ validasi Zod            │
  │                          ├─ simpan summary/map/
  │                          │   action_items + judul   ► DB
  │                          └─ completed / failed      ► DB
  │◄── status berubah ───────┤                          │
```

### 4.2 State machine `notes.status`

```
uploading ──► transcribing ──► analyzing ──► completed
    │              │               │
    └──────────────┴───────────────┴──► failed ──(retry)──► transcribing
```

- `retry` mengembalikan ke tahap yang gagal, bukan selalu ke awal **[D5]**.
- File audio sudah ada di storage saat `uploading`, jadi retry tidak perlu unggah ulang.

---

## 5. Keputusan yang perlu disetujui

| Kode | Pertanyaan | Rekomendasi | Alasan |
|---|---|---|---|
| **D1** | Siapa yang menjalankan pipeline STT + LLM? | Tabel `jobs` + route worker `/api/jobs/tick` yang dipanggil Vercel Cron tiap menit; tiap job memproses satu tahap, idempoten, `FOR UPDATE SKIP LOCKED` | Tanpa vendor baru, tahan timeout, bisa dilanjutkan setelah crash |
| **D2** | Bentuk simpan `mind_map` | Simpan pohon `{ root: { id, label, children[] } }` sesuai Structured Output; konversi ke node/edge React Flow di klien | PRD punya dua bentuk; pohon adalah output LLM asli |
| **D3** | STT provider | Deepgram Nova-2 (`diarize=true`) | `whisper-1` tidak memberi label pembicara, padahal PRD mewajibkannya |
| **D4** | LLM provider + model | Adapter; default OpenAI Structured Outputs dengan model terkini yang mendukung JSON Schema | `gpt-4o` di PRD sudah usang; nama final dikonfirmasi saat Tahap E |
| **D5** | Titik mulai retry | Lanjut dari tahap gagal; `transcript` yang sudah ada dipakai ulang | Hemat biaya, aturan PRD tidak melarang |
| **D6** | Bahasa UI | Indonesia untuk semua label; string PRD dipakai persis | PRD mencampur dua bahasa |
| **D7** | `suggested_title` | Pakai hanya jika judul masih default (`Untitled Meeting` atau nama file); potong 6 kata | Jangan menimpa judul yang sudah diedit user |
| **D8** | Target deploy | Vercel + Supabase | Paling sederhana; batas body upload dihindari lewat direct-to-storage |
| **D9** | Jumlah item sidebar | 50 catatan terbaru; polling hanya untuk item yang sedang diproses | Cukup untuk MVP tanpa paginasi rumit |
| **D10** | Tab disimpan di URL? | Ya, `?tab=summary|transcript|mindmap|actions` | Refresh dan tombol back tetap wajar tanpa route baru |

Alternatif D1 bila Vercel Cron tidak tersedia: QStash atau Inngest (berbayar, lebih cepat dari 1 menit). Jangan pakai `setTimeout` di route — tidak andal di serverless.

---

## 6. Keamanan

- Middleware melindungi `/dashboard/*`; tanpa sesi → `/login`.
- Setiap route memanggil `supabase.auth.getUser()` di server. Jangan percaya `user_id` dari body.
- RLS aktif di `notes` dan `action_items`.
- Bucket privat. Signed URL 60 menit, dibuat server setelah cek `notes.user_id = auth.uid()`.
- `DELETE` menghapus baris DB **dan** objek storage. Jika storage gagal, catat dan ulangi bersih-bersih (soft failure, jangan blokir user).
- Tidak ada `service_role` key di client. Hanya di route server.

---

## 7. Performa

- Halaman note: server component mengambil data awal, klien hanya memantau status.
- Polling 3 detik berhenti otomatis saat `completed` atau `failed`.
- React Flow di-`dynamic import` dengan `ssr: false`.
- Font: `next/font` dengan `display: swap`.
- Sidebar list: 50 catatan terbaru **[D9]**, tanpa paginasi di MVP.
- Target: LCP < 2.5 detik pada 4G, tanpa layout shift saat status berubah.
