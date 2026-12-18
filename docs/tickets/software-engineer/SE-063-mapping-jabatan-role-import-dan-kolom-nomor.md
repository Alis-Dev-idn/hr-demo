# SE-063: Pemetaan Departemen & Role Jabatan di Preview Import Pegawai serta Kolom Nomor Import

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 11:23 |

## Tugas
Menambahkan UI pemetaan jabatan baru ke departemen & role default pada langkah preview `EmployeeExcelImportModal`, mengubah label `Baris` menjadi `Nomor` di import pegawai, serta menambahkan kolom `Nomor` tersendiri pada `AttendanceExcelImportModal` (tanpa tanda kurung di samping nama).

## Referensi
- `src/features/employees/EmployeeExcelImportModal.tsx`, `src/features/employees/employees.api.ts`
- `src/features/attendance/AttendanceExcelImportModal.tsx`
- Tiket BE terkait: `hr-backend/docs/tickets/software-engineer/SE-049-mapping-departemen-role-import-pegawai.md`

<!-- Level: standar — perubahan UI import pegawai & absensi -->

## Kriteria Selesai
- [x] Preview `EmployeeExcelImportModal` menampilkan daftar jabatan baru beserta `<Select>` Departemen & `<Select>` Role Default sebelum Apply, dan mengirim `positionConfigs` saat Apply.
- [x] Label `Baris` di `EmployeeExcelImportModal` diubah menjadi `Nomor`.
- [x] `AttendanceExcelImportModal` memiliki kolom `Nomor` tersendiri di tabel preview.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Update `employees.api.ts` untuk `positionConfigs`
- [x] Update `EmployeeExcelImportModal.tsx` (mapping jabatan-departemen-role + label `Nomor`)
- [x] Update `AttendanceExcelImportModal.tsx` (tambah kolom `Nomor`)
- [x] Verifikasi `typecheck` & `build` serta update `CHANGELOG.md`

## Log Progres
- 2026-12-10 11:24 — `typecheck` & `build` lulus 0 error; `CHANGELOG.md` diperbarui; tiket ditutup oleh SE sesuai `project.md`.
- 2026-12-10 11:23 — Tiket dibuat (panggilan langsung user, level `standar`), status `in-progress`.

## Hasil
- Tujuan: Menambah pemetaan jabatan→departemen & role default pada preview import pegawai serta mengubah/menambah kolom `Nomor` pada import pegawai & absensi.
- Kelas perubahan: fe
- Perubahan: `src/features/employees/employees.api.ts`, `src/features/employees/EmployeeExcelImportModal.tsx`, `src/features/attendance/AttendanceExcelImportModal.tsx`.
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → lulus (0 error).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md` (`[Unreleased]`), `docs/tickets/_index.md`.
- Handoff: tidak ada — ditutup oleh Software Engineer.
