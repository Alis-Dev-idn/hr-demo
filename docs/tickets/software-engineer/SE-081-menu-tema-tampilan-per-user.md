# SE-081: Menu Tema & Tampilan per User (`/appearance`) dengan Override BrandingContext

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | SE-062 |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 14:56 |

## Tugas
1. Menambahkan `AppearancePage.tsx` (`/appearance`) yang dapat diakses oleh semua user yang login (via Sidebar & dropdown profil Topbar) untuk mengatur palet warna pribadi atau reset ke warna default global (`AppBranding`).
2. Memperbarui `BrandingContext` agar menerapkan prioritas: **Warna Pribadi User (`GET /api/users/me/theme`) -> Fallback ke Default Global (`GET /api/settings/branding`)**, dan otomatis kembali ke default saat logout.

## Kriteria Selesai
- [x] `AppearancePage.tsx` (`/appearance`) tersedia untuk semua user terautentikasi.
- [x] `BrandingContext` memuat & menerapkan override warna user saat login dan reset saat logout.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Tambah API `getMyThemeApi`, `updateMyThemeApi`, `resetMyThemeApi` di `users.api.ts`.
- [x] Update `BrandingContext` untuk sinkronisasi tema user vs global default.
- [x] Buat `AppearancePage.tsx`, update i18n, `Sidebar.tsx`, `Topbar.tsx`, dan `App.tsx`.
- [x] Verifikasi `typecheck` & `build` lalu tutup tiket.

## Log Progres
- 2026-12-10 14:53 — Tiket dibuat (`in-progress`).
- 2026-12-10 14:56 — Integrasi `BrandingContext`, `Sidebar.tsx`, `Topbar.tsx`, `App.tsx`, dan `AppearancePage.tsx` selesai; `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Tiket ditutup (`done`).

## Hasil
- Ringkasan: Menu **Tema & Tampilan** (`/appearance`) kini tersedia untuk semua user (Admin maupun Pegawai) untuk memilih preset atau mengatur warna tema pribadi dengan fallback ke branding default global.
- Artefak: `src/pages/AppearancePage.tsx`, `src/features/settings/branding.context.tsx`, `src/features/users/users.api.ts`, `src/config/i18n/{types,id,en}.ts`, `src/components/organisms/{Sidebar,Topbar}.tsx`, `src/App.tsx`
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) exit 0 (0 error).
- Handoff: Selesai — siap diuji langsung di aplikasi oleh user.
