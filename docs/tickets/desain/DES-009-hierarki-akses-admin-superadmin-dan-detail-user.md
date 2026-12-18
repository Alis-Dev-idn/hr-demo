# DES-009: Hierarki Akses Admin vs SuperAdmin, Pengelompokan List User, & Halaman Detail User

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-03 |
| Update | 2026-12-03 16:18 |

## Tugas
Merancang spesifikasi UI/UX untuk pemisahan hak akses dan tampilan manajemen user antara SuperAdmin dan Admin:
1. View SuperAdmin (`/users`): menampilkan seluruh akun yang dikelompokkan berdasarkan pembuat (SuperAdmin & masing-masing Admin beserta ringkasan jumlah bawahan) agar tidak bercampur.
2. View Admin (`/users`): hanya menampilkan akun bawahan yang dibuat oleh Admin tersebut (`createdBy === actor.id`), tanpa menampilkan akun Admin itu sendiri maupun akun milik Admin/SuperAdmin lain.
3. Halaman Detail User (`/users/:id`): menampilkan profil/detail user, daftar user bawahan (jika user memiliki bawahan, seperti Admin/SuperAdmin), serta memindahkan seluruh aksi (Edit User, Atur Hak Akses/Permission Override, Nonaktifkan/Hapus) ke dalam halaman Detail User untuk kedua view.
4. Pembatasan role Admin: Admin tidak berhak mengubah role dirinya sendiri dan hanya boleh menetapkan role non-SuperAdmin & non-Admin untuk akun bawahannya.

## Referensi
- Kode existing: `src/pages/UsersPage.tsx`, `src/features/users/UserFormModal.tsx`, `src/features/users/UserPermissionModal.tsx`, `src/components/{atoms,molecules,organisms}`
- Desain sebelumnya: [UI-004](../../design/UI-004-user-role-profile.md), [UI-008](../../design/UI-008-reusable-page-header-compact-tabs.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-03 | Di view Admin `/users`, apakah akun Admin sendiri ikut tampil? | Hanya akun bawahannya saja (`createdBy = Admin`); akun Admin sendiri tidak tampil di list `/users` (kelola diri lewat `/profile`). | user |
| 2026-12-03 | Struktur pengelompokan list user SuperAdmin & halaman Detail User (`/users/:id`)? | List `/users` menampilkan grup berdasarkan pembuat (SuperAdmin & tiap Admin sebagai grup/baris utama yang bisa dibuka ke `/users/:id`), atau klik user langsung masuk ke `/users/:id` yang berisi info user, list bawahan (jika punya), dan tombol aksi Edit/Hak Akses/Nonaktifkan. | user |
| 2026-12-03 | Aksi apa saja yang dipindahkan ke `/users/:id` dan berlaku untuk siapa? | Semua aksi (Edit, Atur Hak Akses/Permission, Nonaktifkan/Hapus) dipindahkan ke `/users/:id` untuk SuperAdmin & Admin, sehingga list `/users` bersih (hanya tombol Detail). | user |
| 2026-12-03 | Role apa saja yang boleh diberikan Admin ke akun bawahannya? | Admin tidak boleh mengubah role dirinya sendiri dan hanya boleh menetapkan role non-SuperAdmin & non-Admin (mis. HR/Staff/custom role) untuk akun bawahannya. | user |

<!-- Level: standar — menyentuh otorisasi, kontrak API, dan halaman UI baru lintas backend & frontend. -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-009 | done | Spesifikasi UI-009 selesai |
| 2 | Architect | ARC-006 | done | Kontrak API & route `/users/:id` selesai |
| 3 | Software Engineer | SE-012 | done | Implementasi backend & frontend selesai dan terverifikasi |
Jalur: Fitur baru (tanpa PM, langsung dari user) · Level: standar · Mode: lanjut-terus
Dilewati: PM, Security, QC — tidak diminta di `peran:`; QC dilewati sesuai `project.md`

## Kriteria Selesai
- [x] Spesifikasi UI `UI-009` tertulis lengkap (arah kreatif, ≥ 2 konsep, user flow, wireframe `/users` SuperAdmin, `/users` Admin, & `/users/:id`, komponen, state, motion, responsif, aksesibilitas, microcopy).
- [x] Lolos Uji Anti-Kaku (`03-desain-ui.md` Bagian 14).
- [x] `docs/design/_index.md` dan `docs/tickets/_index.md` sinkron.
- [x] Tiket `ARC-006` (`open`) dibuat untuk handoff ke Architect.

## Checklist Pengerjaan
- [x] Audit komponen & halaman existing (`UsersPage.tsx`, `UserFormModal.tsx`, `ProfilePage.tsx`)
- [x] Susun spesifikasi `docs/design/UI-009-hierarki-user-dan-detail-user.md`
- [x] Daftarkan `UI-009` di `docs/design/_index.md`
- [x] Buat tiket `ARC-006` dan tutup `DES-009`

## Log Progres
- 2026-12-03 16:18 — Spesifikasi UI-009 disusun, didaftarkan di `docs/design/_index.md`, handoff ke `ARC-006`, tiket ditutup `done`.
- 2026-12-03 16:18 — Level: standar — alasan: menyentuh otorisasi, kontrak API, dan halaman baru `/users/:id`. Tiket dibuat `in-progress`, klarifikasi awal 4 poin tercatat.

## Hasil
- Ringkasan: Spesifikasi UI-009 selesai untuk pemisahan view SuperAdmin (daftar grup pembuat + jumlah bawahan) & Admin (hanya bawahan `createdBy = actor.id`), serta halaman Detail User `/users/:id` sebagai pusat aksi Edit/Hak Akses/Nonaktifkan dan daftar user bawahan.
- Artefak: `docs/design/UI-009-hierarki-user-dan-detail-user.md`
- Verifikasi: n/a — dokumen desain
- Handoff: ARC-006
