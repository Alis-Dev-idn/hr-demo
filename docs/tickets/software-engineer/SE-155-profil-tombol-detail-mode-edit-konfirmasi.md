# SE-155: Pindahkan Akses Informasi Detail ke Profil, Mode Edit Terkunci, Konfirmasi Simpan, & Tombol di Atas

- **Peran**: SE
- **Jenis**: design-change
- **Status**: done
- **Prioritas**: P1
- **Induk**: -
- **Tanggal**: 2026-12-14

## Ringkasan
1. Menghapus sub-menu grup `Informasi Detail Saya` dari Sidebar sehingga cukup satu menu `Profil` (`/profile`), dan menyediakan tombol **Informasi Detail** pada `ProfilePage` (jika user memiliki `MENU_ESS_PROFIL` `READ`) untuk membuka `/profile/employee`.
2. Pada `MyEmployeeProfilePage` (`/profile/employee`), seluruh field default read-only sampai user menekan tombol **Edit**; tombol aksi (`Kembali`, `Edit` / `Batal` & `Simpan`) dipindahkan ke atas (`PageHeader`), dan klik **Simpan** memunculkan `ConfirmDialog` sebelum menyimpan perubahan ke server.
3. Mencatat aturan wajib konfirmasi sebelum aksi edit/hapus di `.agent/memory/project.md`.

## Kriteria Penerimaan
- Sidebar hanya menampilkan satu menu `Profil` (`/profile`).
- `ProfilePage` menampilkan tombol **Informasi Detail** di bagian atas menuju `/profile/employee` bila user memiliki `MENU_ESS_PROFIL` (`READ`).
- `MyEmployeeProfilePage` default read-only; tombol **Edit**, **Batal**, **Simpan**, dan **Kembali** berada di atas (`PageHeader`), serta **Simpan** membuka `ConfirmDialog` sebelum memanggil API.
- `npm.cmd run typecheck` pada file terkait dan `npx.cmd vite build` lulus tanpa error.

## Catatan Implementasi
- File yang dimodifikasi:
  - `.agent/memory/project.md`
  - `src/main/components/organisms/Sidebar.tsx`
  - `src/main/components/organisms/Topbar.tsx`
  - `src/main/pages/profile/ProfilePage.tsx`
  - `src/main/pages/profile/MyEmployeeProfilePage.tsx`
