# SE-019: Implementasi Modul Absensi Batch 1 (`401`, `402`, `406`)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-011 |
| Dari | Architect (ARC-009) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 12:35 |

## Tugas
Mengimplementasikan Modul Absensi Batch 1 (`402` Shift & Jadwal, `406` Kalender Libur, `401` Log Absensi & Clock-In/Out) di `hr-backend` dan `hr-frontend` sesuai [UI-011](../../design/UI-011-absensi-shift-kalender-batch1.md), [ADR-006](../../adr/ADR-006-arsitektur-absensi-batch1.md), dan `docs/api-spec.md`.

## Referensi
- Desain UI: [UI-011](../../design/UI-011-absensi-shift-kalender-batch1.md)
- ADR: [ADR-006](../../adr/ADR-006-arsitektur-absensi-batch1.md)
- Kontrak API: [api-spec.md](../../api-spec.md)

## Kriteria Selesai
- [x] `hr-backend`: 4 model (`shift`, `shift-assignment`, `holiday`, `attendance-log`) + `modules/attendance/` (`schema`, `service`, `controller`, `route`) terdaftar di `routes/index.ts`.
- [x] `hr-frontend`: `features/attendance/` (`attendance.schema.ts`, `attendance.api.ts`), 3 halaman (`AttendanceLogPage`, `ShiftSchedulePage`, `HolidayCalendarPage`), `App.tsx` routes, `Sidebar.tsx` grup Absensi & Cuti, dan i18n ID/EN.
- [x] Typecheck & build produksi lulus di `hr-backend` dan `hr-frontend`.
- [x] Bump versi, update `CHANGELOG.md`, & tutup `SE-019`.

## Checklist Pengerjaan
- [x] Backend (`hr-backend`): 4 model di `src/models/attendance/`
- [x] Backend (`hr-backend`): `src/modules/attendance/` (`attendance.schema.ts`, `attendance.service.ts`, `attendance.controller.ts`, `attendance.route.ts`) & `src/routes/index.ts`
- [x] Frontend (`hr-frontend`): `src/config/i18n/{types,id,en}.ts` & `src/features/attendance/` (`attendance.schema.ts`, `attendance.api.ts`)
- [x] Frontend (`hr-frontend`): `ShiftSchedulePage.tsx`, `HolidayCalendarPage.tsx`, `AttendanceLogPage.tsx`, `Sidebar.tsx`, `App.tsx`
- [x] Verifikasi build BE & FE, bump versi, update `CHANGELOG.md`, tutup `SE-019` & `DES-011`

## Log Progres
- 2026-12-06 12:35 — `hr-backend` (`npm.cmd run build` → 0 error) & `hr-frontend` (`npm.cmd run typecheck && npm.cmd run build` → 0 error). Versi di-bump (`hr-backend` 0.10.0, `hr-frontend` 0.3.0), `CHANGELOG.md` & `.agent/context/src-attendance.md` diperbarui. Ditutup `done`.
- 2026-12-06 12:32 — Tiket `SE-019` dimulai (transisi multi-peran dari `ARC-009`).

## Hasil
- Tujuan: Implementasi penuh Modul Absensi Batch 1 (`401`, `402`, `406`).
- Perubahan:
  - `hr-backend` (`0.10.0`): `models/attendance/{shift,shift-assignment,holiday,attendance-log}.model.ts`, `modules/attendance/attendance.{schema,service,controller,route}.ts`, `routes/index.ts`.
  - `hr-frontend` (`0.3.0`): `features/attendance/attendance.{schema,api}.ts`, `pages/{AttendanceLogPage,ShiftSchedulePage,HolidayCalendarPage}.tsx`, `Sidebar.tsx`, `App.tsx`, `i18n/{types,id,en}.ts`.
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Build/Lint: `hr-backend` `npm.cmd run build` → sukses (exit 0); `hr-frontend` `npm.cmd run typecheck && npm.cmd run build` → sukses (exit 0, `dist/assets/index-8kZZJoRp.js` 687.60 kB).
- Dokumen diperbarui: `CHANGELOG.md`, `package.json`, `.agent/context/src-attendance.md`.
- Handoff: Ditutup oleh Software Engineer: unit test & QC dilewati sesuai `.agent/memory/project.md`.
