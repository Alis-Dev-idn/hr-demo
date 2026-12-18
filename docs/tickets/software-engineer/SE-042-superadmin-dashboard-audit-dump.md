# SE-042: Implementasi Pemisahan Menu & Dashboard SuperAdmin vs Admin, 2 Dashboard Standalone, Log Aksi Admin, & Backup ZIP User

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Severity | - |
| Induk | - |
| Dari | Designer (`DES-020`) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 12:19 |

## Tugas
Implementasi frontend `hr-frontend` sesuai `UI-020` dan kontrak `SE-031`:
1. Tambah `MENU_DATA_DUMP = 205` di `src/data/permissions.data.ts`.
2. Tambah i18n keys di `src/config/i18n/{types,id,en}.ts`.
3. Perbarui `Sidebar.tsx` & `App.tsx`:
   - Mode SaaS + SuperAdmin: hanya Dashboard (`/dashboard`), Daftar User (`/users`), Role & Permission (`/roles`), Log Aksi Admin (`/audit-logs`), dan Backup / Dump Data (`/data-dump`). Menu HR (`100`, `400`, `500`, `800`) disembunyikan.
   - Mode Standalone + Admin: 2 item menu Dashboard terpisah (`Dashboard HR` `/dashboard` dan `Dashboard Monitoring User` `/dashboard/monitoring`), serta seluruh menu HR + Manajemen User (`Daftar User`, `Role & Permission`, `Log Aksi User`, `Backup / Dump Data`).
4. Perbarui `DashboardPage.tsx` (jika SuperAdmin SaaS -> render `MonitoringDashboardView` tanpa data HR sensitif) dan buat `MonitoringDashboardPage.tsx` (`/dashboard/monitoring`).
5. Buat `AuditLogsPage.tsx` (`/audit-logs`) dengan filter (search, action CREATE/UPDATE/DELETE, rentang tanggal) dan expandable diff "dari → menjadi".
6. Buat `DataDumpPage.tsx` (`/data-dump`) dengan selector user/Admin, preview jumlah record per koleksi, dan unduh arsip `.zip`.

## Referensi
- Desain: `docs/design/UI-020-superadmin-dashboard-audit-dump.md`
- Backend: `../hr-backend/docs/tickets/software-engineer/SE-031-superadmin-monitoring-audit-dump.md`

## Kriteria Selesai
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus dengan 0 error.
- [x] Sidebar & Dashboard terpisah sesuai mode SaaS (SuperAdmin vs Admin) dan Standalone (2 menu Dashboard).
- [x] Halaman `/audit-logs` dan `/data-dump` berfungsi dengan semua state (loading, empty, error, sukses).

## Checklist Pengerjaan
- [x] Sinkronkan `MENU_DATA_DUMP = 205` di `src/data/permissions.data.ts`
- [x] Tambah API client (`reports.api.ts`, `auditLogs.api.ts`, `dataDump.api.ts`)
- [x] Tambah i18n keys di `types.ts`, `id.ts`, `en.ts`
- [x] Buat komponen/halaman `MonitoringDashboardView`, `MonitoringDashboardPage`, `AuditLogsPage`, `DataDumpPage`
- [x] Perbarui `DashboardPage.tsx`, `Sidebar.tsx`, `App.tsx`
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`

## Log Progres
- 2026-12-08 12:21 — Implementasi frontend selesai, `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error. Tiket ditutup oleh SE sesuai `.agent/memory/project.md`.
- 2026-12-08 12:19 — Tiket SE-042 dibuat (`in-progress`).

## Hasil
- Ringkasan: Implementasi pemisahan menu & dashboard SuperAdmin vs Admin (mode SaaS), 2 menu dashboard pada mode Standalone (`Dashboard HR` & `Dashboard Monitoring User`), halaman Log Aksi (`CREATE/UPDATE/DELETE` + diff dari→menjadi), dan halaman Backup/Dump Data `.zip` per user.
- Artefak: `src/components/organisms/MonitoringDashboardView.tsx`, `src/pages/MonitoringDashboardPage.tsx`, `src/pages/AuditLogsPage.tsx`, `src/pages/DataDumpPage.tsx`, `src/components/organisms/Sidebar.tsx`, `src/pages/DashboardPage.tsx`, `src/App.tsx`, `src/features/audit-logs/auditLogs.api.ts`, `src/features/data-dump/dataDump.api.ts`, `src/features/reports/reports.api.ts`, `src/data/permissions.data.ts`, `src/config/i18n/{types,id,en}.ts`.
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → lulus 0 error.
- Handoff: Ditutup oleh Software Engineer sesuai `.agent/memory/project.md` (QC & unit test dilewati atas instruksi user).
