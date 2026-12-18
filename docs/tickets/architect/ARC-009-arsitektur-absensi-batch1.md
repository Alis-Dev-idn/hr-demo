# ARC-009: Arsitektur Modul Absensi Batch 1 (`401`, `402`, `406`)

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Induk | DES-011 |
| Dari | Designer (DES-011) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 12:32 |

## Tugas
Merancang arsitektur database (Mongoose models), tenant scoping (`standalone` vs `saas`), logika kalkulasi status keterlambatan & durasi, serta kontrak REST API (`docs/api-spec.md`) dan `ADR-006` untuk Modul Absensi Batch 1 (`402` Shift & Jadwal, `406` Kalender Libur, `401` Log Absensi).

## Referensi
- Desain UI: [UI-011](../../design/UI-011-absensi-shift-kalender-batch1.md)
- Tiket Induk: [DES-011](../desain/DES-011-absensi-batch1-ui.md)

## Kriteria Selesai
- [x] `docs/adr/ADR-006-arsitektur-absensi-batch1.md` tertulis & terdaftar di `docs/adr/_index.md`.
- [x] `docs/api-spec.md` & `docs/route-map.md` diperbarui.
- [x] Tiket `SE-019` dibuat dan `ARC-009` ditutup `done`.

## Checklist Pengerjaan
- [x] Tulis `ADR-006` & daftarkan di `docs/adr/_index.md`
- [x] Update `docs/api-spec.md` dengan endpoint `/api/attendance/*`
- [x] Update `docs/route-map.md` dengan rute `/attendance/*`
- [x] Buat `SE-019` & tutup `ARC-009`

## Log Progres
- 2026-12-06 12:32 — `ADR-006`, `api-spec.md`, & `route-map.md` selesai. Tiket `SE-019` dibuat. `ARC-009` ditutup `done`.
- 2026-12-06 12:31 — Tiket `ARC-009` dimulai (transisi multi-peran dari `DES-011`).

## Hasil
- Ringkasan: Desain 4 model MongoDB (`Shift`, `ShiftAssignment`, `Holiday`, `AttendanceLog`), isolasi tenant `ownerId`, kalkulasi telat/durasi otomatis, & 17 endpoint `/api/attendance/*`.
- Artefak: [ADR-006](../../adr/ADR-006-arsitektur-absensi-batch1.md), [api-spec.md](../../api-spec.md), [route-map.md](../../route-map.md)
- Verifikasi: n/a — dokumen arsitektur
- Handoff: [SE-019](../software-engineer/SE-019-implementasi-absensi-batch1.md)
