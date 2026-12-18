# SE-109: UI Opsi Gross, Nett, Gross Up, & Kombinasi pada Struktur Gaji & Simulasi

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 07:40 |

## Tugas
Menambahkan pilihan skema pajak (`Gross`, `Nett`, `Gross Up`, dan `Kombinasi`) pada pengaturan PPh 21 (`PayrollTaxBpjsPage.tsx`), simulasi cepat, struktur gaji pegawai (`PayrollComponentsPage.tsx`), dan simulasi rincian gaji.

## Kriteria Selesai
- [x] User dapat memilih `Gross`, `Nett`, `Gross Up`, atau `Kombinasi` (% subsidi Gross Up) di Struktur Gaji & Simulasi.
- [x] Simulasi menampilkan `Tunjangan Pajak (Gross Up)` atau `Ditanggung Perusahaan` sesuai skema.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error, lalu commit.

## Checklist Pengerjaan
- [x] Update `payroll.schema.ts` & `payroll.api.ts`.
- [x] Update `PayrollComponentsPage.tsx` & `PayrollTaxBpjsPage.tsx`.
- [x] Verifikasi `typecheck` & `build`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 07:40 — Level: standar — UI skema pajak Gross, Nett, Gross Up, & Kombinasi. Tiket dibuat `in-progress`.
- 2026-12-12 07:55 — UI pilihan skema pajak (`Gross`, `Nett`, `Gross Up`, `Kombinasi` + `% Subsidi Gross Up`) pada pengaturan PPh 21, simulasi cepat, struktur gaji pegawai, & simulasi rincian gaji selesai. `typecheck` & `build` lulus 0 error.

## Hasil
- Ringkasan: User dapat mengatur skema pajak default maupun per pegawai (`Gross`, `Nett`, `Gross Up`, `Kombinasi` dengan persentase subsidi) dan melihat dampaknya langsung pada simulasi.
- Ringkasan:
- Artefak:
- Verifikasi:
- Handoff:
