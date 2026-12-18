# SE-082: Revisi Halaman Tema & Tampilan untuk Custom Brand Name & Logo per User

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | requirement-change |
| Prioritas | P1 |
| Induk | SE-081 |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 15:02 |

## Tugas
1. Memperluas `UserThemePreferencesDto` & `users.api.ts` dengan `appName`, `logoUrl`, serta `uploadMyThemeLogoApi`.
2. Memperbarui `BrandingContext` agar `branding.appName` dan `branding.logoUrl` juga mengambil override dari `userTheme` (fallback ke `globalBranding`), dan `document.title` ikut tersinkronisasi dengan `branding.appName`.
3. Memperbarui `AppearancePage.tsx` agar user dapat mengubah nama brand, mengunggah icon/logo brand pribadi, dan melihat live preview-nya; serta memastikan `BrandingSettingsPage.tsx` membaca/menyimpan `globalBranding`.

## Kriteria Selesai
- [x] User dapat mengubah nama brand, logo/icon brand, dan warna pada `/appearance`.
- [x] Header Sidebar, halaman Login (saat logout kembali ke global), dan `<title>` web mencerminkan brand aktif user.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Update `users.api.ts`, `branding.context.tsx`, `AppearancePage.tsx`, `BrandingSettingsPage.tsx`, `BrandLogo.tsx`.
- [x] Verifikasi `typecheck` & `build` lalu tutup tiket.

## Log Progres
- 2026-12-10 15:00 — Tiket dibuat (`in-progress`) dari revisi langsung user.
- 2026-12-10 15:02 — Implementasi selesai dan lolos `typecheck` + `build` (`0` error). Tiket ditutup (`done`).

## Hasil
- Ringkasan: Halaman `/appearance` kini mendukung kustomisasi nama brand dan upload icon/logo brand pribadi per user dengan fallback otomatis ke branding global, serta pemisahan `globalBranding` di `BrandingSettingsPage.tsx`.
- Artefak: `src/features/users/users.api.ts`, `src/features/settings/branding.context.tsx`, `src/components/atoms/BrandLogo.tsx`, `src/pages/AppearancePage.tsx`, `src/pages/BrandingSettingsPage.tsx`
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` exit 0 (0 error).
- Handoff: Selesai.
