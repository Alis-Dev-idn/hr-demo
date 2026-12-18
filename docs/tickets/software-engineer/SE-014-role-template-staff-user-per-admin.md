# SE-014: Role Template Staff & User dengan Isolasi Edit/Hapus per Admin

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-009 |
| Dari | User (langsung) |
| Dibuat | 2026-12-03 |
| Update | 2026-12-03 16:30 |

## Tugas
Menjadikan role `Staff` dan `User` (serta role global non-sistem) sebagai **template** bagi Admin:
1. Jika **Admin** mengedit atau menghapus role template (`Staff`/`User`), perubahan hanya berlaku untuk Admin tersebut (dan user bawahannya) via mekanisme Copy-on-Write / tombstone per `ownerId`, tanpa memengaruhi template global atau Admin lain.
2. Jika **SuperAdmin** mengedit atau menghapus role template tersebut, perubahan berlaku global pada dokumen template utama.

## Referensi
- Tiket terkait: [SE-013](SE-013-pembatasan-role-dan-menu-hak-akses-admin.md), [SE-012](SE-012-implementasi-hierarki-akses-admin-dan-detail-user.md)
- Kode terkait: `hr-backend/src/models/users/user.role.model.ts`, `hr-backend/src/modules/role/role.service.ts`, `hr-frontend/src/pages/RolesPage.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-03 | Perilaku edit/hapus role `Staff` & `User` oleh Admin vs SuperAdmin | Role `Staff` & `User` adalah template bagi Admin (edit/hapus hanya berlaku untuk Admin itu sendiri); jika diubah SuperAdmin, berpengaruh ke template global. | user |

<!-- Level: standar — menyentuh skema index role MongoDB, logika Copy-on-Write backend, & sinkronisasi state frontend -->

## Kriteria Selesai
- [x] `UsersRoleModel` mendukung `ownerId`, `templateRoleId`, `isDeletedForOwner`, serta compound unique index `{ name: 1, ownerId: 1 }` (drop index tunggal `name_1` di seed).
- [x] `RoleService` mengimplementasikan isolasi `listRoles`, `createRole`, `updateRole` (Copy-on-Write + migrasi bawahan untuk Admin; global update untuk SuperAdmin), dan `deleteRole` (tombstone per Admin untuk template; global delete untuk SuperAdmin).
- [x] `RolesPage.tsx` menyinkronkan `selectedRoleId` ke `updated.id` saat Copy-on-Write menghasilkan ID role baru, dan menampilkan badge `Template` untuk role global non-sistem.
- [x] `npm.cmd run build` (`hr-backend`) & `npm.cmd run typecheck` + `npm.cmd run build` (`hr-frontend`) lulus tanpa error.

## Checklist Pengerjaan
- [x] Update `hr-backend/src/models/users/user.role.model.ts` & `auth.seed.ts`
- [x] Update `hr-backend/src/modules/role/role.service.ts`
- [x] Verifikasi `npm.cmd run build` di `hr-backend`
- [x] Update `hr-frontend/src/pages/RolesPage.tsx` & `roles.schema.ts`
- [x] Verifikasi `npm.cmd run typecheck` & `npm.cmd run build` di `hr-frontend`
- [x] Update `docs/CHANGELOG.md`, `docs/tickets/_index.md`, & tutup `SE-014`

## Log Progres
- 2026-12-03 16:34 — Implementasi Copy-on-Write & tombstone role template per Admin selesai di `hr-backend` & `hr-frontend`, build kedua repo hijau, dokumen disinkronkan, tiket ditutup `done`.
- 2026-12-03 16:30 — Level: standar — tiket dibuat `in-progress`.

## Hasil
- Tujuan: Menjadikan role `Staff` & `User` sebagai template bagi Admin (edit/hapus hanya berlaku untuk Admin itu sendiri, sedangkan perubahan oleh SuperAdmin berlaku global).
- Perubahan: `hr-backend` (`user.role.model.ts`, `auth.seed.ts`, `role.service.ts`) & `hr-frontend` (`roles.schema.ts`, `RolesPage.tsx`, `i18n/{id,en,types}.ts`).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md` (2026-12-02)
- Build/Lint: `hr-backend`: `npm.cmd run build` (`tsc`) → sukses (exit 0); `hr-frontend`: `npm.cmd run typecheck` & `npm.cmd run build` → sukses (exit 0)
- Dokumen diperbarui: `docs/CHANGELOG.md`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai instruksi eksplisit user pada `.agent/memory/project.md`.
