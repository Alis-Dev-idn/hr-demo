# SE-169: Popup Pilih Tahun Export Laporan Payroll & Toast Circular Loader Persentase

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | requirement-change |
| Prioritas | P1 |
| Induk | SE-167 |
| Dari | User (langsung) |
| Dibuat | 2026-12-15 |
| Update | 2026-12-15 09:30 |

## Tugas
1. Pada `PayrollReportPage`, klik **Export Excel** menampilkan modal/popup untuk memilih **Periode Tahun** terlebih dahulu sebelum memicu export worker tahunan (Januari–Desember).
2. Mengganti toast bar loader pada proses async worker menjadi **circular loader dengan angka persentase di tengah** (`hideProgressBar: true`, `isLoading: true`) tanpa progress bar bawah.

## Referensi
- Kode terkait: `src/main/lib/toast.tsx`, `src/main/lib/worker-export.ts`, `src/main/pages/payroll/PayrollReportPage.tsx`, `src/main/pages/attendance/AttendanceReportPage.tsx`
- Tiket BE/Worker terkait: `../hr-backend/docs/tickets/software-engineer/SE-117-export-excel-laporan-payroll-tahunan-12-bulan.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-15 | tidak ada — instruksi user jelas | Tambah `notify.progress` di `toast.tsx` dengan SVG circular ring + angka `%` di tengah, pakai di `worker-export.ts` & `AttendanceReportPage.tsx`, serta tambah modal pilih tahun di `PayrollReportPage.tsx` | user & kode |

<!-- Level: standar — Perubahan UX toast loader global & modal pilih tahun Laporan Payroll. -->

## Kriteria Selesai
- [x] `notify.loading` & `notify.progress` di `toast.tsx` menampilkan circular loader dengan angka persentase di tengah tanpa bar loader.
- [x] `PayrollReportPage` membuka modal pilih `Periode Tahun` sebelum memulai export Excel tahunan.
- [x] `npx.cmd tsc --noEmit` (file terkait) dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Tambah `CircularProgressLoader` & `notify.progress` di `src/main/lib/toast.tsx`.
- [x] Perbarui `src/main/lib/worker-export.ts` dan `AttendanceReportPage.tsx` memakai `notify.progress`.
- [x] Tambah modal pilih periode tahun di `PayrollReportPage.tsx`.
- [x] Verifikasi typecheck & `npx.cmd vite build`.
- [x] Update `docs/CHANGELOG.md`, tutup `SE-169`, dan commit.

## Log Progres
- 2026-12-15 09:34 — `tsc --noEmit` pada seluruh file berubah bersih dan `npx.cmd vite build` lulus (563ms). `CHANGELOG.md` diperbarui. Tiket ditutup `done`.
- 2026-12-15 09:30 — Tiket dibuat (`in-progress`).

## Hasil
- Tujuan: Menambahkan modal pilih periode tahun pada Export Excel Laporan Payroll & mengganti toast bar loader menjadi circular loader dengan persentase di tengah.
- Kelas perubahan: fe
- Perubahan: `src/main/lib/toast.tsx`, `src/main/lib/worker-export.ts`, `src/main/features/reports/reports.api.ts`, `src/main/pages/payroll/PayrollReportPage.tsx`, `src/main/pages/attendance/AttendanceReportPage.tsx`.
- Kontrak/Data: `exportPayrollReportApi` menerima `periodYear` wajib untuk export 12 bulan.
- Verifikasi: `npx.cmd tsc --noEmit` (file terkait 0 error) & `npx.cmd vite build` → exit code 0 (563ms, 3304 modules).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md` · Struktur folder: dicek, tidak berubah.
- Handoff: Ditutup oleh Software Engineer: sesuai `.agent/memory/project.md`.
