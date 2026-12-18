# SE-012: Implementasi Hierarki Akses Admin vs SuperAdmin, Grouping User, & Halaman Detail User

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-009 |
| Dari | Architect (ARC-006) |
| Dibuat | 2026-12-03 |
| Update | 2026-12-03 16:20 |

## Tugas
Mengimplementasikan pemisahan hak akses Admin vs SuperAdmin, pengelompokan daftar user di view SuperAdmin, halaman Detail User (`/users/:id`) beserta daftar user bawahan dan pemindahan aksi Edit/Hak Akses/Nonaktifkan ke dalamnya, serta pembatasan pilihan role bagi Admin di `hr-backend` dan `hr-frontend`.

## Referensi
- Desain UI: [UI-009](../../design/UI-009-hierarki-user-dan-detail-user.md)
- Kontrak API & Route: [api-spec.md](../../api-spec.md), [route-map.md](../../route-map.md)
- Tiket asal: [ARC-006](../architect/ARC-006-arsitektur-scoping-admin-dan-detail-user.md), [DES-009](../desain/DES-009-hierarki-akses-admin-superadmin-dan-detail-user.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-03 | Lihat DES-009 | 4 keputusan user tercatat di DES-009. | DES-009 |

## Kriteria Selesai
- [x] Backend (`hr-backend`): `GET /api/users` mendukung scoping otomatis (`createdBy === actor.id`) untuk non-SuperAdmin, serta `createdBy` & `topLevel` query untuk SuperAdmin; `toUserDtos` menyertakan `subordinatesCount`.
- [x] Backend (`hr-backend`): `GET/PATCH/DELETE /api/users/:id` memblokir non-SuperAdmin mengakses/mengubah/menonaktifkan akun yang bukan buatannya (`createdBy !== actor.id`), mengubah role diri sendiri, atau menetapkan role `SuperAdmin`/`Admin`.
- [x] Frontend (`hr-frontend`): `UsersPage` (`/users`) menampilkan daftar terkelompok (`topLevel: true` + badge `subordinatesCount`) untuk SuperAdmin dan daftar bawahan saja untuk Admin; seluruh tombol aksi baris diganti tombol `Detail` ke `/users/:id`.
- [x] Frontend (`hr-frontend`): Halaman `UserDetailPage` (`/users/:id`) menampilkan detail profil, aksi Edit/Atur Hak Akses/Nonaktifkan, dan daftar user bawahan (`createdBy = id`).
- [x] Frontend (`hr-frontend`): `UserFormModal` membatasi dropdown role (non-SuperAdmin & non-Admin untuk Admin; role terkunci jika mengedit diri sendiri).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus di kedua repo (`hr-backend` & `hr-frontend`).

## Checklist Pengerjaan
- [x] Update `hr-backend`: `rbac.helper.ts`, `user-dto.helper.ts`, `user.schema.ts`, `user.service.ts`
- [x] Verifikasi build/typecheck `hr-backend`
- [x] Update `hr-frontend`: `users.schema.ts`, `users.api.ts`, `i18n/{id,en,types}.ts`, `UserFormModal.tsx`, `UsersPage.tsx`, `UserDetailPage.tsx`, `App.tsx`
- [x] Verifikasi `npm.cmd run typecheck` & `npm.cmd run build` di `hr-frontend`
- [x] Update dokumen hidup / context (`src-users-roles.md`, `CHANGELOG.md`) & tutup tiket

## Log Progres
- 2026-12-03 16:23 — Implementasi `hr-backend` & `hr-frontend` selesai dan terverifikasi (`tsc` & `vite build` exit 0). Dokumen `CHANGELOG.md` & `src-users-roles.md` disinkronkan. Tiket ditutup `done` (QC dilewati sesuai `project.md`).
- 2026-12-03 16:20 — Tiket dibuat dari handoff ARC-006 dan langsung dimulai (`in-progress`).

## Hasil
- Tujuan: Pemisahan hak akses Admin vs SuperAdmin, grouping daftar user SuperAdmin, halaman Detail User `/users/:id` beserta daftar bawahan & aksi terpusat, serta pembatasan role Admin.
- Perubahan: `hr-backend` (`rbac.helper.ts`, `user-dto.helper.ts`, `user.schema.ts`, `user.service.ts`) dan `hr-frontend` (`users.schema.ts`, `users.api.ts`, `UserFormModal.tsx`, `UsersPage.tsx`, `UserDetailPage.tsx`, `App.tsx`, `i18n/{id,en,types}.ts`).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md` (2026-12-02)
- Build/Lint: `hr-backend`: `npm.cmd run build` (`tsc`) → sukses (exit 0); `hr-frontend`: `npm.cmd run typecheck` & `npm.cmd run build` → sukses (exit 0, 2484 modules)
- Dokumen diperbarui: `docs/api-spec.md`, `docs/route-map.md`, `docs/CHANGELOG.md`, `.agent/context/src-users-roles.md`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai instruksi eksplisit user pada `.agent/memory/project.md`.
