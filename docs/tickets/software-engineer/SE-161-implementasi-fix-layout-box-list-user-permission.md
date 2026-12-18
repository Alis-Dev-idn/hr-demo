# SE-161: Implementasi Perbaikan Layout Box List `UserPermissionModal` (DES-037)

- **Peran**: SE
- **Jenis**: design-change
- **Status**: done
- **Prioritas**: P1
- **Induk**: DES-037
- **Tanggal**: 2026-12-14

## Ringkasan
Mengimplementasikan spesifikasi `DES-037` pada `UserPermissionModal.tsx` agar setiap baris permission memakai struktur 2 baris (header item + badge `whitespace-nowrap` di atas, checkbox aksi horizontal/2x2 di bawah) dan tinggi kontainer scroll `max-h-[50vh]`.

## Kriteria Penerimaan
- Badge `Dari Role` / `Custom` dan `Menu` / `Submenu` tidak pernah terbungkus menjadi 2 baris (`whitespace-nowrap shrink-0`).
- Checkbox `CREATE`, `READ`, `UPDATE`, `DELETE` tampil horizontal rapi di desktop (`sm:`) dan 2x2 di mobile, tidak menumpuk sempit atau terpotong.
- `npm.cmd run typecheck` pada `UserPermissionModal.tsx` dan `npx.cmd vite build` lulus tanpa error.

## Catatan Implementasi
- File yang dimodifikasi:
  - `src/main/features/users/UserPermissionModal.tsx`
