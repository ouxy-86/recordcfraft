# Animation Reference Analysis — Teal Treasury Landing

Sumber: `teal-treasury-landing/components/teal-treasury-landing/teal-treasury-landing.tsx`
(satu file, 2735 baris) ditambah `TTL_CSS` di dalamnya.

Tujuan: mendokumentasikan implementasi animasi asli agar recordcfraft bisa
mengadaptasi pola yang sama tanpa menebak-nebak. **Belum ada perubahan kode.**

---

## 1. Ringkasan teknis sumber

- **Library**: `gsap` + `gsap/ScrollTrigger`. Dipanggil di satu `gsap.matchMedia()`
  di dalam `useLayoutEffect` (alias `useIso`), scoped ke `rootRef`.
- **Registrasi**: `gsap.registerPlugin(ScrollTrigger)` di awal efek.
- **Selektor**: `gsap.utils.selector(root)` (`q`) + `one(s)` untuk elemen tunggal.
  Semua target dicari lewat kelas `.ttl-*`.
- **Reduced motion**: `useReduced()` hook (state dari `matchMedia("(prefers-reduced-motion: reduce)")`)
  untuk tween angka dan gerakan pointer. Di `matchMedia`, kondisi
  `motion: "(prefers-reduced-motion: no-preference)"` dan `wide: "(min-width: 900px)"`.
  Jika `motion` false, seluruh blok `mm.add(...)` mengembalikan lebih awal: **tidak ada**
  animasi scroll-linked. CSS juga mematikan semua animasi/transisi lewat
  `@media (prefers-reduced-motion: reduce)`.
- **Refresh**: `ResizeObserver` pada root memanggil `ScrollTrigger.refresh()` setelah
  160 ms setiap kali tinggi halaman berubah (akordion, font, konten host).
- **Cleanup**: `mm.revert()` + `ro.disconnect()` + `clearTimeout(t)` saat unmount.
- **Pin**: **tidak ada** `pin`. Elemen sticky memakai CSS `position: sticky`
  (`.ttl-nav`, `.ttl-stage`).
- **Hover**: memakai properti CSS `translate` (bukan `transform`) agar tidak
  bentrok dengan GSAP untuk `transform`.
- **Overflow**: root memakai `overflow-x: clip`, bukan `hidden`, agar sticky nav dan
  sticky stage tetap bekerja.

---

## 2. Animasi per section

### 2.1 Nav

| Item | Detail |
|---|---|
| File | `teal-treasury-landing.tsx` (komponen `Nav`) |
| Elemen | `.ttl-nav`, `.ttl-progress` |
| Trigger | Scroll global (root) |
| Gerakan | `.ttl-progress`: `scaleX 0 → 1`, `ease: "none"`, `scrub: 0.3`, trigger root, `start: "top top"`, `end: "bottom bottom"` |
| Surface nav | Bukan GSAP; state `scrolled` via `IntersectionObserver` pada sentinel, lalu kelas `data-scrolled` (transisi CSS 0.35s) |

### 2.2 Hero

**Intro timeline** (diputar saat mount, bukan scroll):

```
intro = gsap.timeline({ defaults: { ease: "power4.out" } })
  .from(".ttl-hero-word",  { yPercent: 118, rotate: 3, duration: 1.15, stagger: 0.055 })
  .from(".ttl-hero-fade",  { y: 18, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, "-=0.8")
  .from(".ttl-device-wrap",{ y: 140, autoAlpha: 0, duration: 1.3 }, "-=0.75")
  .from(".ttl-float",      { x: 70, autoAlpha: 0, duration: 1.1, stagger: 0.14 }, "-=0.9")
```

| Item | Detail |
|---|---|
| Elemen headline | `.ttl-hero-word` (kata di dalam mask) |
| Elemen pendukung | `.ttl-hero-fade` (eyebrow, teks, tombol) |
| Elemen produk | `.ttl-device-wrap` |
| Elemen kartu apung | `.ttl-float` |
| Stagger kata | 0.055 s |
| Easing | `power4.out` |

**Device tilt (scroll-linked):**

```
gsap.fromTo(".ttl-device",
  { rotateX: wide ? 24 : 12, scale: wide ? 0.9 : 0.96, y: wide ? -10 : 0 },
  { rotateX: 0, scale: 1, y: 0, ease: "none",
    scrollTrigger: { trigger: ".ttl-device-wrap",
      start: "top 96%", end: wide ? "top 18%" : "top 40%", scrub: 0.7 } })
```

**Parallax kartu apung (hanya `wide`):**

```
gsap.to(".ttl-float-in", {
  y: -70 - i * 60, rotate: i ? 2 : -2, ease: "none",
  scrollTrigger: { trigger: ".ttl-hero", start: "top top", end: "bottom top", scrub: true }
})
```

**Glow hero:**

```
gsap.to(".ttl-hero-glow", {
  yPercent: 30, scale: 1.25, ease: "none",
  scrollTrigger: { trigger: ".ttl-hero", start: "top top", end: "bottom top", scrub: true }
})
```

### 2.3 Benefits

**Statement inks in word by word:**

```
gsap.fromTo(".ttl-bword",
  { opacity: 0.14 },
  { opacity: 1, stagger: 0.05, ease: "none",
    scrollTrigger: { trigger: ".ttl-benefits-text", start: "top 82%", end: "bottom 48%", scrub: true } })
```

**Garis statistik:**

```
gsap.fromTo(".ttl-stat-rule", { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "power3.inOut", stagger: 0.12,
  scrollTrigger: { trigger: ".ttl-stats", start: "top 85%", once: true } })
```

### 2.4 Features (stage sticky)

**Unfold dari inset rounded:**

```
gsap.fromTo(".ttl-stage, .ttl-feat-inline",
  { clipPath: "inset(10% 8% 10% 8% round 36px)", scale: 0.96 },
  { clipPath: "inset(0% 0% 0% 0% round 14px)", scale: 1, ease: "none",
    scrollTrigger: { trigger: el, start: "top 92%", end: "top 40%", scrub: 0.6 } })
```

Morph antar scene dikendalikan oleh `IntersectionObserver` dengan
`rootMargin: "-45% 0px -45% 0px"` pada elemen `[data-feat]`; bukan GSAP.

Pada layar sempit (`< 900px`) stage disembunyikan dan `.ttl-feat-inline`
menampilkan scene per blok.

### 2.5 Rise batch (semua elemen `[data-ttl-rise]`)

```
gsap.set(rise, { y: 34, autoAlpha: 0 })
ScrollTrigger.batch(rise, {
  start: "top 90%", once: true,
  onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, duration: 0.95, ease: "power3.out", stagger: 0.07, overwrite: true }),
})
```

### 2.6 Pricing

**Check ticks draw in:**

```
gsap.fromTo(".ttl-price-check path", { strokeDashoffset: 26 }, { strokeDashoffset: 0, duration: 0.7, ease: "power2.out", stagger: 0.15,
  scrollTrigger: { trigger: ".ttl-price-list", start: "top 80%", once: true } })
```

CSS: `.ttl-price-check path { stroke-dasharray: 26 }`.

### 2.7 Call to action (pointer-lit + grow)

**Grow into frame (scroll):**

```
gsap.fromTo(".ttl-cta", { scale: 0.9, borderRadius: 44 }, { scale: 1, borderRadius: 10, ease: "none",
  scrollTrigger: { trigger: ctaCard, start: "top 98%", end: "top 45%", scrub: 0.6 } })
```

**Blobs mengikuti pointer:**

```
const movers = blobs.map((b, i) => ({
  x: gsap.quickTo(b, "x", { duration: 1.4 + i * 0.5, ease: "power3.out" }),
  y: gsap.quickTo(b, "y", { duration: 1.4 + i * 0.5, ease: "power3.out" }),
}))
// pointermove: dx,dy dari tengah kartu; k = [0.35, -0.25, 0.18]
movers.forEach((m, i) => { m.x(dx * k); m.y(dy * k) })
```

Cleanup: `gsap.killTweensOf(b)`.

### 2.8 Operating account (dial)

```
gsap.to(".ttl-dial-ticks", { rotation: 140, svgOrigin: "160 160", ease: "none",
  scrollTrigger: { trigger: ".ttl-op", start: "top bottom", end: "bottom top", scrub: 0.5 } })
gsap.to(".ttl-dial-ring",  { rotation: -220, svgOrigin: "160 160", ease: "none",
  scrollTrigger: { trigger: ".ttl-op", start: "top bottom", end: "bottom top", scrub: 0.8 } })
```

### 2.9 Resources

```
gsap.from(".ttl-res-card", { y: 60, autoAlpha: 0, rotate: 1.5, duration: 1, ease: "power3.out", stagger: 0.1,
  scrollTrigger: { trigger: ".ttl-res-grid", start: "top 85%", once: true } })
```

### 2.10 Footer wordmark

```
const big = one(".ttl-bigmark")
if (big) gsap.from(".ttl-bigmark span", { yPercent: 105, ease: "none", stagger: 0.04,
  scrollTrigger: { trigger: big, start: "top bottom", end: "bottom bottom", scrub: 0.6 } })
```

### 2.11 Nav fold-out / sheet (CSS only)

Bukan GSAP: transisi CSS 0.25–0.35s pada `.ttl-prod-panel` dan `.ttl-sheet`
berdasarkan `data-open`.

---

## 3. Animasi CSS (@keyframes)

| Keyframe | Durasi | Penggunaan |
|---|---|---|
| `ttl-dash` | 1s linear infinite | `.ttl-flow-arrow path:first-child`, `.ttl-route-line path` (stroke-dashoffset) |
| `ttl-flash` | 0.9s | `.ttl-flow` (box-shadow flash saat kartu muncul) |
| `ttl-pulse` | 1.8s ease-in-out infinite | `.ttl-live i` (dot hijau) |
| `ttl-in` | 0.55s / 0.45s / 0.25s | `.ttl-view`, `.ttl-recent-row`, `.ttl-tip`, `.ttl-review`, `.ttl-ledger li` |
| `ttl-pop` | 0.5s | `.ttl-done-ic` (scale 0.3 → 1) |
| `ttl-ping` | 2.4s ease-out infinite | `.ttl-label::before` (ring ping) |
| `ttl-click` | 0.35s 0.1s | `.ttl-cursor[data-click]` (scale 0.8) |
| `ttl-drift` | 14s / 16s ease-in-out infinite alternate | `.ttl-bokeh`, `.ttl-price-glow` |
| `ttl-bob` | 5s ease-in-out infinite | `.ttl-chipfloat` (translateY -8px), delay -2.5s pada varian b |
| `ttl-fan` | 0.9s 0.1s | `.ttl-rep-back` (fan dari translate 0,0 rotate 0) |
| `ttl-shake` | 0.4s | `.ttl-morph[data-bad]` |
| `ttl-rot` | 0.7s linear infinite | `.ttl-spin` (spinner) |

Juga hover/transition CSS: `.ttl-btn:hover { transform: translateY(-1px) }`,
`.ttl-acc:hover { transform: translateY(-2px) }`,
`.ttl-res-card:hover { translate: 0 -6px }`,
`.ttl-swap:hover { transform: rotate(180deg) }`,
`.ttl-phone-btn:active { transform: scale(.97) }`,
`.ttl-bar span:hover { transform: scaleY(1.35) }`.

### Tween angka (bukan GSAP)

`useTween(target, reduced, ms)` memakai `requestAnimationFrame` dengan
`easeOutCubic`, durasi 760–900 ms. Dipakai untuk total saldo, saldo per akun,
lebar bar, dan sparkline. Di bawah reduced motion nilai langsung ditempatkan.

---

## 4. Perilaku responsif animasi

### Kondisi matchMedia

| Kondisi | Nilai | Efek |
|---|---|---|
| `motion` | `(prefers-reduced-motion: no-preference)` | Jika false, seluruh blok `mm.add` berhenti; tidak ada scroll-linked motion |
| `wide` | `(min-width: 900px)` | Mengubah parameter device tilt dan mengaktifkan parallax kartu apung |

### Parameter yang berubah dengan `wide`

| Animasi | Wide (≥900px) | Narrow (<900px) |
|---|---|---|
| Device tilt rotateX | 24° | 12° |
| Device tilt scale | 0.9 | 0.96 |
| Device tilt y | -10 | 0 |
| Device tilt end | `top 18%` | `top 40%` |
| Float parallax | aktif | dimatikan |

### Media query CSS

| Breakpoint | Perubahan animasi |
|---|---|
| `max-width: 1080px` | kartu apung bergeser; footer 3 kolom |
| `max-width: 900px` | nav links hilang, sheet muncul; feature stage disembunyikan, inline scene muncul; float menjadi flex wrap statis |
| `max-width: 720px` | dashboard satu kolom, side hilang, tabs mobile, dial 240px, resources 1 kolom |
| `prefers-reduced-motion: reduce` | semua `animation-duration` dan `transition-duration` menjadi 0.001ms |

### Reduced motion di JS

- `useReduced()` mengembalikan boolean.
- `useTween` langsung menempatkan nilai akhir.
- CTA blobs tidak mengikuti pointer.
- `go()` memakai `scrollIntoView({ behavior: reduced ? "auto" : "smooth" })`.

---

## 5. Perbandingan dengan recordcfraft saat ini

| Animasi sumber | recordcfraft saat ini | Status |
|---|---|---|
| Progress hairline gold di nav | Tidak ada | Belum ada |
| Hero intro: kata naik dari mask (yPercent 118, rotate 3, stagger 0.055) | `WordsRise` (y 118%, rotate 2, stagger 0.06, durasi 1.05) | Mirip, rotate dan durasi sedikit berbeda |
| Hero intro: fade-up eyebrow/teks/tombol (stagger 0.08) | `motion.p` fade-up manual per elemen | Mirip |
| Hero intro: device muncul dari bawah (y 140, durasi 1.3) | `motion.div` y 60 → 0, durasi 1.1 | Mirip, jarak dan durasi lebih kecil |
| Hero intro: kartu apung masuk dari kanan (x 70, stagger 0.14) | Tidak ada kartu apung masuk; hanya bobbing | Berbeda |
| Device tilt scroll-linked (rotateX 24/12 → 0, scrub 0.7) | `useScroll` rotate 9° → 0, scale 0.94 → 1 | Mirip, rentang lebih kecil |
| Parallax kartu apung (y -70-i*60, scrub) | Bobbing infinite (y [0,-10,0], 7-8s) | Berbeda pendekatan |
| Glow hero (yPercent 30, scale 1.25, scrub) | Tidak ada | Belum ada |
| Statement inks in word by word (opacity 0.14 → 1, scrub) | Tidak ada section statement | Belum ada (tidak relevan konten) |
| Garis statistik draw (scaleX, once) | Tidak ada section statistik | Belum ada |
| Feature stage unfold (clipPath inset, scrub 0.6) | Tidak ada stage sticky | Belum ada (struktur berbeda) |
| Rise batch (y 34, autoAlpha 0, stagger 0.07, once) | `Reveal` (y 26, opacity, durasi 0.85, once) | Mirip |
| Price check draw (strokeDashoffset, once) | Tidak ada section harga | Belum ada (dilarang konten treasury) |
| CTA card grow (scale 0.9 → 1, borderRadius 44 → 10, scrub) | CTA sederhana, tidak ada animasi scroll | Belum ada |
| Pointer-lit blobs (quickTo, k per blob) | Tidak ada | Belum ada |
| Dial berputar (rotation 140/-220, scrub) | Tidak ada | Belum ada (tidak relevan konten) |
| Resources card stagger (y 60, rotate 1.5, once) | `Reveal` per kartu | Mirip, tidak ada rotate |
| Footer wordmark rise (yPercent 105, scrub 0.6) | Wordmark statis, tidak ada scrub | Belum ada |
| Nav surface saat scroll | Tidak ada (nav sticky sederhana) | Belum ada |
| Reduced motion CSS global | Hanya lewat `useReducedMotion` per komponen | Belum lengkap |
| ResizeObserver refresh | Tidak ada (tidak memakai GSAP) | Tidak diperlukan |
| Hover memakai `translate` property | Memakai `transform` (Tailwind) | Berbeda; sumber menghindari konflik GSAP |

---

## 6. Yang perlu direplikasi ke recordcfraft

Prioritas tinggi, langsung berguna dan selaras dengan arah Teal Treasury:

1. **Progress hairline gold di nav** — `scaleX` 0 → 1, scrub 0.3. Adaptasi:
   `useScroll` + `useTransform(scrollYProgress, [0,1], [0,1])` pada `scaleX`.
2. **Device tilt hero** — sudah ada, tingkatkan rentang ke 24°/12° dan scrub 0.7
   agar terasa seperti sumber.
3. **Glow hero** — `yPercent` 30 + `scale` 1.25, scrub. Tambahkan elemen glow
   di hero dengan motion `useTransform`.
4. **CTA card grow** — scale 0.9 → 1 + borderRadius 44 → 10, scrub 0.6. Terapkan
   pada panel CTA di `closing.tsx`.
5. **Footer wordmark rise** — yPercent 105 → 0, scrub 0.6, stagger 0.04 per huruf.
   Terapkan pada wordmark raksasa di footer.
6. **Nav surface saat scroll** — state `scrolled` via IntersectionObserver pada
   sentinel, lalu kelas dengan transisi 0.35s.
7. **Reduced motion CSS global** — tambahkan `@media (prefers-reduced-motion: reduce)`
   di `globals.css` yang mematikan semua animasi/transisi, selain `useReducedMotion`.

Prioritas sedang:

8. **Rise batch** — sudah setara dengan `Reveal`; pertahankan, hanya sesuaikan
   `y` 34 dan durasi 0.95 bila ingin identik.
9. **Resources card stagger dengan rotate 1.5** — tambahkan `rotate` kecil pada
   `Reveal` kartu resources.
10. **Pointer-lit CTA blobs** — adaptasi ke panel CTA dengan `motion` + `useMotionValue`
    (tanpa GSAP). Tambahkan 3 blob dengan blur dan gerakan mengikuti pointer.
11. **Parallax kartu apung** — ubah bobbing infinite menjadi scroll-linked parallax
    pada layar lebar; pertahankan bobbing pada layar sempit.
12. **Hover memakai `translate` property** — pertimbangkan untuk komponen yang
    juga dianimasikan GSAP/motion, agar tidak bentrok. Di recordcfraft yang
    memakai motion, hover transform bisa bentrok; gunakan `translate` CSS.

Tidak direplikasi (tidak relevan atau dilarang):

- Statement inks in, stat rules, price check draw, dial, coverage dots: konten
  treasury/banking yang tidak dipakai di recordcfraft.
- Feature stage sticky morph: struktur halaman recordcfraft berbeda (4 blok
  editorial, bukan 3 scene sticky).
- Nav fold-out "Products": recordcfraft nav lebih sederhana; bisa ditambah
  nanti bila dibutuhkan.

---

## 7. Adaptasi ke recordcfraft (tanpa GSAP)

Sumber memakai GSAP, tetapi recordcfraft sudah memakai `motion/react`. Agar tidak
menambah library kedua, adaptasi pola dengan:

- `useScroll({ target, offset })` + `useTransform` untuk scrub.
- `whileInView` + `viewport={{ once, margin }}` untuk once-trigger.
- `AnimatePresence` untuk morph/enter-exit.
- `useMotionValue` + `useSpring`/`animate` untuk pointer-follow.
- `useReducedMotion` untuk guard.

Semua animasi baru harus:
- Menghormati `prefers-reduced-motion`.
- Tidak menambah terminologi treasury/banking.
- Tidak mengubah branding recordcfraft.
- Tidak menimpa `package.json` atau komponen yang ada.

---

## 8. Catatan penting

- Tidak ada `pin` di sumber; sticky memakai CSS. Jangan menambah pin kecuali
  diperlukan.
- `overflow-x: clip` pada root (bukan `hidden`) agar sticky tetap bekerja.
- Semua motion dibuat di satu `matchMedia` dan di-revert saat unmount; di
  recordcfraft yang setara adalah satu hook per section dengan cleanup.
- Hover memakai `translate` agar tidak bentrok dengan animasi transform.
