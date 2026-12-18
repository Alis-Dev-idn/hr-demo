# SE-156: Kunci Input Username & Email pada Informasi Akun untuk Pegawai (Non-Admin)

- **Peran**: SE
- **Jenis**: design-change
- **Status**: done
- **Prioritas**: P1
- **Induk**: SE-111 (hr-backend)
- **Tanggal**: 2026-12-14

## Ringkasan
Mengunci field `username` dan `email` pada bagian **Informasi Akun** di `ProfilePage` bila user yang login adalah pegawai biasa (`!isAdminOrSuperAdmin(user)`), menyembunyikan tombol Simpan Informasi Akun dengan badge status terkunci, serta menambahkan `ConfirmDialog` sebelum menyimpan Informasi Akun bagi Admin/SuperAdmin.

## Kriteria Penerimaan
- Pada akun pegawai (non-Admin & non-SuperAdmin), input `username` dan `email` di `ProfilePage` dalam keadaan `disabled` dan tombol Simpan tidak ditampilkan.
- Pada Admin/SuperAdmin, tombol Simpan Informasi Akun tetap tersedia dan meminta konfirmasi via `ConfirmDialog`.
- `npm.cmd run typecheck` pada `ProfilePage.tsx` dan `npx.cmd vite build` lulus tanpa error.

## Catatan Implementasi
- File yang dimodifikasi:
  - `src/main/pages/profile/ProfilePage.tsx`
