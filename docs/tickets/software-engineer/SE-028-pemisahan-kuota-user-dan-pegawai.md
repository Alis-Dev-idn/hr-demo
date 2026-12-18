# SE-028: Pemisahan Kuota User (`userQuota`) dan Kuota Pegawai (`employeeQuota`) pada Mode SaaS

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 13:29 |

## Tugas
Memisahkan kuota maksimum untuk **User login** (`userQuota`) dan **Pegawai** (`employeeQuota`) bagi akun `Admin` pada mode `saas`, beserta pengaturan oleh `SuperAdmin` dan tampilan monitoring di UI FE.

## Kriteria Selesai
- [x] `hr-backend`: `UsersModel` memiliki `employeeQuota`, `UserDto`/`/users/me` mengembalikan `employeeQuotaInfo`, `EmployeeService` menegakkan batas `employeeQuota` pada mode `saas`.
- [x] `hr-frontend`: `UserFormModal`, `UsersPage`, `UserDetailPage`, `EmployeesPage`, `ProfilePage`, & `DashboardPage` menampilkan dan mengelola kedua kuota secara terpisah.
- [x] Typecheck & build BE + FE lulus, versi di-bump, `CHANGELOG.md` diperbarui.

## Log Progres
- 2026-12-06 13:26 — Level: standar — pemisahan kuota User & Pegawai lintas BE/FE. Tiket `SE-028` dimulai.
- 2026-12-06 13:29 — BE (`npm.cmd run build` exit 0) dan FE (`npm.cmd run typecheck` + `npm.cmd run build` exit 0) terverifikasi bersih. Versi dinaikkan (`hr-backend` `0.15.0`, `hr-frontend` `0.8.0`) dan `CHANGELOG.md` diperbarui. Tiket ditutup (`done`).
