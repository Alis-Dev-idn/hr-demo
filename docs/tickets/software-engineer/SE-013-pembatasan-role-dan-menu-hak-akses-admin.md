# SE-013: Pembatasan Role & Menu Hak Akses Admin Sesuai Hak yang Dimiliki

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-009 |
| Dari | User (langsung) |
| Dibuat | 2026-12-03 |
| Update | 2026-12-03 16:25 |

## Tugas
Menambahkan pembatasan pada manajemen Role dan Hak Akses (Role Matrix & User Custom Permission) bagi Admin (non-SuperAdmin):
1. Admin tidak boleh melihat, mengedit, atau menghapus role miliknya sendiri (`Admin`) maupun `SuperAdmin`.
2. Admin tidak boleh melihat atau memberikan menu/submenu dan aksi CRUD (`CREATE`, `READ`, `UPDATE`, `DELETE`) di luar hak akses yang dimilikinya sendiri — baik saat membuat/mengubah Role maupun saat mengatur `customPermissions` pada User.

## Referensi
- Tiket terkait: [SE-012](SE-012-implementasi-hierarki-akses-admin-dan-detail-user.md), [ARC-006](../architect/ARC-006-arsitektur-scoping-admin-dan-detail-user.md)
- Kontrak API: [api-spec.md](../../api-spec.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-03 | Pembatasan role & menu untuk Admin | Instruksi langsung user: tidak boleh role dia sendiri & SuperAdmin, dan menu/aksi hanya yang dia bawa saja. | user |

<!-- Level: standar — menyentuh otorisasi backend & UI RBAC frontend -->

## Kriteria Selesai
- [x] Backend (`hr-backend`): `GET /api/role` & `GET /api/role/permission` memfilter role (`SuperAdmin` & role milik actor) serta master permission di luar hak actor untuk non-SuperAdmin.
- [x] Backend (`hr-backend`): `POST/PATCH/DELETE /api/role` memblokir akses ke `SuperAdmin`/role milik actor, dan memvalidasi agar setiap menu & aksi CRUD merupakan subset dari `actor.permissions`.
- [x] Backend (`hr-backend`): `POST /api/users` & `PATCH /api/users/:id` memvalidasi `customPermissions` agar merupakan subset dari `actor.permissions` untuk non-SuperAdmin.
- [x] Frontend (`hr-frontend`): `RolesPage`, `RoleMatrixPanel`, dan `UserPermissionModal` menyembunyikan `SuperAdmin`/role sendiri, menyembunyikan tab Master Permission untuk non-SuperAdmin, serta membatasi pilihan menu & checkbox aksi CRUD hanya pada hak yang dimiliki actor.
- [x] `npm.cmd run build` (`hr-backend`) & `npm.cmd run typecheck` + `npm.cmd run build` (`hr-frontend`) lulus tanpa error.

## Checklist Pengerjaan
- [x] Tambah helper `assertPermissionsWithinActorScope` di `hr-backend/src/helper/rbac.helper.ts`
- [x] Update `hr-backend/src/modules/role/role.service.ts` dan `hr-backend/src/modules/user/user.service.ts`
- [x] Verifikasi `npm.cmd run build` di `hr-backend`
- [x] Update `RolesPage.tsx`, `RoleMatrixPanel.tsx`, `UserPermissionModal.tsx`, dan `src/lib/rbac.ts` di `hr-frontend`
- [x] Verifikasi `npm.cmd run typecheck` & `npm.cmd run build` di `hr-frontend`
- [x] Update `docs/api-spec.md`, `docs/CHANGELOG.md`, `docs/tickets/_index.md` & tutup `SE-013`

## Log Progres
- 2026-12-03 16:29 — Implementasi `hr-backend` & `hr-frontend` selesai dan terverifikasi (`tsc` & `vite build` exit 0). Dokumen disinkronkan, tiket ditutup `done` (QC dilewati sesuai `project.md`).
- 2026-12-03 16:25 — Level: standar — menyentuh otorisasi RBAC backend & frontend. Tiket dibuat `in-progress`.

## Hasil
- Tujuan: Membatasi Admin agar tidak dapat melihat/mengubah `SuperAdmin` dan role miliknya sendiri, serta hanya dapat melihat dan memberikan menu & aksi CRUD sesuai hak akses yang dibawanya.
- Perubahan: `hr-backend` (`rbac.helper.ts`, `role.service.ts`, `user.service.ts`) & `hr-frontend` (`src/lib/rbac.ts`, `RolesPage.tsx`, `RoleMatrixPanel.tsx`, `UserPermissionModal.tsx`).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md` (2026-12-02)
- Build/Lint: `hr-backend`: `npm.cmd run build` (`tsc`) → sukses (exit 0); `hr-frontend`: `npm.cmd run typecheck` & `npm.cmd run build` → sukses (exit 0, 2484 modules)
- Dokumen diperbarui: `docs/api-spec.md`, `docs/CHANGELOG.md`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai instruksi eksplisit user pada `.agent/memory/project.md`.
