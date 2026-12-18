# SE-027: Grafik Perbandingan Absensi (Harian, Mingguan, Bulanan, Tahunan) dengan Recharts

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 13:14 |

## Kriteria Selesai
- [x] `recharts` terpasang di `hr-frontend`.
- [x] `hr-backend`: `GET /api/reports/attendance-trends?period=daily|weekly|monthly|yearly` mengembalikan seri data ter-agregasi sesuai scope tenant/role.
- [x] `hr-frontend`: komponen reusable `AttendanceTrendChart` tampil di `DashboardPage` & `AttendanceReportPage` dengan switcher `Harian | Mingguan | Bulanan | Tahunan`.
- [x] Typecheck & build BE + FE lulus, versi di-bump, `CHANGELOG.md` diperbarui.

## Log Progres
- 2026-12-06 13:14 — `hr-backend` (`npm.cmd run build` → 0 error) & `hr-frontend` (`npm.cmd run typecheck && npm.cmd run build` → 0 error). Versi `hr-backend` `0.14.0`, `hr-frontend` `0.7.0`. Ditutup `done`.
- 2026-12-06 13:12 — Tiket `SE-027` dimulai.

## Hasil
- Tujuan: Grafik perbandingan tren absensi (`daily`, `weekly`, `monthly`, `yearly`) dengan `recharts` di Dashboard & Laporan Absensi.
- Perubahan: `hr-backend/src/modules/report/report.{schema,service,controller,route}.ts`, `hr-frontend/src/components/organisms/AttendanceTrendChart.tsx`, `src/features/reports/reports.api.ts`, `DashboardPage.tsx`, `AttendanceReportPage.tsx`, `i18n/{types,id,en}.ts`, `package.json`, `CHANGELOG.md`, `api-spec.md`.
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Build/Lint: `hr-backend` `npm.cmd run build` → sukses (exit 0); `hr-frontend` `npm.cmd run typecheck && npm.cmd run build` → sukses (exit 0, `dist/assets/index-OXC4apCC.js` 1,239.77 kB).
- Handoff: Ditutup oleh Software Engineer: unit test & QC dilewati sesuai `.agent/memory/project.md`.
