# SE-008: Implementasi Revisi Shell Hijau, Navbar Avatar Dropdown, Mobile RBAC, & Lazy Fetch User List

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Severity | - |
| Induk | DES-006 |
| Dari | Designer (DES-006) |
| Dibuat | 2026-12-03 |
| Update | 2026-12-03 12:23 |

## Tugas
Mengimplementasikan 6 poin revisi sesuai `UI-006`:
1. `UsersPage`: tidak memanggil `listRolesApi` & `listPermissionsApi` saat load daftar user (lazy fetch hanya saat modal dibuka).
2. `Topbar` & `LanguageSwitcher`: perbaiki layout mobile agar tidak berantakan.
3. `RoleMatrixPanel` & `UserPermissionModal`: perbaiki tata letak checkbox hak akses di layar kecil/mobile (`grid-cols-2`).
4. `BrandLogo`: beri kontras latar terang pada mode `on-primary` agar logo terlihat di Sidebar hijau.
5. `Topbar`: ganti kontrol akun menjadi Avatar Profil lingkaran dengan dropdown menu (Tipe Akun/Role, Profil Saya, Pengaturan, Logout), bahasa tetap di luar.
6. `Sidebar` & `DashboardLayout`: hilangkan "Sesi aktif" di bawah sidebar dan ganti dengan tombol Logout.

## Referensi
- Desain: [UI-006](../../design/UI-006-revisi-shell-navbar-dan-tema-hijau.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-03 | Cakupan revisi | 6 poin revisi langsung dari user | DES-006 |

<!-- Level: standar — revisi UI terarah pada komponen shell & halaman yang sudah ada. -->

## Kriteria Selesai
- [x] Seluruh 6 poin revisi terimplementasi sesuai `UI-006`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` di `hr-frontend` lulus tanpa error.

## Checklist Pengerjaan
- [x] Update `i18n` (`types.ts`, `id.ts`, `en.ts`) untuk label dropdown profil & pengaturan.
- [x] Update `BrandLogo.tsx`, `LanguageSwitcher.tsx`, `DashboardLayout.tsx`, `Sidebar.tsx`, dan `Topbar.tsx`.
- [x] Update `RoleMatrixPanel.tsx` dan `UserPermissionModal.tsx` untuk checklist responsif mobile.
- [x] Update `UsersPage.tsx` agar tidak hit API role & permission saat memuat daftar user.
- [x] Jalankan `typecheck` & `build`, update `CHANGELOG.md`, dan tutup `SE-008`.

## Log Progres
- 2026-12-03 12:25 — Seluruh 6 poin revisi selesai; `typecheck` & `build` lulus. `SE-008` ditutup `done` (unit test & QC dilewati sesuai `project.md`).
- 2026-12-03 12:23 — Tiket `SE-008` dibuat & langsung dikerjakan (`in-progress`).

## Hasil
- Ringkasan: 6 poin revisi UI & lazy-fetch pada `UsersPage`, `Topbar`, `Sidebar`, `BrandLogo`, `RoleMatrixPanel`, dan `UserPermissionModal` selesai.
- Artefak: `src/components/*`, `src/features/roles/RoleMatrixPanel.tsx`, `src/features/users/UserPermissionModal.tsx`, `src/pages/UsersPage.tsx`, `src/config/i18n/*`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → 0 error
- Handoff: Ditutup oleh Software Engineer: rantai berakhir di SE dan unit test/QC dilewati sesuai `.agent/memory/project.md`.
