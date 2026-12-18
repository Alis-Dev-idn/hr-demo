# SE-152: Permission `MENU_DASHBOARD_PERUSAHAAN` & Tampilan Dashboard Pribadi untuk Pegawai Biasa

- **Peran**: SE
- **Jenis**: feature
- **Status**: done
- **Prioritas**: P1
- **Induk**: SE-107 (hr-backend)
- **Tanggal**: 2026-12-14

## Ringkasan
Menambahkan kode permission `MENU_DASHBOARD_PERUSAHAAN = 804` di frontend serta memisahkan tampilan `DashboardPage` menjadi **Dashboard Perusahaan** (untuk user yang memiliki permission `MENU_DASHBOARD_PERUSAHAAN` `READ`) dan **Dashboard Pribadi** (untuk pegawai biasa tanpa permission tersebut, hanya menampilkan informasi pribadinya: kehadiran hari ini, pengajuan pribadi tertunda, hari libur mendatang, pengingat kenaikan jabatan pribadi, grafik tren kehadiran pribadi, dan tautan cepat sesuai aksesnya).

## Kriteria Penerimaan
- `PermissionSubMenuCode.MENU_DASHBOARD_PERUSAHAAN = 804` terdaftar di `src/main/data/permissions.data.ts`.
- `reports.api.ts` mendukung field opsional `scope?: 'company' | 'personal'` pada `dashboardSummaryResponseSchema`.
- `DashboardPage.tsx` menampilkan ringkasan perusahaan hanya jika user memiliki `MENU_DASHBOARD_PERUSAHAAN` (`READ`); selain itu menampilkan Dashboard Pribadi tanpa KPI user/pegawai/master data perusahaan.
- `AttendanceTrendChart.tsx` mendukung subtitle/label pribadi saat ditampilkan di Dashboard Pribadi.
- `npm.cmd run typecheck` pada file terkait dan `npx.cmd vite build` lulus tanpa error.

## Catatan Implementasi
- File yang dimodifikasi:
  - `src/main/data/permissions.data.ts`
  - `src/main/features/reports/reports.api.ts`
  - `src/main/components/organisms/AttendanceTrendChart.tsx`
  - `src/main/pages/dashboard/DashboardPage.tsx`
