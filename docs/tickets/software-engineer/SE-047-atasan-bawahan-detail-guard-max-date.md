# SE-047: Pengaturan Atasan/Bawahan (Pegawai & OrgChart), Edit Guard Halaman Detail, & Max Date Log Absensi

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 14:48 |

## Tugas
1. Tambah dropdown **Atasan Langsung (Manager)** (`managerId`) di `EmployeesPage.tsx` (modal tambah/ubah pegawai) dan `EmployeeDetailPage.tsx`.
2. Tambah tombol & modal **Atur Tim / Bawahan** khusus Admin/HR di `OrgChartPage.tsx` untuk memilih beberapa pegawai sebagai bawahan dari seorang leader dalam satu simpan.
3. Tambah **Edit Guard** (`isEditing` state, default read-only sampai user menekan tombol "Ubah Data") pada `EmployeeDetailPage.tsx` (termasuk `useUnsavedChanges(isEditing)`).
4. Di `AttendanceLogPage.tsx`: batasi `DatePicker` dengan `max={todayStr}` agar tidak bisa memfilter ke tanggal maju.

## Kriteria Selesai
- [x] `managerId` bisa diatur lewat `EmployeesPage`, `EmployeeDetailPage`, dan `OrgChartPage`.
- [x] `EmployeeDetailPage` read-only secara default dan hanya bisa diedit setelah menekan tombol trigger Edit.
- [x] Filter tanggal di `AttendanceLogPage` tidak bisa memilih tanggal maju (`> today`).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Log Progres
- 2026-12-08 14:48 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error. Tiket ditutup (`done`) sesuai `project.md`.
- 2026-12-08 14:44 — Tiket dibuat & dimulai (`in-progress`).

## Hasil
- Tujuan: Melengkapi pengaturan hierarki Atasan/Bawahan di UI, menambah edit guard di halaman detail pegawai, serta membatasi filter tanggal maju pada Log Absensi.
- Kelas perubahan: fe
- Perubahan: `src/pages/EmployeesPage.tsx`, `src/pages/OrgChartPage.tsx`, `src/pages/EmployeeDetailPage.tsx`, `src/pages/AttendanceLogPage.tsx`.
- Verifikasi: `npm.cmd run typecheck` → lulus (0 error); `npm.cmd run build` → lulus (`vite build` 3229 modules, 0 error).
- Test: n/a — unit test & QC dilewati sesuai `project.md`.
- Dokumen diperbarui: `docs/tickets/_index.md`.
- Handoff: Ditutup oleh Software Engineer: typecheck & build produksi hijau (`project.md`).
