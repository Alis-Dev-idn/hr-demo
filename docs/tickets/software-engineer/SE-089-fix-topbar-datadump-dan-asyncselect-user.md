# SE-089: Fix Judul Navbar `/data-dump` & AsyncSelect (Debounce + Infinite Scroll) Pilih User Backup/Dump

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Severity | medium |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-11 |
| Update | 2026-12-11 16:20 |

## Tugas
1. Perbaiki bug judul navbar (`Topbar`) pada halaman `/data-dump` yang masih menampilkan "Dashboard" (karena `Topbar.tsx` hanya memeriksa `/backup`).
2. Ubah pemilih user pada `DataDumpPage` (target backup & target jadwal otomatis) menggunakan `<AsyncSelect>` dengan debounce search dan infinite scroll terhubung ke `GET /api/data-dump/targets`.

## Referensi
- Tiket backend terkait: `hr-backend/docs/tickets/software-engineer/SE-068-paginasi-search-data-dump-targets.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-11 | Tidak ada | Laporan bug langsung dan jelas | user |

## Kriteria Selesai
- [x] Navbar pada `/data-dump` menampilkan judul Backup/Dump (`t.nav.dataDump`), bukan "Dashboard".
- [x] Pemilih user pada `DataDumpPage` menggunakan `<AsyncSelect>` dengan debounce search & infinite scroll (on-demand).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus dengan 0 error.

## Checklist Pengerjaan
- [x] Reproduksi & catat akar masalah di log tiket.
- [x] Perbaiki `Topbar.tsx` agar mengenali `/data-dump`.
- [x] Perbarui `dataDump.api.ts` dan `DataDumpPage.tsx` menggunakan `<AsyncSelect>`.
- [x] Verifikasi `npm.cmd run typecheck` dan `npm.cmd run build`.

## Log Progres
- 2026-12-11 16:20 — `typecheck` dan `vite build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-11 16:18 — Gejala: navbar `/data-dump` tampil "Dashboard" dan pilih user tanpa debounce/infinite scroll. Akar masalah: `Topbar.tsx:47` memeriksa `/backup` bukan `/data-dump`; `DataDumpPage.tsx` memakai `<Select>` + fetch penuh tanpa paginasi.

## Hasil
- Tujuan: Fix judul navbar `/data-dump` dan ubah pilih user ke `<AsyncSelect>` (debounce + infinite scroll).
- Kelas perubahan: fe
- Perubahan: `src/components/organisms/Topbar.tsx`, `src/features/data-dump/dataDump.api.ts`, `src/pages/DataDumpPage.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → 0 error.
- Handoff: Ditutup oleh Software Engineer: unit test & tahap QC dilewati sesuai `.agent/memory/project.md`, typecheck & build hijau.
