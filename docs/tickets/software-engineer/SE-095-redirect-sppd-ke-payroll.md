# SE-095: Redirect Route `/attendance/sppd` ke `/payroll/sppd`

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Induk | SE-094 |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 06:05 |

## Tugas
Mengubah route `/attendance/sppd` di `App.tsx` menjadi redirect ke `/payroll/sppd` dan membersihkan komentar/referensi lama `(409)`.

## Kriteria Selesai
- [x] `/attendance/sppd` redirect ke `/payroll/sppd`.
- [x] `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error, lalu commit.

## Checklist Pengerjaan
- [x] Update `src/App.tsx` & komentar di `src/features/attendance/attendance.api.ts`.
- [x] Verifikasi `typecheck` & `build`, tutup tiket, dan commit.

## Log Progres
- 2026-12-12 06:08 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup `done`.
- 2026-12-12 06:05 — Level: mini — redirect `/attendance/sppd` -> `/payroll/sppd`. Tiket dibuat `in-progress`.

## Hasil
- Ringkasan: Route `/attendance/sppd` kini redirect ke `/payroll/sppd`, sehingga SPPD sepenuhnya berada di modul Payroll.
- Artefak: `src/App.tsx`, `src/features/attendance/attendance.api.ts`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` (0 error)
- Handoff: tidak ada — ditutup oleh Software Engineer (sesuai `project.md`)
