# DES-005: Spesifikasi UI Master Menu Accordion, Role & User Permission Override, serta Tema Hijau Sidebar/Navbar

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
| Update | 2026-12-03 11:50 |

## Tugas
Merancang spesifikasi UI/UX (`UI-005`) untuk:
1. **Master Permission (Menu & Submenu Accordion)**: Tabel utama hanya menampilkan Menu utama (`type: 'menu'`), sedangkan Submenu ditampilkan & dikelola melalui expandable row (accordion) di bawah tiap Menu. Master tidak mengikat `actions` (hak akses).
2. **Aksi Role & Pengaturan Hak Akses Bebas**: Panel Role memiliki aksi eksplisit untuk menambah/mengatur permission (Menu/Submenu) dan memilih hak akses (`CREATE`, `READ`, `UPDATE`, `DELETE`) secara bebas tanpa terikat `actions` di Master, serta edit/hapus per baris.
3. **User-Level Permission Override**: Penambahan pengaturan permission khusus per User (di luar/menambah Role-nya) pada manajemen User.
4. **Tema Hijau Pekat Brand (`#155e3b`) pada Sidebar & Navbar**: Mengubah Sidebar dan Topbar/Navbar menjadi hijau utama (`bg-primary` / `#155e3b`) dengan teks/ikon putih dan highlight emerald (`#10b981`) untuk item aktif.

## Referensi
- Spesifikasi UI sebelumnya: [UI-004](../../design/UI-004-user-role-profile.md)
- Konteks RBAC: [src-users-roles.md](../../../.agent/context/src-users-roles.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-03 | Model arsitektur Role, Permission, & Action serta dampak DB | Role + User-level override; hak akses tidak terikat di Master (Master hanya Menu & Submenu) | user (`ask_question`) |
| 2026-12-03 | Tampilan Detail Submenu di Master Permission | Expandable Row (Accordion) langsung di tabel Master Menu | user (`ask_question`) |
| 2026-12-03 | Pola UI aksi di menu Role | Matriks + Tambah/Atur Permission di Role (pilih Menu/Submenu + centang hak akses bebas, ubah/hapus per baris) | user (`ask_question`) |
| 2026-12-03 | Nuansa warna hijau Sidebar & Navbar | Hijau Pekat Brand (`#155e3b` / `bg-primary`) dengan teks putih dan highlight emerald (`#10b981`) | user (`ask_question`) |

<!-- Level: penuh — perubahan lintas modul (DB/API/FE RBAC + tema global shell). -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-005 | done | Spesifikasi UI-005 selesai & disetujui |
| 2 | Architect | ARC-005 | done | ADR-003 & api-spec.md selesai |
| 3 | Software Engineer | SE-007 | done | Implementasi `hr-backend` & `hr-frontend` lulus build |
Jalur: Fitur lintas modul (`Designer → Architect → Software Engineer`) · Level: `penuh` · Mode: `lanjut-terus`
Dilewati: QC & Security (sesuai `peran:` dari user dan instruksi proyek di `project.md`)

## Kriteria Selesai
- [x] Dokumen `docs/design/UI-005-rbac-accordion-dan-tema-hijau.md` dibuat dan terdaftar di `docs/design/_index.md`.
- [x] Seluruh state (default, hover, focus, active, disabled, loading, empty, error, sukses), motion, responsif, aksesibilitas, dan microcopy terdokumentasi.
- [x] Tiket handoff `ARC-005` dibuat di `docs/tickets/architect/` (status `open`) dan terdaftar di `docs/tickets/_index.md`.

## Checklist Pengerjaan
- [x] Audit komponen UI existing (`Sidebar`, `Topbar`, `NavItem`, `UserChip`, `BrandLogo`, `PermissionMasterTab`, `RoleMatrixPanel`, `UserFormModal`).
- [x] Susun arah kreatif, eksplorasi konsep, & user flow untuk Master Accordion, Role Matrix/Action, User Override, dan Shell Hijau.
- [x] Tulis spesifikasi lengkap `UI-005` (komponen, token, state, motion, responsif, aksesibilitas, microcopy) dan jalankan Uji Anti-Kaku.
- [x] Daftarkan `UI-005` di `docs/design/_index.md`, buat tiket `ARC-005`, dan tutup `DES-005`.

## Log Progres
- 2026-12-03 11:51 — Gerbang Penutupan Designer selesai: `UI-005` ditulis & didaftarkan, `ARC-005` dibuat (`open`), `DES-005` ditutup (`done`).
- 2026-12-03 11:50 — Tiket induk `DES-005` dibuat (`in-progress`) setelah Klarifikasi Awal Terpadu selesai. Level: `penuh` — perubahan arsitektur RBAC (DB + API + FE) dan tema shell.

## Hasil
- Ringkasan: Spesifikasi `UI-005` selesai untuk Master Menu Accordion, aksi Role & hak akses bebas, User-level permission override, dan tema hijau pekat `#155e3b` pada Sidebar & Navbar.
- Artefak: `docs/design/UI-005-rbac-accordion-dan-tema-hijau.md`
- Verifikasi: n/a — dokumen desain (lolos Uji Anti-Kaku)
- Handoff: `ARC-005`
