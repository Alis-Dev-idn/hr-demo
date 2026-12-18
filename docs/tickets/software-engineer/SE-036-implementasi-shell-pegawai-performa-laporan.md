# SE-036: Implementasi Perbaikan Layout Konten, Animasi Sidebar, Sinkronisasi Pegawai-Jabatan, Halaman Performa Pegawai, Guard Absensi, & Pie Chart Laporan

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-018 |
| Dari | Architect (ARC-015) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 10:03 |

## Tugas
Mengimplementasikan spesifikasi [UI-018](../../design/UI-018-perbaikan-shell-pegawai-jabatan-laporan.md) dan kontrak [ADR-006](../../../../hr-backend/docs/adr/ADR-006-sinkronisasi-jabatan-guard-absensi-laporan-departemen.md) pada `hr-frontend`.

## Referensi
- Desain: [UI-018](../../design/UI-018-perbaikan-shell-pegawai-jabatan-laporan.md)
- ADR: `hr-backend/docs/adr/ADR-006-sinkronisasi-jabatan-guard-absensi-laporan-departemen.md`

## Kriteria Selesai
- [x] Seluruh halaman tidak lagi memakai `max-w-screen-2xl mx-auto` (ruang kosong lebar hilang).
- [x] Drawer mobile `Sidebar` slide mulus kiri↔kanan tanpa `opacity-0`; desktop collapsed menyisakan logo + tombol perlebar.
- [x] `MasterDataPage` mendukung pilih Default Role pada tab Jabatan.
- [x] `EmployeesPage` memakai segmented control 2-opsi ("Buat Akun Baru" vs "Pilih User Tersedia" `unlinkedOnly=true`), mewajibkan Departemen & Jabatan, auto-sync Role dari Jabatan, dan tombol Detail/Edit mengarah ke `/employees/:id`.
- [x] `EmployeeDetailPage` (`/employees/:id`) memiliki 2 tab: Profil & Edit Pegawai + Performa Absensi Individu.
- [x] Guard absensi (`canAttend === false`) menampilkan banner informasi & menonaktifkan aksi di `AttendanceLogPage`, `LeaveRequestPage`, `OvertimePage`.
- [x] `AttendanceReportPage` memiliki filter/kolom Departemen + `DepartmentPerformanceCharts` (Pie Chart Recharts Top Departemen Terajin & Kurang Rajin).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Update `Sidebar.tsx` & hapus `max-w-screen-2xl mx-auto` di semua `src/pages/*Page.tsx`
- [x] Update schemas & API clients (`settings`, `users`, `employees`, `attendance`, `reports`)
- [x] Update `MasterDataPage.tsx` (`defaultRoleId`)
- [x] Update `EmployeesPage.tsx` & buat `EmployeeDetailPage.tsx` + route `/employees/:id` di `App.tsx`
- [x] Update `AttendanceLogPage.tsx`, `LeaveRequestPage.tsx`, `OvertimePage.tsx` (guard UI)
- [x] Buat `DepartmentPerformanceCharts.tsx` & update `AttendanceReportPage.tsx`
- [x] Verifikasi `npm.cmd run typecheck` & `npm.cmd run build`

## Log Progres
- 2026-12-08 10:07 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error; tiket ditutup `done` sesuai `project.md`.
- 2026-12-08 10:03 — Tiket `SE-036` dibuat (`in-progress`) dari `ARC-015`.

## Hasil
- Ringkasan: Implementasi 8 item perbaikan UI/UX & fitur pada `hr-frontend`.
- Artefak: `src/components/organisms/Sidebar.tsx`, `src/components/organisms/DepartmentPerformanceCharts.tsx`, `src/pages/EmployeeDetailPage.tsx`, `src/pages/EmployeesPage.tsx`, `src/pages/MasterDataPage.tsx`, `src/pages/AttendanceReportPage.tsx`, `src/pages/{AttendanceLog,LeaveRequest,Overtime}Page.tsx`, `src/App.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error.
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md`.
