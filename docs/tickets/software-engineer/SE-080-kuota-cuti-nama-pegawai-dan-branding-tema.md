# SE-080: Fix Label Pegawai Kuota Cuti & Halaman Pengaturan Branding/Tema Aplikasi

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | SE-061 |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 14:47 |

## Tugas
1. Memperbaiki `loadUserSelectOptions` di `async-options.ts` (hindari `(undefined)`) dan mengubah input pemilih di `LeaveQuotaPage.tsx` agar menampilkan **nama pegawai saja** (dari daftar pegawai yang memiliki akun user).
2. Menambahkan `BrandingContext` + halaman `BrandingSettingsPage.tsx` (`/settings/branding`, `MENU_BRANDING_TEMA = 504`, hanya tampil & dapat diakses oleh **SuperAdmin** di mode `saas` dan **Admin** di mode `standalone`) untuk mengatur Logo Aplikasi, Nama Aplikasi (termasuk `document.title` web), dan Warna Tema (Primary, Primary Hover, Secondary, Tertiary, Surface) yang langsung mengubah tema seluruh aplikasi secara real-time.

## Kriteria Selesai
- [x] `LeaveQuotaPage.tsx` menampilkan nama pegawai saja (tanpa `username (undefined)`).
- [x] `BrandingContext` menerapkan logo, nama aplikasi, `document.title`, dan CSS variables warna tema di seluruh aplikasi (termasuk Login & Dashboard).
- [x] `BrandingSettingsPage.tsx` hanya dapat diakses oleh SuperAdmin (`saas`) atau Admin (`standalone`).
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Perbaiki `async-options.ts` & `LeaveQuotaPage.tsx`.
- [x] Tambah `MENU_BRANDING_TEMA = 504`, `BrandingContext`, update `BrandLogo.tsx`, `App.tsx`, `Sidebar.tsx`, `Topbar.tsx`, i18n, dan buat `BrandingSettingsPage.tsx`.
- [x] Verifikasi `typecheck` & `build` lalu tutup tiket.

## Log Progres
- 2026-12-10 14:49 — Fix `loadEmployeeUserSelectOptions` pada `LeaveQuotaPage.tsx` dan implementasi `BrandingContext` + `BrandingSettingsPage.tsx` selesai. `typecheck` & `build` lulus 0 error. `SE-080` ditutup `done`.

## Hasil
- Ringkasan: Input pengguna di Kuota Cuti kini menampilkan nama pegawai saja, dan pengaturan Branding & Tema Aplikasi (`504`) telah aktif secara global termasuk `document.title` dan palet warna CSS.
- Artefak: `src/lib/async-options.ts`, `src/pages/LeaveQuotaPage.tsx`, `src/features/settings/branding.context.tsx`, `src/components/atoms/BrandLogo.tsx`, `src/pages/BrandingSettingsPage.tsx`, `src/App.tsx`, `src/components/organisms/Sidebar.tsx`, `src/components/organisms/Topbar.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → lulus 0 error.
- Handoff: Ditutup oleh Software Engineer (`project.md`: QC dilewati).
