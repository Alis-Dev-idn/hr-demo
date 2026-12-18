# SE-084: Favicon, Apple-Touch-Icon Dinamis & Link Manifest PWA

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | SE-083 |
| Dari | User (langsung) |
| Dibuat | 2026-12-11 |
| Update | 2026-12-11 08:11 |

## Tugas
Perbarui `applyBrandingToDom` pada `BrandingContext` agar `<link rel="icon">` dan `<link rel="apple-touch-icon">` mengikuti `branding.logoUrl` yang diinput (fallback ke `/logo.png`), serta tambahkan `<link rel="manifest" href="/api/settings/manifest.webmanifest" />` pada `index.html`.

## Referensi
- Tiket terkait: [SE-083](SE-083-konsolidasi-branding-tema-dan-custom-color-picker.md)
- Backend terkait: `hr-backend` `SE-064`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-11 | Terapkan icon dinamis + manifest Opsi A | Oke terapkan, pakai Opsi A | User |

<!-- Level: mini — perubahan kecil & terisolasi pada index.html dan BrandingContext -->

## Kriteria Selesai
- [x] `<link rel="icon">` dan `<link rel="apple-touch-icon">` diperbarui otomatis oleh `applyBrandingToDom` sesuai `branding.logoUrl` (fallback `/logo.png`).
- [x] `<link rel="manifest" href="/api/settings/manifest.webmanifest" />` terpasang di `index.html`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus dengan 0 error.

## Checklist Pengerjaan
- [x] Tambahkan `<link rel="manifest" href="/api/settings/manifest.webmanifest" />` di `index.html`.
- [x] Perbarui `applyBrandingToDom` di `src/features/settings/branding.context.tsx` untuk menyinkronkan `link[rel~="icon"]` dan `link[rel="apple-touch-icon"]`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.

## Log Progres
- 2026-12-11 08:11 — Implementasi link manifest di `index.html` dan sinkronisasi favicon/apple-touch-icon di `branding.context.tsx`. `npm.cmd run typecheck` & `npm.cmd run build` lulus. Ditutup sesuai `project.md`.
- 2026-12-11 08:10 — Tiket dibuat dari instruksi langsung user. Level: `mini`. Status `in-progress`.

## Hasil
- Ringkasan: Favicon, apple-touch-icon dinamis, dan link manifest PWA berhasil diterapkan.
- Artefak: `index.html`, `src/features/settings/branding.context.tsx`.
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → 0 error.
- Handoff: tidak ada — ditutup oleh Software Engineer: build & typecheck hijau, QC dilewati sesuai `project.md`.
