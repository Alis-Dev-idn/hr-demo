# SE-221: Fix Lazy Loader Tidak Muncul Saat Navigasi Sidebar (`Suspense key={pathname}`)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Induk | SE-220 |
| Dari | User (langsung) |
| Dibuat | 2026-12-18 |
| Update | 2026-12-18 16:38 |

## Tugas
Memperbaiki gejala layar terlihat diam (*freeze*) saat klik menu di Sidebar menuju halaman lazy di `hr-demo` (selaras dengan `SE-223` di `hr-frontend`) dengan menambahkan `key={pathname}` pada `<Suspense>` di `RootLayout` dan menyatukan `FullscreenPageLoader` di `RouteGuards.tsx`.

## Referensi
- Tiket terkait: [SE-220](SE-220-fullscreen-lazy-route-loader.md)
- File terdampak: `src/main/App.tsx`, `src/main/components/templates/RouteGuards.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-18 | Gejala klik sidebar content load di belakang layar | Solusi: `<Suspense key={pathname} fallback={<FullscreenPageLoader />}>`. | riset kode |

<!-- Level: mini — perbaikan bug transisi Suspense di App.tsx & penyatuan loader di RouteGuards.tsx. -->

## Kriteria Selesai
- [x] Saat klik menu di Sidebar menuju chunk yang belum dimuat, `FullscreenPageLoader` langsung tampil seketika.
- [x] `FullscreenPageLoader` dipakai bersama di `App.tsx` dan `RouteGuards.tsx` tanpa duplikasi.
- [x] `npx.cmd tsc --noEmit` (0 error pada file diubah) dan `npx.cmd vite build` lulus di `hr-demo`.

## Checklist Pengerjaan
- [x] Ekspor `FullscreenPageLoader` dari `RouteGuards.tsx` di `hr-demo`
- [x] Update `RootLayout` di `App.tsx` (`hr-demo`) dengan `<Suspense key={pathname} fallback={<FullscreenPageLoader />}>`
- [x] Verifikasi `tsc` & `vite build`, update `CHANGELOG.md`, tutup tiket, dan commit

## Log Progres
- 2026-12-18 16:38 — Selesai di `hr-demo`. `tsc --noEmit` 0 error pada file diubah; `vite build` lulus (`712ms`). Tiket ditutup `done`.
- 2026-12-18 16:37 — Level: mini — Kelas perubahan: `fe`. Tiket dibuat `in-progress`.

## Hasil
- Tujuan: Memastikan `FullscreenPageLoader` langsung muncul saat navigasi Sidebar menuju lazy route di `hr-demo`.
- Kelas perubahan: `fe`
- Perubahan: `RouteGuards.tsx` (ekspor `FullscreenPageLoader`), `App.tsx` (`<Suspense key={pathname} fallback={<FullscreenPageLoader />}>`).
- Kontrak/Data: n/a
- Verifikasi: `npx.cmd tsc --noEmit` (0 error pada file diubah), `npx.cmd vite build` lulus (`built in 712ms`).
- Test: n/a — unit test & QC dilewati sesuai instruksi `project.md`.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah · tiket & index ✔
- Handoff: Ditutup oleh Software Engineer sesuai instruksi `project.md` (QC & unit test dilewati).
