# SE-129: Tambah Filter Departemen & Jabatan pada Struktur Gaji (`PayrollComponentsPage`)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | SE-092 (hr-backend) |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 14:11 |

## Tugas
Menambahkan filter **Departemen** dan **Jabatan** (bersama filter PTKP) pada tab Struktur Gaji di `PayrollComponentsPage` menggunakan `ResponsiveFilterBar` & `useMobileFilterDraft`, serta meneruskan `departmentId` dan `positionId` ke `listSalaryStructuresApi`.

## Referensi
- Kode terkait: `src/features/payroll/payroll.api.ts`, `src/pages/PayrollComponentsPage.tsx`

<!-- Level: mini — Penambahan filter departemen & jabatan dengan ResponsiveFilterBar. -->

## Kriteria Selesai
- [x] `listSalaryStructuresApi` mendukung parameter `departmentId` dan `positionId`.
- [x] Tab Struktur Gaji di `PayrollComponentsPage` menampilkan filter Departemen, Jabatan, dan Status PTKP melalui `ResponsiveFilterBar`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Update `payroll.api.ts`.
- [x] Update `PayrollComponentsPage.tsx` (fetch master departemen & jabatan, state filter + `ResponsiveFilterBar`).
- [x] Jalankan `npm.cmd run typecheck` & `npm.cmd run build`, update `docs/CHANGELOG.md`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 14:11 — Tiket dibuat (`in-progress`), Level: mini.
- 2026-12-12 14:13 — Implementasi selesai, `typecheck` & `build` lulus, dokumen diperbarui (`done`).

## Hasil
- Ringkasan: Menambahkan filter Departemen dan Jabatan (cascading sesuai departemen) beserta filter PTKP pada tab Struktur Gaji di `PayrollComponentsPage` menggunakan `ResponsiveFilterBar`.
- Artefak: `src/features/payroll/payroll.api.ts`, `src/pages/PayrollComponentsPage.tsx`, `docs/CHANGELOG.md`
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`, exit code 0) dan `npm.cmd run build` (`vite build`, exit code 0).
- Handoff: Tidak ada — ditutup oleh SE sesuai `.agent/memory/project.md` (QC & unit test diabaikan).
