# DES-012: Spesifikasi UI Modul Absensi Batch 2 (`403`, `404`, `405`)

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 12:44 |

## Tugas
Merancang spesifikasi UI lengkap untuk Modul Absensi Batch 2 (`405` Kuota Cuti, `403` Cuti & Izin, `404` Lembur).

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-012 | done | Spesifikasi `UI-012` disetujui |
| 2 | Architect | ARC-010 | done | `ADR-007` + `api-spec.md` selesai |
| 3 | Software Engineer | SE-021 | done | Implementasi `hr-backend` & `hr-frontend` selesai & terverifikasi build |
Jalur: Designer → Architect → Software Engineer · Level: penuh · Mode: lanjut-terus

## Kriteria Selesai
- [x] `docs/design/UI-012-absensi-cuti-lembur-batch2.md` lengkap & terdaftar di `docs/design/_index.md`.
- [x] Tiket `ARC-010` dibuat & `DES-012` ditutup `done`.

## Log Progres
- 2026-12-06 12:44 — `UI-012` selesai & terdaftar. Handoff ke `ARC-010`. Tiket ditutup `done`.
- 2026-12-06 12:43 — Tiket `DES-012` dimulai.

## Hasil
- Ringkasan: Spesifikasi UI untuk `403` Cuti & Izin, `404` Lembur, dan `405` Kuota Cuti.
- Artefak: [UI-012](../../design/UI-012-absensi-cuti-lembur-batch2.md)
- Handoff: [ARC-010](../architect/ARC-010-arsitektur-absensi-batch2.md)
