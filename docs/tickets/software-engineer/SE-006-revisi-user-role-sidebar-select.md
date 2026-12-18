# SE-006: Revisi UI & Kontrak Data User, Role Matrix, Modal Portal, React-Select, & Sidebar

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Severity | medium |
| Induk | DES-004 |
| Dari | User (langsung) |
| Dibuat | 2026-12-03 |
| Update | 2026-12-03 11:37 |

## Tugas
Menindaklanjuti 5 poin revisi user pada hasil `SE-005`:
1. Perbaiki error validasi Zod `idRole` pada `GET /api/users` (`userRoleRefSchema` vs shape aktual `ResolvedRoleRef` di `hr-backend`).
2. Pada Role & Matriks Permission (`RoleMatrixPanel`), hanya buka 1 blok menu secara default dan tutup sisanya.
3. Perbaiki `Modal` agar menggunakan React Portal (`document.body`) sehingga tidak terkurung oleh `transform` pada `.animate-card-enter` (seperti di `PermissionMasterTab`).
4. Ganti atom `Select` menggunakan library `react-select` dengan styling konsisten token UpaJiwa.
5. Perbaiki `Sidebar` desktop agar `sticky top-0 h-screen` dan tidak ikut scroll bersama konten utama.

## Referensi
- Tiket asal: [SE-005](SE-005-implementasi-user-role-profile.md)
- Backend helper: `../hr-backend/src/helper/role-lookup.helper.ts`

## Keputusan & Klarifikasi
tidak ada — seluruh poin revisi sudah spesifik dari user.

<!-- Level: standar — perbaikan bug & peningkatan komponen UI terarah -->

## Kriteria Selesai
- [x] `userRoleRefSchema` di `users.schema.ts` cocok dengan respons `GET /api/users` dari `hr-backend`.
- [x] `RoleMatrixPanel` hanya membuka 1 grup blok menu secara default.
- [x] `Modal` dirender via `createPortal(..., document.body)` sehingga tampil penuh di atas seluruh halaman.
- [x] `Select` menggunakan `react-select` versi stable terbaru dengan dukungan tema token project.
- [x] `Sidebar` desktop tidak ikut scroll saat konten halaman panjang (`sticky top-0 h-screen`).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Cek `role-lookup.helper.ts` di `hr-backend` & perbaiki `users.schema.ts` + `UsersPage.tsx` + `UserFormModal.tsx`.
- [x] Perbaiki default `expandedGroups` di `RoleMatrixPanel.tsx`.
- [x] Tambahkan `createPortal` di `Modal.tsx`.
- [x] Install `react-select` versi stable terbaru & refactor `Select.tsx` + pemanggilnya.
- [x] Perbaiki layout `Sidebar.tsx` (`sticky top-0 h-screen`).
- [x] Jalankan `typecheck` & `build`, tutup tiket `SE-006` (`done`), sinkronkan index & `CHANGELOG.md`.

## Log Progres
- 2026-12-03 11:38 — Seluruh 5 poin revisi selesai, `typecheck` & `build` lulus. Tiket ditutup `done` oleh SE (tahap QC & unit test dilewati sesuai `.agent/memory/project.md`).
- 2026-12-03 11:37 — Level: standar — 5 poin revisi terarah dari user. Tiket dibuat `in-progress`.

## Hasil
- Tujuan: Menyelesaikan 5 poin revisi user pada menu User, Role & Matriks, Master Permission, Select, dan Sidebar.
- Perubahan: `users.schema.ts`, `UserFormModal.tsx`, `RoleMatrixPanel.tsx`, `Modal.tsx`, `Select.tsx`, `PermissionFormModal.tsx`, `UsersPage.tsx`, `Sidebar.tsx`, dan dependency `react-select`.
- Test: n/a — unit test & tahap QC dilewati sesuai `.agent/memory/project.md`
- Build/Lint: `npm.cmd run typecheck` → lulus (exit 0); `npm.cmd run build` → lulus (2481 modules, 253ms)
- Dokumen diperbarui: `docs/CHANGELOG.md`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: seluruh 5 poin revisi selesai dan build lulus.
