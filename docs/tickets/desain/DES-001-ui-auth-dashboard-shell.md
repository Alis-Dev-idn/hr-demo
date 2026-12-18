# DES-001: Spesifikasi UI Login, Forgot Password, & Dashboard Shell

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Severity | n/a |
| Induk | PM-001 |
| Dari | PM (PM-001) |
| Dibuat | 2026-12-02 |
| Update | 2026-12-02 14:43 |

## Tugas
Menyusun spesifikasi desain UI (`UI-001`) untuk halaman Login (Boxed), Forgot Password (Boxed), dan Dashboard Shell kosongan sesuai tone warna & tipografi pada `src/assets/img/colors.png`, logo `src/assets/img/logo.png`, serta referensi layout dari `D:\doc_ibnu\_projects\example\themeforest`, termasuk mendukung dwibahasa (ID/EN, default ID).

## Referensi
- Requirement: [REQ-001](../../requirements/REQ-001-auth-dashboard-shell.md) (AC-1, AC-2, AC-4, AC-5, AC-6, AC-9, AC-11)
- Aset Visual: `src/assets/img/colors.png`, `src/assets/img/logo.png`
- Referensi Layout: `D:\doc_ibnu\_projects\example\themeforest\sign-in-boxed.html`, `reset-password-boxed.html`, `modern-light-menu`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-02 | Varian layout Auth & Dashboard | Boxed / Centered Card + Dashboard shell | user (PM-001) |
| 2026-12-02 | Bahasa antarmuka | Indonesia (default) & Inggris, ada language switcher | user (PM-001) |

## Kriteria Selesai
- [x] Dokumen `docs/design/UI-001-auth-dashboard-shell.md` dibuat dan terdaftar di `docs/design/_index.md`.
- [x] Palet warna (`#155E3B`, `#D97706`, `#10B981`, `#13231B`, surface) dan tipografi (`Plus Jakarta Sans`, `Inter`) terdokumentasi sebagai token desain.
- [x] Spesifikasi state (default, loading, validation error, API error, success) dan responsivitas (mobile & desktop) lengkap untuk Login, Forgot Password, dan Dashboard Shell.
- [x] Tiket handoff `ARC-001` dibuat (`open`).

## Checklist Pengerjaan
- [x] Baca `DESIGNER_SKILL.md` dan `.agent/rules/03-desain-ui.md`.
- [x] Susun spesifikasi desain `UI-001` (token warna, tipografi, layout Boxed Auth, Dashboard Shell, microcopy ID/EN).
- [x] Daftarkan `UI-001` ke `docs/design/_index.md`.
- [x] Buat tiket `ARC-001` untuk Architect dan tutup `DES-001`.

## Log Progres
- 2026-12-02 14:43 — `UI-001` selesai dan disetujui; `ARC-001` dibuat (`open`); `DES-001` ditutup (`done`).
- 2026-12-02 14:41 — Mulai mengerjakan `DES-001` (`in-progress`).

## Hasil
- Ringkasan: Spesifikasi UI lengkap (`UI-001`) untuk Login, Forgot Password, dan Dashboard Shell telah disusun dengan token warna dari `colors.png`, tipografi `Plus Jakarta Sans` + `Inter`, Atomic Design, semua state, dan kunci microcopy ID/EN.
- Artefak: [UI-001-auth-dashboard-shell.md](../../design/UI-001-auth-dashboard-shell.md)
- Verifikasi: Lolos Uji Anti-Kaku & seluruh checklist kualitas Designer (`DESIGNER_SKILL.md` Bagian 8).
- Handoff: ARC-001
