# SE-171: Tambah Kolom Tunjangan pada Halaman Laporan Payroll

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | requirement-change |
| Prioritas | P1 |
| Induk | SE-169 |
| Dari | User (langsung) |
| Dibuat | 2026-12-15 |
| Update | 2026-12-15 09:55 |

## Tugas
Tambahkan field `totalAllowance` pada `payrollReportResponseSchema` (`src/main/features/reports/reports.api.ts`) dan tampilkan kolom **Tunjangan** pada tabel serta ringkasan KPI di `PayrollReportPage.tsx`.

## Referensi
- Kode terkait: `src/main/features/reports/reports.api.ts`, `src/main/pages/payroll/PayrollReportPage.tsx`
- Tiket BE terkait: `../hr-backend/docs/tickets/software-engineer/SE-119-kolom-tunjangan-laporan-payroll.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-15 | tidak ada — selaras dengan `SE-119` | Tampilkan kolom `Tunjangan` sebelum `Bruto` dan subtotal tunjangan pada kartu `Total Penghasilan Bruto` | user & `SE-119` |

<!-- Level: mini — Penambahan 1 kolom & ringkasan KPI di `PayrollReportPage`. -->

## Kriteria Selesai
- [x] `payrollReportResponseSchema` mem-parse `totalAllowance` pada `summary` dan `rows`.
- [x] `PayrollReportPage.tsx` menampilkan kolom `Tunjangan` dan ringkasan `Tunjangan` di kartu KPI Bruto.
- [x] `npx.cmd tsc --noEmit` (file terkait) dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Update `reports.api.ts` dan `PayrollReportPage.tsx`.
- [x] Verifikasi typecheck & `npx.cmd vite build`.
- [x] Update `docs/CHANGELOG.md`, tutup `SE-171`, dan commit.

## Log Progres
- 2026-12-15 09:57 — `tsc --noEmit` pada file terkait bersih dan `npx.cmd vite build` lulus (586ms). `CHANGELOG.md` diperbarui. Tiket ditutup `done`.
- 2026-12-15 09:55 — Tiket dibuat (`in-progress`).

## Hasil
- Tujuan: Menampilkan kolom Tunjangan pada halaman Laporan Payroll.
- Kelas perubahan: fe
- Perubahan: `src/main/features/reports/reports.api.ts`, `src/main/pages/payroll/PayrollReportPage.tsx`.
- Kontrak/Data: Memanfaatkan `totalAllowance` dari `GET /api/reports/payroll` (`SE-119`).
- Verifikasi: `npx.cmd tsc --noEmit` (file terkait 0 error) & `npx.cmd vite build` → exit code 0 (586ms, 3304 modules).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md` · Struktur folder: dicek, tidak berubah.
- Handoff: Ditutup oleh Software Engineer: sesuai `.agent/memory/project.md`.
