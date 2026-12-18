# SE-105: Pilihan Pegawai Selektif pada Buat Proses Payroll & Riwayat 12 Bulan Slip Gaji

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 07:00 |

## Tugas
1. Menambahkan opsi `Seluruh Pegawai` vs `Pilih Pegawai` (multi-pilihan via `AsyncSelect`) pada modal Buat Proses Payroll di `PayrollProcessPage.tsx`.
2. Menambahkan tampilan & filter **Riwayat 12 Bulan Terakhir** pada `PayrollPayslipsPage.tsx` (pilihan periode 12 bulan terakhir, semua periode, dan pencarian pegawai menggunakan `CardToolbar`).

## Kriteria Selesai
- [x] Modal Buat Proses Payroll mendukung seluruh pegawai atau beberapa pegawai pilihan.
- [x] Halaman Slip Gaji memiliki filter riwayat 12 bulan terakhir dan filter per bulan dari 12 bulan terakhir.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error, lalu commit.

## Checklist Pengerjaan
- [x] Update `src/features/payroll/payroll.api.ts`.
- [x] Update `src/pages/PayrollProcessPage.tsx` & `src/pages/PayrollPayslipsPage.tsx`.
- [x] Verifikasi `typecheck` & `build`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 07:05 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-12 07:00 — Level: standar — selective payroll run & 12-month payslip history UI. Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: Modal Buat Proses Payroll kini mendukung mode `Seluruh Pegawai` atau `Pilih Pegawai` (multi-pilihan via `AsyncSelect` + chip), dan halaman Slip Gaji (`PayrollPayslipsPage.tsx`) kini menyediakan filter `Riwayat 12 Bulan Terakhir`, `Semua Periode`, serta 12 bulan terakhir secara spesifik.
- Artefak: `src/features/payroll/payroll.api.ts`, `src/pages/PayrollProcessPage.tsx`, `src/pages/PayrollPayslipsPage.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` (0 error)
- Handoff: tidak ada — ditutup oleh Software Engineer (sesuai `project.md`)
