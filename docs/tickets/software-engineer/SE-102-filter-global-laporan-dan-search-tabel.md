# SE-102: Pindah Filter Global Laporan ke Atas & Isolasi Loading Pencarian Tabel

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 06:45 |

## Tugas
Memindahkan filter global (Rentang Tanggal & Departemen) pada `AttendanceReportPage.tsx` ke bagian paling atas di bawah `PageHeader`, membiarkan `SearchInput` berada di toolbar tabel (filter mandiri), dan memisahkan state `isGlobalLoading` vs `isTableLoading` agar pencarian/paginasi user hanya me-refresh tabel tanpa me-reload/flicker kartu ringkasan dan grafik departemen.

## Kriteria Selesai
- [x] Filter tanggal & departemen berada di bar filter global paling atas.
- [x] `SearchInput` berada di `<CardToolbar>` tabel; perubahan `search`/`page` hanya memicu `isTableLoading` pada tabel.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error, lalu commit.

## Checklist Pengerjaan
- [x] Update `src/pages/AttendanceReportPage.tsx`.
- [x] Verifikasi `typecheck` & `build`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 06:48 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-12 06:45 — Level: mini — pemisahan filter global vs pencarian tabel di `AttendanceReportPage.tsx`. Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: Filter global (Departemen & Rentang Tanggal) dipindahkan ke paling atas di bawah `PageHeader`, sedangkan `SearchInput` tetap di `<CardToolbar>` tabel; pencarian/paginasi user kini hanya memicu `isTableLoading` pada tabel tanpa me-refresh kartu ringkasan dan grafik departemen.
- Artefak: `src/pages/AttendanceReportPage.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` (0 error)
- Handoff: tidak ada — ditutup oleh Software Engineer (sesuai `project.md`)
