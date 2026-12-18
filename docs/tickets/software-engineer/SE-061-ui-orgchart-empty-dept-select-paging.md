# SE-061: Perbaikan UI Struktur Organisasi (Empty State Tim, Select Departemen + Max-Height + Paging, & Permission `106`)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-029 |
| Dari | Designer (DES-029) |
| Dibuat | 2026-12-09 |
| Update | 2026-12-09 15:15 |

## Tugas
Mengimplementasikan `UI-027` pada `hr-frontend`:
1. Sinkronkan `PermissionSubMenuCode.MENU_STRUKTUR_SEMUA_DEPARTEMEN = 106` di `src/data/permissions.data.ts`.
2. Update `OrgHierarchyTree.tsx` & `OrgChartPage.tsx` agar bila tim belum ada (`rootLeaders.length === 0`), tidak menampilkan daftar pegawai mandiri maupun banner info (hanya `EmptyState` ringkas).
3. Update tab `Per Departemen` di `OrgChartPage.tsx` menjadi `<Select>` pilih departemen, daftar anggota dengan `max-h-[420px] overflow-y-auto`, dan `<Pagination>` 12 pegawai/halaman.

## Referensi
- Desain: `hr-frontend/docs/design/UI-027-orgchart-empty-dept-select-scoping.md`
- Tiket Backend: `hr-backend/docs/tickets/software-engineer/SE-044-scoping-departemen-org-chart.md`

## Kriteria Selesai
- [x] Permission `106` ada di `src/data/permissions.data.ts`.
- [x] Tab `Hierarki Tim` tidak menampilkan daftar pegawai mandiri saat tim belum ada.
- [x] Tab `Per Departemen` memakai `<Select>` departemen, `max-height` scroll, dan `<Pagination>` 12/halaman.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Update `src/data/permissions.data.ts`.
- [x] Update `src/components/organisms/OrgHierarchyTree.tsx`.
- [x] Update `src/pages/OrgChartPage.tsx`.
- [x] Verifikasi `typecheck` & `build`, update `CHANGELOG.md`, tutup tiket.

## Log Progres
- 2026-12-09 15:15 — `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup (`done`).
- 2026-12-09 15:14 — Tiket `SE-061` dibuat (`in-progress`) dari `DES-029`.

## Hasil
- Tujuan: Perbaikan UI Struktur Organisasi sesuai `UI-027` (empty state tim tanpa daftar pegawai mandiri, `<Select>` departemen + `max-height` + `<Pagination>` 12/halaman, dan sinkron permission `106`).
- Kelas perubahan: `fe`
- Perubahan: `src/data/permissions.data.ts`, `src/components/organisms/OrgHierarchyTree.tsx`, `src/pages/OrgChartPage.tsx`, `docs/CHANGELOG.md`
- Verifikasi: `npm.cmd run typecheck` → 0 error; `npm.cmd run build` (`vite build`) → 0 error.
- Handoff: Ditutup oleh Software Engineer sesuai `project.md`.
