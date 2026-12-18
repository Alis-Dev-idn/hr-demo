# SE-007: Implementasi Master Menu Accordion, Role & User Override RBAC, dan Tema Hijau Shell

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Severity | - |
| Induk | DES-005 |
| Dari | Architect (ARC-005) |
| Dibuat | 2026-12-03 |
| Update | 2026-12-03 11:55 |

## Tugas
Mengimplementasikan perubahan di `hr-backend` dan `hr-frontend` sesuai `UI-005` dan `ADR-003`:
1. **`hr-backend`**:
   - Tambah `customPermissions?: RolePermissionItem[]` pada `UsersModel` (`user.model.ts`), DTO (`user-dto.helper.ts`), dan validasi `updateUserBodySchema` (`user.schema.ts` + `user.service.ts`).
   - Perbarui `resolveUserRoleAndPermissions` (`permission.sync.ts`) agar `SuperAdmin` selalu mendapat `ALL_CRUD_ACTIONS` dan `user.customPermissions` melakukan override per `code` terhadap izin Role.
   - Pastikan `UsersPermissionModel` / `role.service.ts` tidak mewajibkan `actions` di Master dan tidak membatasi `actions` pada Role.
2. **`hr-frontend`**:
   - Ubah `Sidebar`, `Topbar`, `NavItem`, `BrandLogo`, `UserChip`, dan `LanguageSwitcher` menjadi tema hijau pekat (`bg-primary` `#155e3b`) dengan teks putih dan highlight emerald (`bg-tertiary text-neutral`).
   - Ubah `PermissionMasterTab` menjadi **Accordion** (daftar Menu utama di tabel, Submenu di baris expand detail, tanpa kolom/ikatan `actions`), serta sesuaikan `PermissionFormModal`.
   - Perbarui `RoleMatrixPanel` agar memiliki aksi `+ Tambah Permission`, tombol hapus baris permission, dan 4 checkbox aksi bebas (`CREATE`, `READ`, `UPDATE`, `DELETE`) tanpa terikat `master.actions`.
   - Tambah fitur **Hak Akses Khusus (User Permission Override)** pada `UsersPage` + `UserPermissionModal` + `users.schema.ts` + `users.api.ts`.
   - Perbarui i18n (`id.ts`, `en.ts`).

## Referensi
- Desain: [UI-005](../../design/UI-005-rbac-accordion-dan-tema-hijau.md)
- ADR: [ADR-003](../../adr/ADR-003-rbac-master-lepas-actions-dan-user-override.md)
- API Spec: [api-spec.md](../../api-spec.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-03 | Cakupan implementasi | Role + User override, Accordion Master, Role actions bebas, Sidebar/Navbar hijau `#155e3b` | DES-005 / ARC-005 |

<!-- Level: penuh — perubahan backend + frontend lintas modul. -->

## Kriteria Selesai
- [x] `hr-backend` terbuild tanpa error (`npm.cmd run build`).
- [x] `hr-frontend` lulus `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Seluruh dokumen hidup (`docs/CHANGELOG.md`, `.agent/context/src-users-roles.md`) dan index diperbarui.

## Checklist Pengerjaan
- [x] Backend: update `user.role.model.ts`, `user.model.ts`, `user.schema.ts`, `user.service.ts`, `user-dto.helper.ts`, `permission.sync.ts`, `role.service.ts`.
- [x] Frontend Shell: update `BrandLogo`, `UserChip`, `LanguageSwitcher`, `NavItem`, `Sidebar`, `Topbar` ke tema hijau `#155e3b`.
- [x] Frontend Master & Role: refactor `PermissionMasterTab` (Accordion), `PermissionFormModal`, `RoleMatrixPanel`.
- [x] Frontend User Override: buat `UserPermissionModal`, update `users.schema.ts`, `UsersPage.tsx`, i18n `id.ts` & `en.ts`.
- [x] Verifikasi `hr-backend` (`npm.cmd run build`) & `hr-frontend` (`npm.cmd run typecheck` & `npm.cmd run build`), lalu tutup tiket & update dokumen.

## Log Progres
- 2026-12-03 12:00 — Implementasi backend & frontend selesai; `hr-backend` `npm.cmd run build` lulus, `hr-frontend` `npm.cmd run typecheck` & `npm.cmd run build` lulus. Tiket ditutup `done` (unit test & QC dilewati sesuai `project.md` dan `peran:` user).
- 2026-12-03 11:55 — Tiket dibuat oleh Architect (`ARC-005`), status `open`.

## Hasil
- Ringkasan: Implementasi Master Menu Accordion, Role actions bebas, User-level `customPermissions` override (backend & frontend), serta tema hijau `#155e3b` pada Sidebar & Topbar selesai.
- Artefak: `hr-backend/src/models/users/*`, `hr-backend/src/modules/user/*`, `hr-backend/src/modules/role/*`, `hr-backend/src/modules/auth/permission.sync.ts`, `hr-frontend/src/components/*`, `hr-frontend/src/features/{roles,users}/*`, `hr-frontend/src/pages/UsersPage.tsx`
- Verifikasi: `hr-backend`: `npm.cmd run build` (0 error); `hr-frontend`: `npm.cmd run typecheck` & `npm.cmd run build` (0 error)
- Handoff: Ditutup oleh Software Engineer: rantai berakhir di SE dan unit test/QC dilewati sesuai `.agent/memory/project.md`.
