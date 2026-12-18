# SE-191: Collapsible Tree View 3-Tingkat pada Matriks Permission (`RoleMatrixPanel` & `UserPermissionModal`) + Guard Capability

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 10:25 |

## Tugas
1. Menambahkan `PermissionActionCode.IMPORT`, `EXPORT`, `MANUAL` serta definisi `SUBMENU_CAPABILITIES` pada `src/main/data/permissions.data.ts` (sinkron dengan `hr-backend` `SE-142`).
2. Memperbarui `RoleMatrixPanel.tsx` dan `UserPermissionModal.tsx` agar menampilkan **Collapsible Tree View 3-Tingkat** (Level 1: Grup Menu → Level 2: Submenu `[READ/CREATE/UPDATE/DELETE]` → Level 3: Cabang Sub-fitur/Capability khusus `[Import Excel, Catat Manual, Export Excel]` berupa checkbox tunggal yang dapat di-expand/collapse).
3. Memperbarui pengecekan izin tombol di `AttendanceLogPage.tsx`, `EmployeesPage.tsx`, dan `PayrollProcessPage.tsx` agar menggunakan `PermissionActionCode.IMPORT` / `MANUAL` / `EXPORT`.

## Referensi
- Backend: `hr-backend` (`SE-142`)
- Kode terkait: `src/main/data/permissions.data.ts`, `src/main/features/roles/RoleMatrixPanel.tsx`, `src/main/features/users/UserPermissionModal.tsx`, `src/main/pages/attendance/AttendanceLogPage.tsx`, `src/main/pages/employees/EmployeesPage.tsx`, `src/main/pages/payroll/PayrollProcessPage.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Apakah capability sensitif default-nya tidak dicentang untuk role/sub-user biasa? | Ya, terapkan sesuai desain Collapsible Tree 3 tingkat. | user |

<!-- Level: standar — UI tree 3-tingkat pada 2 komponen matriks + sinkronisasi guard 3 halaman -->

## Kriteria Selesai
- [x] `permissions.data.ts` mendukung `IMPORT`, `EXPORT`, `MANUAL` dan `SUBMENU_CAPABILITIES`.
- [x] `RoleMatrixPanel.tsx` & `UserPermissionModal.tsx` menampilkan cabang Level 3 collapsible untuk sub-fitur khusus (Import Excel, Catat Manual, Export Excel) tanpa mencampurnya ke kolom CRUD.
- [x] `AttendanceLogPage.tsx`, `EmployeesPage.tsx`, dan `PayrollProcessPage.tsx` mengecek `IMPORT` / `MANUAL` / `EXPORT`.
- [x] `npx.cmd vite build` lulus 0 error dan 0 error `tsc` pada file yang diubah.

## Checklist Pengerjaan
- [x] Perbarui `src/main/data/permissions.data.ts` dan `auth.schema.ts` / `roles.schema.ts` bila perlu.
- [x] Perbarui `RoleMatrixPanel.tsx` & `UserPermissionModal.tsx` dengan cabang Level 3 collapsible tree.
- [x] Perbarui guard tombol di `AttendanceLogPage.tsx`, `EmployeesPage.tsx`, dan `PayrollProcessPage.tsx`.
- [x] Jalankan `vite build` & cek `tsc --noEmit` file terkait.
- [x] Update `CHANGELOG.md`, tiket, dan commit.

## Log Progres
- 2026-12-16 10:25 — Implementasi `SubmenuCapabilityTree`, integrasi di `RoleMatrixPanel` & `UserPermissionModal`, dan guard halaman selesai; `vite build` lulus (1.46s) dan 0 error `tsc` pada file yang diubah; CHANGELOG & tiket diperbarui; status `done`.
- 2026-12-16 10:15 — Tiket dibuat (`in-progress`) melanjutkan `hr-backend` `SE-142`.

## Hasil
- Ringkasan: Menambahkan granular capability (`IMPORT`, `EXPORT`, `MANUAL`) pada `permissions.data.ts`, komponen reusable `SubmenuCapabilityTree` (Collapsible Tree View Level 3) pada `RoleMatrixPanel` & `UserPermissionModal`, serta guard capability spesifik pada `AttendanceLogPage`, `EmployeesPage`, dan `PayrollProcessPage`.
- Artefak: `src/main/data/permissions.data.ts`, `src/main/components/molecules/{SubmenuCapabilityTree.tsx,index.ts}`, `src/main/features/roles/RoleMatrixPanel.tsx`, `src/main/features/users/UserPermissionModal.tsx`, `src/main/pages/attendance/AttendanceLogPage.tsx`, `src/main/pages/employees/EmployeesPage.tsx`, `src/main/pages/payroll/PayrollProcessPage.tsx`, `docs/CHANGELOG.md`, `docs/tickets/software-engineer/SE-191-collapsible-tree-permission-dan-capability.md`
- Verifikasi: `npx.cmd vite build` → lulus (`✓ built in 1.46s`); `tsc --noEmit` → 0 error pada seluruh file `src/main/` yang diubah/dibuat.
- Handoff: Ditutup oleh Software Engineer (`project.md` menonaktifkan unit test & QC).
