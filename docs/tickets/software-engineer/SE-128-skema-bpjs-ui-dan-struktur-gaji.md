# SE-128: UI Skema BPJS (Gross, Net, Gross Up) pada Pengaturan, Simulasi, & Struktur Gaji

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | SE-091 (hr-backend) |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 14:06 |

## Tugas
Menambahkan pengaturan & simulasi `Skema BPJS` (`Gross`, `Net`, `Gross Up`) pada tab Tarif BPJS & Simulasi Cepat di `PayrollTaxBpjsPage`, serta override per pegawai pada modal `Struktur Gaji` di `PayrollComponentsPage` beserta penyesuaian live preview dan tampilan rincian slip.

## Referensi
- Kode terkait: `src/features/payroll/payroll.schema.ts`, `src/features/payroll/payroll.api.ts`, `src/pages/PayrollTaxBpjsPage.tsx`, `src/pages/PayrollComponentsPage.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | Pilihan skema & lokasi | Gross, Net, Gross Up di Tarif BPJS, Simulasi Cepat, dan Struktur Gaji per pegawai | user |

<!-- Level: standar — Pembaruan kontrak schema, form pengaturan, simulasi, dan struktur gaji. -->

## Kriteria Selesai
- [x] `bpjsSchemeSchema` (`gross` | `net` | `gross_up`) terpasang pada schema dan API client payroll.
- [x] Tab `Tarif BPJS` dan panel `Simulasi Cepat` di `PayrollTaxBpjsPage` mendukung pemilihan dan simulasi Skema BPJS.
- [x] Modal `Struktur Gaji` di `PayrollComponentsPage` mendukung pemilihan `Skema BPJS` (Ikut Pengaturan Global / Gross / Net / Gross Up) dengan live preview & simulasi yang akurat.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Update `payroll.schema.ts` dan `payroll.api.ts`.
- [x] Update `PayrollTaxBpjsPage.tsx` (tab Tarif BPJS + Simulasi Cepat + hasil simulasi).
- [x] Update `PayrollComponentsPage.tsx` (form Struktur Gaji + live preview + simulasi).
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`, update docs, dan commit.

## Log Progres
- 2026-12-12 14:06 — Tiket dibuat (`in-progress`), Level: standar.
- 2026-12-12 14:10 — Implementasi UI selesai, `typecheck` & `build` lulus, dokumen diperbarui (`done`).

## Hasil
- Ringkasan: Menambahkan pengaturan `Skema BPJS` (`Gross`, `Nett`, `Gross Up`) pada tab Tarif BPJS & Simulasi Cepat di `PayrollTaxBpjsPage` serta override per pegawai pada modal Struktur Gaji di `PayrollComponentsPage`.
- Artefak: `src/features/payroll/payroll.schema.ts`, `src/features/payroll/payroll.api.ts`, `src/pages/PayrollTaxBpjsPage.tsx`, `src/pages/PayrollComponentsPage.tsx`, `docs/CHANGELOG.md`
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`, exit code 0) dan `npm.cmd run build` (`vite build`, exit code 0).
- Handoff: Tidak ada — ditutup oleh SE sesuai `.agent/memory/project.md` (QC & unit test diabaikan).
