# SE-087: Sembunyikan Aksi Edit/Hapus & Tambah Kolom Keterangan di Master Permission

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | requirement-change |
| Prioritas | P1 |
| Induk | SE-086 |
| Dari | User (langsung) |
| Dibuat | 2026-12-11 |
| Update | 2026-12-11 08:30 |

## Tugas
Sembunyikan tombol aksi Edit dan Hapus (beserta kolom Aksi jika tidak ada aksi yang aktif) pada `PermissionMasterTab`, dan tambahkan kolom **Keterangan** pada tabel Menu dan Submenu di `PermissionMasterTab` yang menampilkan `description` dari backend.

## Referensi
- Backend terkait: `hr-backend` `SE-066`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-11 | Hilangkan edit/hapus & tambah kolom keterangan | Set `canUpdate={false}` & `canDelete={false}`, sembunyikan kolom Aksi, tambah kolom Keterangan | User |

<!-- Level: mini — penyesuaian UI tabel Master Permission & schema DTO -->

## Kriteria Selesai
- [x] Aksi edit & hapus (dan kolom Aksi) disembunyikan di `PermissionMasterTab` untuk `SuperAdmin` dan `Admin`.
- [x] Kolom **Keterangan** tampil di tabel Menu dan Submenu `PermissionMasterTab` dengan data `description`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus dengan 0 error.

## Checklist Pengerjaan
- [x] Update `src/features/roles/roles.schema.ts` dan `src/config/i18n/{types,id,en}.ts`.
- [x] Update `src/pages/RolesPage.tsx` (`canUpdate={false}`, `canDelete={false}`) dan `src/features/roles/PermissionMasterTab.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.

## Log Progres
- 2026-12-11 08:30 — Aksi edit/hapus disembunyikan dan kolom Keterangan ditambahkan pada tabel Menu & Submenu `PermissionMasterTab`. `npm.cmd run typecheck` & `npm.cmd run build` lulus 0 error. Ditutup sesuai `project.md`.
- 2026-12-11 08:28 — Tiket dibuat dari instruksi langsung user. Level: `mini`. Status `in-progress`.

## Hasil
- Ringkasan: Aksi edit/hapus (beserta kolom Aksi) disembunyikan pada `PermissionMasterTab`, dan kolom Keterangan ditambahkan untuk Menu serta Submenu.
- Artefak: `src/features/roles/roles.schema.ts`, `src/config/i18n/{types,id,en}.ts`, `src/pages/RolesPage.tsx`, `src/features/roles/PermissionMasterTab.tsx`.
- Verifikasi: `npm.cmd run typecheck` (`tsc --noEmit`) & `npm.cmd run build` (`vite build`) → 0 error.
- Handoff: tidak ada — ditutup oleh Software Engineer: typecheck & build hijau, QC dilewati sesuai `project.md`.
