# SE-108: Pisah Rincian BPJS Kesehatan & Ketenagakerjaan pada Preview Slip & Simulasi

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 07:32 |

## Tugas
Menampilkan `BPJS Kesehatan` dan `BPJS Ketenagakerjaan` secara terpisah di `PayslipPreviewCard.tsx`, simulasi struktur gaji (`PayrollComponentsPage.tsx`), dan simulasi cepat (`PayrollTaxBpjsPage.tsx`).

## Kriteria Selesai
- [x] Preview slip gaji & kedua simulasi memisahkan baris `BPJS Kesehatan` dan `BPJS Ketenagakerjaan`.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error, lalu commit.

## Checklist Pengerjaan
- [x] Update `payroll.schema.ts`, `PayslipPreviewCard.tsx`, `PayrollComponentsPage.tsx`, `PayrollTaxBpjsPage.tsx`.
- [x] Verifikasi `typecheck` & `build`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 07:36 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-12 07:32 — Level: mini — pemisahan tampilan BPJS Kesehatan & Ketenagakerjaan di FE. Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: `PayslipPreviewCard.tsx`, simulasi struktur gaji (`PayrollComponentsPage.tsx`), dan simulasi cepat (`PayrollTaxBpjsPage.tsx`) kini menampilkan `BPJS Kesehatan` dan `BPJS Ketenagakerjaan` secara terpisah.
- Artefak: `src/features/payroll/payroll.schema.ts`, `src/components/organisms/PayslipPreviewCard.tsx`, `src/pages/PayrollComponentsPage.tsx`, `src/pages/PayrollTaxBpjsPage.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` (0 error)
- Handoff: tidak ada — ditutup oleh Software Engineer (sesuai `project.md`)
