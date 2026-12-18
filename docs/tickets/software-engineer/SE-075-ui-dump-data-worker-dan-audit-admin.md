# SE-075: UI Backup/Dump Data via Worker (Pilih Format ZIP / Excel) & Scoping Log Admin

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | SE-057 |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 14:06 |

## Tugas
1. Memperbarui `dataDump.api.ts` & `DataDumpPage.tsx` untuk memilih format (`ZIP (JSON)` atau `Excel (.xlsx Multi-Tab)`), memicu job worker `POST /api/data-dump/:userId/export`, memantau progres via `pollAsyncJobUntilDone`, dan mengunduh file hasil via `downloadJobFileApi`.
2. Memperbarui `AuditLogsPage.tsx` agar tab scope (`Semua / SuperAdmin / Admin / Pegawai`) hanya tampil untuk SuperAdmin (SaaS) / Standalone, sedangkan Admin (SaaS) dengan permission `203` langsung melihat log dirinya & pegawainya.

## Kriteria Selesai
- [x] `dataDump.api.ts` & `DataDumpPage.tsx` mendukung pilihan format `zip` / `excel` & job worker.
- [x] `AuditLogsPage.tsx` menyesuaikan tampilan tab scope untuk SuperAdmin vs Admin.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Update `dataDump.api.ts` & `DataDumpPage.tsx`.
- [x] Update `AuditLogsPage.tsx`.
- [x] Verifikasi `typecheck` & `build` lalu tutup tiket.

## Log Progres
- 2026-12-10 14:07 — Implementasi selesai, `typecheck` & `build` lulus 0 error. `SE-075` ditutup `done`.

## Hasil
- Ringkasan: Halaman Backup/Dump Data mendukung pilihan format `ZIP` & `Excel (.xlsx Multi-Tab Link)` via job worker, dan `AuditLogsPage` menyembunyikan tab SuperAdmin bagi Admin biasa.
- Artefak: `src/features/data-dump/dataDump.api.ts`, `src/pages/DataDumpPage.tsx`, `src/pages/AuditLogsPage.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → lulus 0 error.
- Handoff: Ditutup oleh Software Engineer (`project.md`: QC dilewati).
