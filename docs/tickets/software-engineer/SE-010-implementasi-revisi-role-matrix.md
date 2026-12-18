# SE-010: Implementasi Revisi Layout Matriks Permission Role & Default Accordion Tertutup

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | DES-007 |
| Dari | Designer (DES-007) |
| Dibuat | 2026-12-03 |
| Update | 2026-12-03 14:54 |

## Tugas
Implementasikan spesifikasi [UI-007](../../design/UI-007-revisi-layout-role-matrix.md) pada `src/features/roles/RoleMatrixPanel.tsx`:
1. Ubah layout baris item permission menjadi struktur 2-baris responsif (Baris 1: kode + nama + badge + tombol hapus; Baris 2: 4 checkbox CRUD 2×2 di mobile dan 4 kolom sejajar di desktop).
2. Ubah default state accordion grup modul (`expandedGroups`) menjadi tertutup semua di awal dan saat berpindah role (`?? false`), serta auto-expand grup induk saat user menambahkan permission baru.

## Referensi
- Desain: [UI-007](../../design/UI-007-revisi-layout-role-matrix.md)
- Tiket induk: [DES-007](../desain/DES-007-revisi-layout-role-matrix.md)
- File target: `src/features/roles/RoleMatrixPanel.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-03 | Mengacu ke DES-007 / UI-007 | Struktur 2-baris responsif + semua grup accordion tertutup saat awal | [DES-007](../desain/DES-007-revisi-layout-role-matrix.md) |

<!-- Level: standar — implementasi perubahan UI terarah sesuai UI-007 -->

## Kriteria Selesai
- [x] Layout baris item permission di `RoleMatrixPanel.tsx` sesuai wireframe mobile & desktop pada `UI-007`.
- [x] Accordion grup modul default tertutup (`false`) saat awal dimuat dan saat berpindah role.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Ubah state & efek `expandedGroups` di `RoleMatrixPanel.tsx` agar default tertutup dan auto-expand saat tambah permission
- [x] Ubah markup baris item permission di `RoleMatrixPanel.tsx` menjadi 2-baris responsif sesuai `UI-007`
- [x] Jalankan verifikasi `npm.cmd run typecheck` dan `npm.cmd run build`
- [x] Update `CHANGELOG.md` jika relevan dan tutup tiket sesuai `.agent/memory/project.md`

## Log Progres
- 2026-12-03 14:55 — Tinjau-diri: `typecheck` dan `build` hijau; layout 2-baris responsif memisahkan identitas permission + hapus di baris atas dan 4 checkbox CRUD sejajar di baris bawah, serta semua accordion default tertutup di awal.
- 2026-12-03 14:55 — Implementasi selesai di `src/features/roles/RoleMatrixPanel.tsx`; verifikasi `npm.cmd run typecheck` dan `npm.cmd run build` sukses.
- 2026-12-03 14:54 — Tiket dibuat oleh Designer sebagai handoff dari DES-007.

## Hasil
- Tujuan: Merapikan layout item permission pada Role & Matriks dan menjadikan accordion grup modul default tertutup di awal sesuai `UI-007`.
- Perubahan: `src/features/roles/RoleMatrixPanel.tsx` (struktur 2-baris responsif pada item matriks + reset `expandedGroups` ke `{}` dan fallback `?? false`, plus auto-expand saat tambah permission).
- Test: n/a — unit test & tahap QC dilewati sesuai `.agent/memory/project.md` (instruksi user 2026-12-02).
- Build/Lint: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → sukses (2482 modules transformed, 0 error).
- Dokumen diperbarui: tiket ✔ · index ✔
- Area berisiko untuk reviewer: Tidak ada; perubahan murni tata letak CSS/JSX dan initial state `expandedGroups`.
- Handoff: tidak ada — ditutup oleh Software Engineer sesuai `.agent/memory/project.md` (QC dilewati atas instruksi user 2026-12-02).
