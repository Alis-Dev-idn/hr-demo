# SE-058: Hapus Tanda `—` di Bawah Nama Pegawai & Aktifkan Default `createAccounts` pada Import Excel

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Induk | ARC-020 |
| Dari | Architect (ARC-020) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 13:38 |

## Tugas
1. Hilangkan `'—'` pada kolom nama pegawai di `EmployeesPage.tsx` jika `user` dan `email` kosong.
2. Set default `createAccounts = true` pada `EmployeeExcelImportModal.tsx` agar akun otomatis terbuat saat admin melakukan import tanpa lupa mencentang.

## Kriteria Selesai
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error.
