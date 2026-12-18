# SE-228: Fix Error `company.logos[0].url` pada Slip Gaji & Payroll Demo

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P0 |
| Severity | high |
| Induk | SE-227 |
| Dari | User (langsung) |
| Dibuat | 2026-12-18 |
| Update | 2026-12-18 17:16 |

## Tugas
Memperbaiki error validasi Zod `data.company.logos[0].url` (`expected string, received undefined`) pada halaman Slip Gaji dan Detail Proses Payroll di `hr-demo` dengan mengekspor helper `buildDemoCompanyProfile` dari `settings.demo.ts` dan menggunakannya di `payrollAndReports.demo.ts` (`GET /payroll/payslips`, `GET /payroll/runs/:id`, `POST /payroll/runs`).

## Referensi
- File terdampak: `src/main/demo/handlers/settings.demo.ts`, `src/main/demo/handlers/payrollAndReports.demo.ts`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-18 | Error `data.company.logos[0].url` di Slip Gaji Demo | Akar masalah: `payrollAndReports.demo.ts` mengirim `db.companyProfile` mentah tanpa resolve `url` logo dari `demoFileStore`. | riset kode |

<!-- Level: mini — pemakaian ulang buildDemoCompanyProfile pada payrollAndReports.demo.ts. -->

## Kriteria Selesai
- [x] `GET /payroll/payslips`, `GET /payroll/runs/:id`, dan `POST /payroll/runs` mengembalikan `company.logos` dengan `url` terisi string valid dari `demoFileStore`.
- [x] `npx.cmd tsc --noEmit` (0 error pada file diubah) dan `npx.cmd vite build` lulus di `hr-demo`.

## Checklist Pengerjaan
- [x] Ekspor `buildDemoCompanyProfile` dari `settings.demo.ts`
- [x] Gunakan `buildDemoCompanyProfile` di `payrollAndReports.demo.ts`
- [x] Verifikasi `tsc` & `vite build`, update `CHANGELOG.md`, tutup tiket, dan commit

## Log Progres
- 2026-12-18 17:16 — Selesai. `tsc` 0 error pada `settings.demo.ts` & `payrollAndReports.demo.ts`; `vite build` lulus (`built in 498ms`). Tiket ditutup `done`.
- 2026-12-18 17:15 — Level: mini — Kelas perubahan: `fe`. Tiket dibuat `in-progress`.

## Hasil
- Tujuan: Memperbaiki error `data.company.logos[0].url` pada Slip Gaji & Payroll di `hr-demo`.
- Kelas perubahan: `fe`
- Perubahan: `src/main/demo/handlers/settings.demo.ts` (ekspor `buildDemoCompanyProfile`), `src/main/demo/handlers/payrollAndReports.demo.ts` (pakai `buildDemoCompanyProfile`).
- Kontrak/Data: n/a
- Verifikasi: `npx.cmd tsc --noEmit` (0 error pada file diubah), `npx.cmd vite build` lulus (`built in 498ms`).
- Test: n/a — unit test & QC dilewati sesuai instruksi `project.md`.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah · tiket & index ✔
- Handoff: Ditutup oleh Software Engineer sesuai instruksi `project.md` (QC & unit test dilewati).
