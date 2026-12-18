# SE-163: Ubah Default `limit` Get Data List Menjadi 5 (Kecuali Combobox)

- **Peran**: SE
- **Jenis**: design-change
- **Status**: done
- **Prioritas**: P1
- **Induk**: -
- **Tanggal**: 2026-12-14

## Ringkasan
Mengubah seluruh default `limit` pengambilan data daftar (`PAGE_LIMIT`, default parameter di API layer, dan list/tabel/infinite scroll di halaman) menjadi `5`, kecuali pemanggilan untuk combobox / `AsyncSelect` / dropdown lookup.

## Kriteria Penerimaan
- Seluruh `PAGE_LIMIT` dan default `limit` pada list API/halaman bernilai `5`.
- `Pagination` yang menerima prop `limit` sinkron dengan nilai `5`.
- Combobox (`AsyncSelect` / `async-options.ts`) tidak terpengaruh.
- `npm.cmd run typecheck` (pada file terkait) dan `npx.cmd vite build` lulus tanpa error.

## Catatan Implementasi
- File yang dimodifikasi:
  - `src/main/features/attendance/attendance.api.ts`
  - `src/main/features/employees/employees.api.ts`
  - `src/main/features/payroll/payroll.api.ts`
  - `src/main/features/users/users.api.ts`
  - `src/main/features/payroll/PayrollProcessForm.tsx`
  - `src/main/features/roles/RoleUserAccessTab.tsx`
  - `src/main/components/organisms/NotificationBell.tsx`
  - `src/main/pages/attendance/{AttendanceLogPage,AttendanceReportPage,LeaveRequestPage,OvertimePage}.tsx`
  - `src/main/pages/employees/{EmployeesPage,PromotionsPage}.tsx`
  - `src/main/pages/payroll/{PayrollComponentsPage,PayrollPayslipsPage,PayrollReimbursementsPage,PayrollThrBonusFormPage,SppdPage}.tsx`
  - `src/main/pages/profile/NotificationsPage.tsx`
  - `src/main/pages/settings/ApprovalSettingsPage.tsx`
  - `src/main/pages/system/AuditLogsPage.tsx`
  - `src/main/pages/users/{UserDetailPage,UsersPage}.tsx`
