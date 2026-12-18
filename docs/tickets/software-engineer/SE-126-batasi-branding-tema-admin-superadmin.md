# SE-126: Batasi Menu & Route Branding & Tema Hanya untuk Admin / SuperAdmin

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | security |
| Prioritas | P1 |
| Induk | SE-125 |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 13:56 |

## Tugas
Batasi akses menu dan halaman `Branding & Tema` (`/settings/branding`) di `Sidebar.tsx` dan `BrandingSettingsPage.tsx` hanya untuk Admin / SuperAdmin (menggunakan helper bersama `isAdminOrSuperAdmin` di `src/lib/rbac.ts`).

## Referensi
- Kode terkait: `src/lib/rbac.ts`, `src/components/organisms/Sidebar.tsx`, `src/components/organisms/Topbar.tsx`, `src/pages/BrandingSettingsPage.tsx`
- Tiket terkait: [SE-125](SE-125-topbar-profile-menu-detail-dan-branding-admin.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | dikonfirmasi langsung oleh user | Tambah `isAdminOrSuperAdmin` di `rbac.ts`, pakai di `Sidebar.tsx` & `Topbar.tsx`, dan redirect ke `/dashboard` di `BrandingSettingsPage.tsx` bila bukan Admin/SuperAdmin | user |

<!-- Level: mini — Pembatasan visibilitas Sidebar dan guard halaman Branding & Tema. -->

## Kriteria Selesai
- [x] `isAdminOrSuperAdmin` tersedia di `src/lib/rbac.ts` dan dipakai di `Sidebar.tsx` serta `Topbar.tsx`.
- [x] `Sidebar.tsx` hanya menampilkan `Branding & Tema` bila `isAdminOrSuperAdmin(user)` bernilai `true`.
- [x] `BrandingSettingsPage.tsx` mengarahkan ke `/dashboard` bila pengguna bukan Admin / SuperAdmin.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Tambah `isAdminOrSuperAdmin` di `src/lib/rbac.ts`.
- [x] Perbarui `Sidebar.tsx`, `Topbar.tsx`, dan `BrandingSettingsPage.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Update `docs/CHANGELOG.md` dan tutup tiket `SE-126`.

## Log Progres
- 2026-12-12 13:56 — Tiket dibuat (`in-progress`), Level: mini.
- 2026-12-12 13:56 — Selesai implementasi, `typecheck` & `build` lulus, dokumen & changelog diperbarui (`done`).

## Hasil
- Ringkasan: Membatasi menu `Branding & Tema` pada `Sidebar` serta akses langsung route `/settings/branding` (`BrandingSettingsPage`) hanya untuk Admin / SuperAdmin dengan helper bersama `isAdminOrSuperAdmin` di `src/lib/rbac.ts`.
- Artefak: `src/lib/rbac.ts`, `src/components/organisms/Sidebar.tsx`, `src/components/organisms/Topbar.tsx`, `src/pages/BrandingSettingsPage.tsx`, `docs/CHANGELOG.md`
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`, exit code 0) dan `npm.cmd run build` (`vite build`, 3268 modules built in 733ms, exit code 0).
- Handoff: Tidak ada — seluruh perubahan siap digunakan.
