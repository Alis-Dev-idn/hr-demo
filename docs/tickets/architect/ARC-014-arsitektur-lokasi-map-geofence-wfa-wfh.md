# ARC-014: Arsitektur Map Lokasi Kerja, Geofence Haversine, Multi-Lokasi Pegawai, & WFA/WFH

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Induk | PM-002 |
| Dari | Designer (DES-016) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 21:45 |

## Tugas
Merancang model data (`MasterLocationModel`, `EmployeeModel.locationIds`, `AttendanceLogModel`, `WfaRequestModel`), fungsi jarak Haversine, kontrak API di `docs/api-spec.md`, serta `ADR-011` untuk fitur Lokasi Map, Geofence Radius, dan Pengajuan/Approval WFA/WFH.

## Referensi
- Requirement: [REQ-002](../../requirements/REQ-002-lokasi-map-radius-dan-wfa-wfh.md)
- Desain: [UI-016](../../design/UI-016-lokasi-map-geofence-wfa-wfh.md)
- Tiket induk: [PM-002](../pm/PM-002-lokasi-map-radius-dan-wfa-wfh.md)

## Kriteria Selesai
- [x] `docs/adr/ADR-011-lokasi-map-geofence-wfa-wfh.md` selesai & terdaftar di `docs/adr/_index.md`.
- [x] `docs/api-spec.md` diperbarui untuk `/settings/locations`, `/employees`, `/attendance/clock-in`, `/attendance/clock-out`, dan `/attendance/wfa`.
- [x] Tiket `SE-032` dibuat untuk Software Engineer.

## Checklist Pengerjaan
- [x] Tulis `ADR-011` dan daftarkan di `docs/adr/_index.md`.
- [x] Perbarui `docs/api-spec.md`.
- [x] Buat tiket `SE-032`, tutup `ARC-014` (`done`), sinkronkan `docs/tickets/_index.md`.

## Log Progres
- 2026-12-06 21:45 — `ADR-011` dan `api-spec.md` selesai. Tiket `SE-032` dibuat untuk SE. `ARC-014` ditutup (`done`).
- 2026-12-06 21:44 — Memulai peran Architect (`ARC-014` in-progress).

## Hasil
- Ringkasan: Desain `ADR-011` dan kontrak API untuk koordinat & radius lokasi, multi-lokasi pegawai (`locationIds`), validasi Haversine di `clockIn`/`clockOut`, dan endpoint `/attendance/wfa`.
- Artefak: `docs/adr/ADR-011-lokasi-map-geofence-wfa-wfh.md`, `docs/adr/_index.md`, `docs/api-spec.md`, `docs/tickets/software-engineer/SE-032-implementasi-lokasi-map-geofence-wfa-wfh.md`
- Verifikasi: n/a — dokumen arsitektur
- Handoff: `SE-032` (Software Engineer)
