# SE-069: Tampilkan Nama Saja pada Opsi `<Select>` Departemen di Master Data

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P2 |
| Induk | SE-062 |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 12:08 |

## Tugas
Mengubah label opsi `<Select>` departemen di `MasterDataPage` (filter & modal jabatan) agar hanya menampilkan nama (`d.name`) tanpa awalan `kode — `.

## Referensi
- `src/pages/MasterDataPage.tsx`

<!-- Level: mini — ubah 2 label opsi Select -->

## Kriteria Selesai
- [x] Opsi `<Select>` departemen pada filter dan modal jabatan di `MasterDataPage.tsx` hanya menampilkan `d.name`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Log Progres
- 2026-12-10 12:08 — `typecheck` & `build` lulus 0 error; tiket ditutup oleh SE.
- 2026-12-10 12:08 — Tiket dibuat (panggilan langsung user, level `mini`), status `in-progress`.

## Hasil
- Tujuan: Menampilkan nama saja pada opsi `<Select>` departemen di `MasterDataPage`.
- Kelas perubahan: fe
- Perubahan: `src/pages/MasterDataPage.tsx`
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → lulus (0 error).
- Handoff: tidak ada — ditutup oleh Software Engineer.
