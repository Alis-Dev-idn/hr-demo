# SE-219: Code Splitting (React.lazy + Suspense), Vendor Chunking (< 500 kB), & Fix Ineffective Dynamic Import

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | refactor |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-18 |
| Update | 2026-12-18 16:15 |

## Tugas
Menerapkan `React.lazy` + `Suspense`, `manualChunks` di `vite.config.ts` (target `< 500 kB`), dan perbaikan static import `jobs.api.ts` di `hr-demo` (selaras dengan `SE-221` di `hr-frontend`).

## Referensi
- File terdampak: `vite.config.ts`, `src/main/App.tsx`, `src/main/features/{attendance/attendance.api.ts,employees/employees.api.ts,payroll/payroll.api.ts}`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-18 | Code splitting < 500 kB & temuan warning build | User meminta diterapkan di `hr-frontend` dan `hr-demo`. | user |

<!-- Level: standar — optimasi build & lazy-loading seluruh route di hr-demo. -->

## Kriteria Selesai
- [x] Seluruh route halaman di `App.tsx` menggunakan `React.lazy` + `Suspense`.
- [x] Warning `Some chunks are larger than 500 kB` dan `[INEFFECTIVE_DYNAMIC_IMPORT]` hilang pada `npx.cmd vite build`.
- [x] `npx.cmd tsc --noEmit` (0 error pada file diubah) dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Konfigurasi `manualChunks` di `vite.config.ts`
- [x] Refactor `src/main/App.tsx` ke `React.lazy` + `<Suspense>`
- [x] Ubah `await import('../jobs/jobs.api')` menjadi static import di `attendance.api.ts`, `employees.api.ts`, `payroll.api.ts`
- [x] Verifikasi build, update `CHANGELOG.md`, tutup tiket, dan commit

## Log Progres
- 2026-12-18 16:15 — Selesai. Seluruh chunk `< 500 kB` (`index`: `360.97 kB` / `94.42 kB` gzip; `vendor-charts`: `467.49 kB`), warning `> 500 kB` & `[INEFFECTIVE_DYNAMIC_IMPORT]` hilang. Tiket ditutup `done`.
- 2026-12-18 16:12 — Level: standar — Kelas perubahan: `fe`. Tiket dibuat `in-progress`.

## Hasil
- Tujuan: Code splitting (`React.lazy` + `Suspense`), pemecahan chunk vendor `< 500 kB`, dan penghapusan warning `[INEFFECTIVE_DYNAMIC_IMPORT]` di `hr-demo`.
- Kelas perubahan: `fe`
- Perubahan: `vite.config.ts` (`manualChunks`), `App.tsx` (`lazyPage` + `Suspense`), serta static import `jobs.api.ts` di `attendance.api.ts`, `employees.api.ts`, `payroll.api.ts`.
- Kontrak/Data: n/a
- Verifikasi: `npx.cmd tsc --noEmit` (0 error pada file diubah), `npx.cmd vite build` lulus (`built in 1.92s`, chunk terbesar `467.49 kB`).
- Test: n/a — unit test & QC dilewati sesuai instruksi `project.md`.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah · tiket & index ✔
- Handoff: Ditutup oleh Software Engineer sesuai instruksi `project.md` (QC & unit test dilewati).
