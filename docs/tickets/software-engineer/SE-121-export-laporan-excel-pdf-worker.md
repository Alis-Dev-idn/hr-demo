# SE-121: Export Laporan Absensi Excel & PDF via Worker

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 13:18 |

## Tugas
Perbarui halaman Laporan Absensi (`AttendanceReportPage.tsx`) untuk mengganti export CSV client-side dengan tombol **Export Excel** dan **Export PDF** melalui worker job asinkron (`POST /api/reports/attendance/export`, polling `pollAsyncJobUntilDone`, dan unduh lewat `downloadJobFileApi`).

## Referensi
- Kode terkait: `src/features/reports/reports.api.ts`, `src/pages/AttendanceReportPage.tsx`
- Tiket backend terkait: `../hr-backend/docs/tickets/software-engineer/SE-088-export-laporan-absensi-worker-excel-pdf.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | tidak ada — pola export worker + toast progress sudah baku | Gunakan `exportAttendanceReportApi` + `pollAsyncJobUntilDone` + `downloadJobFileApi` dengan dua tombol: `Export Excel` dan `Export PDF` | kode |

<!-- Level: standar — Integrasi endpoint export worker Excel & PDF di `AttendanceReportPage`. -->

## Kriteria Selesai
- [x] `exportAttendanceReportApi` tersedia di `src/features/reports/reports.api.ts`.
- [x] `AttendanceReportPage.tsx` menyediakan tombol `Export Excel` dan `Export PDF` dengan feedback toast progress & pengunduhan otomatis.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Tambah `exportAttendanceReportApi` di `src/features/reports/reports.api.ts`.
- [x] Perbarui `src/pages/AttendanceReportPage.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Update `docs/CHANGELOG.md` dan tutup tiket `SE-121`.

## Log Progres
- 2026-12-12 13:18 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus. `docs/CHANGELOG.md` diperbarui. Tiket ditutup `done`.
- 2026-12-12 13:10 — Tiket dibuat (`in-progress`), Level: standar.

## Hasil
- Tujuan: Menyediakan export Excel & PDF laporan absensi via worker asinkron.
- Kelas perubahan: fe
- Perubahan: `src/features/reports/reports.api.ts`, `src/pages/AttendanceReportPage.tsx`.
- Kontrak/Data: Memanggil `POST /api/reports/attendance/export` (`SE-088`).
- Verifikasi: `npm.cmd run typecheck` → exit code 0; `npm.cmd run build` → exit code 0 (`vite build` 3268 modules, 545ms).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: export laporan absensi Excel & PDF selesai dan build lulus.
