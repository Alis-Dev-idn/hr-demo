# SE-094: Implementasi Navigasi Payroll, Reusable `CardToolbar`, Preview Payroll Infinite Scroll, & Masa Kerja Pegawai

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | DES-034 |
| Dari | Designer (DES-034) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 06:05 |

## Tugas
Implementasikan spesifikasi `UI-032`:
1. Perbaiki dropdown Role kosong pada `EmployeeExcelImportModal` (auto-load `ensureRoles` saat modal dibuka + `onMenuOpen` & `isLoadingRoles`).
2. Pindahkan menu SPPD & Reimbursement ke grup Payroll di `Sidebar.tsx` dan ubah `MENU_SPPD` dari `409` ke `308` di `src/data/permissions.data.ts`.
3. Ubah nama grup menu `Payroll & Kompensasi` menjadi `Payroll` di i18n (`id.ts`, `en.ts`) & `permissions.data.ts`.
4. Buat komponen reusable `CardToolbar` (`src/components/molecules/CardToolbar.tsx`) dan terapkan pada nested tabs / toolbar di `PayrollProcessPage`, `PayrollApprovalsPage`, `PayrollTaxBpjsPage`, `LeaveRequestPage`, `LeaveQuotaPage`, `SppdPage`, dan `PayrollReimbursementsPage`.
5. Tambahkan search debounce + infinite scroll pada modal preview daftar slip proses payroll (`PayrollProcessPage.tsx`).
6. Tambahkan input manual & tampilan Masa Kerja (`workTenureMonths`) pada form pegawai (`EmployeesPage.tsx`), `EmployeeDetailPage.tsx`, dan tabel preview import (`EmployeeExcelImportModal.tsx`).

## Referensi
- Desain: [UI-032](../../design/UI-032-revisi-nav-payroll-nested-tabs-masa-kerja.md)
- Tiket terkait: [DES-034](../desain/DES-034-revisi-nav-payroll-nested-tabs-masa-kerja.md)

## Kriteria Selesai
- [x] Seluruh 6 poin di atas terimplementasi sesuai `UI-032`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.
- [x] Commit perubahan yang relevan.

## Checklist Pengerjaan
- [x] Fix `EmployeeExcelImportModal` role dropdown (`EmployeesPage` + `EmployeeExcelImportModal`).
- [x] Update `permissions.data.ts`, i18n (`id.ts`, `en.ts`), `Sidebar.tsx`, dan `App.tsx` untuk Payroll & SPPD (`308`).
- [x] Buat `CardToolbar` reusable dan terapkan di halaman terkait.
- [x] Tambah search debounce + infinite scroll di preview modal `PayrollProcessPage`.
- [x] Tambah `workTenureMonths` di schema, `EmployeesPage`, `EmployeeDetailPage`, dan `EmployeeExcelImportModal`.
- [x] Verifikasi `typecheck` & `build`, update dokumen, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 06:22 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-12 06:05 — Tiket dibuat oleh Designer (`DES-034`).

## Hasil
- Ringkasan: Perbaikan role dropdown import pegawai, pemindahan SPPD (`308`) & Reimbursement (`305`) ke grup Payroll, rename `Payroll`, komponen reusable `CardToolbar` untuk nested tabs responsif, debounced search + infinite scroll pada preview slip proses payroll, serta input & tampilan masa kerja (`workTenureMonths`).
- Artefak: `src/components/molecules/CardToolbar.tsx`, `src/data/permissions.data.ts`, `src/components/organisms/Sidebar.tsx`, `src/components/organisms/Topbar.tsx`, `src/App.tsx`, `src/features/employees/*`, `src/pages/{EmployeesPage,EmployeeDetailPage,PayrollProcessPage,PayrollApprovalsPage,PayrollTaxBpjsPage,LeaveRequestPage,LeaveQuotaPage,SppdPage,PayrollReimbursementsPage}.tsx`
- Verifikasi: `npm.cmd run typecheck` (0 error), `npm.cmd run build` (0 error)
- Handoff: tidak ada — ditutup oleh Software Engineer (unit test & QC dilewati sesuai `project.md`)
