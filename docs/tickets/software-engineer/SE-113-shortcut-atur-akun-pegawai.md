# SE-113: Tambah Tombol Shortcut Atur Akun User pada Pegawai yang Memiliki Akun

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-12 |
| Update | 2026-12-12 12:06 |

## Tugas
Tambahkan tombol shortcut untuk membuka halaman pengaturan akun user (`/users/:idUser`) jika pegawai sudah memiliki akun (`idUser`), baik pada tabel daftar pegawai (`EmployeesPage.tsx`) maupun pada halaman detail pegawai (`EmployeeDetailPage.tsx`), dengan tetap menjaga guard permission `MENU_LIST_USERS` (`READ`).

## Referensi
- Kode terkait: `src/pages/EmployeesPage.tsx`, `src/pages/EmployeeDetailPage.tsx`
- Tiket backend terkait: `../hr-backend/docs/tickets/software-engineer/SE-083-fix-user-import-createdby-standalone.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-12 | tidak ada — pola navigasi `/users/:id` dan guard permission `MENU_LIST_USERS` sudah ada | Tampilkan tombol shortcut ikon `UserCog` di aksi tabel `EmployeesPage` dan tombol `Atur Akun` di `EmployeeDetailPage` saat `idUser` ada dan aktor memiliki akses `MENU_LIST_USERS` | kode & `project.md` |

<!-- Level: standar — Penambahan tombol shortcut di 2 halaman dengan guard RBAC. -->

## Kriteria Selesai
- [x] `EmployeesPage.tsx` menampilkan tombol shortcut ikon (`UserCog`) menuju `/users/${item.idUser}` bila `item.idUser` ada dan user memiliki izin baca `MENU_LIST_USERS`.
- [x] `EmployeeDetailPage.tsx` menampilkan tombol shortcut `Atur Akun` menuju `/users/${emp.idUser}` bila `emp.idUser` ada dan user memiliki izin baca `MENU_LIST_USERS`.
- [x] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.

## Checklist Pengerjaan
- [x] Tambah tombol shortcut di `src/pages/EmployeesPage.tsx`.
- [x] Tambah tombol shortcut di `src/pages/EmployeeDetailPage.tsx`.
- [x] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [x] Update `docs/CHANGELOG.md` dan tutup tiket `SE-113`.

## Log Progres
- 2026-12-12 12:06 — `npm.cmd run typecheck` dan `npm.cmd run build` lulus. `docs/CHANGELOG.md` diperbarui. Tiket ditutup `done` (QC dilewati sesuai `.agent/memory/project.md`).
- 2026-12-12 12:03 — Tiket dibuat (`in-progress`), Level: standar.

## Hasil
- Tujuan: Menambahkan tombol shortcut pengaturan akun user pada pegawai yang sudah memiliki akun (`idUser`).
- Kelas perubahan: fe
- Perubahan: `src/pages/EmployeesPage.tsx` (tombol ikon `UserCog` di kolom aksi tabel), `src/pages/EmployeeDetailPage.tsx` (tombol `Atur Akun` di header detail pegawai).
- Kontrak/Data: n/a
- Verifikasi: `npm.cmd run typecheck` → exit code 0; `npm.cmd run build` → exit code 0 (`vite build` 3266 modules, 650ms).
- Test: n/a — unit test & QC dilewati sesuai `.agent/memory/project.md`.
- Tawaran test: n/a
- Dokumen diperbarui: `docs/CHANGELOG.md` `[Unreleased]`, `docs/tickets/_index.md`
- Handoff: Ditutup oleh Software Engineer: shortcut akun pegawai selesai dan verifikasi build lulus.
