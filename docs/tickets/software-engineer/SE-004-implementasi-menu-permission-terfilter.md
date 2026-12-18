# SE-004: Implementasi Katalog Menu & Submenu Permission Terfilter (`100`–`900`, tanpa `600`)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-003 |
| Dari | User (langsung — hasil filter `UI-003`) |
| Dibuat | 2026-12-02 |
| Update | 2026-12-02 15:41 |

## Tugas
Menerapkan hasil filter menu HR dari user (`100, 200, 300, 400, 500, 700, 800, 900`, tanpa `600`) beserta tambahan `204 MENU_ADMIN_QUOTA` (kontrol Super Admin atas Admin & kuota user) dan `307 MENU_APPROVAL_PAYROLL` (approval sebelum payroll terbit/disebarkan) ke `src/data/permissions.data.ts` di `hr-backend` dan `hr-frontend`, serta memperbarui `UI-003`.

## Referensi
- Desain: [UI-003-katalog-menu-permission-hr.md](../../design/UI-003-katalog-menu-permission-hr.md)
- Tiket sebelumnya: [SE-003-refactor-enum-permission-ke-data.md](SE-003-refactor-enum-permission-ke-data.md)

## Kriteria Selesai
- [x] `hr-backend/src/data/permissions.data.ts` dan `hr-frontend/src/data/permissions.data.ts` diperbarui dengan seluruh menu & submenu terfilter (termasuk `204` dan `307`, tanpa `600`).
- [x] `UI-003-katalog-menu-permission-hr.md` disinkronkan dengan daftar final.
- [x] `npm.cmd run build` (`hr-backend`) serta `npm.cmd run typecheck && npm.cmd run build` (`hr-frontend`) lulus 0 error.

## Checklist Pengerjaan
- [x] Update `UI-003-katalog-menu-permission-hr.md`.
- [x] Update `hr-backend/src/data/permissions.data.ts`.
- [x] Update `hr-frontend/src/data/permissions.data.ts`.
- [x] Jalankan verifikasi build/typecheck di `hr-backend` dan `hr-frontend`.
- [x] Sinkronkan `CHANGELOG.md` dan tutup tiket `SE-004` & `SE-025`.

## Log Progres
- 2026-12-02 15:42 — Seluruh enum & `PERMISSION_CATALOG` terfilter diterapkan di `hr-backend` & `hr-frontend`. Build/typecheck lulus 0 error. Tiket ditutup (`done`).
- 2026-12-02 15:41 — Tiket dibuat (`in-progress`) dari hasil filter user atas `UI-003`.

## Hasil
- Tujuan: Menerapkan katalog menu HR terfilter (`100, 200, 300, 400, 500, 700, 800, 900`, tanpa `600`) beserta `204 MENU_ADMIN_QUOTA` dan `307 MENU_APPROVAL_PAYROLL`.
- Perubahan: `hr-backend/src/data/permissions.data.ts`, `hr-frontend/src/data/permissions.data.ts`, `UI-003-katalog-menu-permission-hr.md`.
- Test: n/a — unit test & QC dilewati sesuai `project.md`.
- Build/Lint: `hr-backend` `npm.cmd run build` → 0 error; `hr-frontend` `npm.cmd run typecheck && npm.cmd run build` → 0 error (`vite build` 291ms).
- Dokumen diperbarui: `UI-003`, `CHANGELOG.md` (BE & FE), `SE-025`, `tickets/_index.md` (BE & FE).
- Handoff: tidak ada — ditutup oleh Software Engineer (QC dilewati sesuai `project.md`).
