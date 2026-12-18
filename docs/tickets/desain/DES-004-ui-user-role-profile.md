# DES-004: Spesifikasi UI Menu Manajemen User, Role & Permission, dan Profil Saya

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Severity | - |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-03 |
| Update | 2026-12-03 11:21 |

## Tugas
Merancang spesifikasi UI lengkap (`UI-004`) untuk modul Manajemen User (`201`), Role & Hak Akses + Master Permission (`202`), Navigasi Sidebar Dinamis berbasis RBAC, serta halaman Profil Saya (`/profile`) untuk `hr-frontend`.

## Referensi
- Desain terkait: [UI-001](../../design/UI-001-auth-dashboard-shell.md), [UI-002](../../design/UI-002-confirm-dialog-sidebar-motion.md), [UI-003](../../design/UI-003-katalog-menu-permission-hr.md)
- Kode frontend: `src/index.css`, `src/components/`, `src/data/permissions.data.ts`
- Endpoint backend (`hr-backend`): `src/modules/user/`, `src/modules/role/`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-03 | Cakupan menu User & Role | Lengkap: Daftar User (`201`), Role & Matriks Permission (`202`), termasuk UI CRUD Master Permission (`/role/permission`) di tab terpisah pada halaman Role. | user |
| 2026-12-03 | Filter RBAC pada Sidebar & tombol aksi | Ya, Sidebar & aksi tombol (`CREATE`/`UPDATE`/`DELETE`) difilter otomatis berdasarkan `user.permissions` yang login (SuperAdmin bypass/full access). | user |
| 2026-12-03 | Pola layout Role & Hak Akses (`202`) | Split Master-Detail: daftar Role di panel kiri + Matriks Permission terkelompok (blok `100`–`900`) di panel kanan. | user |
| 2026-12-03 | Form User & akun sendiri (`/users/me`) | Modal/drawer untuk Create & Edit User, plus halaman Profil Saya (`/profile`) untuk `/users/me`. | user |

<!-- Level: penuh — fitur besar lintas modul (User, Role, Permission, RBAC Navigation, Profile) dengan rantai multi-peran Designer → Architect → Software Engineer -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-004 | done | Spesifikasi UI-004 selesai |
| 2 | Architect | ARC-004 | done | Kontrak API, skema Zod, helper RBAC, & route map |
| 3 | Software Engineer | SE-005 | done | Implementasi UI, fitur, i18n, & verifikasi build |
Jalur: Fitur Baru Frontend (tanpa PM & tanpa QC/Security sesuai konvensi `project.md`) · Level: penuh · Mode: lanjut-terus
Dilewati: PM (user langsung), QC & Security (dilewati sesuai `.agent/memory/project.md` tanggal 2026-12-02)

## Kriteria Selesai
- [x] Spesifikasi `UI-004` tertulis lengkap di `docs/design/UI-004-user-role-profile.md` mencakup arah kreatif, eksplorasi konsep, user flow, wireframe, komponen atomic, seluruh state, motion, signature detail, responsif (375px/768px/1280px+), aksesibilitas, dan microcopy (ID & EN).
- [x] `docs/design/_index.md` diperbarui dengan status `disetujui`.
- [x] Tiket handoff `ARC-004` dibuat (`open`) untuk Architect.

## Checklist Pengerjaan
- [x] Audit komponen & token yang ada di `src/components/` dan `src/index.css`.
- [x] Susun arah kreatif, eksplorasi konsep (minimal 2 konsep), dan user flow.
- [x] Rancang wireframe, komponen atomic (reusable vs baru), state, motion, signature detail, responsif, aksesibilitas, dan microcopy di `UI-004`.
- [x] Jalankan Uji Anti-Kaku dan update `docs/design/_index.md`.
- [x] Buat tiket `ARC-004` (`open`), tutup `DES-004` (`done`), sinkronkan `docs/tickets/_index.md`.

## Log Progres
- 2026-12-03 11:22 — UI-004 selesai, Uji Anti-Kaku lolos, ARC-004 dibuat, DES-004 ditutup (`done`).
- 2026-12-03 11:21 — Level: penuh — fitur besar lintas modul (User, Role, Permission, RBAC Sidebar, Profile).
- 2026-12-03 11:21 — Tiket dibuat dari panggilan langsung user setelah Klarifikasi Awal Terpadu selesai. Jalur: Designer → Architect → Software Engineer (`mode: lanjut-terus`).

## Hasil
- Ringkasan: Spesifikasi UI lengkap untuk Manajemen User (`201`), Role & Hak Akses + Master Permission (`202`), Navigasi Sidebar RBAC, dan Profil Saya (`/profile`) selesai dirancang.
- Artefak: `docs/design/UI-004-user-role-profile.md`, `docs/design/_index.md`
- Verifikasi: n/a — dokumen desain (Uji Anti-Kaku lolos)
- Handoff: ARC-004
