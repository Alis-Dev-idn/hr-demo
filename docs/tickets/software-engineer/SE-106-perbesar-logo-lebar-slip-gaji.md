# SE-106: Perbesar & Sesuaikan Proporsi Logo Lebar pada Preview Slip Gaji

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 07:10 |

## Tugas
Memperbaiki ukuran logo perusahaan pada `PayslipPreviewCard.tsx` dari kotak kecil `h-12 w-12` menjadi `h-14 w-auto max-w-[180px] sm:h-16 sm:max-w-[220px]` agar logo berbentuk lebar/landscape tampil proporsional dan jelas terbaca.

## Kriteria Selesai
- [x] Logo di `PayslipPreviewCard.tsx` tampil jelas dan responsif untuk logo kotak maupun lebar.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error, lalu commit.

## Checklist Pengerjaan
- [x] Update `src/components/organisms/PayslipPreviewCard.tsx`.
- [x] Verifikasi `typecheck` & `build`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 07:13 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-12 07:10 — Level: mini — perbaikan ukuran logo di `PayslipPreviewCard.tsx`. Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: Ukuran logo perusahaan pada `PayslipPreviewCard.tsx` diperbesar dan dibuat fleksibel lebar (`h-14 w-auto max-w-[180px] sm:h-16 sm:max-w-[220px]`) agar logo lebar tampil proporsional.
- Artefak: `src/components/organisms/PayslipPreviewCard.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` (0 error)
- Handoff: tidak ada — ditutup oleh Software Engineer (sesuai `project.md`)
