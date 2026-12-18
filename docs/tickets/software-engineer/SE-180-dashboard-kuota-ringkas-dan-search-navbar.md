# SE-180: Bersihkan Teks Kuota Dashboard & Ganti Ubah Bahasa Navbar dengan Global Menu Search

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 07:35 |

## Tugas
1. Pada Dashboard (`DashboardPage.tsx` & `QuotaMeter.tsx`), menghilangkan teks keterangan (hint) pada kartu kuota user aktif & kuota pegawai aktif serta menghilangkan label `Tanpa batas`.
2. Pada Navbar (`Topbar.tsx`), menghilangkan komponen ubah bahasa (`LanguageSwitcher`) dan menggantinya dengan kolom pencarian global (`GlobalMenuSearch`) lengkap dengan ikon search untuk mencari di seluruh menu yang aktif/dapat diakses oleh user.

## Referensi
- Kode terkait: `src/main/pages/dashboard/DashboardPage.tsx`, `src/main/components/molecules/QuotaMeter.tsx`, `src/main/components/organisms/Topbar.tsx`, `src/main/components/organisms/Sidebar.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Tidak ada | Instruksi eksplisit pada Dashboard & Navbar sudah jelas. | user |

<!-- Level: standar — menambah komponen GlobalMenuSearch + helper active-menus serta memperbarui Dashboard & Topbar -->

## Kriteria Selesai
- [x] Kartu `Kuota User Aktif` & `Kuota Pegawai Aktif` di `DashboardPage.tsx` tidak lagi menampilkan teks keterangan (`hint`) maupun teks `Tanpa batas`.
- [x] `Topbar.tsx` tidak lagi menampilkan `LanguageSwitcher`, digantikan oleh `GlobalMenuSearch` dengan ikon `Search` yang mencari menu aktif sesuai hak akses & feature flag user dan menavigasi saat dipilih.
- [x] `vite build` lulus tanpa error dan `tsc --noEmit` bebas error pada seluruh file yang disentuh.

## Checklist Pengerjaan
- [x] Perbarui `QuotaMeter.tsx` & `DashboardPage.tsx` (sembunyikan hint & label `Tanpa batas` pada dashboard)
- [x] Buat `src/main/lib/active-menus.ts` & `src/main/components/molecules/GlobalMenuSearch.tsx`
- [x] Perbarui `src/main/components/molecules/index.ts` & `src/main/components/organisms/Topbar.tsx`
- [x] Verifikasi `vite build` & `tsc --noEmit` pada file yang disentuh
- [x] Update `docs/CHANGELOG.md`, `docs/route-map.md` check, tutup `SE-180`, & commit

## Log Progres
- 2026-12-16 07:35 — Implementasi pembersihan teks kuota Dashboard & GlobalMenuSearch di Navbar selesai; `vite build` lulus; tiket ditutup `done`.
- 2026-12-16 07:30 — Level: standar — tiket dibuat `in-progress`.

## Hasil
- Tujuan: Menghilangkan teks keterangan & label `Tanpa batas` pada kuota Dashboard dan mengganti ubah bahasa Navbar dengan pencarian menu aktif global.
- Kelas perubahan: fe
- Perubahan: `QuotaMeter.tsx`, `DashboardPage.tsx`, `active-menus.ts`, `GlobalMenuSearch.tsx`, `molecules/index.ts`, `Topbar.tsx`
- Verifikasi: `.\node_modules\.bin\vite.cmd build` → lulus (622ms); 0 error TypeScript pada file yang disentuh
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `docs/route-map.md`: dicek, tidak berubah
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md`.
