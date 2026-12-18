# SE-226: Fix Tombol Logout Sidebar Tenggelam di Mobile Chrome (`100dvh` + `min-h-0` + `shrink-0`)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-18 |
| Update | 2026-12-18 17:09 |

## Tugas
Memperbaiki bug pada drawer `Sidebar.tsx` di mode mobile Chrome (`hr-demo`, selaras dengan `SE-226` di `hr-frontend`) agar tombol Logout tidak tenggelam di bawah tepi layar saat semua grup menu dibuka.

## Referensi
- File terdampak: `src/main/components/organisms/Sidebar.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-18 | Pembahasan penyebab & solusi tombol logout sidebar tenggelam di mobile | User menyetujui solusi `100dvh` / `max-h-[calc(100%-1.25rem)]` + `min-h-0` pada `<nav>` + `shrink-0` pada header & footer logout. | user |

<!-- Level: mini — perbaikan tinggi viewport dinamis dan flex layout Sidebar mobile. -->

## Kriteria Selesai
- [x] Drawer mobile Sidebar tidak melampaui tinggi area di bawah address bar Chrome.
- [x] Saat semua grup menu dibuka, scroll terjadi di dalam `<nav>` dan tombol Logout tetap terlihat di bawah.
- [x] `npx.cmd tsc --noEmit` (0 error pada `Sidebar.tsx`) dan `npx.cmd vite build` lulus di `hr-demo`.

## Checklist Pengerjaan
- [x] Perbaiki `Sidebar.tsx` di `hr-demo`
- [x] Verifikasi `tsc` & `vite build`, update `CHANGELOG.md`, tutup tiket, dan commit

## Log Progres
- 2026-12-18 17:09 — Selesai di `hr-demo`. `tsc --noEmit` 0 error pada `Sidebar.tsx`; `vite build` lulus (`751ms`). Tiket ditutup `done`.
- 2026-12-18 17:08 — Level: mini — Kelas perubahan: `fe`. Tiket dibuat `in-progress`.

## Hasil
- Tujuan: Memperbaiki tombol Logout Sidebar yang tenggelam di mobile Chrome saat semua grup menu dibuka (`hr-demo`).
- Kelas perubahan: `fe`
- Perubahan: `src/main/components/organisms/Sidebar.tsx` (`h-[calc(100dvh-1.25rem)] max-h-[calc(100%-1.25rem)]`, `min-h-0` pada `<nav>`, `shrink-0` pada header & footer logout).
- Kontrak/Data: n/a
- Verifikasi: `npx.cmd tsc --noEmit` (0 error pada `Sidebar.tsx`), `npx.cmd vite build` lulus (`built in 751ms`).
- Test: n/a — unit test & QC dilewati sesuai instruksi `project.md`.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah · tiket & index ✔
- Handoff: Ditutup oleh Software Engineer sesuai instruksi `project.md` (QC & unit test dilewati).
