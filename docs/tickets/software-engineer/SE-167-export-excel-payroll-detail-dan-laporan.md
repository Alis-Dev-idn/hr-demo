# SE-167: Implementasi Export Excel (Detail Proses Payroll, Laporan Pegawai, & Laporan Payroll) via Worker

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-038 |
| Dari | Designer (DES-038) |
| Dibuat | 2026-12-15 |
| Update | 2026-12-15 09:20 |

## Tugas
Tambahkan tombol **Export Excel** pada:
1. `PayrollProcessDetailPage` (`/payroll/process/:id`)
2. `EmployeeReportPage` (`/reports/employees`)
3. `PayrollReportPage` (`/reports/payroll`)
sesuai spesifikasi `UI-035`, terintegrasi dengan endpoint export async di `hr-backend` (`SE-115`) dan job `hr-worker`.

## Referensi
- Desain: [UI-035](../../design/UI-035-export-excel-payroll-laporan.md)
- Tiket induk: [DES-038](../desain/DES-038-export-excel-payroll-laporan.md)
- Tiket backend & worker: `../hr-backend/docs/tickets/software-engineer/SE-115-export-excel-payroll-detail-dan-laporan-worker.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-15 | tidak ada — mengikuti `UI-035` dan pola `AttendanceReportPage` (`SE-121`) | Gunakan `pollAsyncJobUntilDone` + `downloadJobFileApi` + toast progress | `UI-035` & kode |

<!-- Level: standar — Integrasi 3 export Excel asinkron pada FE. -->

## Kriteria Selesai
- [x] `payroll.api.ts` dan `reports.api.ts` menyediakan fungsi API export Excel untuk detail proses payroll, laporan pegawai, dan laporan payroll.
- [x] `PayrollProcessDetailPage`, `EmployeeReportPage`, dan `PayrollReportPage` menampilkan tombol `Export Excel` sesuai `UI-035`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.
- [x] `docs/CHANGELOG.md` `[Unreleased]` diperbarui dan perubahan di-commit sesuai `.agent/memory/project.md`.

## Checklist Pengerjaan
- [x] Tambah `exportPayrollRunExcelApi` di `src/main/features/payroll/payroll.api.ts` dan helper/polling di `PayrollProcessDetailPage.tsx`.
- [x] Tambah `exportEmployeeReportApi` dan `exportPayrollReportApi` di `src/main/features/reports/reports.api.ts`.
- [x] Perbarui `EmployeeReportPage.tsx` dan `PayrollReportPage.tsx` dengan tombol `Export Excel` dan handler polling/download.
- [x] Jalankan `npm.cmd run typecheck` (file terkait) dan `npx.cmd vite build`.
- [x] Update `docs/CHANGELOG.md`, tutup tiket `SE-167`, dan commit perubahan.

## Log Progres
- 2026-12-15 09:30 — `tsc --noEmit` pada file terkait bersih dari error baru dan `npx.cmd vite build` lulus (664ms). `docs/CHANGELOG.md` diperbarui. Tiket ditutup `done`.
- 2026-12-15 09:20 — Tiket dibuat (`open`) dari handoff `DES-038`.

## Hasil
- Tujuan: Menambahkan tombol Export Excel asinkron via worker pada Detail Proses Payroll, Laporan Pegawai, dan Laporan Payroll sesuai `UI-035`.
- Kelas perubahan: fe
- Perubahan: `src/main/lib/worker-export.ts`, `src/main/features/payroll/payroll.api.ts`, `src/main/features/reports/reports.api.ts`, `src/main/pages/payroll/PayrollProcessDetailPage.tsx`, `src/main/pages/employees/EmployeeReportPage.tsx`, `src/main/pages/payroll/PayrollReportPage.tsx`.
- Kontrak/Data: Memanggil `POST /api/payroll/runs/:id/export-excel`, `POST /api/reports/employees/export`, dan `POST /api/reports/payroll/export` (`SE-115`).
- Verifikasi: `npx.cmd tsc --noEmit` (file berubah: 0 error baru) & `npx.cmd vite build` → exit code 0 (664ms, 3304 modules).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md` · Struktur folder: `src/main/lib/worker-export.ts` ditambahkan.
- Handoff: Ditutup oleh Software Engineer: sesuai `.agent/memory/project.md` (QC dilewati setelah build hijau).
