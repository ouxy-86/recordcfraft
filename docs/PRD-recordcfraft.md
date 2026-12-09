# Product Requirements Document (PRD): recordcfraft

- **Product Name:** recordcfraft
- **Document Version:** 1.0.0 (Pre-Development Technical Contract)
- **Target Consumers:** Claude Design (UI/UX Prototyping), Claude Code (Full-Stack Implementation)
- **Status:** Ready for Execution

---

## 1. System Overview & Architecture

**recordcfraft** adalah aplikasi web berbasis AI Notetaker yang mengonversi rekaman audio meeting menjadi empat artefak terstruktur secara otomatis:
1. **Transcript:** Teks percakapan lengkap dengan pemisahan pembicara (*speaker diarization*) dan *timestamp*.
2. **Executive Summary:** Ringkasan eksekutif terstruktur yang mencakup konteks, poin diskusi utama, dan keputusan akhir.
3. **Interactive Mind Map:** Visualisasi hierarki topik diskusi berbasis node yang interaktif.
4. **Action Items:** Daftar tugas (*to-do list*) yang dapat dicentang (*interactive state*) lengkap dengan penanggung jawab (*assignee*) dan tenggat waktu jika disebutkan.

### 1.1 Recommended Tech Stack (Executable Default)
*Untuk memastikan eksekusi yang mulus oleh Claude Code, gunakan arsitektur modern full-stack berikut:*
- **Framework:** Next.js (App Router, TypeScript)
- **Styling & UI Components:** Tailwind CSS, Shadcn/UI, Lucide Icons
- **Database & Auth:** Supabase (PostgreSQL, Supabase Auth Passwordless, Supabase Storage untuk file audio)
- **Mind Map Rendering:** React Flow (`@xyflow/react`) atau Markmap
- **AI Pipeline:**
  - *Speech-to-Text:* OpenAI Whisper API (`whisper-1`) atau Deepgram Nova-2 (untuk diarization lebih akurat)
  - *LLM Structuring:* OpenAI `gpt-4o` / `gpt-4o-mini` atau Anthropic `claude-3-5-sonnet` (menggunakan Structured Outputs / JSON Schema)

---

## 2. User Roles & Authentication Flow

### 2.1 End User
Pengguna tunggal yang memiliki ruang kerja (*workspace*) pribadi. Semua data terisolasi per pengguna menggunakan Row-Level Security (RLS).

### 2.2 Passwordless Authentication Specification
- **Metode:** Email Magic Link dan/atau 6-Digit OTP.
- **Alur Login/Register:**
  1. User memasukkan alamat email pada halaman `/login`.
  2. Sistem mengirimkan email berisi Magic Link dan kode OTP 6 digit.
  3. User mengklik tautan atau memasukkan 6 digit OTP di layar verifikasi.
  4. Jika email belum terdaftar, sistem otomatis membuat record di tabel `users` tanpa langkah registrasi terpisah.
  5. Berhasil verifikasi -> Redirect ke `/dashboard`.
- **Session Management:** HTTP-only cookies dengan auto-refresh token. Route `/dashboard/*` diproteksi oleh middleware; akses tanpa sesi aktif akan di-redirect ke `/login`.

---

## 3. Data Models & Database Schema

Gunakan skema PostgreSQL berikut sebagai sumber kebenaran (*single source of truth*) untuk backend dan frontend state:

```sql
-- 1. Users (Managed by Auth provider, synced to public profile)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Notes (Main Entity)
CREATE TYPE note_status AS ENUM ('uploading', 'transcribing', 'analyzing', 'completed', 'failed');

CREATE TABLE public.notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Untitled Meeting',
  audio_url TEXT NOT NULL,
  duration_seconds INTEGER,
  status note_status NOT NULL DEFAULT 'uploading',
  error_message TEXT,
  
  -- AI Outputs
  transcript JSONB, -- Array of { speaker: string, start: number, end: number, text: string }
  summary JSONB,    -- { overview: string, key_points: string[], decisions: string[] }
  mind_map JSONB,   -- { nodes: Array<{ id, label, parentId }>, edges: Array<{ source, target }> }
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Action Items (Relational for granular state updates)
CREATE TABLE public.action_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  note_id UUID NOT NULL REFERENCES public.notes(id) ON DELETE CASCADE,
  task TEXT NOT NULL,
  assignee TEXT,
  due_date TEXT,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 4. Functional Requirements & API Contracts

### 4.1 Audio Upload & Processing Pipeline
- **Input Constraints:**
  - Format yang didukung: `.mp3`, `.wav`, `.m4a`, `.webm`, `.ogg`.
  - Ukuran maksimal file: `50MB` (validasi di client-side dan server-side).
- **Processing State Machine:**
  1. `uploading`: File diunggah ke Storage bucket (`audio-uploads/{user_id}/{note_id}.{ext}`). Record `notes` dibuat dengan judul default dari nama file (tanpa ekstensi).
  2. `transcribing`: Backend memanggil API STT. Setelah selesai, simpan hasil ke kolom `transcript` dan update status ke `analyzing`.
  3. `analyzing`: Backend mengirimkan teks transkrip ke LLM dengan instruksi Structured Output untuk menghasilkan `summary`, `mind_map`, dan daftar `action_items`.
  4. `completed`: Simpan semua output ke database. Frontend otomatis beralih dari tampilan *processing* ke tampilan *workspace*.
  5. `failed`: Jika terjadi error pada tahap mana pun, set status ke `failed` dan simpan pesan error di `error_message` agar user dapat menekan tombol "Retry".

### 4.2 API Endpoints Specification
- `POST /api/notes/upload`: Menerima metadata file setelah direct-to-storage upload, membuat record `notes`, dan memicu background job pemrosesan AI.
- `GET /api/notes`: Mengambil daftar seluruh notes milik user yang sedang login (diurutkan `created_at DESC`) untuk sidebar.
- `GET /api/notes/[id]`: Mengambil detail lengkap satu note beserta relasi `action_items`.
- `PATCH /api/notes/[id]`: Mengubah judul note (`title`).
- `DELETE /api/notes/[id]`: Menghapus note beserta file audio di storage.
- `POST /api/notes/[id]/retry`: Mengulang proses AI jika status note adalah `failed`.
- `PATCH /api/action-items/[id]`: Toggle status `is_completed` (boolean) secara *optimistic UI*.

### 4.3 LLM Structured Output Schema (Strict JSON)
Prompt LLM wajib mengembalikan JSON dengan struktur eksak berikut:
```json
{
  "suggested_title": "String (Judul ringkas meeting maksimal 6 kata)",
  "summary": {
    "overview": "String (1 paragraf ringkasan eksekutif)",
    "key_points": ["String (Poin diskusi utama)"],
    "decisions": ["String (Keputusan yang disepakati, kosongkan array jika tidak ada)"]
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
      "task": "String (Deskripsi tugas yang jelas dan actionable)",
      "assignee": "String | null (Nama orang jika disebutkan)",
      "due_date": "String | null (Tenggat waktu jika disebutkan)"
    }
  ]
}
```

---

## 5. UI/UX Specifications (For Claude Design & Frontend)

### 5.1 Design System & Aesthetic Direction
- **Theme:** Clean, focused, high-contrast workspace (Light mode default dengan opsi Dark mode).
- **Color Palette:**
  - Background Primary: `#FFFFFF` (Light) / `#09090B` (Dark)
  - Background Sidebar / Secondary: `#F8FAFC` (Light) / `#121215` (Dark)
  - Border / Divider: `#E2E8F0` (Light) / `#27272A` (Dark)
  - Primary Accent: `#2563EB` (Royal Blue) untuk primary actions, active tabs, dan checkbox.
  - Status Colors: Amber (`#F59E0B`) untuk processing, Emerald (`#10B981`) untuk completed, Rose (`#EF4444`) untuk failed.
- **Typography:**
  - UI & Headings: `Inter` atau `Plus Jakarta Sans`
  - Timestamps & Metadata: `JetBrains Mono` (tabular numbers)

### 5.2 Layout Architecture
Aplikasi menggunakan **2-Column App Shell** pada desktop (`>= 1024px`) dan collapsible drawer pada mobile:

1. **Left Sidebar (Fixed width: `260px`):**
   - **Header:** Logo `recordcfraft` + Tombol `+ New Note` (Primary Button, full width).
   - **Body:** Scrollable list riwayat notes. Setiap item menampilkan:
     - Judul Note (truncate 1 baris)
     - Tanggal pembuatan (format relatif, misal: "2 jam lalu" atau "9 Des 2026")
     - Status badge kecil jika sedang dalam proses (`Processing...`) atau gagal (`Failed`).
   - **Footer:** Info email user yang sedang login + Tombol `Logout`.

2. **Main Content Area (Fluid width):**
   Mengubah tampilan berdasarkan state aktif:
   - **State A: Empty / Upload View (`/dashboard` atau saat klik `+ New Note`)**
     - Centered Dropzone Card (`max-width: 600px`).
     - Area drag-and-drop dengan border putus-putus, ikon upload, teks instruksi (*"Drag & drop audio meeting di sini, atau klik untuk memilih file"*), dan keterangan format (`MP3, WAV, M4A, WEBM • Maks. 50MB`).
   - **State B: Processing View (`/dashboard/notes/[id]` saat status != `completed`)**
     - Centered Stepper Progress Indicator yang memperbarui status secara real-time (polling setiap 3 detik atau Supabase Realtime):
       1. *Uploading Audio* (Selesai)
       2. *Transcribing Speech* (Sedang berjalan - animasi pulse)
       3. *Generating Summary, Mind Map & Action Items* (Menunggu)
     - Jika status `failed`, tampilkan pesan error dan tombol `Coba Lagi (Retry)`.
   - **State C: Note Workspace View (`/dashboard/notes/[id]` saat status == `completed`)**
     - **Top Header Bar:**
       - Editable Note Title (klik untuk mengedit inline, auto-save on blur/Enter).
       - Metadata: Tanggal dibuat & durasi audio.
       - Sticky Mini Audio Player (Play/Pause, progress scrubber, kecepatan pemutaran `1x`, `1.25x`, `1.5x`, `2x`).
       - Menu aksi (`...`): Delete Note (dengan modal konfirmasi).
     - **Navigation Tabs (4 Tabs):**
       1. **Summary** *(Default Active Tab)*
       2. **Transcript**
       3. **Mind Map**
       4. **Action Items** (Menampilkan badge jumlah item yang belum selesai, misal: `Action Items (3)`).

### 5.3 Detailed Tab Specifications

1. **Tab: Summary**
   - Layout dokumen bersih (`max-width: 760px`, centered).
   - Bagian 1: **Executive Overview** (Card/Section dengan highlight lembut).
   - Bagian 2: **Key Discussion Points** (Bulleted list).
   - Bagian 3: **Key Decisions** (Callout list dengan ikon checkmark/gavel; sembunyikan bagian ini jika array kosong).
   - Tombol `Copy Summary` di pojok kanan atas untuk menyalin seluruh ringkasan dalam format Markdown.

2. **Tab: Transcript**
   - Search bar kecil di bagian atas untuk mencari kata kunci di dalam transkrip.
   - Daftar blok percakapan. Setiap blok berisi:
     - Speaker Label badge (dengan warna berbeda per pembicara, misal: `Speaker A`, `Speaker B`).
     - Timestamp yang bisa diklik (misal: `02:14`) -> Mengklik timestamp akan melompatkan posisi audio player ke detik tersebut.
     - Teks percakapan.

3. **Tab: Mind Map**
   - Canvas interaktif penuh di dalam area tab (`min-height: 500px`).
   - Layout horizontal tree (kiri ke kanan) dari `root` ke `children`.
   - Kontrol interaktif: Zoom In, Zoom Out, Fit to Screen, dan kemampuan untuk drag/pan canvas serta collapse/expand node cabang.

4. **Tab: Action Items**
   - Progress bar tipis di bagian atas yang menunjukkan rasio penyelesaian (misal: `2 of 5 completed`).
   - Daftar item berbentuk checklist interaktif:
     - Checkbox besar di sisi kiri (klik langsung memperbarui database).
     - Teks tugas (efek *strikethrough* dan opacity menurun saat dicentang).
     - Metadata pills di sisi kanan/bawah teks: Badge `Assignee` (jika ada) dan Badge `Due Date` (jika ada).
   - Empty state jika AI tidak menemukan action item: *"Tidak ada action item spesifik yang terdeteksi dari rekaman ini."*

---

## 6. Edge Cases & Error Handling

1. **Audio Tanpa Percakapan / Hening:** Jika hasil transkrip kosong atau kurang dari 10 kata, hentikan pipeline sebelum memanggil LLM, set status ke `failed` dengan `error_message`: *"Audio terlalu pendek atau tidak terdeteksi percakapan yang jelas."*
2. **Browser Refresh Saat Upload:** Blokir navigasi dengan event `beforeunload` selama file masih dalam proses unggah ke storage (`status === 'uploading'`).
3. **Kegagalan Sebagian pada AI:** Validasi response LLM menggunakan Zod schema sebelum menyimpan ke database. Jika parsing gagal, lakukan 1x automatic retry di backend sebelum menandai status sebagai `failed`.