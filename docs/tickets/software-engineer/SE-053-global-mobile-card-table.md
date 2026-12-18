# SE-053: Konversi Global Semua Tabel Menjadi Card pada Mode Mobile

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 10:05 |

## Tugas
Mengubah seluruh `<table>` di aplikasi agar secara otomatis tampil sebagai **card** yang rapi dan berlabel pada mode responsif mobile (`< 768px`), berlaku global untuk semua halaman yang ada maupun yang akan datang.

<!-- Level: standar — mencakup perubahan styling global di seluruh halaman tabel. -->

## Kriteria Selesai
- [x] Seluruh `<table>` pada layar `< 768px` tampil sebagai card berlabel kolom (`data-label`) tanpa scroll horizontal paksa.
- [x] Tampilan desktop (`>= 768px`) tetap berupa tabel seperti semula.
- [x] Konvensi global tercatat di `.agent/memory/project.md`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Tambahkan aturan CSS global `@media (max-width: 767px)` di `src/index.css` untuk mengubah `table` menjadi card.
- [x] Buat helper `useResponsiveTableLabels` di `src/lib/responsive-table.ts` dan pasang di `src/App.tsx` untuk menyinkronkan `data-label` dari `<thead>` ke `<tbody>` secara otomatis.
- [x] Catat konvensi di `.agent/memory/project.md` dan verifikasi `typecheck` & `build`.

## Log Progres
- 2026-12-09 10:08 — Implementasi global mobile card table selesai (`index.css`, `responsive-table.ts`, `App.tsx`, `project.md`); `typecheck` & `build` hijau. Tiket ditutup `done`.
- 2026-12-09 10:05 — Level: standar — implementasi CSS global + `MutationObserver` `data-label` untuk 18 tabel di 16 file. Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: Seluruh `<table>` secara global otomatis berubah menjadi card berlabel kolom pada layar mobile (`< 768px`) tanpa mengubah tampilan desktop (`>= 768px`).
- Artefak: `src/index.css`, `src/lib/responsive-table.ts`, `src/App.tsx`, `.agent/memory/project.md`
- Verifikasi: `npm.cmd run typecheck` (0 error) & `npm.cmd run build` (built in 539ms).
- Handoff: Ditutup oleh Software Engineer: sesuai `.agent/memory/project.md` (QC dilewati, build hijau).
