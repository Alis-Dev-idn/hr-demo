# SE-009: Penyesuaian Base Navbar (Floating Green Pill + Hamburger Putih Mobile)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Severity | - |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-03 |
| Update | 2026-12-03 12:57 |

## Tugas
Menyesuaikan tampilan `Topbar` (navbar) agar mengikuti referensi visual dari user:
1. Area dasar navbar menyatu dengan `bg-surface` (`#edf4f0`) tanpa bar penuh hijau.
2. Di sisi kiri: tombol hamburger putih membulat (`rounded-2xl bg-white text-primary shadow-sm`) pada mobile, dan teks judul halaman / workspace pada desktop.
3. Di sisi kanan: **Floating Green Pill (`rounded-full bg-primary`)** yang berisi `LanguageSwitcher` (`ID | EN` dengan pil aktif terang), pemisah vertikal, info user (`username` + role di desktop) + **Avatar Profil Lingkaran** (dengan dropdown menu Profil Saya, Pengaturan, Tipe Akun, Logout), serta ikon notifikasi (`Bell`).

## Referensi
- Gambar referensi user (2026-12-03)
- Desain sebelumnya: [UI-006](../../design/UI-006-revisi-shell-navbar-dan-mobile-rbac.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-03 | Base navbar | Mengikuti 2 screenshot referensi user (desktop & mobile floating green pill) | user |

<!-- Level: standar — penyesuaian layout & styling komponen Topbar dan LanguageSwitcher. -->

## Kriteria Selesai
- [x] `Topbar.tsx` dan `LanguageSwitcher.tsx` sesuai dengan layout referensi desktop & mobile.
- [x] Dropdown avatar profil (Tipe Akun, Profil Saya, Pengaturan, Logout) tetap berfungsi penuh.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Update `LanguageSwitcher.tsx` untuk mendukung gaya pill aktif putih (`bg-surface text-primary`) di dalam pill bar hijau.
- [x] Update `Topbar.tsx` menjadi `bg-surface/90` dengan tombol hamburger putih (mobile), judul/workspace kiri (desktop), dan Floating Green Pill (`bg-primary rounded-full`) di kanan.
- [x] Jalankan `typecheck` & `build`, update `CHANGELOG.md`, dan tutup `SE-009`.

## Log Progres
- 2026-12-03 12:58 — Base navbar Floating Green Pill selesai diimplementasikan; `typecheck` & `build` lulus. `SE-009` ditutup `done` (unit test & QC dilewati sesuai `project.md`).
- 2026-12-03 12:57 — Tiket `SE-009` dibuat (`in-progress`) atas permintaan langsung user (peran default: Software Engineer).

## Hasil
- Ringkasan: Base `Topbar` disesuaikan menjadi `bg-surface/90` dengan tombol hamburger putih (mobile), judul halaman kiri (desktop), dan Floating Green Pill (`bg-primary rounded-full`) di kanan berisi `LanguageSwitcher`, info user + avatar dropdown, dan ikon notifikasi.
- Artefak: `src/components/organisms/Topbar.tsx`, `src/components/molecules/LanguageSwitcher.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → 0 error
- Handoff: Ditutup oleh Software Engineer: tugas tampilan langsung dari user dan unit test/QC dilewati sesuai `.agent/memory/project.md`.
