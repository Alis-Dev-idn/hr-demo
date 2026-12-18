# SE-016: Implementasi Mode Sistem (Standalone vs SaaS) & Kuota User

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | DES-010 |
| Dari | Architect (ARC-008) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 12:12 |

## Tugas
Mengimplementasikan mode sistem `standalone` vs `saas` serta pembatasan & pengaturan kuota user aktif (`userQuota` & `quotaInfo`) di `hr-backend` dan `hr-frontend` sesuai [ADR-005](../../adr/ADR-005-mode-sistem-dan-kuota-user.md), [UI-010](../../design/UI-010-mode-sistem-dan-kuota-user.md), dan `docs/api-spec.md`.

## Referensi
- Desain UI: [UI-010](../../design/UI-010-mode-sistem-dan-kuota-user.md)
- ADR: [ADR-005](../../adr/ADR-005-mode-sistem-dan-kuota-user.md)
- Kontrak API: [api-spec.md](../../api-spec.md)

## Kriteria Selesai
- [x] `hr-backend` mendukung `APP_MODE=standalone|saas` (env, seed, auth-guard, rbac.helper, role.service, user.service, `/users/me`, `userQuota` & `quotaInfo`).
- [x] `hr-frontend` mendukung `systemMode` & `quotaInfo` (`rbac.ts`, schema/API, `QuotaMeter`, `UsersPage`, `UserFormModal`, `UserDetailPage`, `ProfilePage`, i18n ID/EN).
- [x] Typecheck & build produksi lulus di `hr-backend` dan `hr-frontend`.
- [x] Dokumen hidup (`CHANGELOG.md`) & `.agent/context/src-users-roles.md` diperbarui.

## Checklist Pengerjaan
- [x] Backend (`hr-backend`): `env.ts` & `.env.example` (`APP_MODE`)
- [x] Backend (`hr-backend`): `auth.seed.ts`, `permission.sync.ts`, `auth-guard.ts`, `rbac.helper.ts`, `request-context.ts`
- [x] Backend (`hr-backend`): `user.model.ts`, `user-dto.helper.ts`, `user.schema.ts`, `user.service.ts`, `role.service.ts`
- [x] Frontend (`hr-frontend`): `auth.schema.ts`, `users.schema.ts`, `rbac.ts`, `i18n/{types,id,en}.ts`
- [x] Frontend (`hr-frontend`): `QuotaMeter.tsx` (`molecules`), `UsersPage.tsx`, `UserFormModal.tsx`, `UserDetailPage.tsx`, `ProfilePage.tsx`
- [x] Verifikasi typecheck & build BE + FE, lalu update `CHANGELOG.md` & `.agent/context/`

## Log Progres
- 2026-12-06 12:12 — Verifikasi `hr-backend` (`npm.cmd run build` → 0 error) & `hr-frontend` (`npm.cmd run typecheck && npm.cmd run build` → 0 error). Versi di-bump (`hr-backend` 0.9.0, `hr-frontend` 0.2.0), `CHANGELOG.md` & context diperbarui. Ditutup `done` sesuai `project.md` (QC dilewati).
- 2026-12-06 12:11 — Tiket `SE-016` dimulai (transisi multi-peran dari `ARC-008`).

## Hasil
- Tujuan: Mode sistem `standalone` vs `saas` dan manajemen kuota user aktif (`userQuota` / `quotaInfo`) di BE & FE.
- Perubahan:
  - `hr-backend` (`0.9.0`): `env.ts`, `.env.example`, `auth.seed.ts`, `permission.sync.ts`, `auth-guard.ts`, `rbac.helper.ts`, `request-context.ts`, `user.model.ts`, `user-dto.helper.ts`, `user.schema.ts`, `user.service.ts`, `role.service.ts`.
  - `hr-frontend` (`0.2.0`): `auth.schema.ts`, `users.schema.ts`, `rbac.ts`, `i18n/{types,id,en}.ts`, `QuotaMeter.tsx`, `UsersPage.tsx`, `UserFormModal.tsx`, `UserDetailPage.tsx`, `ProfilePage.tsx`.
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Build/Lint: `hr-backend` `npm.cmd run build` → sukses (exit 0); `hr-frontend` `npm.cmd run typecheck && npm.cmd run build` → sukses (exit 0, `dist/assets/index-59YUPulp.js` 641.43 kB).
- Dokumen diperbarui: `api-spec.md`, `CHANGELOG.md`, `.agent/context/src-users-roles.md`, `package.json`.
- Handoff: Ditutup oleh Software Engineer: unit test & QC dilewati sesuai `.agent/memory/project.md`.
