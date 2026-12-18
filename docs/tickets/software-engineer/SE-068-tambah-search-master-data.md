# SE-068: Tambah Pencarian (`SearchInput`) pada Halaman Master Data

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P2 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 12:06 |

## Tugas
Menambahkan `<SearchInput>` pada `MasterDataPage` untuk mencari data departemen, jabatan, maupun lokasi kerja berdasarkan kode, nama, dan atribut terkait.

## Referensi
- `src/pages/MasterDataPage.tsx`

<!-- Level: mini — penambahan SearchInput filter lokal pada MasterDataPage -->

## Kriteria Selesai
- [x] `<SearchInput>` tersedia di `MasterDataPage` untuk seluruh tab (`departments`, `positions`, `locations`).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Log Progres
- 2026-12-10 12:06 — `typecheck` & `build` lulus 0 error; tiket ditutup oleh SE.
- 2026-12-10 12:06 — Tiket dibuat (panggilan langsung user, level `mini`), status `in-progress`.

## Hasil
- Tujuan: Menambahkan `<SearchInput>` pada `MasterDataPage`.
- Kelas perubahan: fe
- Perubahan: `src/pages/MasterDataPage.tsx`
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → lulus (0 error).
- Handoff: tidak ada — ditutup oleh Software Engineer.
