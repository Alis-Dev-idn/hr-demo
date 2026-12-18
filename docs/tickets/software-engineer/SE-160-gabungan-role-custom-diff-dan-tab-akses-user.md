# SE-160: Gabungan Role + Custom pada `UserPermissionModal` (Simpan Diff + Konfirmasi) & Tab Akses per User di `RolesPage`

- **Peran**: SE
- **Jenis**: feature
- **Status**: done
- **Prioritas**: P1
- **Induk**: -
- **Tanggal**: 2026-12-14

## Ringkasan
1. Memperbarui `UserPermissionModal` agar menampilkan gabungan hak akses efektif (bawaan Role + `customPermissions`), menandai baris `Dari Role` vs `Custom`, menyediakan tombol `Reset ke Role`, meminta konfirmasi via `ConfirmDialog` sebelum menyimpan, dan menyimpan **selisih (diff)** terhadap Role ke `customPermissions` sehingga Role dasar tetap bisa diperbarui tanpa konflik.
2. Meneruskan `rolePermissions` pada `UserDetailPage`.
3. Menambahkan tab **"Akses per User"** (`RoleUserAccessTab`) pada `RolesPage` agar hak akses khusus per user bisa diatur langsung dari halaman Role & Hak Akses.

## Kriteria Penerimaan
- `UserPermissionModal` menampilkan gabungan bawaan Role + `customPermissions`, badge `Dari Role` / `Custom`, tombol `Reset ke Role`, dan `ConfirmDialog` sebelum menyimpan diff ke `customPermissions`.
- `RolesPage` memiliki tab `Akses per User` (bila punya akses baca user) yang membuka `UserPermissionModal` dengan `rolePermissions` yang sesuai.
- `npm.cmd run typecheck` pada file terkait dan `npx.cmd vite build` lulus tanpa error.

## Catatan Implementasi
- File yang dimodifikasi/dibuat:
  - `src/main/features/users/UserPermissionModal.tsx`
  - `src/main/pages/users/UserDetailPage.tsx`
  - `src/main/features/roles/RoleUserAccessTab.tsx` (baru)
  - `src/main/pages/roles/RolesPage.tsx`
