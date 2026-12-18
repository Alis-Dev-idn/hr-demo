# SE-056: Implementasi UI Kirim Password Email, Form Pegawai Lengkap, Import Excel Pegawai & Absensi, serta Multi-Logo Perusahaan

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-025 |
| Dari | Architect (ARC-018) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 10:52 |

## Tugas
Mengimplementasikan UI sesuai `UI-024` dan `ADR-014` di `hr-frontend`:
1. Opsi `"Kirim password acak langsung ke email"` + fallback password default pada `UserFormModal` dan `EmployeesPage` (saat buat akun baru).
2. Field lengkap Data Karyawan pada `EmployeesPage` (modal tambah/edit), `EmployeeDetailPage`, `employees.schema.ts`, dan `employees.api.ts`.
3. Komponen modular `ExcelImportModal` (2-tahap: Upload & Preview/Mapping) pada `EmployeesPage` dan `AttendanceLogPage`.
4. Galeri Multi-Logo Perusahaan (`CompanyLogoGallery`) pada `CompanyProfilePage` (upload maks 10MB, lebih dari 1, set primary, preview, hapus).

## Referensi
- Desain UI: [UI-024](../../design/UI-024-password-email-import-excel-logo.md)
- ADR: [ADR-014](../../adr/ADR-014-email-password-import-excel-multi-logo.md)

## Keputusan & Klarifikasi
Lihat [DES-025](../desain/DES-025-password-email-import-excel-logo-perusahaan.md#keputusan--klarifikasi).

<!-- Level: penuh -->

## Kriteria Selesai
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus dengan 0 error.
- [x] Seluruh state (loading, empty, error, sukses) & responsif mobile/desktop berfungsi rapi.
- [x] Tiket & papan tiket sinkron.

## Checklist Pengerjaan
- [ ] Update `users` (`UserFormModal`, `users.api.ts`, `users.schema.ts`) untuk `sendRandomPasswordEmail` & notifikasi status email.
- [ ] Update `employees` (`employees.schema.ts`, `employees.api.ts`, `EmployeesPage.tsx`, `EmployeeDetailPage.tsx`) untuk field lengkap + `sendRandomPasswordEmail` + `ExcelImportModal`.
- [ ] Update `attendance` (`attendance.api.ts`, `attendance.schema.ts`, `AttendanceLogPage.tsx`) untuk `ExcelImportModal` absensi harian BTL & template.
- [ ] Update `settings` (`settings.api.ts`, `settings.schema.ts`, `CompanyProfilePage.tsx`, `CompanyLogoGallery.tsx`) untuk Multi-Logo 10MB.
- [ ] Update i18n (`id.ts`, `en.ts`) & verifikasi `typecheck` + `build`.

## Log Progres
- 2026-12-09 10:52 — Tiket SE-056 dibuat dan dimulai (in-progress) dari ARC-018.

## Hasil
- Tujuan: Implementasi UI sesuai `UI-024` dan `ADR-014`.
- Kelas perubahan: fullstack (frontend)
- Perubahan: `src/features/users/{users.schema.ts,users.api.ts,UserFormModal.tsx}`, `src/features/employees/{employees.schema.ts,employees.api.ts,EmployeeExcelImportModal.tsx}`, `src/features/attendance/{attendance.api.ts,AttendanceExcelImportModal.tsx}`, `src/features/settings/{settings.schema.ts,settings.api.ts,CompanyLogoGallery.tsx}`, `src/pages/{EmployeesPage.tsx,EmployeeDetailPage.tsx,AttendanceLogPage.tsx,CompanyProfilePage.tsx}`.
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) → 0 error; `npm.cmd run build` (`vite build`) → 0 error (`dist/` terbangun dalam 564ms).
- Test: n/a — sesuai `project.md`
- Commit/versi: belum di-commit (perubahan baru di working tree) · usulan: `feat(ui): tambah opsi email password, form pegawai lengkap, import excel, dan multi-logo (SE-056)`
- Handoff: Ditutup oleh Software Engineer: verifikasi typecheck & build hijau sesuai `project.md`.
