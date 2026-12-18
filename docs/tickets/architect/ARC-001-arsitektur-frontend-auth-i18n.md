# ARC-001: Arsitektur Frontend, Kontrak API, Routing, & i18n Config

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Severity | n/a |
| Induk | PM-001 |
| Dari | Designer (DES-001) |
| Dibuat | 2026-12-02 |
| Update | 2026-12-02 14:46 |

## Tugas
Menetapkan arsitektur teknis `hr-frontend` (Vite + React + TypeScript, Axios, Zod, Tailwind CSS), termasuk struktur folder, kontrak API frontend yang selaras dengan `hr-backend`, skema validasi Zod, mekanisme autentikasi (`httpOnly` cookie + Bearer fallback + refresh interceptor), routing terproteksi, dan arsitektur config i18n terpusat (ID/EN).

## Referensi
- Requirement: [REQ-001](../../requirements/REQ-001-auth-dashboard-shell.md)
- Desain: [UI-001](../../design/UI-001-auth-dashboard-shell.md)
- Kontrak Backend: `../hr-backend/docs/api-spec.md`, `../hr-backend/docs/api-spec/auth.md`, `../hr-backend/docs/api-spec/user.md`

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-02 | Stack utama | Vite + React + TypeScript, Axios, Zod, Tailwind CSS | user (PM-001) |
| 2026-12-02 | Bahasa (i18n) | Default Indonesia, switchable ke Inggris, config terpusat | user (PM-001) |

## Kriteria Selesai
- [x] `ADR-001` dibuat dan terdaftar di `docs/adr/_index.md`.
- [x] `docs/route-map.md` dibuat sebagai dokumen hidup awal (beserta catatan referensi `api-spec.md` backend).
- [x] Tiket handoff `SE-001` dibuat (`open`).

## Checklist Pengerjaan
- [x] Baca `ARCHITECT_SKILL.md` dan `.agent/rules/04-stack-struktur.md`, `11-format-dokumentasi.md`.
- [x] Susun `ADR-001-frontend-auth-i18n-architecture.md` dan daftarkan ke `docs/adr/_index.md`.
- [x] Susun `docs/route-map.md`.
- [x] Buat tiket `SE-001` dan tutup `ARC-001`.

## Log Progres
- 2026-12-02 14:46 — `ADR-001`, `route-map.md`, dan `SE-001` selesai dibuat; `ARC-001` ditutup (`done`).
- 2026-12-02 14:44 — Mulai mengerjakan `ARC-001` (`in-progress`).

## Hasil
- Ringkasan: Arsitektur `hr-frontend` ditetapkan melalui `ADR-001` (cookie-based auth + single-flight refresh interceptor, Zod validation, typed centralized i18n, Atomic Design) dan dipetakan pada `docs/route-map.md`.
- Artefak: [ADR-001](../../adr/ADR-001-frontend-auth-i18n-architecture.md), [route-map.md](../../route-map.md)
- Verifikasi: Semua kriteria Architect terpenuhi tanpa menyentuh file kode.
- Handoff: SE-001
