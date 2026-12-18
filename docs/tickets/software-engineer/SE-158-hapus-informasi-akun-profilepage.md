# SE-158: Hapus Card Informasi Akun dari `ProfilePage`

- **Peran**: SE
- **Jenis**: design-change
- **Status**: done
- **Prioritas**: P1
- **Induk**: SE-156
- **Tanggal**: 2026-12-14

## Ringkasan
Menghapus card **Informasi Akun** (form username & email beserta label "Dikunci untuk Pegawai") dari `ProfilePage`, karena informasi terkait sudah tersedia pada halaman Informasi Detail Pegawai (`/profile/employee`) dan ringkasan identitas di bagian atas Profil.

## Kriteria Penerimaan
- Card **Informasi Akun** dihapus sepenuhnya dari `ProfilePage`.
- Tidak ada teks "Dikunci untuk Pegawai" maupun state/handler unused di `ProfilePage`.
- `npm.cmd run typecheck` pada `ProfilePage.tsx` dan `npx.cmd vite build` lulus tanpa error.

## Catatan Implementasi
- File yang dimodifikasi:
  - `src/main/pages/profile/ProfilePage.tsx`
