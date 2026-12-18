# SE-222: Revisi Lazy Loader di Bagian Content Saja (Full Page Hanya Saat Load Awal)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-221 |
| Dari | User (langsung) |
| Dibuat | 2026-12-18 |
| Update | 2026-12-18 16:40 |

## Tugas
Merevisi tampilan loading lazy route di `hr-demo` (selaras dengan `SE-224` di `hr-frontend`): full page hanya saat load awal (`isInitializing` / guest route), sedangkan saat navigasi di dalam aplikasi (`ProtectedRoute`), Sidebar & Topbar tetap tampil dan hanya bagian content (`<main>`) yang menampilkan `ContentPageLoader`.

## Referensi
- Tiket terkait: [SE-221](SE-221-fix-suspense-transition-freeze.md)
- File terdampak: `src/main/components/templates/RouteGuards.tsx`, `src/main/App.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-18 | Scope loading saat pindah halaman | User meminta full page hanya saat load awal; saat navigasi dari sidebar, loading hanya pada bagian content saja. | user |

<!-- Level: mini — pemindahan Suspense boundary per route ke ProtectedRoute dengan fallback di area content DashboardLayout. -->

## Kriteria Selesai
- [x] Saat load awal (`isInitializing` atau `/login`), tampil `FullscreenPageLoader` (full page).
- [x] Saat navigasi antar menu di Sidebar, Sidebar & Topbar tetap tampil dan hanya area `<main>` yang menampilkan `ContentPageLoader`.
- [x] `npx.cmd tsc --noEmit` (0 error pada file diubah) dan `npx.cmd vite build` lulus di `hr-demo`.

## Checklist Pengerjaan
- [x] Update `RouteGuards.tsx` (`ContentPageLoader`, `AuthenticatedContentLoader`, dan `<Suspense key={pathname}>` di `ProtectedRoute`) di `hr-demo`
- [x] Update `RootLayout` di `App.tsx` (`hr-demo`)
- [x] Verifikasi `tsc` & `vite build`, update `CHANGELOG.md`, tutup tiket, dan commit

## Log Progres
- 2026-12-18 16:40 — Selesai di `hr-demo`. `tsc --noEmit` 0 error pada file diubah; `vite build` lulus (`490ms`). Tiket ditutup `done`.
- 2026-12-18 16:39 — Level: mini — Kelas perubahan: `fe`. Tiket dibuat `in-progress`.

## Hasil
- Tujuan: Memisahkan full-page loader (load awal / guest) dan content-only loader (navigasi Sidebar dalam `DashboardLayout`) di `hr-demo`.
- Kelas perubahan: `fe`
- Perubahan: `RouteGuards.tsx` (`LoaderBody`, `AuthenticatedContentLoader`, `<Suspense key={pathname}>` di `ProtectedRoute`), `App.tsx` (hapus `key={pathname}` di `RootLayout`).
- Kontrak/Data: n/a
- Verifikasi: `npx.cmd tsc --noEmit` (0 error pada file diubah), `npx.cmd vite build` lulus (`built in 490ms`).
- Test: n/a — unit test & QC dilewati sesuai instruksi `project.md`.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah · tiket & index ✔
- Handoff: Ditutup oleh Software Engineer sesuai instruksi `project.md` (QC & unit test dilewati).
