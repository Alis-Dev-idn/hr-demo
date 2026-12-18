# SE-032: Implementasi Map Lokasi Kerja, Multi-Lokasi Pegawai, Geofence Absensi, & Pengajuan/Approval WFA/WFH

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | PM-002 |
| Dari | Architect (ARC-014) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 21:48 |

## Tugas
Mengimplementasikan seluruh `REQ-002` (AC-1..AC-6) sesuai `UI-016` dan `ADR-011`:
1. `hr-backend`:
   - `MasterLocationModel`, `settings.schema.ts`, `settings.service.ts`: `latitude`, `longitude`, `radiusMeters`.
   - `EmployeeModel`, `employee.schema.ts`, `employee.service.ts`: `locationIds[]` (multi-lokasi) + backward-compatible `locationId`.
   - `WfaRequestModel`, `AttendanceLogModel`, `attendance.schema.ts`, `attendance.service.ts`, `attendance.controller.ts`, `attendance.route.ts`: validasi Haversine pada `clockIn`/`clockOut` (WFO) & CRUD/approval `/attendance/wfa` (WFA/WFH).
2. `hr-frontend`:
   - Install `leaflet`, `react-leaflet`, `@types/leaflet`.
   - Komponen `MapLocationPicker` (`src/components/molecules/MapLocationPicker.tsx`) + export di `molecules/index.ts`.
   - Update `MasterDataPage.tsx`, `EmployeesPage.tsx`, `AttendanceLogPage.tsx`, schema/API & i18n (`id.ts`, `en.ts`, `types.ts`).

## Referensi
- Requirement: [REQ-002](../../requirements/REQ-002-lokasi-map-radius-dan-wfa-wfh.md)
- Desain: [UI-016](../../design/UI-016-lokasi-map-geofence-wfa-wfh.md)
- Arsitektur: [ADR-011](../../adr/ADR-011-lokasi-map-geofence-wfa-wfh.md), [api-spec.md](../../api-spec.md)

## Kriteria Selesai
- [x] `hr-backend` terimplementasi dan `npm.cmd run build` lulus tanpa error.
- [x] `hr-frontend` terimplementasi (`leaflet` + `react-leaflet`) dan `npm.cmd run typecheck && npm.cmd run build` lulus tanpa error.
- [x] `docs/api-spec.md` (hapus `[DIRENCANAKAN]`), `CHANGELOG.md`, `package.json`, dan tiket diperbarui.

## Checklist Pengerjaan
- [x] Implementasi backend (`settings`, `employee`, `attendance` + `WfaRequestModel`) & verify `npm.cmd run build`.
- [x] Install `leaflet`, `react-leaflet`, `@types/leaflet` di `hr-frontend`.
- [x] Buat `MapLocationPicker` dan perbarui `MasterDataPage.tsx`, `EmployeesPage.tsx`, `AttendanceLogPage.tsx`, schema/API, i18n.
- [x] Verify FE `npm.cmd run typecheck && npm.cmd run build`.
- [x] Sinkronkan `api-spec.md`, `CHANGELOG.md`, `package.json`, dan tutup `SE-032` & `PM-002`.

## Log Progres
- 2026-12-06 21:48 — Implementasi BE & FE terverifikasi bersih (`hr-backend` `npm.cmd run build` exit 0; `hr-frontend` `npm.cmd run typecheck` + `npm.cmd run build` exit 0). Versi di-bump (`hr-backend` `0.17.0`, `hr-frontend` `0.10.0`), `api-spec.md`, `CHANGELOG.md`, & context diperbarui. Tiket ditutup (`done`) sesuai `project.md`.
- 2026-12-06 21:45 — Memulai peran Software Engineer (`SE-032` in-progress).

## Hasil
- Ringkasan: Implementasi titik map & radius pada Master Lokasi Kerja (`react-leaflet`), multi-lokasi pegawai (`locationIds`), validasi jarak Haversine pada Clock In/Out WFO, serta alur pengajuan & approval WFA/WFH dengan pemilihan lokasi di peta.
- Artefak: `hr-backend/src/models/{settings/settings.model.ts,employee/employee.model.ts,attendance/attendance-log.model.ts,attendance/wfa-request.model.ts}`, `hr-backend/src/modules/{settings/settings.schema.ts,employee/employee.schema.ts,employee/employee.service.ts,attendance/*}`, `hr-frontend/src/components/molecules/MapLocationPicker.tsx`, `hr-frontend/src/pages/{MasterDataPage,EmployeesPage,AttendanceLogPage}.tsx`, `docs/CHANGELOG.md`, `docs/api-spec.md`
- Verifikasi: `hr-backend` `npm.cmd run build` → exit 0 · `hr-frontend` `npm.cmd run typecheck` → exit 0, `npm.cmd run build` → exit 0
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md` (instruksi user 2026-12-02).
