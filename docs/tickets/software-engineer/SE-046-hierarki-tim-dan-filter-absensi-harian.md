# SE-046: Filter Log Absensi Harian Terkunci, Tampilan User Belum Absen, & Hierarki Tim OrgChart

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 14:40 |

## Tugas
1. Di `AttendanceLogPage.tsx`:
   - Untuk non-Admin: kunci filter tanggal menjadi **1 pemilih Tanggal tunggal** (`isClearable={false}`, default hari ini `YYYY-MM-DD`).
   - Untuk Admin/SuperAdmin: sediakan pilihan rentang tanggal (`startDate` & `endDate`, `isClearable={false}`, default hari ini–hari ini).
   - Tampilkan status **"Belum Absen"** (`not_logged`) untuk user dalam lingkup yang belum melakukan absen pada tanggal tersebut.
2. Di `OrgChartPage.tsx`: tampilkan relasi hierarki Atasan → Bawahan langsung (berdasarkan `managerId`) selain pengelompokan departemen.

## Kriteria Selesai
- [x] Non-Admin hanya bisa memilih 1 tanggal harian (tidak bisa dikosongkan); Admin bisa memilih rentang tanggal (tidak bisa dikosongkan).
- [x] User yang belum absen pada hari terpilih tetap tampil dengan badge "Belum Absen".
- [x] `OrgChartPage` menampilkan struktur hierarki Atasan–Bawahan.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Log Progres
- 2026-12-08 14:40 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error. Tiket ditutup (`done`) sesuai `project.md`.
- 2026-12-08 14:35 — Tiket dibuat dari panggilan langsung user (peran default: Software Engineer). Klarifikasi selesai. Status `in-progress`.

## Hasil
- Tujuan: Menyelaraskan UI Log Absensi harian + status Belum Absen + scoping tim, serta menambahkan tampilan hierarki Atasan–Bawahan di OrgChartPage.
- Kelas perubahan: fe
- Perubahan: `src/features/attendance/attendance.{schema,api}.ts`, `src/pages/AttendanceLogPage.tsx`, `src/pages/OrgChartPage.tsx`.
- Verifikasi: `npm.cmd run typecheck` → lulus (0 error); `npm.cmd run build` → lulus (`vite build` 3229 modules, 0 error).
- Test: n/a — unit test & QC dilewati sesuai `project.md`.
- Dokumen diperbarui: `docs/tickets/_index.md`.
- Handoff: Ditutup oleh Software Engineer: typecheck & build produksi hijau (`project.md`).
