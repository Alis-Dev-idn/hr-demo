# SE-175: UI Kontrol Modul Fitur & Pemisahan Akses Submenu (Absensi Mandiri, Pajak/BPJS, Reimbursement, THR)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Severity | - |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 06:08 |

## Tugas
Mengimplementasikan Opsi A di frontend: menambah permission `MENU_ABSENSI_MANDIRI = 409`, pengaturan toggle modul fitur di `SystemRulesPage`, serta penyesuaian UI (absensi mandiri, tab Pajak & BPJS, rincian BPJS/Pajak pada slip gaji & laporan, serta checkbox Reimbursement & THR/Bonus pada `PayrollProcessForm`) yang berlaku di mode SaaS dan Standalone.

## Referensi
- Tiket backend terkait: `hr-backend/docs/tickets/software-engineer/SE-128-kontrol-modul-fitur-dan-permission.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Mekanisme kontrol modul untuk mode Standalone & SaaS | Opsi A: Role/Permission Matrix + Pengaturan Fitur Modul (berlaku penuh di Standalone & SaaS, termasuk Admin) | user |
| 2026-12-16 | Perlakuan slip gaji & laporan saat BPJS/Pajak nonaktif | Lewati perhitungan di proses payroll baru & sembunyikan rincian Pajak/BPJS di slip/laporan saat fitur nonaktif | user |

<!-- Level: standar — penyesuaian RBAC, SystemRulesPage, AttendanceLogPage, PayrollComponentsPage, PayrollProcessForm, PayslipPreviewCard, PayrollReportPage. -->

## Kriteria Selesai
- [x] `PermissionSubMenuCode.MENU_ABSENSI_MANDIRI = 409` ditambahkan ke `permissions.data.ts`.
- [x] `SystemRulesPage` menyediakan toggle modul fitur (`selfAttendanceEnabled`, `payrollTaxBpjsEnabled`, `payrollReimbursementEnabled`, `payrollThrBonusEnabled`) dan tersimpan ke backend.
- [x] Absensi mandiri (clock-in/out di `AttendanceLogPage`) disembunyikan jika fitur/izin nonaktif.
- [x] Tab Pajak & BPJS pada `PayrollComponentsPage` dan rincian Pajak/BPJS pada `PayslipPreviewCard`, `PayrollProcessDetailPage`, `PayrollPayslipsPage`, & `PayrollReportPage` disembunyikan jika fitur nonaktif.
- [x] Checkbox Reimbursement & THR/Bonus pada `PayrollProcessForm` disembunyikan (dan nilainya `false`) jika fitur/izin nonaktif.
- [x] `npx.cmd vite build` lulus tanpa error baru, `CHANGELOG.md` diperbarui, tiket ditutup, & `git commit`.

## Checklist Pengerjaan
- [x] Update `permissions.data.ts`, `auth.schema.ts`, dan `rbac.ts`
- [x] Tambah pengaturan modul fitur di `SystemRulesPage` & `settings.schema.ts`
- [x] Terapkan guard fitur/permission di Absensi (`AttendanceLogPage`), Payroll (`PayrollComponentsPage`, `PayrollProcessForm`, `PayrollProcessDetailPage`, `PayrollPayslipsPage`, `PayslipPreviewCard`, `PayrollReportPage`), & `Sidebar`
- [x] Verifikasi build, update `CHANGELOG.md`, tutup tiket, dan `git commit`

## Log Progres
- 2026-12-16 06:08 — Selesai: `npx.cmd vite build` lulus (603ms) dan 0 error TS baru pada seluruh file yang diubah. Ditutup oleh SE sesuai `project.md`.
- 2026-12-16 05:58 — Level: standar — implementasi Opsi A di frontend selaras dengan `SE-128`.
- 2026-12-16 05:58 — Tiket dibuat dari panggilan langsung user, status `in-progress`.

## Hasil
- Tujuan: UI kontrol modul fitur perusahaan + pemisahan akses Absensi Mandiri, BPJS/Pajak, Reimbursement, & THR di mode SaaS & Standalone.
- Kelas perubahan: `fe`
- Perubahan:
  - `src/main/data/permissions.data.ts`: tambah `MENU_ABSENSI_MANDIRI = 409`.
  - `src/main/features/auth/auth.schema.ts` & `src/main/lib/rbac.ts`: tambah `systemFeatureFlagsSchema`, `isFeatureEnabled`, dan `hasModuleAccess`.
  - `src/main/features/settings/settings.schema.ts` & `src/main/pages/settings/SystemRulesPage.tsx`: tambah 4 switch **Kontrol Modul & Fitur** + `refreshUser()` saat simpan.
  - `src/main/components/organisms/Sidebar.tsx`: sembunyikan menu Pajak/BPJS, Reimbursement, THR jika fitur nonaktif.
  - `src/main/features/attendance/attendance.schema.ts` & `src/main/pages/attendance/AttendanceLogPage.tsx`: sembunyikan kartu Absensi Mandiri jika fitur/izin nonaktif.
  - `src/main/features/payroll/{payroll.schema,payroll.api,PayrollProcessForm}.*`, `src/main/components/organisms/PayslipPreviewCard.tsx`, `src/main/pages/payroll/{PayrollComponentsPage,PayrollProcessDetailPage,PayrollPayslipsPage,PayrollReportPage}.tsx`, `src/main/features/reports/reports.api.ts`: sembunyikan tab Pajak/BPJS, rincian Pajak/BPJS, dan checkbox Reimbursement/THR saat nonaktif.
- Verifikasi: `npx.cmd vite build` → lulus (603ms); `npm.cmd run typecheck` → 0 error baru pada file yang diubah.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · `route-map.md`: dicek, tidak berubah.
- Handoff: Ditutup oleh Software Engineer sesuai `.agent/memory/project.md` (unit test & QC dilewati).
