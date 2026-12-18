# DES-006: Revisi Shell Hijau (Logo, Navbar Avatar Dropdown, Sidebar Logout), Mobile RBAC, & Lazy Fetch User List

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
| Update | 2026-12-03 12:22 |

## Tugas
Merancang spesifikasi revisi (`UI-006`) untuk 6 poin umpan balik user:
1. Halaman daftar user (`UsersPage`) tidak langsung hit API role dan permission saat memuat daftar user.
2. Perbaikan tata letak Navbar (`Topbar`) di mobile (375px) agar rapi dan tidak berantakan.
3. Perbaikan tata letak checkbox hak akses (`CREATE/READ/UPDATE/DELETE`) di Role & Hak Akses (`RoleMatrixPanel` & `UserPermissionModal`) agar rapi di layar mobile/kecil.
4. Perbaikan visibilitas logo di `Sidebar` hijau (`BrandLogo` diberi kontras latar terang).
5. Penyederhanaan Navbar: `LanguageSwitcher` tetap di luar, kontrol akun diganti tombol **lingkaran Avatar Profil** yang membuka dropdown menu (Tipe Akun/Role, Profil Saya, Pengaturan, Logout).
6. Bagian bawah `Sidebar` ("Sesi aktif") dihilangkan dan diganti tombol **Logout**.

## Referensi
- Desain sebelumnya: [UI-005](../../design/UI-005-rbac-accordion-dan-tema-hijau.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-03 | Cakupan revisi | 6 poin revisi langsung dari user — tidak ada celah memblokir | user |

<!-- Level: standar — revisi UI terarah pada komponen shell & halaman yang sudah ada. -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-006 | done | Spesifikasi UI-006 selesai |
| 2 | Software Engineer | SE-008 | done | Implementasi 6 poin revisi lulus typecheck & build |
Jalur: Revisi UI (`Designer → Software Engineer`) · Level: `standar` · Mode: `lanjut-terus`
Dilewati: Architect & QC (tidak ada perubahan DB/API, QC dilewati sesuai `project.md`)

## Kriteria Selesai
- [x] Dokumen `docs/design/UI-006-revisi-shell-navbar-dan-mobile-rbac.md` dibuat dan terdaftar di `docs/design/_index.md`.
- [x] Tiket handoff `SE-008` dibuat (`open`) dan terdaftar di `docs/tickets/_index.md`.

## Checklist Pengerjaan
- [x] Tulis spesifikasi revisi `UI-006`.
- [x] Daftarkan `UI-006` di `docs/design/_index.md`, buat `SE-008`, dan tutup `DES-006`.

## Log Progres
- 2026-12-03 12:23 — `UI-006` selesai & didaftarkan, `SE-008` dibuat, `DES-006` ditutup (`done`).
- 2026-12-03 12:22 — Tiket induk `DES-006` dibuat (`in-progress`). Level: `standar`.

## Hasil
- Ringkasan: Spesifikasi revisi `UI-006` selesai untuk logo sidebar, avatar dropdown navbar, mobile navbar, grid 2x2 checkbox RBAC, footer logout sidebar, dan lazy fetch di daftar user.
- Artefak: `docs/design/UI-006-revisi-shell-navbar-dan-mobile-rbac.md`
- Verifikasi: n/a — dokumen desain
- Handoff: `SE-008`
