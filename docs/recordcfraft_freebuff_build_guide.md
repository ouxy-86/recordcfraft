# recordcfraft — Freebuff Build Guide

Panduan implementasi berdasarkan PRD recordcfraft v1.0.0. Gunakan di project:

`D:\Project-Video\web-ui-ux`

## 1. Produk yang dibangun

recordcfraft adalah aplikasi web AI Meeting Notetaker. Pengguna mengunggah rekaman meeting dan sistem menghasilkan empat artefak:

1. Transcript lengkap dengan speaker diarization dan timestamp.
2. Executive Summary berisi overview, key discussion points, dan decisions.
3. Interactive Mind Map untuk hierarki topik.
4. Action Items dengan checkbox, assignee, dan due date jika disebutkan.

Jangan mengubah produk menjadi company profile, landing page pemasaran, CRM, atau dashboard trading. Prioritaskan aplikasi workspace setelah login.

## 2. UX dan struktur layar

### A. Authentication — `/login`
- Passwordless login menggunakan email Magic Link dan/atau OTP 6 digit.
- Satu form email; setelah mengirim, tampilkan state menunggu email atau form OTP.
- Email yang belum terdaftar otomatis dibuat melalui Supabase Auth.
- Session menggunakan HTTP-only cookies dan protected dashboard routes.
- Sediakan loading, invalid email, expired OTP/link, resend, dan error states.

### B. Dashboard — `/dashboard`
Desktop app shell dua kolom:
- Sidebar fixed 260px.
- Header sidebar: logo `recordcfraft` dan tombol `+ New Note` full width.
- List notes scrollable: judul, tanggal relatif/format tanggal, badge Processing atau Failed bila relevan.
- Footer: email user dan Logout.
- Main content: empty/upload view dengan dropzone maksimal 600px.

Dropzone:
- Drag-and-drop dan file picker.
- Format: MP3, WAV, M4A, WEBM, OGG.
- Maksimal 50 MB; validasi client dan server.
- Jelaskan format dan batas ukuran sebelum upload.
- Selama upload, blokir refresh/navigasi dengan `beforeunload` sesuai PRD.

Mobile:
- Sidebar menjadi collapsible drawer.
- Jangan memaksa layout desktop dua kolom pada layar kecil.
- Dropzone, tombol, tabs, dan player harus nyaman disentuh.

### C. Processing — `/dashboard/notes/[id]`
- Progress stepper untuk Uploading Audio, Transcribing Speech, Generating Summary/Mind Map/Action Items.
- Polling 3 detik atau Supabase Realtime.
- Pulse animation hanya pada langkah aktif.
- Jika failed, tampilkan pesan dari `error_message` dan tombol Retry.
- Status menjadi sumber kebenaran UI; jangan menebak progress dari timer.

### D. Completed note workspace — `/dashboard/notes/[id]`
Header:
- Editable title inline; autosave on blur/Enter.
- Tanggal dibuat dan durasi audio.
- Sticky mini audio player: play/pause, scrubber, speed 1x, 1.25x, 1.5x, 2x.
- Menu `...` dengan Delete dan confirmation dialog.

Empat tabs:
1. Summary (default)
2. Transcript
3. Mind Map
4. Action Items (badge jumlah item belum selesai)

Summary:
- Konten terpusat, max-width 760px.
- Executive Overview dengan highlight lembut.
- Key Discussion Points sebagai list.
- Key Decisions sebagai callout; sembunyikan jika array kosong.
- Copy Summary menyalin Markdown.

Transcript:
- Search bar untuk mencari kata.
- Blok percakapan dengan speaker badge berbeda warna.
- Timestamp dapat diklik dan memindahkan audio player ke detik terkait.
- Tampilkan teks percakapan.

Mind Map:
- Canvas interaktif, min-height 500px.
- Tree horizontal kiri-ke-kanan.
- Zoom in/out, fit-to-screen, drag/pan, collapse/expand cabang.
- Gunakan React Flow `@xyflow/react` atau Markmap sebagaimana diizinkan PRD; pilih salah satu dan dokumentasikan keputusan.

Action Items:
- Progress bar dan hitungan selesai, misalnya `2 of 5 completed`.
- Checklist interaktif dengan optimistic update.
- Item selesai memakai strikethrough dan opacity lebih rendah.
- Assignee dan due date tampil sebagai metadata bila tersedia.
- Empty state: `Tidak ada action item spesifik yang terdeteksi dari rekaman ini.`

## 3. Visual design system

Ikuti nilai warna PRD:

| Token | Light | Dark |
|---|---|---|
| Primary background | `#FFFFFF` | `#09090B` |
| Sidebar / secondary | `#F8FAFC` | `#121215` |
| Border / divider | `#E2E8F0` | `#27272A` |
| Primary accent | `#2563EB` | `#2563EB` |
| Processing | `#F59E0B` | `#F59E0B` |
| Completed | `#10B981` | `#10B981` |
| Failed | `#EF4444` | `#EF4444` |

Typography: Inter atau Plus Jakarta Sans untuk UI/headings; JetBrains Mono untuk timestamp dan metadata tabular. Default light mode, sediakan dark mode.

Arah visual: clean, focused, high-contrast SaaS workspace. Jaga whitespace, keterbacaan, konsistensi komponen, status yang jelas, dan navigasi yang sederhana. Jangan menambah gradient dekoratif berlebihan, glassmorphism berat, atau animasi yang mengganggu.

## 4. Stack dan integrasi

Stack yang ditetapkan PRD:
- Next.js App Router + TypeScript
- Tailwind CSS, shadcn/ui, Lucide Icons
- Supabase PostgreSQL, Supabase Auth passwordless, Supabase Storage
- React Flow (`@xyflow/react`) atau Markmap
- STT: OpenAI Whisper API `whisper-1` atau Deepgram Nova-2
- LLM: `gpt-4o` / `gpt-4o-mini` atau `claude-3-5-sonnet`, memakai Structured Outputs / JSON Schema

Jangan menaruh API key di client. Semua panggilan STT/LLM dilakukan server-side. Audio sebaiknya disimpan pada bucket private dan diakses dengan authorization/signed URL yang sesuai.

## 5. Domain model, status, dan API

Tabel utama dari PRD:
- `users`: id terhubung ke `auth.users`, email, created_at.
- `notes`: user_id, title, audio_url, duration_seconds, status, error_message, transcript JSONB, summary JSONB, mind_map JSONB, timestamps.
- `action_items`: note_id, task, assignee, due_date, is_completed, position, created_at.

Status notes: `uploading`, `transcribing`, `analyzing`, `completed`, `failed`.

Endpoint yang harus disediakan:
- `POST /api/notes/upload`
- `GET /api/notes`
- `GET /api/notes/[id]`
- `PATCH /api/notes/[id]`
- `DELETE /api/notes/[id]`
- `POST /api/notes/[id]/retry`
- `PATCH /api/action-items/[id]`

Terapkan Row-Level Security agar data user terisolasi. Untuk `action_items`, kepemilikan harus diverifikasi melalui relasi `action_items.note_id -> notes.user_id`.

## 6. AI output contract

LLM harus mengembalikan struktur:

```json
{
  "suggested_title": "String, maksimal 6 kata",
  "summary": {
    "overview": "String",
    "key_points": ["String"],
    "decisions": ["String"]
  },
  "mind_map": {
    "root": {
      "id": "root",
      "label": "Topik Utama",
      "children": [
        {
          "id": "node-1",
          "label": "Sub-topik 1",
          "children": [
            { "id": "node-1-1", "label": "Detail 1.1", "children": [] }
          ]
        }
      ]
    }
  },
  "action_items": [
    {
      "task": "Deskripsi tugas actionable",
      "assignee": "String atau null",
      "due_date": "String atau null"
    }
  ]
}
```

Validasi hasil LLM menggunakan Zod sebelum menyimpan. Jika parsing/validation gagal, lakukan satu retry otomatis di backend lalu tandai failed bila masih gagal. Jika transcript kosong atau kurang dari 10 kata, hentikan sebelum LLM dan gunakan error message persis: `Audio terlalu pendek atau tidak terdeteksi percakapan yang jelas.`

## 7. Hal yang wajib diputuskan sebelum implementasi backend

PRD memiliki beberapa detail yang harus direkonsiliasi. Jangan diam-diam mengubah kontrak:

1. **Mind map JSON shape:** komentar SQL menyebut `nodes` dan `edges`, sedangkan Structured Output mendefinisikan nested `root.children`. Usulkan satu bentuk penyimpanan canonical. Rekomendasi: simpan nested tree sesuai Structured Output, lalu konversi ke nodes/edges untuk React Flow di layer UI; minta persetujuan/rekam keputusan sebelum menerapkan.
2. **Background processing:** PRD meminta background job tetapi tidak menentukan worker/queue. Buat keputusan arsitektur yang tahan timeout untuk STT dan LLM; dokumentasikan hosting, retry, idempotency, dan cara update status sebelum coding pipeline.
3. **Audio access:** PRD menyebut `audio_url`, tetapi tidak menyatakan bucket public/private. Rekomendasi keamanan: private bucket dan URL bertanda tangan dengan pemeriksaan kepemilikan.
4. **`suggested_title`:** setelah AI selesai, tentukan pemetaan ke `notes.title` (dengan batas maksimal enam kata) dan fallback bila kosong.
5. **Speaker colors:** tetapkan palet deterministik agar speaker yang sama selalu konsisten di seluruh transcript.
6. **Due date:** simpan sebagai teks seperti skema PRD, kecuali perubahan schema disetujui. Jangan mengarang tanggal yang tidak disebutkan dalam rekaman.

## 8. Prompt utama untuk Freebuff

Mulai dengan prompt ini. Pastikan file PRD disalin ke `docs/PRD-recordcfraft.md` di project agar Freebuff dapat membacanya.

> Baca dan patuhi `docs/PRD-recordcfraft.md` sebagai sumber kebenaran produk. Baca juga `AGENTS.md` serta skill yang relevan di `.agents/skills`. Produk yang dibangun adalah recordcfraft, sebuah AI Meeting Notetaker, bukan company profile atau landing page pemasaran.
>
> Sebelum coding, audit project saat ini: framework, dependencies, file, skills UI UX Pro Max, Motion, 21st.dev, dan MCP yang benar-benar tersedia. Jangan menginstal ulang dependensi/skill yang sudah tersedia dan jangan mengklaim MCP aktif bila belum terhubung.
>
> Buat rencana implementasi berdasarkan PRD: route map, component tree, data flow, state machine, Supabase schema/RLS, API contract, AI processing pipeline, error handling, dan test plan. Tandai keputusan yang belum didefinisikan PRD, terutama background worker dan bentuk canonical mind map. Jangan menebak secara diam-diam.
>
> Untuk desain, gunakan UI UX Pro Max. Untuk eksplorasi dan implementasi komponen, gunakan skill 21st.dev yang tersedia. Untuk animasi gunakan Motion skill dengan import `motion/react`. Ikuti design system persis seperti PRD: light mode default, optional dark mode, blue `#2563EB`, warna status yang ditentukan, Inter/Plus Jakarta Sans, JetBrains Mono.
>
> Bangun aplikasi sebagai SaaS workspace yang fokus pada upload rekaman, processing state, dan empat output utama: Summary, Transcript, Mind Map, Action Items. Implementasikan seluruh route, state, interaksi, validasi file, responsivitas, aksesibilitas, dan edge cases yang ditentukan PRD. Jangan membuat fitur tambahan yang mengubah scope.
>
> Kerjakan bertahap. Tahap pertama hanya audit dan rencana; jangan mengubah kode sampai laporan rencana dan daftar keputusan yang perlu disetujui disajikan.

## 9. Prompt lanjutan per tahap

### Tahap A — Design system dan wireframe

> Gunakan UI UX Pro Max. Berdasarkan `docs/PRD-recordcfraft.md`, buat `docs/DESIGN_SYSTEM.md`, `docs/INFORMATION_ARCHITECTURE.md`, dan `docs/WIREFRAMES.md`. Desain semua state: login, empty dashboard, upload, processing, failed/retry, completed workspace, empat tabs, delete confirmation, loading, dan empty states. Terapkan desktop sidebar 260px dan mobile drawer. Jangan coding dulu.

### Tahap B — Component exploration

> Gunakan skill 21st.dev yang tersedia untuk mengeksplorasi komponen yang sesuai dengan design system: sidebar, upload dropzone, status badge, stepper, audio player, tabs, transcript rows, mind map controls, checklist, dialogs, theme toggle. Pilih komponen seperlunya, periksa dependency dan license/availability, lalu adaptasikan; jangan menambah library duplikat.

### Tahap C — Foundation dan Supabase

> Implementasikan Next.js foundation, design tokens, reusable UI primitives, Supabase client/server setup, passwordless auth, protected routes, database migrations, RLS, private audio storage, dan user profile sync sesuai PRD. Jangan hardcode secret. Sertakan `.env.example` tanpa nilai rahasia dan dokumentasikan setup Supabase.

### Tahap D — Notes dan upload

> Implementasikan notes sidebar, create/upload flow, drag-and-drop, validasi ekstensi/MIME/50MB di client dan server, direct-to-storage upload, note creation, audio metadata/duration, beforeunload selama upload, list/detail/rename/delete, serta authorization. Uji semua format yang diizinkan dan kasus file invalid.

### Tahap E — AI processing

> Implementasikan pipeline status `uploading -> transcribing -> analyzing -> completed` atau `failed`. Gunakan STT provider dan LLM provider yang dipilih dalam keputusan arsitektur. Validasi structured JSON menggunakan Zod. Terapkan ambang transcript 10 kata, satu retry otomatis untuk kegagalan parsing, retry manual untuk note failed, error_message, idempotency, dan update state yang dapat diamati frontend. Jangan expose API keys.

### Tahap F — Workspace tabs

> Implementasikan header note dengan title inline autosave, metadata, sticky audio player dan speed control. Bangun Summary dengan copy Markdown, Transcript dengan search dan timestamp seek, Mind Map dengan pan/zoom/fit/collapse, serta Action Items dengan optimistic checkbox, rollback on failure, progress count, assignee dan due date. Gunakan data database, bukan mock data pada alur produksi.

### Tahap G — Motion

> Gunakan Motion skill. Tambahkan animasi terukur untuk sidebar/drawer, tabs, processing stepper, upload feedback, toast/dialog, hover/focus, dan reveal konten. Hormati reduced motion; jangan animasikan setiap elemen dan jangan membuat animasi menghambat interaksi.

### Tahap H — QA dan hardening

> Gunakan UI UX Pro Max, 21st.dev review skill, dan Motion performance audit yang tersedia. Audit seluruh route dan state pada desktop/tablet/mobile. Uji auth, RLS, akses lintas user, private storage, upload batas 50MB, seluruh format, audio kosong/<10 kata, retry, LLM schema invalid, rename, delete, transcript seek, search, mind map controls, optimistic action item update, dark mode, dan refresh saat upload. Jalankan lint, typecheck, tests, dan production build. Perbaiki error dan laporkan apa yang belum dapat diuji karena kredensial/provider belum tersedia.

## 10. Definition of Done

- [ ] Login passwordless berfungsi.
- [ ] Dashboard hanya bisa diakses oleh user terautentikasi.
- [ ] User hanya dapat melihat/mengubah data miliknya.
- [ ] Upload lima format yang diizinkan dan batas 50MB tervalidasi.
- [ ] Status processing tampil berdasarkan status backend.
- [ ] Transcript memiliki speaker dan timestamp.
- [ ] Summary dan decisions dirender sesuai schema.
- [ ] Mind map interaktif berfungsi.
- [ ] Audio player dapat seek dari timestamp transcript.
- [ ] Action items dapat dicentang dengan optimistic UI dan rollback.
- [ ] Rename, delete, retry berjalan.
- [ ] Error handling PRD diterapkan.
- [ ] Layout responsif dan dark mode tersedia.
- [ ] Tidak ada secret di client.
- [ ] Lint, typecheck, test, dan production build lulus.

## 11. Konfigurasi yang diperlukan dari pemilik project

Sebelum backend end-to-end dapat diuji, siapkan:
- Supabase project URL dan anon/publishable key.
- Supabase service role key hanya di server environment.
- Provider STT: OpenAI Whisper atau Deepgram, beserta API key.
- Provider LLM: OpenAI atau Anthropic, beserta API key.
- Keputusan background worker/queue dan target deployment.

Jangan menaruh secret ke Git atau file frontend. Simpan hanya di environment variable server.
