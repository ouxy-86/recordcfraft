# Design System Master — recordcfraft

> **CARA PAKAI:** Saat membangun satu halaman, cek dulu `design-system/recordcfraft/pages/[nama-halaman].md`.
> Jika file itu ada, aturannya **mengalahkan** file Master ini.
> Jika tidak ada, ikuti aturan di bawah ini.

---

**Proyek:** recordcfraft
**Dibuat:** 9 Desember 2026 (dari `--design-system` ui-ux-pro-max dengan dial di bawah), lalu disesuaikan dengan PRD §5
**Kategori:** Aplikasi produktivitas / app shell
**Design Dials:** Variance 2/10 (Terpusat / Minimal) | Motion 2/10 (Halus) | Density 9/10 (Padat / Dashboard)

**Catatan penyesuaian:** alat generator mengusulkan pola landing page (Hero + Features + CTA) dan palet "AI ungu + pink". Keduanya diganti. Produk ini adalah ruang kerja aplikasi, bukan landing page. PRD juga sudah menetapkan warna (biru royal `#2563EB` di atas putih) dan jenis huruf. Nilai bertanda **(PRD)** berasal dari PRD dan wajib dipakai. Nilai bertanda **(generated)** berasal dari hasil alat.

---

## Aturan Global

### Palet Warna — Terang (default)

| Peran | Hex | Variabel CSS |
|------|-----|--------------|
| Primary | `#2563EB` | `--color-primary` (PRD) |
| On Primary | `#FFFFFF` | `--color-on-primary` |
| Background | `#FFFFFF` | `--color-background` (PRD) |
| Background Secondary | `#F8FAFC` | `--color-background-secondary` (PRD) |
| Foreground | `#0F172A` | `--color-foreground` |
| Muted | `#F1F5F9` | `--color-muted` |
| Muted Foreground | `#475569` | `--color-muted-foreground` |
| Border | `#E2E8F0` | `--color-border` (PRD) |
| Ring / Fokus | `#2563EB` | `--color-ring` |
| Destructive | `#EF4444` | `--color-destructive` (PRD, status: gagal) |
| Status: Proses | `#F59E0B` | `--color-processing` (PRD) |
| Status: Selesai | `#10B981` | `--color-completed` (PRD) |
| Status: Gagal | `#EF4444` | `--color-failed` (PRD) |

### Palet Warna — Gelap (tema opsional)

| Peran | Hex | Variabel CSS |
|------|-----|--------------|
| Background | `#09090B` | `--color-background` |
| Background Secondary | `#121215` | `--color-background-secondary` |
| Foreground | `#FAFAFA` | `--color-foreground` |
| Muted | `#18181B` | `--color-muted` |
| Muted Foreground | `#A1A1AA` | `--color-muted-foreground` |
| Border | `#27272A` | `--color-border` |
| Primary | `#3B82F6` | `--color-primary` |

**Aturan warna:**
- Hanya satu warna aksen: biru royal. Jangan tambah warna tombol utama kedua (Variance 2/10).
- Warna status tidak boleh berdiri sendiri. Selalu pasang dengan ikon atau teks (`color-not-only`).
- Uji pasangan warna mode gelap satu per satu. Jangan anggap nilai mode terang otomatis lolos.
- Kontras teks minimal 4.5:1. Garis batas dan pemisah harus tetap terlihat di kedua tema.

### Tipografi (PRD)

| Pemakaian | Huruf | Token |
|-----------|-------|-------|
| UI dan judul | Plus Jakarta Sans | `--font-sans` |
| Timestamp, durasi, metadata | JetBrains Mono | `--font-mono` |

```css
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
```

**Skala huruf:** 12 / 14 / 16 / 18 / 24 / 32. Teks isi 16px, line-height 1.5. Label 14px, berat 500. Judul berat 600–700.

**Aturan:**
- Timestamp dan penghitung memakai `font-variant-numeric: tabular-nums`. Lebar angka waktu tidak boleh bergeser saat audio berjalan.
- Panjang baris teks 65–75 karakter. Karena itu tab Summary dibatasi 760px.
- Tidak ada teks di bawah 12px.

### Variabel Jarak (generated, Density 9/10)

| Token | Nilai | Pemakaian |
|-------|-------|-----------|
| `--space-xs` | `2px` / `0.125rem` | Jarak rapat |
| `--space-sm` | `4px` / `0.25rem` | Jarak ikon, spasi dalam baris |
| `--space-md` | `8px` / `0.5rem` | Padding standar |
| `--space-lg` | `12px` / `0.75rem` | Padding bagian |
| `--space-xl` | `16px` / `1rem` | Jarak besar |
| `--space-2xl` | `24px` / `1.5rem` | Margin antar bagian |
| `--space-3xl` | `32px` / `2rem` | Padding empty state |

Skala padat dipakai untuk daftar sidebar, blok transkrip, dan action items. Area baca (Summary) boleh naik satu tingkat: 16–24px antar bagian.

### Radius dan Bayangan (generated)

| Token | Nilai | Pemakaian |
|-------|-------|-----------|
| `--radius-sm` | `6px` | Badge, pill, checkbox |
| `--radius-md` | `8px` | Tombol, input |
| `--radius-lg` | `12px` | Kartu, dropzone |
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | Bar sticky, kartu |
| `--shadow-md` | `0 4px 6px rgba(0,0,0,0.08)` | Dropdown, modal |
| `--shadow-lg` | `0 10px 15px rgba(0,0,0,0.10)` | Khusus modal |

Di dalam app shell, bayangan dipakai hemat, bukan sebagai hiasan. Permukaan dipisahkan dengan garis batas.

---

## Tata Letak — App Shell

```
┌──────────────┬──────────────────────────────────────────────┐
│ Sidebar 260  │ Bar atas: judul (bisa diedit) · meta · aksi  │
│              ├──────────────────────────────────────────────┤
│ + Catatan Baru                                               │
│              │ Pemutar audio sticky                         │
│ daftar       ├──────────────────────────────────────────────┤
│ catatan      │ Tab: Summary · Transcript · Mind Map ·       │
│ (scroll)     │      Action Items (3)                        │
│              ├──────────────────────────────────────────────┤
│ email        │ Area konten (scroll)                         │
│ Keluar       │                                              │
└──────────────┴──────────────────────────────────────────────┘
```

- Desktop ≥1024px: 2 kolom, sidebar tetap 260px, konten mengikuti lebar.
- Di bawah 1024px: sidebar menjadi drawer dengan tombol pembuka di bar atas. Drawer menutup saat pindah halaman dan saat tombol Escape ditekan.
- Area konten yang memegang scroll. Jangan buat area scroll bertingkat di dalamnya.
- Elemen sticky (pemutar, bar tab) harus menyisakan ruang agar tidak menutupi kontrol yang sedang fokus (`focus-not-obscured`).
- Lebar kontainer: Summary 760px, dropzone 600px, mind map selebar area dengan tinggi minimal 500px.
- Breakpoint: 375 / 768 / 1024 / 1440. Tidak boleh ada scroll horizontal di semua lebar.

---

## Spesifikasi Komponen

### Tombol

```css
.btn-primary {
  background: var(--color-primary);
  color: #FFFFFF;
  padding: 8px 16px;
  border-radius: var(--radius-md);
  font-weight: 600;
  font-size: 14px;
  transition: background-color 150ms ease;
  cursor: pointer;
}
.btn-primary:hover { filter: brightness(0.95); }
.btn-primary:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-ghost {
  background: transparent;
  color: var(--color-muted-foreground);
  border-radius: var(--radius-md);
  padding: 8px 12px;
}
.btn-ghost:hover { background: var(--color-muted); color: var(--color-foreground); }
```

- Satu aksi utama per layar (`primary-action`).
- `+ Catatan Baru` adalah satu-satunya tombol utama selebar penuh di sidebar.
- Aksi hapus memakai `--color-destructive` dan dipisah dari aksi utama (`destructive-emphasis`).
- Jangan pakai `transform: translateY` saat hover. Di daftar padat efek ini membuat baris bergoyang (`layout-shift-avoid`).

### Kartu

```css
.card {
  background: var(--color-card);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-2xl);
}
```

Kartu tidak bisa diklik secara default. Jika kartu bisa diklik, beri perubahan warna garis saat hover dan `cursor-pointer`.

### Input

```css
.input {
  padding: 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 16px; /* mencegah zoom otomatis di iOS */
  background: var(--color-background);
}
.input:focus-visible {
  border-color: var(--color-primary);
  outline: 2px solid var(--color-ring);
  outline-offset: 1px;
}
```

Setiap kolom punya label yang terlihat. Teks galat diletakkan di bawah kolom dan dihubungkan dengan `aria-describedby`.

### Judul yang Bisa Diedit

- Mode baca terlihat seperti judul, bukan seperti kolom input.
- Klik atau tekan Enter membuka mode edit. Escape membatalkan. Blur atau Enter menyimpan.
- Perubahan langsung tampil di layar. Jika gagal, kembalikan nilai lama dan tampilkan pesan singkat.
- `aria-live="polite"` mengumumkan "Judul tersimpan".

### Badge Status

| Status | Warna | Label |
|--------|-------|-------|
| `uploading` / `transcribing` / `analyzing` | `--color-processing` | "Memproses…" dengan titik berdenyut |
| `completed` | `--color-completed` | disembunyikan di daftar; tampil sebagai centang di detail |
| `failed` | `--color-failed` | "Gagal" + ikon |

Badge = ikon + teks. Jangan hanya warna.

### Pemutar Audio

- Sticky di bawah bar atas. Tingginya tetap. Padding konten memperhitungkan tinggi ini.
- Scrubber dan pilihan kecepatan adalah tombol dengan nama aksesibel. Angka waktu memakai angka tabular.
- Kecepatan putar berupa grup tombol 4 pilihan: 1x / 1.25x / 1.5x / 2x.
- Papan ketik: Space = putar/jeda, ← / → = mundur/maju 5 detik, hanya saat fokus ada di dalam pemutar.
- Klik timestamp di tab Transcript memindahkan posisi audio lalu memutar.

### Tab

- 4 tab, satu baris. Di layar kecil, tab digeser mendatar, bukan labelnya yang mengecil.
- Tab aktif: teks biru + garis bawah 2px. Jangan hanya warna; tambah perubahan berat huruf.
- Navigasi dengan tombol panah. Fokus mengikuti tab yang dipilih.

### Blok Transkrip

- Badge pembicara dengan warna tetap per nama pembicara (hash nama, bukan nomor urut baris).
- Tombol timestamp: monospace, `mm:ss`, garis bawah saat hover, area sentuh minimal 24px.
- Blok yang sedang diputar: garis kiri `--color-primary` dan latar sangat tipis.
- Hasil pencarian disorot dengan `<mark>`. Tampilkan "12 hasil" dan tombol berikutnya/sebelumnya.

### Baris Action Item

- Area klik checkbox minimal 24×24px, dengan area klik baris 44px.
- Selesai: teks dicoret + warna redup, baris tetap di tempat (tidak dihapus, tidak berpindah urutan).
- Bar progres di atas daftar: `2 dari 5 selesai`, dengan label teks untuk pembaca layar.

### Dropzone

- Garis putus-putus, `--radius-lg`, konten di tengah, tinggi minimal 240px.
- Seluruh area adalah tombol. Papan ketik: Enter atau Space membuka pemilih file (`dragging-alternative`).
- Keterangan batasan di bawah: "MP3, WAV, M4A, WEBM • Maks. 50MB".

### Modal (konfirmasi hapus)

- Lapisan luar `rgba(0,0,0,0.5)`, tanpa blur di app shell (`blur-purpose`: blur hanya untuk konteks penutupan, di sini dilewati agar teks tetap tajam).
- Lebar maksimal 480px. Fokus dikurung di dalam modal. Escape menutup. Fokus kembali ke tombol pemicu.

---

## Panduan Gaya

**Gaya:** Minimalism & Swiss Style (generated)

**Kata kunci:** Bersih, sederhana, fungsional, kontras tinggi, geometris, berbasis grid, esensial

**Cocok untuk:** Aplikasi enterprise, dashboard, platform SaaS, alat profesional

**Efek utama:** Hover halus (150–200ms), tanpa bayangan dekoratif, hierarki huruf jelas, tampil cepat

### Pola Layar (mengganti "Hero + Features + CTA")

**Nama pola:** Workspace dua kolom

1. Sidebar: merek, satu aksi utama, riwayat yang bisa digulir beserta status
2. Bar atas: judul yang bisa diedit, metadata, menu aksi
3. Pemutar sticky
4. Bar tab
5. Area konten (salah satu: kosong, memproses, summary, transcript, mind map, action items)

Aplikasi ini tidak punya bagian pemasaran di dalamnya. Tidak ada hero, tidak ada testimoni, tidak ada blok harga.

---

## Gerak / Animasi (generated, Motion 2/10 — Halus)

| Keperluan | Durasi | Easing |
|-----------|--------|--------|
| Hover / fokus | 150ms | ease-out |
| Pindah tab, ganti panel | 200ms | ease-out |
| Modal masuk | 200ms translateY(4px) + fade | ease-out |
| Modal keluar | 120ms | ease-in |
| Denyut status proses | loop 1.8s | ease-in-out |

**Aturan:**
- Animasikan `transform` dan `opacity` saja. Jangan animasikan width, height, top, atau left.
- Satu elemen beranimasi per layar. Denyut status proses adalah satu-satunya animasi berulang.
- Hormati `prefers-reduced-motion`: hentikan denyut, ganti dengan titik statis dan teks.
- Tidak ada efek muncul saat scroll di area kerja. Konten dibaca, bukan dipamerkan.
- Animasi harus bisa dihentikan dan tidak boleh menghalangi input.

---

## Pola Terlarang (JANGAN dipakai)

- ❌ **Bagian landing page di dalam aplikasi** (hero, grid fitur, pita CTA)
- ❌ **Warna aksen kedua** (gradien ungu/pink gaya AI)
- ❌ **Emoji sebagai ikon** — pakai ikon SVG Lucide, satu set, satu ketebalan garis
- ❌ **Tidak ada `cursor: pointer`** pada elemen yang bisa diklik
- ❌ **Hover yang menggeser tata letak** — jangan pakai scale atau translate pada baris daftar
- ❌ **Teks kontras rendah** — minimal 4.5:1, 3:1 hanya untuk teks besar
- ❌ **Perubahan status tanpa transisi** — selalu 150–300ms
- ❌ **Fokus tidak terlihat** — ring 2px, offset 2px
- ❌ **Warna sebagai satu-satunya penanda** status atau pembicara
- ❌ **Angka proporsional** untuk waktu dan penghitung
- ❌ **Area scroll bertingkat**
- ❌ **Lebih dari satu tombol utama per layar**
- ❌ **Kontrol buatan sendiri** padahal kontrol bawaan cukup (checkbox, input file)

---

## Daftar Periksa Sebelum Serah Terima

Sebelum menyerahkan kode UI, pastikan:

- [ ] Warna hanya dari token di atas; tidak ada hex mentah di komponen
- [ ] Hanya satu warna aksen; warna status selalu ada ikon atau teks
- [ ] Semua ikon dari satu set (Lucide), ketebalan garis sama
- [ ] `cursor-pointer` ada di semua elemen yang bisa diklik
- [ ] Status hover dan fokus terlihat, transisi 150–300ms
- [ ] Kontras teks mode terang ≥ 4.5:1; mode gelap diuji terpisah
- [ ] `prefers-reduced-motion` dihormati
- [ ] Timestamp dan penghitung memakai angka tabular
- [ ] Responsif di 375 / 768 / 1024 / 1440, tanpa scroll horizontal
- [ ] Pemutar sticky dan bar tab tidak menutupi kontrol yang sedang fokus
- [ ] Drawer sidebar menutup saat pindah halaman dan saat Escape
- [ ] Setiap aksi merusak data memakai modal konfirmasi
- [ ] Empty state menyebut langkah berikutnya, bukan hanya "tidak ada data"
