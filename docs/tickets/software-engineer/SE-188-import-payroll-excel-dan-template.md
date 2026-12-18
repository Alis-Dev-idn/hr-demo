# SE-188: Download Template Excel (Absensi, Pegawai, Payroll) & UI Import Payroll by Excel

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 09:42 |

## Tugas
1. Menambahkan tombol **Download Template Excel** pada:
   - Halaman/Modal Import Absensi (`AttendanceExcelImportPage.tsx` / `AttendanceExcelImportModal.tsx`)
   - Halaman/Modal Import Pegawai (`EmployeeExcelImportPage.tsx` / `EmployeeExcelImportModal.tsx`)
2. Menambahkan fitur **Import Payroll by Excel** pada halaman Proses Payroll (`PayrollProcessPage.tsx` + `PayrollExcelImportModal.tsx`) lengkap dengan tombol Download Template Excel Payroll, unggah Excel, pratinjau hasil parsing multi-sheet/multi-blok, pemetaan manual pegawai yang belum cocok, opsi sinkronisasi ke Struktur Gaji Pegawai, serta konfirmasi sebelum apply (`ConfirmDialog`).

## Referensi
- Backend/Worker: `hr-backend` (`SE-141`)
- Kode terkait: `src/main/features/attendance/attendance.api.ts`, `src/main/features/employees/employees.api.ts`, `src/main/features/payroll/payroll.api.ts`, `src/main/pages/payroll/PayrollProcessPage.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Tujuan Import Payroll, cakupan format, dan isi template? | Impor ke `PayrollRun` + `PayrollSlip` (+ opsi sync Struktur Gaji), dukung multi-sheet/template standar, dan template berisi header + panduan saja (tanpa data dummy). | user |

<!-- Level: standar — integrasi API + komponen modal import baru + tombol download template -->

## Kriteria Selesai
- [x] Tombol Download Template Excel tersedia dan mengunduh `.xlsx` untuk Import Absensi, Import Pegawai, dan Import Payroll.
- [x] `PayrollExcelImportModal.tsx` terhubung ke `POST /api/payroll/import/preview` & `POST /api/payroll/import/apply` (+ `pollAsyncJobUntilDone`) dan dapat diakses dari `PayrollProcessPage.tsx`.
- [x] `npx.cmd vite build` lulus 0 error dan tidak ada error `tsc --noEmit` pada file yang diubah/dibuat.

## Checklist Pengerjaan
- [x] Tambahkan API helper download template & payroll import di `attendance.api.ts`, `employees.api.ts`, dan `payroll.api.ts`.
- [x] Tambahkan tombol Download Template Excel di `AttendanceExcelImportModal.tsx` & `EmployeeExcelImportModal.tsx`.
- [x] Buat `PayrollExcelImportModal.tsx` dan integrasikan ke `PayrollProcessPage.tsx`.
- [x] Verifikasi `vite build` & `tsc --noEmit` pada file terkait.
- [x] Update `CHANGELOG.md`, `route-map.md`, tiket, dan commit.

## Log Progres
- 2026-12-16 09:42 — Seluruh UI download template & `PayrollExcelImportModal` selesai; `vite build` lulus (675ms) dan 0 error `tsc` pada seluruh file yang diubah/dibuat; CHANGELOG & tiket diperbarui; status `done`.
- 2026-12-16 09:32 — Tiket dibuat (`in-progress`) melanjutkan `hr-backend` `SE-141`.

## Hasil
- Ringkasan: Menambahkan tombol Download Template Excel pada modal import Absensi, Pegawai, dan Payroll, serta mengimplementasikan `PayrollExcelImportModal.tsx` pada `PayrollProcessPage.tsx` untuk impor Excel payroll multi-sheet/template ke `PayrollRun` + `PayrollSlip` (+ opsi sinkronisasi Struktur Gaji).
- Artefak: `src/main/components/molecules/ImportModalHelpers.tsx`, `src/main/features/jobs/jobs.api.ts`, `src/main/features/attendance/{attendance.api.ts,AttendanceExcelImportModal.tsx}`, `src/main/features/employees/{employees.api.ts,EmployeeExcelImportModal.tsx}`, `src/main/features/payroll/{payroll.api.ts,PayrollExcelImportModal.tsx}`, `src/main/pages/payroll/PayrollProcessPage.tsx`, `docs/CHANGELOG.md`, `docs/tickets/software-engineer/SE-188-import-payroll-excel-dan-template.md`
- Verifikasi: `npx.cmd vite build` → lulus (`✓ built in 675ms`); `tsc --noEmit` → 0 error pada file `src/main/` yang diubah/dibuat (error pra-existing di `src/test/` di luar scope).
- Handoff: Ditutup oleh Software Engineer (`project.md` menonaktifkan unit test & QC).
