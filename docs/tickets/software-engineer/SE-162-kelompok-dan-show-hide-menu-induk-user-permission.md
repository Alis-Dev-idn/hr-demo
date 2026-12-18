# SE-162: Pengelompokan & Show/Hide per Menu Induk pada `UserPermissionModal`

- **Peran**: SE
- **Jenis**: design-change
- **Status**: done
- **Prioritas**: P1
- **Induk**: SE-161
- **Tanggal**: 2026-12-14

## Ringkasan
Memisahkan daftar permission di `UserPermissionModal` ke dalam kartu terpisah berdasarkan masing-masing **Menu Induk** (`100`, `200`, `300`, dst.), dilengkapi tombol **Show / Hide** (*expand/collapse*) per grup serta tombol **Buka Semua / Tutup Semua**.

## Kriteria Penerimaan
- Setiap menu induk tampil sebagai box/kartu terpisah (`space-y-3`) dengan header kode + nama menu induk, jumlah submenu, status, dan tombol toggle Show/Hide.
- Submenu di dalam tiap grup hanya tampil saat grup tersebut dibuka (*Show*) dan tersembunyi saat ditutup (*Hide*).
- Tersedia tombol cepat `Buka Semua` / `Tutup Semua`.
- `npm.cmd run typecheck` pada `UserPermissionModal.tsx` dan `npx.cmd vite build` lulus tanpa error.

## Catatan Implementasi
- File yang dimodifikasi:
  - `src/main/features/users/UserPermissionModal.tsx`
