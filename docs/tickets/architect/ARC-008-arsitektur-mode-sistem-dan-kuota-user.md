# ARC-008: Arsitektur Mode Sistem (Standalone vs SaaS) & Kuota User

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Induk | DES-010 |
| Dari | Designer (DES-010) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 12:11 |

## Tugas
Merancang arsitektur teknis, model data, kontrak API (`docs/api-spec.md`), dan ADR (`docs/adr/ADR-005-*.md`) untuk mode sistem `standalone` vs `saas` beserta pembatasan kuota user aktif bagi `Admin` di mode `saas`, mencakup `hr-backend` dan `hr-frontend`.

## Referensi
- Desain UI: [UI-010](../../design/UI-010-mode-sistem-dan-kuota-user.md)
- Tiket Induk: [DES-010](../desain/DES-010-mode-sistem-dan-kuota-user.md)
- Konteks: `.agent/context/src-users-roles.md`, `.agent/context/src-auth.md`

## Keputusan & Klarifikasi
Mengacu pada `## Keputusan & Klarifikasi` di [DES-010](../desain/DES-010-mode-sistem-dan-kuota-user.md) (`1a, 2a, 3a, 4a`).

## Kriteria Selesai
- [x] ADR-005 tertulis & terdaftar di `docs/adr/_index.md`.
- [x] `docs/api-spec.md` diperbarui dengan kontrak `systemMode` & `userQuota` / `quotaInfo`.
- [x] Tiket implementasi `SE-016` dibuat dengan rencana langkah konkret untuk `hr-backend` dan `hr-frontend`.

## Checklist Pengerjaan
- [x] Baca rules wajib Architect (`04`, `06`, `11`) & `api-spec.md` / `adr/_index.md`
- [x] Analisis dampak pada `hr-backend` & `hr-frontend`
- [x] Tulis `docs/adr/ADR-005-mode-sistem-dan-kuota-user.md` & update `docs/adr/_index.md`
- [x] Update `docs/api-spec.md`
- [x] Buat `SE-016` dan tutup `ARC-008`

## Log Progres
- 2026-12-06 12:11 — ADR-005 & `api-spec.md` selesai. Tiket `SE-016` dibuat. `ARC-008` ditutup `done`.
- 2026-12-06 12:09 — Tiket `ARC-008` dimulai (transisi multi-peran dari `DES-010`).

## Hasil
- Ringkasan: Desain arsitektur `APP_MODE=standalone|saas`, ekuivalensi `Admin` pada `standalone`, serta `userQuota` (active-seat soft cap) & `quotaInfo` pada `saas`.
- Artefak: [ADR-005](../../adr/ADR-005-mode-sistem-dan-kuota-user.md), [api-spec.md](../../api-spec.md)
- Verifikasi: n/a — dokumen arsitektur
- Handoff: [SE-016](../software-engineer/SE-016-implementasi-mode-sistem-dan-kuota-user.md)
