# SE-083: Konsolidasi Menu Branding & Tema (`/settings/branding`), Pindah Preset Cepat, & Custom Color Picker

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-082 |
| Dari | User (langsung) |
| Dibuat | 2026-12-10 |
| Update | 2026-12-10 15:07 |

## Tugas
1. Menghapus duplikasi menu **Tema & Tampilan** (`/appearance`) dan memusatkan seluruh pengaturan brand & tema pada satu menu **Branding & Tema** (`/settings/branding`) yang dapat diakses oleh semua user (SuperAdmin/Admin Standalone memiliki tab Global Default & Pribadi; user lain langsung mengatur Brand & Tema Pribadi).
2. Memindahkan **Preset Cepat** ke `BrandingSettingsPage.tsx`.
3. Membuat komponen `ColorPickerField` kustom (popover swatch palet + trigger spectrum tersembunyi + input hex) agar selaras dengan desain sistem menggantikan `<input type="color">` bawaan browser.

## Kriteria Selesai
- [x] Menu `/appearance` dihapus dari Sidebar & Topbar; route `/appearance` diarahkan ke `/settings/branding`.
- [x] `BrandingSettingsPage.tsx` memuat Preset Cepat dan `ColorPickerField` kustom.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error.

## Checklist Pengerjaan
- [x] Buat `ColorPickerField.tsx` dan export di `components/molecules/index.ts`.
- [x] Perbarui `BrandingSettingsPage.tsx` (mode Global vs Pribadi, Preset Cepat, `ColorPickerField`).
- [x] Perbarui `Sidebar.tsx`, `Topbar.tsx`, `App.tsx`, dan hapus `AppearancePage.tsx`.
- [x] Verifikasi `typecheck` & `build` lalu tutup tiket.

## Log Progres
- 2026-12-10 15:06 — Tiket dibuat (`in-progress`) dari revisi langsung user.
- 2026-12-10 15:07 — Konsolidasi menu ke `/settings/branding`, penambahan Preset Cepat, & `ColorPickerField` kustom selesai; `typecheck` & `build` lulus 0 error. Tiket ditutup (`done`).

## Hasil
- Ringkasan: Menu ganda `/appearance` dihapus dan seluruh pengaturan brand, logo, preset cepat, serta palet warna disatukan ke `/settings/branding` dengan komponen `ColorPickerField` kustom yang selaras dengan desain sistem.
- Artefak: `src/components/molecules/ColorPickerField.tsx`, `src/components/molecules/index.ts`, `src/pages/BrandingSettingsPage.tsx`, `src/components/organisms/{Sidebar,Topbar}.tsx`, `src/App.tsx` (dan menghapus `src/pages/AppearancePage.tsx`)
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` exit 0 (0 error).
- Handoff: Selesai.
