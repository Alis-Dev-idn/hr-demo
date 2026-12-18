# SE-067: Tambah Checkbox "Pilih Semua" pada Daftar Bawahan Modal Organisasi

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P2 |
| Induk | SE-066 |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 11:47 |

## Tugas
Menambahkan checkbox `Pilih Semua` pada bagian `Daftar Bawahan Langsung` di modal `Atur Tim / Bawahan` `OrgChartPage` untuk mencentang atau mengosongkan seluruh kandidat bawahan yang tidak terkunci.

## Referensi
- `src/pages/OrgChartPage.tsx`

<!-- Level: mini — penambahan 1 kontrol checkbox Pilih Semua -->

## Kriteria Selesai
- [x] Checkbox `Pilih Semua` tersedia di header `Daftar Bawahan Langsung`, hanya mencentang kandidat yang tidak terkunci (`!isLocked`).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Log Progres
- 2026-12-10 11:47 — `typecheck` & `build` lulus 0 error; tiket ditutup oleh SE.
- 2026-12-10 11:47 — Tiket dibuat (panggilan langsung user, level `mini`), status `in-progress`.

## Hasil
- Tujuan: Menambah checkbox `Pilih Semua` pada daftar bawahan modal organisasi.
- Kelas perubahan: fe
- Perubahan: `src/pages/OrgChartPage.tsx`
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → lulus (0 error).
- Handoff: tidak ada — ditutup oleh Software Engineer.
