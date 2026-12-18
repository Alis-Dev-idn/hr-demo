# SE-157: Rata Kanan Tombol Aksi `PageHeader` pada Tampilan Mobile

- **Peran**: SE
- **Jenis**: design-change
- **Status**: done
- **Prioritas**: P1
- **Induk**: SE-145
- **Tanggal**: 2026-12-14

## Ringkasan
Pada komponen global `PageHeader`, container `action` sebelumnya hanya memiliki `md:justify-end` sehingga pada tampilan mobile (`< md`) tombol-tombol di atas selalu rata kiri. Diperbaiki menjadi `w-full justify-end md:w-auto` agar seluruh tombol aksi di atas rata kanan di mobile maupun desktop.

## Kriteria Penerimaan
- Container `action` pada `PageHeader` rata kanan (`justify-end`) di mobile (`< md`) dan desktop (`md:`).
- `npm.cmd run typecheck` pada `PageHeader.tsx` dan `npx.cmd vite build` lulus tanpa error.

## Catatan Implementasi
- File yang dimodifikasi:
  - `src/main/components/molecules/PageHeader.tsx`
