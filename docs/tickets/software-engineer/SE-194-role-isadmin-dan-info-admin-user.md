# SE-194: Flag `isAdmin` pada Role & Informasi Status Admin pada User SaaS

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 13:15 |

## Tugas
Menampilkan dan mengelola penanda `isAdmin` pada Master Role (`RoleFormModal`, `RoleMatrixPanel`, `roles.schema.ts`, `roles.api.ts`), menyelaraskan helper `isAdmin(user)` di `rbac.ts` dengan `user.isAdmin` dari backend, serta menampilkan informasi jelas apakah user (khususnya yang dibuat oleh `SuperAdmin` pada mode SaaS) merupakan **Admin (Tenant)** atau **Non-Admin** pada `UsersPage`, `UserDetailPage`, dan `UserFormModal`/`UserCreatePage`.

## Referensi
- Tiket BE terkait: `hr-backend/docs/tickets/software-engineer/SE-144-role-isadmin-dan-guard-admin.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Penanda "Admin atau bukan" diletakkan di mana? | Di Master Role (`UsersRole.isAdmin`) | user |
| 2026-12-16 | Apakah entitas Admin (kuota, kontrol modul, guard admin) hanya berlaku jika `role.isAdmin === true`? | Ya, hanya user dengan role `isAdmin === true` yang mendapat entitas Admin, kuota, & akses guard admin | user |

<!-- Level: standar — memperbarui skema role/user, UI RoleMatrixPanel/RoleFormModal, dan UI UsersPage/UserDetailPage. -->

## Kriteria Selesai
- [ ] `RoleDto`, `UserDto`, dan `AuthUser` menyertakan `isAdmin?: boolean`.
- [ ] `RoleFormModal` dan `RoleMatrixPanel` menampilkan switch/badge **Role Admin (Tenant)** (`isAdmin`, khusus `SuperAdmin` di mode SaaS).
- [ ] `UsersPage`, `UserDetailPage`, `UserFormModal`, dan `UserCreatePage` menampilkan status/badge **Admin (Tenant)** vs **Non-Admin** dan hanya menampilkan pengaturan kuota/kontrol modul untuk user dengan role `isAdmin === true`.
- [ ] `isAdmin` di `rbac.ts` mengecek `Boolean(user.isAdmin)` selain nama role `'admin'`.
- [ ] `vite build` & `typecheck` (file terkait) lulus 0 error, `CHANGELOG.md` diperbarui, dan perubahan di-commit.

## Checklist Pengerjaan
- [ ] Perbarui skema & API (`roles.schema.ts`, `roles.api.ts`, `users.schema.ts`, `auth.schema.ts`, `rbac.ts`).
- [ ] Perbarui `RoleFormModal.tsx` dan `RoleMatrixPanel.tsx` untuk `isAdmin`.
- [ ] Perbarui `UsersPage.tsx`, `UserDetailPage.tsx`, `UserFormModal.tsx`, dan `UserCreatePage.tsx` untuk info status Admin & kuota/modul.
- [ ] Verifikasi `typecheck` & `vite build`.
- [ ] Update `docs/CHANGELOG.md`, tiket, dan `git commit`.

## Log Progres
- 2026-12-16 13:30 — Implementasi `isAdmin` di schema/API role & user, `rbac.ts`, `RoleFormModal`, `RoleMatrixPanel`, serta badge & filter kuota `Admin Tenant` vs `Non-Admin` di `UsersPage`, `UserDetailPage`, `UserFormModal`, `UserCreatePage`. `vite build` lulus & typecheck 0 error pada file terkait. Tiket ditutup (`done`).
- 2026-12-16 13:15 — Tiket dibuat dari permintaan langsung user + klarifikasi, level: standar, status `in-progress`.

## Hasil
- Ringkasan: Penanda `isAdmin` pada Role dan informasi status **Admin Tenant** vs **Non-Admin** pada manajemen user SaaS berhasil diimplementasikan.
- Artefak: `src/main/data/types/role.types.ts`, `src/main/features/roles/{roles.schema.ts,roles.api.ts,RoleFormModal.tsx,RoleMatrixPanel.tsx}`, `src/main/features/auth/auth.schema.ts`, `src/main/features/users/{users.schema.ts,UserFormModal.tsx}`, `src/main/lib/rbac.ts`, `src/main/pages/users/{UsersPage.tsx,UserDetailPage.tsx,UserCreatePage.tsx}`, `docs/CHANGELOG.md`
- Verifikasi: `npx.cmd vite build` → lulus (`✓ built in 643ms`), `npm.cmd run typecheck` → 0 error pada seluruh file yang diubah.
- Dokumen diperbarui: CHANGELOG [Unreleased] ✔ · Struktur folder: dicek, tidak berubah
- Handoff: Ditutup oleh Software Engineer: sesuai `project.md` (QC & unit test dilewati)
