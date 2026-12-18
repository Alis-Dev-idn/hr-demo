# ARC-010: Arsitektur Modul Absensi Batch 2 (`403`, `404`, `405`)

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Induk | DES-012 |
| Dari | Designer (DES-012) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 12:45 |

## Tugas
Merancang arsitektur database, aturan pemotongan kuota cuti otomatis, sinkronisasi ke `AttendanceLogModel` saat cuti/izin disetujui, serta kontrak API (`docs/api-spec.md`) dan `ADR-007` untuk Batch 2 (`405`, `403`, `404`).

## Kriteria Selesai
- [x] `ADR-007` tertulis & terdaftar di `docs/adr/_index.md`.
- [x] `docs/api-spec.md` & `docs/route-map.md` diperbarui.
- [x] Tiket `SE-021` dibuat & `ARC-010` ditutup `done`.

## Hasil
- Ringkasan: Desain 3 model (`LeaveQuota`, `LeaveRequest`, `Overtime`), sinkronisasi approval cuti ke `LeaveQuota` & `AttendanceLog`, dan 10 endpoint baru.
- Artefak: [ADR-007](../../adr/ADR-007-arsitektur-absensi-batch2.md), [api-spec.md](../../api-spec.md), [route-map.md](../../route-map.md)
- Handoff: [SE-021](../software-engineer/SE-021-implementasi-absensi-batch2.md)
