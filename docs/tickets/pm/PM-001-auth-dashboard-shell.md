# PM-001: Login, Forgot Password, & Dashboard Shell

| Field | Nilai |
|---|---|
| Peran | PM |
| Status | in-progress |
| Jenis | requirement |
| Prioritas | P1 |
| Severity | n/a |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-02 |
| Update | 2026-12-02 14:39 |

## Tugas
Menyiapkan requirement dan mengoordinasikan rantai multi-peran untuk membangun fondasi `hr-frontend` (Vite + React + TypeScript, Axios, Zod, Tailwind CSS) meliputi halaman Login, Forgot Password, dan Dashboard kosongan (shell) yang terintegrasi dengan kontrak REST API `hr-backend`, menggunakan tone warna & logo dari `src/assets/img/` serta referensi layout Boxed dari ThemeForest.

## Referensi
- Requirement: (akan dibuat `REQ-001`)
- Kontrak Backend: `../hr-backend/docs/api-spec.md`, `../hr-backend/docs/api-spec/auth.md`, `../hr-backend/docs/api-spec/user.md`
- Aset Visual: `src/assets/img/colors.png`, `src/assets/img/logo.png`
- Referensi Layout: `D:\doc_ibnu\_projects\example\themeforest` (`sign-in-boxed.html`, `reset-password-boxed.html`, `modern-light-menu`)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-02 | Urutan eksekusi multi-peran | PM → Designer → Architect → Software Engineer | user |
| 2026-12-02 | Styling / CSS framework | Tailwind CSS (memetakan token warna `#155E3B`, `#D97706`, `#10B981`, `#13231B`) | user |
| 2026-12-02 | Varian layout Auth & Dashboard | Boxed / Centered Card + Dashboard shell (sidebar, topbar, profil `/users/me`, logout) | user |
| 2026-12-02 | Bahasa antarmuka (i18n) | Mendukung Indonesia & Inggris (default: Indonesia), bisa switch bahasa, dengan config terpusat | user |

<!-- Level: penuh — project baru + autentikasi + kontrak API + multi-peran (15-adaptif-kualitas.md) -->

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | PM | PM-001 | in-progress | REQ-001 disetujui; menunggu akhir rantai untuk acceptance |
| 2 | Designer | DES-001 | done | UI-001 selesai |
| 3 | Architect | ARC-001 | done | ADR-001 & route-map.md selesai |
| 4 | Software Engineer | SE-001 | review | Build & typecheck lulus; menunggu Security & QC |

Jalur: Fitur baru (PM → Designer → Architect → SE; catatan: Security & QC tidak berada dalam daftar `peran:` sesi ini sehingga akan di-handoff di akhir rantai). · Level: penuh · Mode: lanjut-terus

## Kriteria Selesai
- [ ] `REQ-001` disusun dengan AC terukur dan berstatus `disetujui`.
- [ ] Tiket anak untuk peran pertama (`DES-001`) dibuat berstatus `open`.
- [ ] Rantai eksekusi diperbarui dan index sinkron.

## Checklist Pengerjaan
- [x] Bootstrap struktur `docs/` dan papan tiket (`10-struktur-docs.md`).
- [x] Susun `REQ-001-auth-dashboard-shell.md` dan daftarkan ke `docs/requirements/_index.md`.
- [x] Buat tiket `DES-001` dan handoff ke Designer.

## Log Progres
- 2026-12-02 14:40 — `REQ-001` disetujui, `DES-001` dibuat (`open`). PM handoff ke Designer.
- 2026-12-02 14:39 — Level: penuh — project baru dengan autentikasi, kontrak API, i18n, dan multi-peran. Klarifikasi awal terpadu selesai; bootstrap `docs/` dan `PM-001` dibuat (`in-progress`).

## Hasil
- Ringkasan:
- Artefak:
- Verifikasi:
- Handoff:
