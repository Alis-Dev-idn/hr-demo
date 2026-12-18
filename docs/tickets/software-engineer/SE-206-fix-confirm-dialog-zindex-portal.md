# SE-206: Fix `ConfirmDialog` Terhalang Popup `Modal` Preview

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-17 |
| Update | 2026-12-17 11:32 |

## Tugas
Memperbaiki bug di mana `ConfirmDialog` (misalnya konfirmasi download PDF saat modal preview slip gaji terbuka) terhalang oleh popup `Modal` karena `Modal` menggunakan `createPortal(..., document.body)` dengan `z-50`, sedangkan `ConfirmDialog` tidak menggunakan portal dan sama-sama memakai `z-50`.

## Referensi
- Komponen: `src/main/components/organisms/ConfirmDialog.tsx`, `src/main/components/organisms/Modal.tsx`

## Keputusan & Klarifikasi
<!-- Level: mini — perbaikan stacking/portal z-index komponen global (15-adaptif-kualitas.md). -->
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-17 | Tidak ada celah — akar masalah terverifikasi langsung di `ConfirmDialog.tsx` dan `Modal.tsx`. | - | kode |

## Kriteria Selesai
- [x] `ConfirmDialog` dirender melalui `createPortal(..., document.body)` dengan `z-[60]` sehingga selalu tampil di atas `Modal` (`z-50`).
- [x] `npx.cmd vite build` lulus dengan 0 error.

## Checklist Pengerjaan
- [x] Tambahkan `createPortal` ke `document.body` dan naikkan `z-50` → `z-[60]` di `ConfirmDialog.tsx`
- [x] Verifikasi `tsc --noEmit` (file terkait) & `vite build`, update `CHANGELOG.md`, commit, & tutup tiket

## Log Progres
- 2026-12-17 11:32 — Fix diterapkan, `vite build` lulus (656ms) & 0 error TS di `ConfirmDialog.tsx`, `CHANGELOG.md` diperbarui, tiket ditutup (`done`).
- 2026-12-17 11:30 — Tiket dibuat (`in-progress`).

## Hasil
- Tujuan: Memperbaiki `ConfirmDialog` yang terhalang oleh popup `Modal` preview.
- Kelas perubahan: fe
- Perubahan: `hr-frontend/src/main/components/organisms/ConfirmDialog.tsx`.
- Verifikasi: `npx.cmd tsc --noEmit` (0 error pada `ConfirmDialog.tsx`) · `npx.cmd vite build` → sukses dalam 656ms.
- Dokumen diperbarui: `CHANGELOG.md` `[Unreleased]` ✔ · Struktur folder `route-map.md`: dicek, tidak berubah.
- Handoff: Ditutup oleh Software Engineer: Sesuai `.agent/memory/project.md`, unit test dan tahap QC diabaikan setelah verifikasi build hijau.
