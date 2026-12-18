# SE-103: Standardisasi Tombol Aksi Detail Tabel Menjadi Icon-Only (`Eye`)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 06:50 |

## Tugas
Mengubah tombol aksi detail/lihat pada tabel (`EmployeesPage`, `UsersPage`, `UserDetailPage`, `ContractsPage`, `PayrollProcessPage`) menjadi icon-only `<Eye />` (`h-8 w-8 p-0`) dengan `aria-label` dan `title` agar seragam dan ringkas.

## Kriteria Selesai
- [x] Seluruh tombol detail/lihat di tabel terkait menggunakan icon `<Eye />` tanpa teks.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error, lalu commit.

## Checklist Pengerjaan
- [x] Update `EmployeesPage.tsx`, `UsersPage.tsx`, `UserDetailPage.tsx`, `ContractsPage.tsx`, `PayrollProcessPage.tsx`.
- [x] Verifikasi `typecheck` & `build`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 06:52 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-12 06:50 — Level: mini — konsistensi tombol aksi detail tabel icon-only. Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: Seluruh tombol aksi detail/lihat pada tabel (`EmployeesPage`, `UsersPage`, `UserDetailPage`, `ContractsPage`, `PayrollProcessPage`) kini seragam menggunakan tombol icon-only `<Eye />` (`h-8 w-8 p-0`) dengan `title` dan `aria-label`.
- Artefak: `src/pages/EmployeesPage.tsx`, `src/pages/UsersPage.tsx`, `src/pages/UserDetailPage.tsx`, `src/pages/ContractsPage.tsx`, `src/pages/PayrollProcessPage.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` (0 error)
- Handoff: tidak ada — ditutup oleh Software Engineer (sesuai `project.md`)
