# SE-003: Refactor Enum & Katalog User Permission ke `src/data/` (`hr-backend` & `hr-frontend`)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | refactor |
| Prioritas | P1 |
| Induk | DES-003 |
| Dari | Architect (ARC-003) |
| Dibuat | 2026-12-02 |
| Update | 2026-12-02 15:30 |

## Tugas
Memisahkan enum permission (`PermissionMenuCode`, `PermissionSubMenuCode`, `PermissionActionCode`, `PermissionResourceType`) dan `PERMISSION_CATALOG` ke `src/data/permissions.data.ts` (+ `src/data/index.ts`) di `hr-backend` dan `hr-frontend` sesuai `ADR-002`, tanpa mengubah nilai kode maupun perilaku runtime.

## Referensi
- Desain: [UI-003-katalog-menu-permission-hr.md](../../design/UI-003-katalog-menu-permission-hr.md)
- ADR: [ADR-002-pemisahan-enum-permission-ke-data.md](../../adr/ADR-002-pemisahan-enum-permission-ke-data.md)
- Tiket asal: [ARC-003-struktur-data-enum-permission.md](../architect/ARC-003-struktur-data-enum-permission.md)

## Kriteria Selesai
- [x] `hr-backend/src/data/permissions.data.ts` & `src/data/index.ts` dibuat; `user.permission.model.ts`, `permission.sync.ts`, dan pemanggil terkait diperbarui.
- [x] `hr-frontend/src/data/permissions.data.ts` & `src/data/index.ts` dibuat dengan kontrak identik.
- [x] `npm.cmd run build` di `hr-backend` lulus (0 error).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` di `hr-frontend` lulus (0 error).
- [x] Dokumen hidup (`route-map.md`, `CHANGELOG.md`) & tiket `SE-024` di `hr-backend` sinkron.

## Checklist Pengerjaan
- [x] Buat `hr-backend/src/data/permissions.data.ts` dan `hr-backend/src/data/index.ts`.
- [x] Update `user.permission.model.ts`, `permission.sync.ts`, `user.role.model.ts`, `role.route.ts`, `role.schema.ts`, `role.service.ts`, `user.route.ts` di `hr-backend`.
- [x] Buat `hr-frontend/src/data/permissions.data.ts` dan `hr-frontend/src/data/index.ts`.
- [x] Jalankan verifikasi build/typecheck di `hr-backend` dan `hr-frontend`.
- [x] Sinkronkan `route-map.md`, `CHANGELOG.md`, dan tiket terkait.

## Log Progres
- 2026-12-02 15:31 — Build `hr-backend` (`tsc`) dan typecheck + build `hr-frontend` (`tsc --noEmit && vite build`) lulus 0 error. Dokumen hidup & tiket disinkronkan. Tiket ditutup (`done`) karena QC dilewati sesuai `project.md`.
- 2026-12-02 15:30 — Tiket dibuat (`in-progress`) dari handoff `ARC-003`. Memulai implementasi refactor `src/data/`.

## Hasil
- Tujuan: Memisahkan enum & katalog user permission ke `src/data/` di `hr-backend` dan `hr-frontend` sesuai `ADR-002`.
- Perubahan:
  - `hr-backend`: `src/data/permissions.data.ts`, `src/data/index.ts`; update import/re-export di `user.permission.model.ts`, `permission.sync.ts`, `user.role.model.ts`, `role.route.ts`, `role.schema.ts`, `role.service.ts`, `user.route.ts`.
  - `hr-frontend`: `src/data/permissions.data.ts`, `src/data/index.ts`.
- Test: n/a — unit test & QC dilewati sesuai `project.md`.
- Build/Lint:
  - `hr-backend`: `npm.cmd run build` (`tsc`) → 0 error.
  - `hr-frontend`: `npm.cmd run typecheck` & `npm.cmd run build` → 0 error (`vite build` 456ms).
- Dokumen diperbarui: `route-map.md`, `CHANGELOG.md` (BE & FE), `SE-024` (BE), `tickets/_index.md` (BE & FE).
- Handoff: tidak ada — ditutup oleh Software Engineer: refactor selesai & build hijau (QC dilewati sesuai `project.md`).
