# SE-130: Preview Hari Hadir Aktual di Form Proses Payroll & Perbaikan Title Navbar Halaman Detail

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | SE-093 (hr-backend) |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 14:21 |

## Tugas
1. Menambahkan kolom preview **Hadir (Periode)** pada tabel pemilihan pegawai di `PayrollProcessForm.tsx` yang mengambil jumlah hari hadir aktual dari absensi pada rentang cut-off (`GET /payroll/attendance-summary`).
2. Memperbaiki `Topbar.tsx` agar title navbar pada halaman detail/sub-halaman (seperti `/payroll/process/:id`, `/payroll/process/new`, `/payroll/approvals/:id`, `/audit-logs/:date`, dll.) tidak jatuh ke `Dashboard`.

## Referensi
- Kode terkait: `src/features/payroll/payroll.api.ts`, `src/features/payroll/PayrollProcessForm.tsx`, `src/components/organisms/Topbar.tsx`

<!-- Level: mini — Penambahan kolom preview hadir di form payroll + perbaikan matching route title di Topbar. -->

## Kriteria Selesai
- [x] `getPayrollAttendanceSummaryApi` terpasang di `payroll.api.ts`.
- [x] Tabel Target Pegawai di `PayrollProcessForm.tsx` menampilkan kolom `Hadir (Periode)` sesuai rentang cut-off.
- [x] `Topbar.tsx` menampilkan judul halaman yang sesuai pada seluruh halaman detail/sub-halaman, tidak lagi berubah menjadi `Dashboard`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Tambah `getPayrollAttendanceSummaryApi` di `payroll.api.ts` dan kolom `Hadir (Periode)` di `PayrollProcessForm.tsx`.
- [x] Perbarui pencocokan route `getPageTitle` di `Topbar.tsx`.
- [x] Jalankan `npm.cmd run typecheck` & `npm.cmd run build`, update `docs/CHANGELOG.md`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 14:21 — Tiket dibuat (`in-progress`), Level: mini.
- 2026-12-12 14:23 — Implementasi selesai, `typecheck` & `build` lulus, dokumen diperbarui (`done`).

## Hasil
- Ringkasan: Menambahkan kolom preview `Hadir (Periode)` pada tabel pilihan pegawai di `PayrollProcessForm` dan memperbaiki pencocokan route `Topbar` agar judul halaman detail/sub-halaman tidak jatuh ke `Dashboard`.
- Artefak: `src/features/payroll/payroll.api.ts`, `src/features/payroll/PayrollProcessForm.tsx`, `src/components/organisms/Topbar.tsx`, `docs/CHANGELOG.md`
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`, exit code 0) dan `npm.cmd run build` (`vite build`, exit code 0).
- Handoff: Tidak ada — ditutup oleh SE sesuai `.agent/memory/project.md` (QC & unit test diabaikan).
