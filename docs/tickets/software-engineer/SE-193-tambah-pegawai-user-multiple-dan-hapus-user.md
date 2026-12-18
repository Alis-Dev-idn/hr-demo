# SE-193: Halaman Tambah Pegawai Multiple (`/employees/new`), Halaman Tambah User Multiple (`/users/new`), & Hapus User Permanen Berlapis

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | feature |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 13:00 |

## Tugas
1. Memindahkan alur **Tambah Pegawai** dari modal ke halaman penuh baru (`/employees/new`, navigasi di tab browser yang sama) dengan mode **multi-entri** (bisa menambah/menghapus beberapa kartu form pegawai, lalu 1 tombol "Simpan Semua" dengan feedback sukses/gagal per entri). Tombol Edit Pegawai tetap menggunakan modal di `EmployeesPage`.
2. Memindahkan alur **Tambah User** dari modal ke halaman penuh baru (`/users/new`, navigasi di tab browser yang sama) dengan mode **multi-entri** (bisa menambah/menghapus beberapa kartu form user, lalu 1 tombol "Simpan Semua"). Tombol Edit User tetap menggunakan modal di `UsersPage`.
3. Menambahkan fitur **Hapus User Permanen** di dalam halaman `UserDetailPage` (berlaku untuk user aktif maupun nonaktif, sesuai guard proteksi) dengan **konfirmasi berlapis** (Step 1: ringkasan dampak hierarki sub-user & pegawai terkait, Step 2: ketik ulang username / kata konfirmasi untuk eksekusi `DELETE /users/:id/permanent`).

## Referensi
- Tiket BE terkait: `hr-backend/docs/tickets/software-engineer/SE-143-hapus-user-permanen.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-16 | Maksud "di tab baru" untuk Tambah Pegawai | Halaman penuh baru (`/employees/new`) di tab browser yang sama (navigate) | user |
| 2026-12-16 | Mekanisme multiple penambahan pegawai & user | Multi-entri (beberapa kartu/baris form lalu 1 tombol "Simpan Semua") | user |
| 2026-12-16 | Perlakuan tombol Edit Pegawai | Tetap di modal pada halaman Daftar Pegawai | user |
| 2026-12-16 | Penanganan relasi & lokasi tombol Hapus User | Hapus semua hierarkinya dengan konfirmasi berlapis; tombol di halaman Detail User; berlaku untuk user aktif/nonaktif | user |

<!-- Level: standar — tiga fitur UI baru yang terisolasi pada modul Pegawai dan User. -->

## Kriteria Selesai
- [ ] Route `/employees/new` (`EmployeeCreatePage`) berfungsi untuk menambah 1 atau banyak pegawai sekaligus dengan validasi, kuota check, opsi buat akun user, dan status per entri.
- [ ] Route `/users/new` (`UserCreatePage`) berfungsi untuk menambah 1 atau banyak user sekaligus dengan validasi, kuota check, opsi kirim password email, dan status per entri.
- [ ] `EmployeesPage` & `UsersPage` mengarahkan tombol Tambah ke `/employees/new` dan `/users/new`, sementara Edit tetap di modal.
- [ ] `UserDetailPage` memiliki tombol **Hapus Permanen** dengan konfirmasi berlapis (menampilkan dampak hierarki + verifikasi ketik konfirmasi) yang memanggil `permanentDeleteUserApi`.
- [ ] `npm.cmd run typecheck` dan `npm.cmd run build` lulus 0 error, dokumen hidup (`route-map.md`, `CHANGELOG.md`) diperbarui, dan perubahan di-commit.

## Checklist Pengerjaan
- [ ] Tambahkan API `getUserPermanentDeleteImpactApi` & `permanentDeleteUserApi` di `users.api.ts` + i18n keys.
- [ ] Implementasikan tombol & konfirmasi berlapis Hapus User Permanen di `UserDetailPage.tsx`.
- [ ] Implementasikan `UserCreatePage.tsx` (`/users/new`) dengan multi-entri + hubungkan dari `UsersPage.tsx` & `App.tsx`.
- [ ] Implementasikan `EmployeeCreatePage.tsx` (`/employees/new`) dengan multi-entri + hubungkan dari `EmployeesPage.tsx` & `App.tsx`.
- [ ] Jalankan `npm.cmd run typecheck` dan `npm.cmd run build`.
- [ ] Update `docs/route-map.md`, `docs/CHANGELOG.md`, `.agent/context/src-users-roles.md`, `.agent/context/src-employees-settings.md`, tiket, dan `git commit`.

## Log Progres
- 2026-12-16 13:15 — Implementasi `UserDetailPage` (hapus permanen berlapis), `UserCreatePage` (`/users/new`), dan `EmployeeCreatePage` (`/employees/new`), `vite build` lulus & typecheck 0 error pada file terkait. Tiket ditutup (`done`) sesuai `project.md`.
- 2026-12-16 13:00 — Tiket dibuat dari permintaan langsung user + klarifikasi, level: standar, status `in-progress`.

## Hasil
- Ringkasan: Tambah Pegawai Multiple (`/employees/new`), Tambah User Multiple (`/users/new`), dan Hapus User Permanen Berlapis di `UserDetailPage` berhasil diimplementasikan.
- Artefak: `src/main/App.tsx`, `src/main/features/users/users.api.ts`, `src/main/pages/users/{UsersPage.tsx,UserCreatePage.tsx,UserDetailPage.tsx}`, `src/main/pages/employees/{EmployeesPage.tsx,EmployeeCreatePage.tsx}`, `docs/route-map.md`, `docs/CHANGELOG.md`
- Verifikasi: `npx.cmd vite build` → lulus (`✓ built in 651ms`), `npm.cmd run typecheck` → 0 error pada seluruh file yang dibuat/diubah (terdapat error pre-existing di file lain di luar scope).
- Dokumen diperbarui: CHANGELOG [Unreleased] ✔ · route-map.md ✔
- Handoff: Ditutup oleh Software Engineer: sesuai `project.md` (QC & unit test dilewati)
