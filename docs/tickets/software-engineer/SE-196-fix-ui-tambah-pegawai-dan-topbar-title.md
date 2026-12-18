# SE-196: Fix Padding Card, Lebar Kolom Tabel `/employees/new`, & Judul Navbar Topbar (`/employees/new`, `/users/new`)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | bug |
| Prioritas | P1 |
| Induk | SE-195 |
| Dari | User (langsung) |
| Dibuat | 2026-12-16 |
| Update | 2026-12-16 14:00 |

## Tugas
1. Menambahkan `padding="md"` pada `Card` di `EmployeeCreatePage.tsx` (panel Set Password Default) dan `UserCreatePage.tsx` (kartu entri user) karena default `Card` adalah `padding="none"`.
2. Memperlebar kolom tabel pada `EmployeeCreatePage.tsx` (`NIP`, `Nama Lengkap`, `Departemen`, `Jabatan`, `Status Kerja`) agar label/isi dropdown tidak terpotong (`...`).
3. Memperbaiki `Topbar.tsx` agar `/employees/new` menampilkan `t.hrMod.addEmployee` (bukan fallback `Dashboard`) dan `/users/new` menampilkan `t.users.addUser` (bukan `Detail User`).

## Referensi
- Tiket induk: [SE-195](SE-195-redesign-tabel-tambah-pegawai-multiple.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| - | tidak ada — bug UI & judul navbar jelas dari screenshot & kode `Topbar.tsx` + `Card.tsx` | - | - |

<!-- Level: mini — perbaikan bug visual padding, lebar kolom tabel, dan mapping judul Topbar. -->

## Kriteria Selesai
- [ ] `Card` di `EmployeeCreatePage.tsx` dan `UserCreatePage.tsx` memiliki padding yang rapi (`padding="md"`).
- [ ] Kolom tabel `Departemen`, `Jabatan`, `Status Kerja`, `NIP`, dan `Nama Lengkap` di `EmployeeCreatePage.tsx` tidak terpotong.
- [ ] Navbar `Topbar.tsx` menampilkan `Tambah Pegawai` di `/employees/new` dan `Tambah User` di `/users/new`.
- [ ] `vite build` & `typecheck` (file terkait) lulus 0 error, `CHANGELOG.md` diperbarui, dan perubahan di-commit.

## Checklist Pengerjaan
- [ ] Perbarui `Topbar.tsx` untuk route `/employees/new` dan `/users/new`.
- [ ] Perbarui `EmployeeCreatePage.tsx` (`padding="md"`, lebar kolom tabel) & `UserCreatePage.tsx` (`padding="md"`).
- [ ] Verifikasi `typecheck` & `vite build`.
- [ ] Update `docs/CHANGELOG.md`, tiket `SE-196`, `_index.md`, dan `git commit`.

## Log Progres
- 2026-12-16 14:05 — Perbaikan `Topbar.tsx`, `EmployeeCreatePage.tsx`, dan `UserCreatePage.tsx` selesai. `vite build` lulus & typecheck 0 error pada file terkait. Tiket ditutup (`done`).
- 2026-12-16 14:00 — Tiket dibuat dari feedback visual user atas SE-195, level: mini, status `in-progress`.

## Hasil
- Ringkasan: Padding `Card`, lebar kolom tabel `/employees/new`, dan judul navbar `Topbar` untuk `/employees/new` & `/users/new` berhasil diperbaiki.
- Artefak: `src/main/components/organisms/Topbar.tsx`, `src/main/pages/employees/EmployeeCreatePage.tsx`, `src/main/pages/users/UserCreatePage.tsx`, `docs/CHANGELOG.md`
- Verifikasi: `npx.cmd vite build` → lulus (`✓ built in 675ms`), `npm.cmd run typecheck` → 0 error pada file terkait.
- Dokumen diperbarui: CHANGELOG [Unreleased] ✔ · Struktur folder: dicek, tidak berubah
- Handoff: Ditutup oleh Software Engineer: sesuai `project.md` (QC & unit test dilewati)
