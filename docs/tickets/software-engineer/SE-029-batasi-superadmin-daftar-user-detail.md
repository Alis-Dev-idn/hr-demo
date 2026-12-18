# SE-029: Pembatasan Akses SuperAdmin terhadap Daftar User/Pegawai pada Detail User

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | security |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 13:33 |

## Tugas
Membatasi agar `SuperAdmin` tidak dapat melihat daftar user/pegawai milik user lain pada halaman Detail User karena bersifat sensitif.

## Kriteria Selesai
- [x] `hr-frontend`: `UserDetailPage.tsx` menyembunyikan section daftar bawahan (`hasSubordinateSection = false`) dan tidak memanggil `listUsersApi({ createdBy: id })` ketika `SuperAdmin` melihat detail user lain.
- [x] `hr-backend`: `UserService.listUsers()` menolak query `createdBy` milik user lain dengan `AppError.forbidden` jika dipanggil oleh `SuperAdmin`.
- [x] Typecheck & build BE + FE lulus, versi di-bump, `CHANGELOG.md` diperbarui.

## Log Progres
- 2026-12-06 13:33 — Level: ringkas — pembatasan akses sensitif pada `UserDetailPage.tsx` & `user.service.ts` selesai dan terverifikasi (`npm.cmd run typecheck` + `npm.cmd run build` FE & `npm.cmd run build` BE exit 0). Tiket ditutup (`done`).
