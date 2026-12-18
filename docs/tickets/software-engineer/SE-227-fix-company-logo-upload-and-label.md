# SE-227: Fix Schema Upload Logo Perusahaan Demo & Ubah Label "Logo Perusahaan"

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P0 |
| Severity | high |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-18 |
| Update | 2026-12-18 17:13 |

## Tugas
1. Memperbaiki handler `/settings/company/logos` di `src/main/demo/handlers/settings.demo.ts` agar item logo memiliki `_id`, `fileName`, `mimeType`, `sizeBytes`, `url`, `label`, `isPrimary`, dan `uploadedAt` sesuai `companyLogoItemSchema`.
2. Mengubah label `"Logo & Ikon Perusahaan"` → `"Logo Perusahaan"` di `src/main/features/settings/CompanyLogoGallery.tsx`.

## Referensi
- File terdampak: `src/main/demo/handlers/settings.demo.ts`, `src/main/features/settings/CompanyLogoGallery.tsx`
- Kontrak tipe: `src/main/features/settings/settings.schema.ts`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-18 | Error upload logo perusahaan & hilangkan `& Ikon` | Akar masalah: `settings.demo.ts` tidak menyertakan `_id`, `fileName`, `mimeType`, `sizeBytes` pada logo. | riset kode |

<!-- Level: mini — perbaikan schema logo perusahaan di settings.demo.ts + rename label. -->

## Kriteria Selesai
- [x] Upload, ubah label/primary, dan hapus logo perusahaan di `hr-demo` lolos validasi `companyProfileSchema`.
- [x] Judul pada `CompanyLogoGallery.tsx` berubah menjadi `"Logo Perusahaan"`.
- [x] `npx.cmd tsc --noEmit` (0 error pada file diubah) dan `npx.cmd vite build` lulus.

## Checklist Pengerjaan
- [x] Perbaiki `buildCompanyProfile`, `POST/PATCH/DELETE /settings/company/logos` di `settings.demo.ts`
- [x] Ubah `"Logo & Ikon Perusahaan"` → `"Logo Perusahaan"` di `CompanyLogoGallery.tsx`
- [x] Verifikasi `tsc` & `vite build`, update `CHANGELOG.md`, tutup tiket, dan commit

## Log Progres
- 2026-12-18 17:13 — Selesai. `tsc` 0 error pada file diubah; `vite build` lulus (`539ms`). Tiket ditutup `done`.
- 2026-12-18 17:12 — Level: mini — Kelas perubahan: `fe`. Tiket dibuat `in-progress`.

## Hasil
- Tujuan: Fix error validasi Zod saat upload logo perusahaan di demo & rename label menjadi `"Logo Perusahaan"`.
- Kelas perubahan: `fe`
- Perubahan: `src/main/demo/handlers/settings.demo.ts`, `src/main/features/settings/CompanyLogoGallery.tsx`.
- Kontrak/Data: n/a (menyelaraskan response demo ke `companyLogoItemSchema`)
- Verifikasi: `npx.cmd tsc --noEmit` (0 error pada `CompanyLogoGallery.tsx` & `settings.demo.ts`), `npx.cmd vite build` lulus (`built in 539ms`).
- Test: n/a — unit test & QC dilewati sesuai instruksi `project.md`.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah · tiket & index ✔
- Handoff: Ditutup oleh Software Engineer sesuai instruksi `project.md` (QC & unit test dilewati).
