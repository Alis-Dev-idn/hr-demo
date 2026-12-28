# SE-230: [TODO Sinkronisasi] Implementasi Menu Three Dots (`ActionMenu`) pada Tabel, PageHeader, dan Halaman Detail

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (sinkronisasi dari `hr-frontend` `SE-228` / `UI-039`) |
| Dibuat | 2026-12-28 |
| Update | 2026-12-28 12:00 |

## Tugas
Menyamakan tampilan dan perilaku tombol aksi di `hr-demo` dengan `hr-frontend` (`UI-039`, `SE-228`, commit `32e07e7`):
1. Buat komponen reusable `ActionMenu` di `src/main/components/molecules/ActionMenu.tsx` (portal desktop floating popover auto-flip + mobile `< 640px` bottom sheet, `z-[80]`, keyboard `Escape` & click-outside, fallback tombol langsung jika hanya 1 item dan `alwaysMenu === false`) dan ekspor dari `src/main/components/molecules/index.ts`.
2. Terapkan pada **semua tabel** (desktop & mobile card) yang memiliki ≥ 2 tombol aksi (tabel dengan hanya 1 aksi tetap tombol/ikon langsung).
3. Terapkan pada **semua `PageHeader`** yang memiliki prop `action` (`alwaysMenu`, semua tombol aksi header termasuk `+ Tambah` masuk ke menu three dots).
4. Terapkan pada **semua halaman detail**: tombol `Kembali` dan `Simpan`/`Batal` (saat mode edit) tetap tampil langsung; aksi lainnya masuk ke menu three dots (`alwaysMenu`).

## Referensi
- Spesifikasi UI `hr-frontend`: `../hr-frontend/docs/design/UI-039-menu-three-dots-tabel-dan-page-detail.md`
- Tiket `hr-frontend`: `../hr-frontend/docs/tickets/software-engineer/SE-228-implementasi-menu-three-dots.md` (commit `32e07e7`)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-28 | Tabel dengan 1 aksi | Tetap tombol/ikon langsung; ≥ 2 aksi pakai three dots | user (via `hr-frontend` DES-042) |
| 2026-12-28 | Tombol aksi di PageHeader | Semua tombol aksi di PageHeader (termasuk + Tambah) masuk ke menu three dots | user (via `hr-frontend` DES-042) |
| 2026-12-28 | Tombol aksi di halaman Detail | Kembali & Simpan/Batal (saat edit) tetap tampil langsung; aksi lain masuk menu three dots | user (via `hr-frontend` DES-042) |

<!-- Level: standar -->

## Kriteria Selesai
- [x] `ActionMenu.tsx` dibuat dan diekspor dari `src/main/components/molecules/index.ts`.
- [x] `ApprovalRowActions.tsx`, `MonitoringDashboardView.tsx`, `PermissionMasterTab.tsx` dimigrasi ke `ActionMenu`.
- [x] Seluruh halaman (`attendance`, `employees`, `payroll`, `users`, `roles`, `settings`, `system`, `profile`) memakai `ActionMenu` pada `PageHeader`, tabel ≥ 2 aksi, dan halaman detail.
- [x] `npm.cmd run build` / `vite build` lulus tanpa error.
- [x] `docs/CHANGELOG.md`, `docs/route-map.md`, dan `.agent/context/src-components.md` diperbarui.

## Checklist Pengerjaan
- [x] Salin/buat `src/main/components/molecules/ActionMenu.tsx` dan ekspor di `index.ts`.
- [x] Migrasi `ApprovalRowActions.tsx`, `MonitoringDashboardView.tsx`, dan `PermissionMasterTab.tsx`.
- [x] Migrasi halaman `attendance/*` (`AttendanceImportPage`, `AttendanceLogPage`, `AttendanceReportPage`, `HolidayCalendarPage`, `LeaveQuotaPage`, `LeaveRequestPage`, `OvertimePage`, `ShiftSchedulePage`).
- [x] Migrasi halaman `employees/*` (`ContractsPage`, `EmployeeCreatePage`, `EmployeeDetailPage`, `EmployeeDocumentsPage`, `EmployeeImportPage`, `EmployeeReportPage`, `EmployeesPage`, `OnboardingPage`, `OrgChartPage`, `PromotionsPage`).
- [x] Migrasi halaman `payroll/*` (`PayrollComponentsPage`, `PayrollProcessDetailPage`, `PayrollProcessPage`, `PayrollReimbursementsPage`, `PayrollReportPage`, `PayrollTaxBpjsPage`, `PayrollThrBonusPage`, `SppdPage`).
- [x] Migrasi halaman `users/*`, `roles/*`, `settings/*`, `system/*`, `profile/*`.
- [x] Verifikasi build, update `CHANGELOG.md` & `.agent/memory/project.md` (hapus dari daftar TODO aktif).

## Log Progres
- 2026-12-28 10:45 — Tiket TODO dibuat atas permintaan user untuk sinkronisasi dengan `hr-frontend` (`SE-228`).
- 2026-12-28 12:00 — Seluruh implementasi `ActionMenu` di `hr-demo` diselesaikan & diverifikasi (`vite build` lulus).

## Hasil
- Ringkasan: `ActionMenu.tsx` disinkronkan dari `hr-frontend` dan diterapkan pada semua tabel (≥ 2 aksi), `PageHeader`, dan halaman detail di `hr-demo`, dengan mempertahankan logika demo pada `EmployeeReportPage.tsx`.
- Artefak: `src/main/components/molecules/ActionMenu.tsx`, `src/main/components/molecules/index.ts`, `ApprovalRowActions.tsx`, `MonitoringDashboardView.tsx`, `PermissionMasterTab.tsx`, serta seluruh halaman terkait.
- Verifikasi: `vite build` lulus (`✓ built in 711ms`, exit code 0); 0 error TypeScript pada file baru/terubah (`npm.cmd run typecheck` hanya menyisakan error pre-existing di modal import Excel, `PayrollThrBonusPage.tsx:451`, dan `src/test/*`).
- Handoff: Selesai.
