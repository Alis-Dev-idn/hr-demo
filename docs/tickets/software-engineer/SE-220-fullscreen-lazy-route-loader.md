# SE-220: Loading Layar Penuh (FullscreenPageLoader) Saat Memuat Lazy Route

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P2 |
| Induk | SE-219 |
| Dari | User (langsung) |
| Dibuat | 2026-12-18 |
| Update | 2026-12-18 16:29 |

## Tugas
Mengubah `PageFallback` pada `<Suspense>` di `src/main/App.tsx` (`hr-demo`) menjadi overlay loading layar penuh (`fixed inset-0 z-50`, `bg-surface/95 backdrop-blur-xs`, `Spinner` `lg`, teks loading i18n, dan progress bar animasi halus) selaras dengan `SE-222` di `hr-frontend`.

## Referensi
- Tiket terkait: [SE-219](SE-219-code-splitting-lazy-routes-vendor-chunks.md)
- File terdampak: `src/main/App.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-18 | Tampilan loading lazy route | User meminta loading layar penuh saat lazy route sedang dimuat. | user |

<!-- Level: mini — pembaruan fallback Suspense di App.tsx (hr-demo). -->

## Kriteria Selesai
- [x] Fallback `<Suspense>` menampilkan loading layar penuh (`fixed inset-0 z-50`) dengan `Spinner`, teks loading i18n, dan indikator progres animasi halus.
- [x] `npx.cmd tsc --noEmit` (0 error pada `App.tsx`) dan `npx.cmd vite build` lulus di `hr-demo`.

## Checklist Pengerjaan
- [x] Update `PageFallback` menjadi `FullscreenPageLoader` di `hr-demo/src/main/App.tsx`
- [x] Verifikasi `tsc` & `vite build`, update `CHANGELOG.md`, tutup tiket, dan commit

## Log Progres
- 2026-12-18 16:29 — Selesai di `hr-demo`. `tsc --noEmit` 0 error pada `App.tsx`; `vite build` lulus (`1.88s`). Tiket ditutup `done`.
- 2026-12-18 16:28 — Level: mini — Kelas perubahan: `fe`. Tiket dibuat `in-progress`.

## Hasil
- Tujuan: Menampilkan loading layar penuh saat lazy route sedang dimuat di `hr-demo`.
- Kelas perubahan: `fe`
- Perubahan: `src/main/App.tsx` (`FullscreenPageLoader` sebagai fallback `<Suspense>`).
- Kontrak/Data: n/a
- Verifikasi: `npx.cmd tsc --noEmit` (0 error pada `App.tsx`), `npx.cmd vite build` lulus (`built in 1.88s`).
- Test: n/a — unit test & QC dilewati sesuai instruksi `project.md`.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah · tiket & index ✔
- Handoff: Ditutup oleh Software Engineer sesuai instruksi `project.md` (QC & unit test dilewati).
