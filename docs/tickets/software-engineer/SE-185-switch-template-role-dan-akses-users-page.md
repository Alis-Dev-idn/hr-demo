# [SE-185] Switch Template Global pada Role & Aksi Cepat Custom Akses di UsersPage

- **Status:** `done`
- **Role:** Software Engineer
- **Dibuat:** 2026-12-16
- **Scope:** `hr-frontend` (`roles.api.ts`, `RoleFormModal.tsx`, `RoleMatrixPanel.tsx`, `UsersPage.tsx`)

## Ringkasan Tugas
1. Menambahkan parameter `isTemplate?: boolean` pada `createRoleApi` dan `updateRoleApi`.
2. Menambahkan switch **"Jadikan Template Global"** (`isTemplate`, default `false`) pada `RoleFormModal` dan `RoleMatrixPanel` khusus untuk `isActualSuperAdmin(user) && !isStandaloneMode(user)`.
3. Menambahkan tombol aksi cepat (`KeyRound`) di tabel & kartu mobile `UsersPage` untuk membuka `UserPermissionModal` (custom permission per user).
