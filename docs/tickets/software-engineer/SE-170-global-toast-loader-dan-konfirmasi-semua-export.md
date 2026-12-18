# SE-170: Terapkan Global Toast Circular Loader Persen & Konfirmasi Sebelum Semua Export

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | requirement-change |
| Prioritas | P1 |
| Induk | SE-169 |
| Dari | User (langsung) |
| Dibuat | 2026-12-15 |
| Update | 2026-12-15 09:38 |

## Tugas
1. Terapkan **Toast Circular Loader Persen** (`notify.loading` + `notify.progress`) secara global pada seluruh proses async/export worker (`payroll-export.helper.ts`, `EmployeesPage`, `DataDumpPage`, `EmployeeExcelImportModal`, `AttendanceReportPage`, `worker-export.ts`).
2. Tambahkan dialog konfirmasi (`ConfirmDialog`) sebelum mengeksekusi setiap aksi export (`PayrollProcessDetailPage`, `PayrollPayslipsPage`, `EmployeeReportPage`, `AttendanceReportPage`, `EmployeesPage`, `DataDumpPage`, `EmployeeExcelImportModal`; `PayrollReportPage` sudah memiliki modal konfirmasi pilih tahun).

## Referensi
- Kode terkait: `src/main/lib/toast.tsx`, `src/main/features/payroll/payroll-export.helper.ts`, `src/main/pages/{payroll/PayrollProcessDetailPage,payroll/PayrollPayslipsPage,employees/EmployeeReportPage,employees/EmployeesPage,attendance/AttendanceReportPage,system/DataDumpPage}.tsx`, `src/main/features/employees/EmployeeExcelImportModal.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-15 | tidak ada — komponen `ConfirmDialog` & `notify.progress` sudah ada | Gunakan `ConfirmDialog` (`variant="primary"`) sebelum setiap aksi export dan `notify.progress` untuk semua polling worker | user & kode |

<!-- Level: standar — Penerapan pola global toast progress & ConfirmDialog di seluruh titik export. -->

## Kriteria Selesai
- [x] Semua proses polling worker di `payroll-export.helper.ts`, `EmployeesPage`, `DataDumpPage`, dan `EmployeeExcelImportModal` menampilkan `notify.progress` (circular loader persen).
- [x] Setiap aksi export (`PayrollProcessDetailPage`, `PayrollPayslipsPage`, `EmployeeReportPage`, `AttendanceReportPage`, `EmployeesPage`, `DataDumpPage`, `EmployeeExcelImportModal`) meminta konfirmasi `ConfirmDialog` terlebih dahulu.
- [x] `npx.cmd tsc --noEmit` (file terkait) dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Update `payroll-export.helper.ts` (`notify.progress`).
- [x] Update `EmployeesPage.tsx`, `DataDumpPage.tsx`, `EmployeeExcelImportModal.tsx` (`notify.progress` + `ConfirmDialog`).
- [x] Tambah `ConfirmDialog` sebelum export di `PayrollProcessDetailPage.tsx`, `PayrollPayslipsPage.tsx`, `EmployeeReportPage.tsx`, `AttendanceReportPage.tsx`.
- [x] Verifikasi typecheck & `npx.cmd vite build`, update `CHANGELOG.md`, tutup `SE-170`, dan commit.

## Log Progres
- 2026-12-15 09:42 — `tsc --noEmit` pada seluruh file berubah bersih dan `npx.cmd vite build` lulus (625ms). `CHANGELOG.md` diperbarui. Tiket ditutup `done`.
- 2026-12-15 09:38 — Tiket dibuat (`in-progress`).

## Hasil
- Tujuan: Menerapkan toast circular loader persen secara global pada proses menunggu worker serta mewajibkan konfirmasi sebelum setiap aksi export.
- Kelas perubahan: fe
- Perubahan: `src/main/features/payroll/payroll-export.helper.ts`, `src/main/features/employees/EmployeeExcelImportModal.tsx`, `src/main/pages/employees/{EmployeesPage,EmployeeReportPage}.tsx`, `src/main/pages/payroll/{PayrollProcessDetailPage,PayrollPayslipsPage}.tsx`, `src/main/pages/attendance/AttendanceReportPage.tsx`, `src/main/pages/system/DataDumpPage.tsx`.
- Kontrak/Data: n/a
- Verifikasi: `npx.cmd tsc --noEmit` (file terkait 0 error baru) & `npx.cmd vite build` → exit code 0 (625ms, 3304 modules).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md` · Struktur folder: dicek, tidak berubah.
- Handoff: Ditutup oleh Software Engineer: sesuai `.agent/memory/project.md`.
