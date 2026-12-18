# DES-008: Desain Reusable PageHeader & Compact Segmented Tabs (Mobile-First)

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-03 |
| Update | 2026-12-03 16:08 |

## Tugas
Merancang pola reusable header halaman (`PageHeader`) dan `Tabs` bergaya segmented compact agar tampilan responsive mobile lebih ringkas, rapi, dan konsisten untuk seluruh halaman (dimulai dari Role & Hak Akses, Manajemen User, dan Profil Saya).

## Referensi
- Desain terkait: [UI-004](../../design/UI-004-user-role-profile.md), [UI-007](../../design/UI-007-revisi-layout-role-matrix.md)
- Kode terkait: `src/pages/RolesPage.tsx`, `src/pages/UsersPage.tsx`, `src/pages/ProfilePage.tsx`, `src/components/molecules/Tabs.tsx`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-03 | Pola header & tabs mobile untuk Role & Hak Akses serta komponen reusable | Header 1 baris (judul kiri + tombol `+ Role` kanan), subtitle ringkas, segmented 2-kolom (`Role 4` \| `Permission 43`), jadikan reusable component | User (langsung) |

<!-- Level: standar — penyesuaian desain UI pada layar yang ada + ekstraksi reusable molecule -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-008 | done | UI-008 disetujui |
| 2 | Software Engineer | SE-011 | done | Implementasi PageHeader, Tabs, & adopsi halaman |

Jalur: Designer → Software Engineer (QC dilewati sesuai `project.md`) · Level: standar · Mode: lanjut-terus

## Kriteria Selesai
- [x] Spesifikasi `UI-008` terdokumentasi di `docs/design/UI-008-reusable-page-header-compact-tabs.md` dan terdaftar di `docs/design/_index.md`.
- [x] Kontrak props & perilaku responsif `PageHeader` dan `Tabs` (varian segmented) jelas sehingga SE dapat mengimplementasikan tanpa menebak.
- [x] Tiket handoff `SE-011` dibuat sebelum transisi peran.

## Checklist Pengerjaan
- [x] Audit pola header & tabs di `RolesPage`, `UsersPage`, `ProfilePage`, dan `Tabs.tsx`.
- [x] Susun spesifikasi `UI-008` (wireframe, komponen, token, responsif, aksesibilitas, microcopy).
- [x] Daftarkan `UI-008` ke `docs/design/_index.md`.
- [x] Buat tiket handoff `SE-011` dan tutup `DES-008`.

## Log Progres
- 2026-12-03 16:08 — `UI-008` selesai dan terdaftar di `docs/design/_index.md`; handoff ke `SE-011`.
- 2026-12-03 16:07 — Tiket dibuat dari panggilan langsung user (`peran: [Desainer Software Engineer]`). Memulai audit pola header & tabs.
- 2026-12-03 16:07 — Adaptasi: penyesuaian pada layar yang ada memakai 1 konsep terpilih sesuai wireframe user (`DESIGNER_SKILL.md` Bagian 12).

## Hasil
- Ringkasan: Spesifikasi `UI-008` selesai untuk pola reusable `PageHeader` (baris judul + aksi sejajar di mobile) dan `Tabs` varian `segmented` 2-kolom compact.
- Artefak: [UI-008](../../design/UI-008-reusable-page-header-compact-tabs.md)
- Verifikasi: n/a — dokumen desain
- Handoff: [SE-011](../software-engineer/SE-011-reusable-page-header-compact-tabs.md)
