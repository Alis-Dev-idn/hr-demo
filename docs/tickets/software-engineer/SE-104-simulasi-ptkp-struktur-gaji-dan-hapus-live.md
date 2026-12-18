# SE-104: Hitung PPh 21 PTKP pada Simulasi Struktur Gaji & Hapus Label `(Live)`

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 06:55 |

## Tugas
Memperbaiki simulasi rincian gaji di `PayrollComponentsPage.tsx` agar benar-benar menghitung PPh 21 sesuai PTKP yang dipilih (`simulateTaxBpjsApi`), sehingga perubahan antara TK/0 dan K/1..K/3 menghasilkan estimasi potongan pajak dan Take-Home Pay yang berbeda, serta menghapus kata `(Live)` dari judul simulasi.

## Kriteria Selesai
- [x] Simulasi struktur gaji menghitung & menampilkan potongan PPh 21 sesuai `ptkpStatus`.
- [x] Kata `(Live)` dihapus dari judul simulasi.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error, lalu commit.

## Checklist Pengerjaan
- [x] Update `src/pages/PayrollComponentsPage.tsx`.
- [x] Verifikasi `typecheck` & `build`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 06:58 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-12 06:55 — Level: mini — integrasi `simulateTaxBpjsApi` di simulasi struktur gaji & hapus `(Live)`. Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: Simulasi rincian gaji di `PayrollComponentsPage.tsx` kini memanggil `simulateTaxBpjsApi` (debounced 250ms) untuk menghitung PPh 21 sesuai PTKP dan menampilkannya pada total potongan & Take-Home Pay, serta menghapus label `(Live)`.
- Artefak: `src/pages/PayrollComponentsPage.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` (0 error)
- Handoff: tidak ada — ditutup oleh Software Engineer (sesuai `project.md`)
