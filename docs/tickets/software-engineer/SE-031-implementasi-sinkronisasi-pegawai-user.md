# SE-031: Implementasi Sinkronisasi Tambah Pegawai, Pembuatan Akun User, & Kuota

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-015 |
| Dari | Architect (ARC-013) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 21:26 |

## Tugas
Mengimplementasikan pembuatan akun user sekaligus saat menambah pegawai (`POST /api/employees` dengan `createAccount` opsional + validasi ganda `employeeQuota` & `userQuota` + compensating rollback), sinkronisasi status `inactive` → `isActive = false` pada `PATCH /api/employees/:id`, serta UI modal Tambah/Edit Pegawai di `EmployeesPage.tsx` sesuai `UI-015` dan `ADR-010`.

## Referensi
- Requirement: [DES-015](../desain/DES-015-sinkronisasi-pegawai-dan-akun-user.md)
- Desain / ADR / API: [UI-015](../../design/UI-015-sinkronisasi-pegawai-akun-user.md), [ADR-010](../../adr/ADR-010-sinkronisasi-pegawai-dan-akun-user.md), [api-spec.md](../../api-spec.md)

## Kriteria Selesai
- [x] `hr-backend`: `employee.schema.ts` & `employee.service.ts` mendukung `createAccount` (default role `User`, cek kuota ganda, compensating rollback) serta auto-nonaktifkan user saat `employmentStatus === 'inactive'`.
- [x] `hr-frontend`: `employees.schema.ts`, `i18n/{id,en}.ts`, & `EmployeesPage.tsx` mengimplementasikan toggle "Buat Akun Login Sekaligus" (ON default), auto-fill username dari NIP, password + generator, role selector default `User`, dan warning kuota user penuh.
- [x] Build BE (`npm.cmd run build`) dan FE (`npm.cmd run typecheck && npm.cmd run build`) lulus tanpa error.
- [x] `docs/api-spec.md` (hapus `[DIRENCANAKAN]`), `CHANGELOG.md`, `package.json`, dan tiket diperbarui.

## Checklist Pengerjaan
- [x] Update `hr-backend/src/modules/employee/employee.schema.ts` & `user.service.ts` / `employee.service.ts`.
- [x] Verifikasi build `hr-backend` (`npm.cmd run build`).
- [x] Update `hr-frontend/src/features/employees/employees.schema.ts`, `src/config/i18n/{id,en}.ts`, & `src/pages/EmployeesPage.tsx`.
- [x] Verifikasi `hr-frontend` (`npm.cmd run typecheck` & `npm.cmd run build`).
- [x] Update `docs/api-spec.md`, bump versi `package.json` (`hr-backend` & `hr-frontend`), `CHANGELOG.md`, & tutup tiket.

## Log Progres
- 2026-12-06 21:26 — Implementasi BE & FE terverifikasi bersih (`hr-backend` `npm.cmd run build` exit 0; `hr-frontend` `npm.cmd run typecheck` & `npm.cmd run build` exit 0). Versi di-bump (`hr-backend` `0.16.0`, `hr-frontend` `0.9.0`), `api-spec.md`, `CHANGELOG.md`, & context diperbarui. Tiket ditutup (`done`) sesuai `project.md`.
- 2026-12-06 21:24 — Memulai peran Software Engineer (`SE-031` in-progress).

## Hasil
- Ringkasan: Implementasi pembuatan akun user sekaligus saat tambah pegawai (`createAccount` opsional, validasi kuota ganda + compensating rollback, default role `User`, auto-fill username dari NIP, generator password) serta penonaktifan akun otomatis saat status pegawai diubah ke `inactive`.
- Artefak: `hr-backend/src/modules/employee/{employee.schema.ts,employee.service.ts}`, `hr-backend/package.json` (`0.16.0`), `hr-frontend/src/features/employees/employees.api.ts`, `hr-frontend/src/config/i18n/{types.ts,id.ts,en.ts}`, `hr-frontend/src/pages/EmployeesPage.tsx`, `hr-frontend/package.json` (`0.9.0`), `docs/api-spec.md`, `docs/CHANGELOG.md`, `.agent/context/src-employees-settings.md`
- Verifikasi: `hr-backend` `npm.cmd run build` → exit 0 · `hr-frontend` `npm.cmd run typecheck` → exit 0, `npm.cmd run build` → exit 0
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md` (instruksi user 2026-12-02).
