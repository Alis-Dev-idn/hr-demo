# SE-021: Implementasi Modul Absensi Batch 2 (`403`, `404`, `405`)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-012 |
| Dari | Architect (ARC-010) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 12:47 |

## Tugas
Mengimplementasikan Modul Absensi Batch 2 (`405` Kuota Cuti, `403` Cuti & Izin, `404` Lembur) di `hr-backend` dan `hr-frontend` sesuai [UI-012](../../design/UI-012-absensi-cuti-lembur-batch2.md) dan [ADR-007](../../adr/ADR-007-arsitektur-absensi-batch2.md).

## Kriteria Selesai
- [x] `hr-backend`: 3 model (`leave-quota`, `leave-request`, `overtime`) + endpoint `/api/attendance/{leave-quotas,leaves,overtimes}`.
- [x] `hr-frontend`: schema/API, i18n ID/EN, `LeaveQuotaPage`, `LeaveRequestPage`, `OvertimePage`, `Sidebar.tsx`, `App.tsx`.
- [x] Typecheck & build lulus di BE & FE, versi di-bump, `CHANGELOG.md` & context diperbarui.

## Log Progres
- 2026-12-06 12:47 — `hr-backend` (`npm.cmd run build` → 0 error) & `hr-frontend` (`npm.cmd run typecheck && npm.cmd run build` → 0 error). Versi `hr-backend` `0.11.0`, `hr-frontend` `0.4.0`. Ditutup `done`.
- 2026-12-06 12:45 — Tiket `SE-021` dimulai.

## Hasil
- Tujuan: Implementasi penuh Modul Absensi Batch 2 (`403`, `404`, `405`).
- Perubahan:
  - `hr-backend` (`0.11.0`): `leave-quota.model.ts`, `leave-request.model.ts`, `overtime.model.ts`, `attendance-batch2.service.ts`, `attendance.{schema,controller,route}.ts`.
  - `hr-frontend` (`0.4.0`): `attendance.{schema,api}.ts`, `pages/{LeaveQuotaPage,LeaveRequestPage,OvertimePage}.tsx`, `Sidebar.tsx`, `App.tsx`, `i18n/{types,id,en}.ts`.
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Build/Lint: `hr-backend` `npm.cmd run build` → sukses (exit 0); `hr-frontend` `npm.cmd run typecheck && npm.cmd run build` → sukses (exit 0, `dist/assets/index-CoY94k3M.js` 718.95 kB).
- Handoff: Ditutup oleh Software Engineer: unit test & QC dilewati sesuai `.agent/memory/project.md`.
