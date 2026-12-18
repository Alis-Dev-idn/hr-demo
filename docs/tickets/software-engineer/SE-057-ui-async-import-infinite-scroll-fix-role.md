# SE-057: Implementasi UI Async Import (Polling Progress, Infinite Scroll, Server Search) & Fix Dropdown Role

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-026 |
| Dari | Architect (ARC-019) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 11:25 |

## Tugas
Mengimplementasikan `UI-025` dan `ADR-015` di `hr-frontend`:
1. Perbaiki `EmployeesPage.tsx` agar `ensureMastersLoaded()` dipanggil saat membuka `EmployeeExcelImportModal` (sehingga seluruh role tampil di dropdown Role Default).
2. Buat `src/features/jobs/jobs.api.ts` untuk polling `GET /api/jobs/:jobId` dan fetch preview terpaginasi `GET /api/jobs/:jobId/preview`.
3. Perbarui `EmployeeExcelImportModal.tsx` & `AttendanceExcelImportModal.tsx` dengan progress bar asinkron, *SearchInput* (debounce 300ms), filter `<Select>`, dan *Infinite Scroll* (`IntersectionObserver`).

## Referensi
- UI Spec: [UI-025](../../design/UI-025-async-import-infinite-scroll.md)
- ADR: [ADR-015](../../adr/ADR-015-python-worker-redis-storage-mode.md)

## Kriteria Selesai
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [ ] Fix `ensureMastersLoaded()` di `EmployeesPage.tsx`.
- [ ] Buat `src/features/jobs/jobs.api.ts`.
- [ ] Update `EmployeeExcelImportModal.tsx` & `AttendanceExcelImportModal.tsx` dengan polling progress, search, filter, & infinite scroll.
- [ ] Verifikasi `typecheck` & `build`.

## Log Progres
- 2026-12-09 11:25 — Tiket SE-057 dibuat (in-progress) dari ARC-019.

## Hasil
- Tujuan: Perbaiki dropdown Role Default saat Import Excel Pegawai + UI Async Job Polling, Search, Filter, & Infinite Scroll.
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → 0 error (`dist/` terbangun dalam 565ms).
- Handoff: Ditutup oleh Software Engineer sesuai `project.md`.
