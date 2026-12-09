# Wireframes — recordcfraft

Semua layar dan state. Lebar acuan 1440px desktop, 390px mobile.
Legenda: `[ ]` tombol, `( )` input, `●` status proses, `✓` selesai, `!` gagal.

---

## 1. Login — `/login`

### 1.1 Desktop, state `idle`

```
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│                     recordcfraft                             │
│                                                              │
│                 ┌──────────────────────────┐                 │
│                 │  Masuk ke workspace      │                 │
│                 │  Gunakan email kerja.    │                 │
│                 │                          │                 │
│                 │  Email                   │                 │
│                 │  ( nama@perusahaan.com ) │                 │
│                 │                          │                 │
│                 │  [   Kirim tautan  →   ] │                 │
│                 │                          │                 │
│                 │  Kami akan mengirim      │                 │
│                 │  tautan masuk dan kode   │                 │
│                 │  6 digit.                │                 │
│                 └──────────────────────────┘                 │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```
Kartu 400px, radius 12px, border 1px, tanpa bayangan besar. Logo wordmark 20/700 di atas kartu.

### 1.2 State `sent` — form OTP

```
┌──────────────────────────────┐
│  Cek email Anda              │
│  Tautan dan kode dikirim ke  │
│  nama@perusahaan.com  [Ubah] │
│                              │
│  Kode 6 digit                │
│  ( _ )( _ )( _ )( _ )( _ )( _ )   ← auto-advance, paste 6 digit
│                              │
│  [     Verifikasi     ]      │
│                              │
│  Kirim ulang dalam 00:42     │
└──────────────────────────────┘
```

### 1.3 State galat (variasi pada kartu yang sama)

| State | Tampilan |
|---|---|
| `invalid-email` | Border kolom merah, teks "Masukkan alamat email yang valid." |
| `sending` | Tombol disabled, spinner, label tetap "Mengirim…" |
| `otp-invalid` | "Kode tidak valid atau sudah kedaluwarsa." + fokus ke kolom pertama |
| `rate-limited` | "Terlalu banyak percobaan. Coba lagi dalam 01:00." |
| `link-invalid` | "Tautan sudah dipakai atau kedaluwarsa." + [Kirim tautan baru] |

### 1.4 Mobile (390px)

```
┌─────────────────────┐
│  recordcfraft       │
│                     │
│  Masuk ke workspace │
│  Email              │
│  ( nama@mail.com  ) │
│  [  Kirim tautan  ] │
│  Catatan kecil      │
└─────────────────────┘
```
Padding 20px, kartu tanpa border di mobile (menyatu dengan latar).

---

## 2. Dashboard — State A, `empty`

```
┌──────────────┬───────────────────────────────────────────────────────┐
│ recordcfraft │  ☰  Unggah rekaman meeting                            │
│              │                                                       │
│ [ + New Note]│                                                       │
│              │        ┌─────────────────────────────────┐            │
│ Catatan      │        │                                 │            │
│ ┌──────────┐ │        │            ┌─────┐              │            │
│ │ Weekly   │ │        │            │  ↑  │              │            │
│ │ 2 jam    │ │        │            └─────┘              │            │
│ └──────────┘ │        │   Tarik & lepas audio meeting   │            │
│ ┌──────────┐ │        │   di sini, atau klik memilih    │            │
│ │ Design   │ │        │              file               │            │
│ │ kemarin  │ │        │                                 │            │
│ └──────────┘ │        │  MP3, WAV, M4A, WEBM, OGG •     │            │
│              │        │         Maks. 50MB              │            │
│              │        └─────────────────────────────────┘            │
│              │                    600px                              │
│ nama@mail    │                                                       │
│ [ Dark ][→]  │                                                       │
└──────────────┴───────────────────────────────────────────────────────┘
```
- Sidebar 260px, latar `#F8FAFC`, border kanan 1px.
- Dropzone di tengah vertikal dan horizontal, 600×240px.
- `+ New Note` selebar sidebar, biru.

### 2.1 Variasi state

| State | Perubahan |
|---|---|
| `drag-over` | Border dropzone biru solid, latar `#EFF6FF`, ikon membesar 4px |
| `file-invalid` | Di bawah dropzone: `! Format tidak didukung. Gunakan MP3, WAV, M4A, WEBM, atau OGG.` atau `! Ukuran file 62MB. Maksimal 50MB.` |
| `uploading` | Dropzone diganti kartu progres: nama file, `42%`, bar 4px, `[Batal]`, teks "Jangan tutup tab ini." |
| `upload-failed` | Kartu progres berganti pesan galat + `[Coba lagi]` |
| `list-empty` | Sidebar: "Belum ada catatan. Unggah rekaman pertama Anda." |
| `list-loading` | 6 baris skeleton 56px |

### 2.2 Mobile — drawer

```
┌─────────────────────────┐
│ ☰  recordcfraft     ⋯  │
├─────────────────────────┤
│                          │
│   (dropzone 100%)        │
│   240px tinggi           │
│                          │
└─────────────────────────┘
   ↓ ketuk ☰
┌───────────────┬─────────┐
│ recordcfraft  │▓▓▓▓▓▓▓▓ │
│ [ + New Note] │▓ overlay│
│ Catatan       │▓ 0.4   │
│ ...           │▓        │
│ nama@mail     │▓        │
└───────────────┴─────────┘
```
Drawer 280px dari kiri, overlay hitam 40%, Escape menutup.

---

## 3. Processing — State B

```
┌──────────────┬───────────────────────────────────────────────────────┐
│ recordcfraft │  Weekly Product Sync            ● Memproses    ⋯     │
│              │  9 Des 2026 · 34:12                                   │
│ [ + New Note]│  ─────────────────────────────────────────────────    │
│              │                                                       │
│ Weekly  ●    │          ┌────────────────────────────┐               │
│ Design       │          │  ✓  Unggah audio           │               │
│              │          │  │                         │               │
│              │          │  ◉  Transkripsi percakapan │               │
│              │          │  │   Mentranskripsikan…     │               │
│              │          │  ○  Ringkasan, mind map,   │               │
│              │          │     action items           │               │
│              │          │                            │               │
│              │          │  Biasanya 1–3 menit untuk  │               │
│              │          │  rekaman 30 menit.         │               │
│              │          └────────────────────────────┘               │
│ nama@mail    │                                                       │
└──────────────┴───────────────────────────────────────────────────────┘
```
Kartu 420px, di tengah. Langkah aktif: cincin biru berdenyut 1.6s. Garis penghubung 2px abu, biru untuk langkah selesai.

### 3.1 `failed`

```
┌──────────────────────────────┐
│            !                 │
│   Pemrosesan gagal           │
│                              │
│   Audio terlalu pendek atau  │
│   tidak terdeteksi           │
│   percakapan yang jelas.     │
│                              │
│   [ Coba Lagi ]  [ Hapus ]   │
└──────────────────────────────┘
```
Pesan memakai `error_message` dari database apa adanya.

### 3.2 Mobile

```
┌─────────────────────┐
│ ☰ Weekly Sync   ●   │
│ 9 Des · 34:12       │
├─────────────────────┤
│  ✓ Unggah audio     │
│  ◉ Transkripsi      │
│  ○ Ringkasan        │
│  [ Coba Lagi ]      │
└─────────────────────┘
```

---

## 4. Workspace — State C

### 4.1 Kerangka desktop

```
┌──────────────┬───────────────────────────────────────────────────────┐
│ recordcfraft │  Weekly Product Sync                    ⋯            │  ← judul editable
│              │  9 Des 2026 · 34:12 · 5 action items                   │
│ [ + New Note]│ ─────────────────────────────────────────────────────  │
│              │  ▶  ──────●────────────  12:04 / 34:12  1x 1.25x 1.5x 2x│  ← pemutar sticky 56px
│ Weekly  ✓    │ ─────────────────────────────────────────────────────  │
│ Design       │  Summary   Transcript   Mind Map   Action Items (3)    │  ← tab 44px
│ Q4 Plan      │ ═══════                                                │
│              │ ─────────────────────────────────────────────────────  │
│              │                                                        │
│              │            ┌──────────────────────────┐                │
│              │            │  Ringkasan Eksekutif     │                │
│              │            │  (highlight lembut)      │                │
│              │            └──────────────────────────┘                │
│              │            Poin Diskusi Utama                          │
│              │            • ...                                       │
│              │            Keputusan                                   │
│              │            ✓ ...                                       │
│ nama@mail    │                                [ Copy Summary ]        │
└──────────────┴───────────────────────────────────────────────────────┘
```

### 4.2 Tab Summary

```
                         760px, rata tengah
┌────────────────────────────────────────────────────────┐
│ ┌────────────────────────────────────────────────────┐ │
│ │ Ringkasan Eksekutif            [Copy Summary]      │ │
│ │ Tim sepakat menunda rilis ...                       │ │
│ └────────────────────────────────────────────────────┘ │  latar #EFF6FF, border kiri 2px biru
│                                                        │
│ Poin Diskusi Utama                                     │
│ • Kualitas audio pada rekaman mingguan ...             │
│ • Prioritas Q4 bergeser ke stabilitas ...              │
│ • Anggaran lisensi tools ...                           │
│                                                        │
│ Keputusan                                              │
│ ✓ Rilis dipindah ke 20 Desember                        │
│ ✓ Design freeze Jumat                                  │
│                                                        │
└────────────────────────────────────────────────────────┘
```
Bagian **Keputusan** tidak dirender bila `decisions` kosong.
State `copied`: tombol berubah "Tersalin ✓" 2 detik + toast.

### 4.3 Tab Transcript

```
┌────────────────────────────────────────────────────────┐
│ [ 🔍 Cari di transkrip…            ]   12 hasil  ‹ ›   │
├────────────────────────────────────────────────────────┤
│ ┌──────────┐ 02:14                                     │
│ │Speaker A │ Kami mulai dari status rilis minggu ini…   │  ← blok aktif: border kiri biru
│ └──────────┘                                          │
│ ┌──────────┐ 02:41                                     │
│ │Speaker B │ Ada dua risiko yang perlu kita bahas…     │
│ └──────────┘                                          │
│ ┌──────────┐ 03:05                                     │
│ │Speaker A │ Setuju. Kita geser tanggalnya.            │
│ └──────────┘                                          │
└────────────────────────────────────────────────────────┘
```
- Badge pembicara: pill 6px radius, warna deterministik per nama, teks 12/500.
- Timestamp: tombol mono 12px, garis bawah saat hover, klik = seek + play.
- Search aktif: semua kecocokan `<mark>` kuning lembut; hasil pertama di-scroll.

```
State kosong pencarian:
┌────────────────────────────────────────┐
│ Tidak ditemukan "roadmap".             │
│ Coba kata lain atau periksa ejaan.     │
└────────────────────────────────────────┘
```

### 4.4 Tab Mind Map

```
┌────────────────────────────────────────────────────────┐
│                                        [−] [100%] [+] [⛶]│
│   ┌──────────────┐                                     │
│   │ Topik Utama  │                                     │
│   └──────┬───────┘                                     │
│          ├──► ┌────────────┐  ┌────────────┐           │
│          │    │ Rilis Q4   │─►│ Risiko     │           │
│          │    └────────────┘  └────────────┘           │
│          └──► ┌────────────┐                           │
│               │ Anggaran   │                           │
│               └────────────┘                           │
│                                                        │
└────────────────────────────────────────────────────────┘
min-height 500px
```
- Arah kiri → kanan. Node radius 8px, border 1px, latar putih, label 13/500, maks 3 baris.
- Node dengan anak punya tombol collapse `[−]`/`[+]` di sisi kanan.
- Kontrol: zoom in, zoom out, persen, fit, plus petunjuk "Seret untuk menggeser".
- Fokus keyboard: node bisa difokuskan, Enter collapse/expand.

### 4.5 Tab Action Items

```
┌────────────────────────────────────────────────────────┐
│ 3 dari 8 selesai                                       │
│ ██████████░░░░░░░░░░░░░░░░                             │
├────────────────────────────────────────────────────────┤
│ ☐  Siapkan changelog rilis 20 Des      [Budi] [20 Des] │
│ ☑  ~~Kirim ringkasan ke stakeholder~~  [Sari]          │  ← dicoret, opacity .55
│ ☐  Review anggaran tools Q1                            │
│ ☐  Jadwalkan design freeze Jumat                       │
└────────────────────────────────────────────────────────┘
```
- Checkbox 18px, area klik baris 44px, hover baris `#F1F5F9`.
- Pill assignee: latar abu, ikon user 12px. Pill due date: ikon kalender.
- State `toggle-error`: checkbox kembali, toast merah "Gagal menyimpan. Coba lagi."

```
Empty:
┌────────────────────────────────────────┐
│  Tidak ada action item spesifik yang   │
│  terdeteksi dari rekaman ini.          │
└────────────────────────────────────────┘
```

### 4.6 Menu `...` dan dialog hapus

```
┌──────────────────┐
│ Ganti judul      │
│ Hapus catatan    │  ← teks merah
└──────────────────┘

┌────────────────────────────────────┐
│ Hapus catatan?                     │
│ Catatan "Weekly Product Sync" dan  │
│ file audionya akan dihapus permanen│
│                                    │
│            [ Batal ]  [ Hapus ]    │
└────────────────────────────────────┘
```
Saat `deleting`: tombol Hapus disabled + spinner. Escape = Batal.

### 4.7 Mobile workspace

```
┌─────────────────────────┐
│ ☰  Weekly Sync      ⋯  │
├─────────────────────────┤
│ Summary ▸ Transcript ▸  │  ← tab bisa digeser
├─────────────────────────┤
│ Ringkasan Eksekutif     │
│ ...                     │
│                         │
├─────────────────────────┤
│ ▶  ───●────  12:04  1x  │  ← pemutar sticky di bawah
└─────────────────────────┘
```
Pemutar pindah ke bawah (sticky bottom) agar tidak menutupi judul. Jarak aman bawah 56px + `env(safe-area-inset-bottom)`.

---

## 5. State global

| State | Tampilan |
|---|---|
| 404 note | Kartu: "Catatan tidak ditemukan" + [Kembali ke dashboard] |
| Sesi habis | Redirect `/login?next=/dashboard/notes/x` + pesan "Sesi berakhir" |
| Loading note | Skeleton: header 1 baris, pemutar 56px, panel 3 blok |
| Offline | Banner tipis di atas: "Anda sedang offline. Perubahan mungkin gagal." |
| Error server | "Terjadi kesalahan. Coba muat ulang." + tombol |
| Upload aktif lalu tutup tab | Dialog bawaan browser (beforeunload) |

---

## 6. Catatan implementasi wireframe

- Semua angka waktu memakai JetBrains Mono 12px `tabular-nums`.
- Ikon dari Lucide, ukuran 16/18/20, ketebalan 1.75.
- Tidak ada ilustrasi. Empty state memakai ikon garis tunggal + dua kalimat.
- Fokus ring 2px biru offset 2px terlihat di semua state di atas.
- Semua layar diuji pada 375 / 768 / 1024 / 1440.
