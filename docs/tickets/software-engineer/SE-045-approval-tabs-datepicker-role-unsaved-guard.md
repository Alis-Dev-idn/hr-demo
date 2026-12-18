# SE-045: Pemisahan Tab Approval & Riwayat, Modal Penolakan, DatePicker Bulan/Tahun, Fix Picker Role, & Unsaved Changes Guard

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-022 |
| Dari | Designer (DES-022) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 14:28 |

## Tugas
Implementasi seluruh spesifikasi [UI-022](../../design/UI-022-approval-tabs-datepicker-role-unsaved-guard.md):
1. Pisahkan tab Pengajuan, Approval (hanya `pending` dari user lain), dan Riwayat (`approved`/`rejected`) di `AttendanceLogPage`, `LeaveRequestPage`, dan `OvertimePage`.
2. Cegah self-approval di UI.
3. Tambah `RejectReasonModal` (konfirmasi + alasan penolakan opsional).
4. Tambah pemilih langsung Bulan & Tahun di `DatePicker`.
5. Perbaiki bug `PermissionPicker` di `RoleMatrixPanel` (`hideExistingParents`) + `key={selectedRole.id}`.
6. Tambah `UnsavedChangesContext` + `useUnsavedChanges` (`useBlocker` via `createBrowserRouter` + `beforeunload`).

## Kriteria Selesai
- [x] Seluruh 6 poin terimplementasi sesuai `UI-022`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Log Progres
- 2026-12-08 14:28 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error. Tiket ditutup (`done`) sesuai `project.md`.
- 2026-12-08 14:22 — Tiket dibuat & dimulai (`in-progress`).

## Hasil
- Tujuan: Menyelesaikan seluruh perbaikan alur approval, DatePicker, bug picker role, dan proteksi unsaved changes.
- Kelas perubahan: fe
- Perubahan: `src/components/molecules/RejectReasonModal.tsx`, `src/components/atoms/DatePicker.tsx`, `src/components/molecules/PermissionPicker.tsx`, `src/features/roles/RoleMatrixPanel.tsx`, `src/pages/{AttendanceLogPage,LeaveRequestPage,OvertimePage,RolesPage,ProfilePage,CompanyProfilePage,ApprovalSettingsPage,SystemRulesPage}.tsx`, `src/lib/unsaved-changes.tsx`, `src/components/organisms/Modal.tsx`, `src/App.tsx`, `src/config/i18n/{types,id,en}.ts`.
- Verifikasi: `npm.cmd run typecheck` → lulus (0 error); `npm.cmd run build` → lulus (`vite build` 3229 modules, 0 error).
- Test: n/a — unit test & QC dilewati sesuai `project.md`.
- Dokumen diperbarui: `docs/tickets/_index.md`, `docs/tickets/desain/DES-022-approval-tabs-datepicker-role-unsaved-guard.md`.
- Handoff: Ditutup oleh Software Engineer: typecheck & build produksi hijau (`project.md`).
