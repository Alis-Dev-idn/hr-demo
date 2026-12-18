# SE-086: Sembunyikan Tombol Tambah Master Permission (SuperAdmin & Admin)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | requirement-change |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-11 |
| Update | 2026-12-11 08:23 |

## Tugas
Sembunyikan tombol tambah pada Master Permission (`PermissionMasterTab`: tombol Tambah Menu dan Tambah Submenu) baik untuk `SuperAdmin` maupun `Admin`, karena penambahan master permission dikelola oleh sistem saat pengembangan.

## Referensi
- Halaman terkait: `src/pages/RolesPage.tsx`, `src/features/roles/PermissionMasterTab.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-11 | Sembunyikan tombol tambah permission | Sembunyikan untuk SuperAdmin maupun Admin | User |

<!-- Level: mini — perubahan kondisional 1 prop pada RolesPage -->

## Kriteria Selesai
- [x] Tombol Tambah Menu dan Tambah Submenu pada `PermissionMasterTab` disembunyikan untuk `SuperAdmin` maupun `Admin`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus dengan 0 error.

## Checklist Pengerjaan
- [x] Sembunyikan tombol tambah (`canCreate={false}`) pada `PermissionMasterTab` di `src/pages/RolesPage.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.

## Log Progres
- 2026-12-11 08:23 — `canCreate={false}` diterapkan pada `PermissionMasterTab` di `RolesPage.tsx`. `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Ditutup sesuai `project.md`.
- 2026-12-11 08:23 — Tiket dibuat dari instruksi langsung user. Level: `mini`. Status `in-progress`.

## Hasil
- Ringkasan: Tombol Tambah Menu dan Tambah Submenu pada tab Master Permission disembunyikan untuk `SuperAdmin` maupun `Admin`.
- Artefak: `src/pages/RolesPage.tsx`.
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → 0 error.
- Handoff: tidak ada — ditutup oleh Software Engineer: build & typecheck hijau, QC dilewati sesuai `project.md`.
