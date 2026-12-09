# AGENTS.md — recordcfraft

Panduan kerja untuk agen AI di project ini.

## Sumber kebenaran

1. `docs/PRD-recordcfraft.md` — produk, warna, alur, skema, dan kontrak API. **Jangan ubah tanpa persetujuan.**
2. `docs/recordcfraft_freebuff_build_guide.md` — urutan tahap kerja.
3. `docs/AUDIT.md`, `docs/ARCHITECTURE.md`, `docs/DATA-API.md` — hasil audit dan keputusan.
4. `docs/DESIGN_SYSTEM.md` + `design-system/recordcfraft/MASTER.md` — token desain.
5. `docs/INFORMATION_ARCHITECTURE.md`, `docs/WIREFRAMES.md` — peta layar dan state.

Jika dokumen bertentangan, urutannya: PRD → keputusan yang sudah disetujui di `docs/ARCHITECTURE.md` → dokumen lain.

## Produk

recordcfraft adalah **AI Meeting Notetaker**: unggah rekaman → Transcript, Executive Summary, Mind Map, Action Items.

Bukan: landing page pemasaran, company profile, CRM, dashboard trading.

## Aturan keras

- Light mode default, dark mode opsional. Aksen tunggal `#2563EB`.
- Font: Plus Jakarta Sans (UI), JetBrains Mono (metadata).
- Sidebar 260px di desktop, drawer di mobile.
- Semua panggilan STT/LLM di server. Tidak ada API key di client.
- Bucket audio privat, akses lewat signed URL + cek kepemilikan.
- Jangan tambah fitur di luar PRD. Jangan tambah library yang menduplikasi yang sudah ada.
- Jangan menandai tugas selesai tanpa menjalankan lint/typecheck/build yang relevan.

## Skill yang dipakai

| Skill | Lokasi | Dipakai untuk |
|---|---|---|
| ui-ux-pro-max | `.agents/skills/ui-ux-pro-max` | desain, audit UX, cek stack |
| 21st-* | `.agents/skills/21st-*` + CLI `npx 21st` | cari/ambil komponen |
| motion-* | `.agents/skills/motion-*` | animasi, `import { motion } from 'motion/react'` |
| design-system | `.agents/skills/design-system` | token dan spec komponen |

Skill tidak dimuat otomatis. Baca `SKILL.md` sebelum dipakai.

## Gaya kerja

- Kerja bertahap. Jangan lompat ke kode sebelum tahap sebelumnya disetujui.
- Tulis kode TypeScript strict. Komponen kecil di `components/`, logika data di `lib/`.
- Teks UI berbahasa Indonesia. String yang ditulis PRD dipakai persis.
- Jangan commit, push, atau deploy tanpa permintaan.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
