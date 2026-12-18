# SE-020: Revisi Pemilih Permission Berjenjang (Induk → Semua/Submenu)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 12:43 |

## Tugas
Merevisi pemilih "+ Tambah Permission" pada `RoleMatrixPanel` dan `UserPermissionModal` agar pilihan pertama hanya menampilkan **menu induk** (`type === 'menu'`), lalu setelah induk dipilih menampilkan pilihan **Semua (Induk + Semua Submenu)** atau **salah satu submenu** di bawahnya.

## Kriteria Selesai
- [x] Komponen reusable `PermissionPicker` (`src/components/molecules/PermissionPicker.tsx`) dipakai oleh `RoleMatrixPanel` dan `UserPermissionModal`.
- [x] Pilihan pertama hanya induk menu; setelah induk dipilih, muncul pilihan "Semua" atau submenu spesifik di bawahnya.
- [x] Typecheck & build `hr-frontend` lulus.

## Checklist Pengerjaan
- [x] Periksa `RoleMatrixPanel.tsx` dan `UserPermissionModal.tsx`
- [x] Tambah i18n & buat `PermissionPicker.tsx`
- [x] Integrasikan ke `RoleMatrixPanel.tsx` & `UserPermissionModal.tsx`
- [x] Verifikasi build & tutup `SE-020`

## Log Progres
- 2026-12-06 12:43 — `npm.cmd run typecheck && npm.cmd run build` lulus (exit 0). Versi `0.3.1`, `CHANGELOG.md` diperbarui, tiket ditutup `done`.

## Hasil
- Tujuan: Pemilih permission berjenjang (Induk → Semua/Submenu) di Role Matrix & User Override.
- Perubahan: `src/components/molecules/PermissionPicker.tsx`, `RoleMatrixPanel.tsx`, `UserPermissionModal.tsx`, `i18n/{types,id,en}.ts`, `package.json` (`0.3.1`), `CHANGELOG.md`.
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`
- Build/Lint: `npm.cmd run typecheck && npm.cmd run build` → sukses (exit 0, `dist/assets/index-ClSaocSm.js` 688.63 kB).
- Handoff: Ditutup oleh Software Engineer: unit test & QC dilewati sesuai `.agent/memory/project.md`.
