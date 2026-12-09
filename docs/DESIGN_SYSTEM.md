# Design System — recordcfraft

Arah visual: **Teal Treasury** (referensi `teal-treasury-landing`).
Krem seperti kertas, teal gelap sebagai tinta, olive-gold sebagai aksen, tipografi editorial besar, garis 1px, bayangan lembut.

Dokumen ini menggantikan arah sebelumnya (lavender/cyan/violet) untuk landing page dan dashboard.

---

## 1. Prinsip

1. **Kertas, bukan layar.** Latar krem `#F5F3EB`; panel putih hanya untuk konten yang dibaca.
2. **Satu aksen.** Olive-gold `#898447` hanya untuk penekanan, garis aktif, dan angka kunci.
3. **Garis tipis 1px.** Pemisah memakai `--border`, bukan bayangan tebal.
4. **Tipografi editorial.** Judul besar, tracking rapat, berat 400. Teks isi 14–15px.
5. **Gerak tenang.** 180–850ms, hanya `transform` dan `opacity`, hormati reduced motion.

---

## 2. Token

| Token | Light | Dark | Pakai untuk |
|---|---|---|---|
| `--background` | `#F5F3EB` | `#0E1A19` | Kertas halaman |
| `--sidebar` | `#F0EDE2` | `#122321` | Sidebar, panel sekunder |
| `--surface` | `#FFFFFF` | `#142926` | Kartu, panel, input |
| `--foreground` | `#303B35` | `#E9ECE2` | Teks isi |
| `--ink` | `#163C3A` | `#F0F2E9` | Judul, teks tegas |
| `--primary` | `#163C3A` | `#C9D3B8` | Tombol utama, aksen kuat |
| `--primary-foreground` | `#F7F5EC` | `#10231F` | Teks di atas primary |
| `--accent` | `#898447` | `#B8B175` | Garis aktif, label, angka kunci |
| `--accent-soft` | `#EFEDDD` | `#23302A` | Latar highlight lembut |
| `--border` | `#DDD9C9` | `#2A3A37` | Garis 1px |
| `--muted` | `#EBE8DC` | `#1B2D2A` | Hover, isian redup |
| `--muted-foreground` | `#6B7770` | `#9AABA3` | Metadata, placeholder |
| `--deep` | `#10302F` | `#0A1615` | Blok gelap (CTA) |
| `--processing` | `#A8842F` | `#D7A94A` | Status proses (PRD amber) |
| `--success` | `#2F7D57` | `#4FAE80` | Status selesai |
| `--danger` | `#A44A3F` | `#D98074` | Status gagal, hapus |

Status memakai warna PRD yang sudah digeser sedikit agar cocok dengan krem. Jangan menambah warna status lain.

---

## 3. Tipografi

| Peran | Font | Ukuran |
|---|---|---|
| Display hero | Inter Tight 400 | `clamp(42px, 6.6vw, 88px)`, lh 0.98, tracking -0.042em |
| Judul bagian | Inter Tight 400 | `clamp(30px, 4.2vw, 50px)`, lh 1.04 |
| Judul kartu | Inter Tight 500 | 18–28px, tracking -0.02em |
| Teks isi | Inter Tight 400 | 14–15px, lh 1.6–1.7 |
| Label mikro | Inter Tight 500 | 11px, uppercase, tracking 0.08em |
| Timestamp | JetBrains Mono | 10–12px, `tabular-nums` |

Aturan: headline tidak pernah bold. Penekanan memakai warna aksen, bukan berat huruf.

---

## 4. Bentuk dan ruang

| Token | Nilai |
|---|---|
| Lebar konten | 1200px, padding 24px |
| Radius | 8px (kecil), 10px (tombol/input), 14px (kartu), 18–22px (panel besar) |
| Tombol | Pill 44px (landing), 32–40px (aplikasi) |
| Garis | 1px `--border` |
| Bayangan | `0 1px 2px rgba(22,60,58,.05), 0 18px 40px -28px rgba(22,60,58,.28)` |
| Spasi bagian | 96–128px di desktop, 64–80px di mobile |

Bezel perangkat: gradien `#1B2422 → #0A1413`, radius 22px, padding 9px, isi radius 14px.

---

## 5. Gerak

| Kejadian | Durasi | Easing |
|---|---|---|
| Reveal saat masuk viewport | 850ms | `cubic-bezier(.16,1,.3,1)` |
| Judul naik dari mask | 1050ms, stagger 60ms | `cubic-bezier(.16,1,.3,1)` |
| Hover tombol | 200ms | ease-out |
| Ganti tab (landing) | 220ms | ease-out |
| Progress bar scroll | pegas ringan | — |

Implementasi: `motion/react` (`useScroll`, `whileInView`, `AnimatePresence`). Tidak menambah GSAP karena `motion` sudah terpasang; polanya sama (mask reveal, fade-up bertahap, parallax ringan).
Hindari animasi ganda pada elemen yang sama.

---

## 6. Pola halaman

**Landing** (`/`)

1. Nav sticky: wordmark, Product, Features, How it Works, Resources, Sign in, Get started. Garis progress gold 2px di bawah nav.
2. Hero: eyebrow, headline 2 baris dengan satu kata gold, satu paragraf pendukung, dua tombol pill, lalu device bezel berisi workspace interaktif. Grid tipis memudar di belakang.
3. Product: judul kiri, empat artefak sebagai daftar bernomor dengan garis.
4. Features: empat blok berselang-seling (teks | panel UI), nomor 01–04.
5. Workflow: judul sticky kiri, empat langkah kanan dengan garis vertikal.
6. Resources: tiga kartu dokumen.
7. CTA: panel teal gelap, headline, dua tombol.
8. Footer: tiga kolom tautan + wordmark raksasa 10% opacity.

**Aplikasi** (`/dashboard`, `/dashboard/notes/[id]`)

Struktur dan fungsi PRD tidak berubah: sidebar 260px, drawer mobile, dropzone, stepper proses, empat tab, pemutar sticky, judul editable, pencarian transkrip, checkbox.

Yang berubah hanya permukaan: sidebar krem, note aktif putih dengan garis 1px, tombol utama teal gelap, underline tab olive, kartu ringkasan `--accent-soft`, progres action item olive, pemutar dengan garis tipis.

---

## 7. Aksesibilitas

- Kontras teks ≥ 4.5:1. Aksen olive di blok gelap diganti `#C8C184`.
- Fokus: outline 2px `--accent`, offset 2px.
- Target sentuh ≥ 44px di mobile.
- Dropzone punya alternatif keyboard (Enter/Space).
- `prefers-reduced-motion` mematikan reveal dan denyut.
- Sticky nav dan pemutar tidak menutupi kontrol yang difokuskan.

---

## 8. Larangan

| Jangan | Lakukan |
|---|---|
| Gradient ungu/lavender, neon | Krem + teal + olive |
| Glassmorphism berat | Panel putih dengan garis 1px |
| Mascot atau ilustrasi 3D | UI produk yang nyata |
| Grid kartu berlebihan | Daftar bernomor dengan garis |
| Dua warna aksen | Satu olive-gold |
| Istilah treasury/keuangan | Istilah meeting dan catatan |
| Harga atau testimoni karangan | Hanya fitur yang ada di PRD |
