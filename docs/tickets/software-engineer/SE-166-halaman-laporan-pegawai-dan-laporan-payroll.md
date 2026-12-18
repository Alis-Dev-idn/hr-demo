# SE-166: Halaman Laporan Pegawai (`801`) & Laporan Payroll (`803`)

- **Peran**: SE
- **Jenis**: feature
- **Status**: done
- **Prioritas**: P1
- **Induk**: SE-114 (hr-backend)
- **Tanggal**: 2026-12-14

## Ringkasan
Menambahkan dua halaman laporan di grup **Laporan & Analitik**:
1. `EmployeeReportPage` (`/reports/employees`, `MENU_LAPORAN_PEGAWAI`): ringkasan KPI kepegawaian, grafik/rekap distribusi departemen & status, filter departemen/status/pencarian, serta tabel pegawai (`limit: 5`).
2. `PayrollReportPage` (`/reports/payroll`, `MENU_LAPORAN_PAYROLL`): ringkasan KPI total gaji pokok, tunjangan, potongan/BPJS/PPh21, dan Take-Home Pay, rekap per departemen & grafik bulanan, filter tahun/bulan/departemen, serta tabel slip (`limit: 5`).

## Kriteria Penerimaan
- `EmployeeReportPage` & `PayrollReportPage` terdaftar di `App.tsx` dengan `PermissionRoute` (`MENU_LAPORAN_PEGAWAI` & `MENU_LAPORAN_PAYROLL`) dan tampil di `Sidebar.tsx` + `Topbar.tsx`.
- Kedua tabel menggunakan `limit: 5` dan filter memakai komponen `<Select>`.
- `npm.cmd run typecheck` pada file terkait dan `npx.cmd vite build` lulus tanpa error.

## Catatan Implementasi
- File yang dimodifikasi/dibuat:
  - `src/main/features/reports/reports.api.ts`
  - `src/main/pages/employees/EmployeeReportPage.tsx` (baru)
  - `src/main/pages/payroll/PayrollReportPage.tsx` (baru)
  - `src/main/components/organisms/Sidebar.tsx`
  - `src/main/components/organisms/Topbar.tsx`
  - `src/main/App.tsx`
