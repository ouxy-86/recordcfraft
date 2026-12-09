# Information Architecture — recordcfraft

---

## 1. Peta route

| Route | Akses | Isi | Rendering |
|---|---|---|---|
| `/` | publik | Redirect: sesi ada → `/dashboard`, tidak → `/login` | server |
| `/login` | publik | Form email → form OTP / cek email | client |
| `/auth/callback` | publik | Tukar kode magic link, set cookie, redirect | route handler |
| `/dashboard` | sesi | Shell + State A (empty/upload) | server + client |
| `/dashboard/notes/[id]` | sesi, pemilik | State B (processing/failed) atau State C (workspace) | server + client |
| `/dashboard/*` tanpa sesi | – | Redirect `/login?next=...` | middleware |

Tidak ada route lain. Tidak ada halaman marketing, settings, billing, atau tim.

---

## 2. State per layar

### 2.1 `/login`

| State | Tampilan |
|---|---|
| `idle` | Judul, satu kolom email, tombol "Kirim tautan masuk" |
| `invalid-email` | Galat di bawah kolom |
| `sending` | Tombol disabled + spinner |
| `sent` | "Cek email Anda" + form OTP 6 digit + "Kirim ulang (60s)" |
| `verifying` | OTP disabled + spinner |
| `otp-invalid` | Galat "Kode tidak valid atau sudah kedaluwarsa" |
| `otp-expired` | Galat + tautan "Kirim kode baru" |
| `rate-limited` | Pesan tunggu + hitung mundur |
| `link-invalid` | "Tautan sudah dipakai atau kedaluwarsa" + kirim ulang |
| `offline`/`error` | Pesan jaringan + coba lagi |

### 2.2 `/dashboard` (State A)

| State | Tampilan |
|---|---|
| `empty` | Dropzone + judul "Unggah rekaman meeting" |
| `drag-over` | Dropzone aktif: border biru, latar biru muda |
| `file-invalid` | Pesan format/ukuran di bawah dropzone |
| `uploading` | Kartu progres: nama file, persen, tombol batal; `beforeunload` aktif |
| `upload-failed` | Pesan galat + tombol "Coba unggah lagi" |
| `list-loading` | Skeleton 6 baris di sidebar |
| `list-empty` | Sidebar: "Belum ada catatan" |
| `list-error` | "Gagal memuat catatan" + coba lagi |

### 2.3 `/dashboard/notes/[id]` (State B)

| `notes.status` | Tampilan |
|---|---|
| `uploading` | Stepper langkah 1 aktif |
| `transcribing` | Langkah 1 selesai, 2 aktif + denial berdenyut, teks "Mentranskripsikan audio…" |
| `analyzing` | Langkah 1–2 selesai, 3 aktif, "Menyusun ringkasan, mind map, dan action items…" |
| `completed` | Pindah ke State C (tanpa reload penuh) |
| `failed` | Ikon galat, `error_message`, tombol **Coba Lagi**, tautan "Hapus catatan" |

Tambahan: `not-found` (404 lembut: "Catatan tidak ditemukan"), `forbidden` (sama, jangan bocorkan keberadaan data), `load-error`.

### 2.4 State C — workspace

Header: judul bisa diedit (`view` / `editing` / `saving` / `save-error`), tanggal + durasi, pemutar, menu `...` (Rename, Copy link?, Hapus). **Copy link tidak ada di PRD → tidak dibuat.**

Tab dan state-nya:

**Summary**
- `ready`: overview (highlight), key points, decisions (disembunyikan bila kosong), Copy Summary.
- `copied`: toast "Ringkasan disalin".
- `partial`: data lama dari versi skema → tampilkan yang ada.

**Transcript**
- `ready`: daftar blok.
- `search-active`: jumlah hasil, highlight `<mark>`, prev/next.
- `no-results`: "Tidak ditemukan 'kata'. Coba kata lain."
- `playing`: blok aktif disorot, auto-scroll halus.
- `empty`: "Transkrip tidak tersedia."

**Mind Map**
- `loading` (dynamic import): skeleton kanvas.
- `ready`: tree horizontal, kontrol zoom in/out/fit, pan, collapse/expand.
- `collapsed`: cabang tertutup.
- `error`: "Mind map gagal dimuat" + coba lagi.

**Action Items**
- `ready`: progres `n dari m selesai`, daftar.
- `toggling`: baris dalam keadaan menunggu, checkbox disabled sementara.
- `toggle-error`: kembalikan nilai + toast "Gagal menyimpan".
- `all-done`: progres penuh, teks "Semua selesai".
- `empty`: "Tidak ada action item spesifik yang terdeteksi dari rekaman ini."

**Global**
- Modal hapus: `closed` / `open` / `deleting` / `delete-error`.
- Drawer mobile: `closed` / `open`.
- `upload-blocked`: upaya menutup tab saat upload.

---

## 3. Navigasi

- Sidebar → pilih note: klik baris. Aktif ditandai garis biru + latar.
- `+ New Note` → `/dashboard` (fokus ke dropzone).
- Setelah unggah → `/dashboard/notes/[id]`.
- Tab tidak mengubah URL **[D10]**. Alasan: PRD menyebut tab bukan route; state tab disimpan di query `?tab=transcript` agar refresh dan back tetap wajar.
- Back browser di dalam note → kembali ke daftar. Escape menutup drawer/modal.

---

## 4. Data flow

| Aksi | Sumber data | Setelah mutasi |
|---|---|---|
| Muat daftar | server component → `notes` | Revalidate saat kembali |
| Polling status | `GET /api/notes/[id]` tiap 3 dtk | Berhenti saat final |
| Rename | `PATCH /api/notes/[id]` | Optimistic; rollback bila gagal |
| Hapus | `DELETE /api/notes/[id]` | Redirect `/dashboard` |
| Toggle action item | `PATCH /api/action-items/[id]` | Optimistic; rollback bila gagal |
| Retry | `POST /api/notes/[id]/retry` | Status → `transcribing`, polling jalan lagi |
| Seek audio | state klien (`currentTime`) | Tidak menyentuh server |

---

## 5. Component tree

```
RootLayout (font, ThemeProvider, TooltipProvider, Toaster)
└── AppShell
    ├── Sidebar
    │   ├── Brand
    │   ├── NewNoteButton
    │   ├── NoteList
    │   │   └── NoteListItem × n (judul, meta, StatusBadge)
    │   └── UserFooter (email, ThemeToggle, Logout)
    ├── MobileDrawer (Sidebar di dalam Sheet)
    └── Main
        ├── [State A] UploadView
        │   ├── UploadHeading
        │   ├── Dropzone
        │   ├── FileConstraints
        │   └── UploadProgress
        ├── [State B] ProcessingView
        │   ├── ProcessingStepper
        │   ├── StatusPill
        │   └── ErrorPanel (RetryPanel)
        └── [State C] NoteWorkspace
            ├── NoteHeader
            │   ├── EditableTitle
            │   ├── NoteMeta
            │   └── NoteActionsMenu → DeleteDialog
            ├── AudioPlayer
            │   ├── PlayButton
            │   ├── Scrubber
            │   ├── TimeDisplay
            │   └── SpeedToggle
            ├── NoteTabs
            └── TabPanel
                ├── SummaryPanel → OverviewCard, KeyPoints, Decisions, CopySummary
                ├── TranscriptPanel → TranscriptSearch, TranscriptList → TranscriptBlock, SpeakerBadge
                ├── MindMapPanel → MindMapCanvas, MapControls
                └── ActionItemsPanel → ActionProgress, ActionRow × n, ActionEmpty
```

Context yang dipakai: `AudioPlayerProvider` (waktu, play/pause, seek, speed) agar tab Transcript bisa mengendalikan pemutar. Satu provider per halaman note.

---

## 6. Inventaris komponen

| # | Komponen | Dasar | Prioritas |
|---|---|---|---|
| 1 | Button, IconButton, Spinner | shadcn Button | M |
| 2 | Input, Label, FieldError | shadcn Form | M |
| 3 | Card / Panel | div + border | M |
| 4 | Tabs | shadcn Tabs | M |
| 5 | Dialog (hapus) | shadcn Dialog | M |
| 6 | Sheet (drawer mobile) | shadcn Sheet | M |
| 7 | DropdownMenu (`...`) | shadcn DropdownMenu | M |
| 8 | Tooltip | shadcn Tooltip | S |
| 9 | Toast (Sonner) | shadcn Sonner | S |
| 10 | Skeleton | shadcn Skeleton | S |
| 11 | Progress | shadcn Progress | S |
| 12 | Checkbox | shadcn Checkbox | M |
| 13 | Badge / Pill | span | M |
| 14 | Sidebar | custom | M |
| 15 | NoteListItem | custom | M |
| 16 | Dropzone | custom + input file | M |
| 17 | UploadProgress | custom | S |
| 18 | ProcessingStepper | custom + motion | M |
| 19 | StatusBadge | custom | M |
| 20 | RetryPanel | custom | S |
| 21 | EditableTitle | custom | M |
| 22 | AudioPlayer | `<audio>` + custom | M |
| 23 | SpeedToggle | ToggleGroup | S |
| 24 | Scrubber | input range custom | S |
| 25 | NoteTabs | Tabs | M |
| 26 | SummaryPanel | custom | M |
| 27 | KeyPoints / Decisions | custom | S |
| 28 | CopySummaryButton | custom + clipboard | S |
| 29 | TranscriptSearch | Input + kontrol hasil | M |
| 30 | TranscriptBlock | custom | M |
| 31 | SpeakerBadge | custom + hash warna | S |
| 32 | MindMapCanvas | React Flow | M |
| 33 | MapControls | React Flow Controls | S |
| 34 | ActionProgress | custom | S |
| 35 | ActionRow | custom + Checkbox | M |
| 36 | ActionEmpty | custom | S |
| 37 | DeleteDialog | Dialog | M |
| 38 | ThemeToggle | next-themes | C |
| 39 | SkipLink | a | S |
| 40 | BlurGuard (beforeunload) | hook | S |

Prioritas: M = wajib MVP, S = wajib tapi sederhana, C = opsional (dark mode).

---

## 7. Responsif

| Lebar | Perilaku |
|---|---|
| ≥1280px | Sidebar 260px tetap, konten lega, Summary 760px di tengah |
| 1024–1279px | Sidebar 260px, konten menyusut, Summary penuh lebar |
| 768–1023px | Sidebar jadi drawer, tombol menu di top bar, tab bisa digeser |
| <768px | Satu kolom, top bar 56px, pemutar sticky bawah, target sentuh 44px, tabel/mind map bisa digeser |

Tidak ada scroll horizontal di level halaman pada semua lebar.
