# SE-192: Perapihan UI Header & Collapsible Tree View Penuh (Level 1 → Level 2 → Level 3) pada Matriks Permission

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | SE-191 |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 10:38 |

## Tugas
1. Merapikan tata letak header `RoleMatrixPanel` (baris judul + input nama role sejajar dengan tombol aksi `Hapus Role` & `Simpan Perubahan`, serta kartu toggle `Jadikan Template Global` yang proporsional).
2. Menjadikan seluruh daftar permission pada `RoleMatrixPanel.tsx` dan `UserPermissionModal.tsx` sebagai **Collapsible Tree View** penuh dari Level 1 (Grup Menu) → Level 2 (Submenu, masing-masing juga dapat di-expand/collapse dengan garis cabang pohon & ringkasan jumlah aksi aktif) → Level 3 (Sub-fitur/Capability khusus), serta tombol cepat `Expand Semua` / `Collapse Semua`.

## Referensi
- Kode terkait: `src/main/features/roles/RoleMatrixPanel.tsx`, `src/main/features/users/UserPermissionModal.tsx`, `src/main/components/molecules/SubmenuCapabilityTree.tsx`
- Tiket terkait: [SE-191](SE-191-collapsible-tree-permission-dan-capability.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Tidak ada — feedback visual langsung dari user berdasarkan screenshot. | - | user |

<!-- Level: mini — penyempurnaan tata letak & tree view collapsible penuh di RoleMatrixPanel & UserPermissionModal -->

## Kriteria Selesai
- [x] Header `RoleMatrixPanel` rapi dan sejajar antara input nama role, toggle template global, dan tombol aksi.
- [x] Level 1, Level 2, dan Level 3 seluruhnya berbentuk Collapsible Tree View dengan garis cabang pohon yang rapi + ringkasan jumlah izin aktif.
- [x] `npx.cmd vite build` lulus 0 error dan 0 error `tsc` pada file yang diubah.

## Checklist Pengerjaan
- [x] Rapikan header & ubah daftar permission menjadi Collapsible Tree View penuh di `RoleMatrixPanel.tsx`.
- [x] Terapkan Collapsible Tree View Level 1 → Level 2 → Level 3 yang seragam di `UserPermissionModal.tsx`.
- [x] Jalankan `vite build` & cek `tsc --noEmit` file terkait.
- [x] Update `CHANGELOG.md`, tiket, dan commit.

## Log Progres
- 2026-12-16 10:38 — Perapihan UI & Collapsible Tree View penuh selesai; `vite build` lulus (1.47s) dan 0 error `tsc` pada `RoleMatrixPanel` & `UserPermissionModal`; CHANGELOG & tiket diperbarui; status `done`.
- 2026-12-16 10:30 — Tiket dibuat (`in-progress`).

## Hasil
- Ringkasan: Merapikan header `RoleMatrixPanel` dan menyusun matriks permission di `RoleMatrixPanel.tsx` & `UserPermissionModal.tsx` menjadi Collapsible Tree View penuh dari Level 1 (Menu Induk) → Level 2 (Submenu collapsible dengan ringkasan CRUD/khusus) → Level 3 (`SubmenuCapabilityTree`).
- Artefak: `src/main/features/roles/RoleMatrixPanel.tsx`, `src/main/features/users/UserPermissionModal.tsx`, `docs/CHANGELOG.md`, `docs/tickets/software-engineer/SE-192-rapikan-ui-collapsible-tree-permission.md`
- Verifikasi: `npx.cmd vite build` → lulus (`✓ built in 1.47s`); `tsc --noEmit` → 0 error pada `RoleMatrixPanel.tsx` & `UserPermissionModal.tsx`.
- Handoff: Ditutup oleh Software Engineer (`project.md` menonaktifkan unit test & QC).
