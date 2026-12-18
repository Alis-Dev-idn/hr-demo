# ARC-007: Arsitektur Bundle Executable (Windows & Linux) dan Dev Runner Terpadu

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-04 |
| Update | 2026-12-04 08:14 |

## Tugas
Merancang arsitektur agar `hr-backend` dan `hr-frontend` dapat:
1. Dibundle menjadi satu executable untuk target **Windows (`.exe`)** dan **Linux Ubuntu** dengan `.env` dan aset `public/` tetap berada di luar bundle, serta inisialisasi folder runtime yang idempotent (tidak menghapus log backend yang sudah ada).
2. Dijalankan bersamaan pada mode development (`run dev` sekali jalan untuk BE + FE).

## Referensi
- Repo BE: `../hr-backend/` (`package.json`, `src/server.ts`, `src/app.ts`, `src/config/env.ts`, `src/lib/logger/file-sink.ts`)
- Repo FE: `hr-frontend/` (`package.json`, `vite.config.ts`, `.env.example`)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-04 | Target OS, penempatan `.env` & aset `public/`, dan retensi log BE | Target Windows & Linux Ubuntu; `.env` dan `public/` di luar bundle; startup cek & buat folder yang belum ada tanpa menghapus log BE lama | user |
| 2026-12-04 | Tool bundler (`@yao-pkg/pkg` vs Node.js SEA) & root dev runner (`concurrently`) | Konfirm lanjutkan sesuai rekomendasi (`@yao-pkg/pkg` + root `package.json` `concurrently`) | user |

Level: standar — keputusan arsitektur lintas dua repo (`hr-backend` & `hr-frontend`) dan penambahan dependency build/dev.

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Architect | ARC-007 | done | ADR-004 selesai |
| 2 | Software Engineer | SE-015 | in-progress | Implementasi di `hr-backend`, `hr-frontend`, dan root `hr-apps` |

Jalur: Architect → SE · Level: standar · Mode: lanjut-terus

## Kriteria Selesai
- [x] `ADR-004` tersusun lengkap (opsi, trade-off, desain struktur release, inisialisasi direktori aman, dan rencana implementasi) dan terdaftar di `docs/adr/_index.md`.
- [x] Tiket `SE-015` dibuat dengan checklist langkah konkret dan kriteria verifikasi.

## Checklist Pengerjaan
- [x] Riset `hr-backend` (`env.ts`, `app.ts`, `server.ts`, `file-sink.ts`) & `hr-frontend` (`vite.config.ts`, `package.json`).
- [x] Tulis `docs/adr/ADR-004-bundle-executable-dan-dev-runner.md` & update `docs/adr/_index.md`.
- [x] Buat tiket `SE-015` di `docs/tickets/software-engineer/`.
- [x] Tutup `ARC-007` dan transisi ke peran Software Engineer.

## Log Progres
- 2026-12-04 08:14 — `ADR-004` selesai dan terdaftar di `_index.md`, `SE-015` dibuat, `ARC-007` ditutup (`done`) dan handoff internal ke SE.
- 2026-12-04 08:13 — Tiket dibuat (`in-progress`), klarifikasi user tercatat, lanjut menulis ADR-004.

## Hasil
- Ringkasan: Merancang arsitektur single-server executable (`@yao-pkg/pkg` untuk Windows & Linux Ubuntu) dengan `.env` dan `public/` eksternal, inisialisasi direktori runtime idempotent agar log BE aman, serta root `package.json` + `concurrently` untuk `run dev` terpadu.
- Artefak: `docs/adr/ADR-004-bundle-executable-dan-dev-runner.md`, `docs/tickets/software-engineer/SE-015-implementasi-bundle-executable-dan-dev-runner.md`
- Verifikasi: n/a — dokumen arsitektur
- Handoff: SE-015
