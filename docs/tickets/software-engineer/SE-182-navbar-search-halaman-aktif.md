# SE-182: Hapus Dropdown List Menu Aktif di Navbar Search & Sinkronkan ke Halaman Aktif

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-180 |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 08:10 |

## Tugas
Menghapus dropdown daftar menu aktif pada komponen search di Navbar (`GlobalMenuSearch`), dan menghubungkan input search di Navbar ke `SearchInput` halaman/menu yang sedang aktif via `NavbarSearchProvider` di `DashboardLayout`.

## Referensi
- Tiket terkait: [SE-180](SE-180-dashboard-kuota-ringkas-dan-search-navbar.md)
- Kode terkait: `src/main/components/molecules/GlobalMenuSearch.tsx`, `src/main/components/molecules/SearchInput.tsx`, `src/main/components/templates/DashboardLayout.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Perilaku search di Navbar | Tidak perlu dropdown list menu aktif; search langsung memfilter data pada menu/halaman tempat user sedang berada. | user |

<!-- Level: standar — menambah NavbarSearchContext & menyambungkan ke SearchInput global -->

## Kriteria Selesai
- [x] `GlobalMenuSearch.tsx` tidak lagi menampilkan dropdown daftar menu aktif.
- [x] Mengetik/menghapus di search Navbar langsung menyinkronkan pencarian pada halaman/menu yang sedang aktif (`SearchInput`).
- [x] `active-menus.ts` yang tidak terpakai dihapus.
- [x] `vite build` lulus tanpa error dan `tsc --noEmit` bebas error pada seluruh file yang disentuh.

## Checklist Pengerjaan
- [x] Buat `src/main/lib/navbar-search.tsx` (`NavbarSearchProvider` & `useNavbarSearch`)
- [x] Pasang `NavbarSearchProvider` di `DashboardLayout.tsx`
- [x] Perbarui `GlobalMenuSearch.tsx` (hapus dropdown list menu & hubungkan ke `useNavbarSearch`)
- [x] Perbarui `SearchInput.tsx` agar menyinkronkan input dari Navbar search
- [x] Hapus `src/main/lib/active-menus.ts`
- [x] Verifikasi `vite build` & `tsc --noEmit`, update `CHANGELOG.md`, tutup `SE-182`, & commit

## Log Progres
- 2026-12-16 08:10 — Dropdown list menu aktif dihapus dari `GlobalMenuSearch`, search Navbar dihubungkan ke `SearchInput` halaman aktif via `NavbarSearchProvider`, `active-menus.ts` dihapus, `vite build` lulus, tiket ditutup `done`.
- 2026-12-16 08:05 — Level: standar — tiket dibuat `in-progress`.

## Hasil
- Tujuan: Menghapus dropdown list menu aktif pada search Navbar dan menghubungkannya untuk mencari pada menu/halaman yang sedang aktif.
- Kelas perubahan: fe
- Perubahan: `navbar-search.tsx`, `DashboardLayout.tsx`, `GlobalMenuSearch.tsx`, `SearchInput.tsx`, serta penghapusan `active-menus.ts`
- Verifikasi: `.\node_modules\.bin\vite.cmd build` → lulus (742ms); 0 error TypeScript pada seluruh file yang disentuh
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `docs/route-map.md`: dicek, tidak berubah
- Handoff: Ditutup oleh Software Engineer: tahap QC dilewati sesuai `.agent/memory/project.md`.
