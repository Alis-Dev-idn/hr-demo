# SE-059: Integrasi Download Export Excel Akun Pegawai Baru dari Backend/Worker

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-028 |
| Dari | Designer (DES-028) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 14:07 |

## Tugas
Memperbarui `EmployeeExcelImportModal.tsx` dan `employees.api.ts` agar tombol `Download Excel (.xlsx)` pada langkah `done` mengunduh file `.xlsx` yang digenerate oleh `hr-worker` melalui endpoint baru `hr-backend` (menggantikan `XLSX.writeFile` client-side), lengkap dengan loading state dan error handling sesuai `UI-026`.

## Referensi
- Desain: `hr-frontend/docs/design/UI-026-export-excel-akun-pegawai-logo.md`
- Tiket Backend: `hr-backend/docs/tickets/software-engineer/SE-041-worker-export-excel-akun-pegawai.md`

## Kriteria Selesai
- [x] `employees.api.ts` memiliki fungsi download/export akun pegawai baru dari endpoint backend.
- [x] `EmployeeExcelImportModal.tsx` menampilkan loading state saat mengunduh dan menangani error dengan jelas.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Tambah API client export akun pegawai di `src/features/employees/employees.api.ts` & `src/features/jobs/jobs.api.ts`.
- [x] Update `handleDownloadAccountsExcel` di `src/features/employees/EmployeeExcelImportModal.tsx` + state `isDownloadingAccounts`.
- [x] Verifikasi `npm.cmd run typecheck` dan `npm.cmd run build`.

## Log Progres
- 2026-12-09 14:07 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup (`done`) sesuai `project.md`.
- 2026-12-09 14:06 — Tiket `SE-059` dimulai (`in-progress`). Kelas perubahan: `fe`.
- 2026-12-09 14:05 — Tiket `SE-059` dibuat (`open`) oleh Designer (`DES-028`).

## Hasil
- Tujuan: Integrasi download export Excel akun pegawai baru dari `hr-backend` + `hr-worker` pada `EmployeeExcelImportModal.tsx`.
- Kelas perubahan: `fe`
- Perubahan: `src/features/jobs/jobs.api.ts`, `src/features/employees/employees.api.ts`, `src/features/employees/EmployeeExcelImportModal.tsx`
- Verifikasi: `npm.cmd run typecheck` → 0 error; `npm.cmd run build` (`vite build`) → 0 error.
- Handoff: Ditutup oleh Software Engineer sesuai `project.md` (QC & unit test diabaikan).
