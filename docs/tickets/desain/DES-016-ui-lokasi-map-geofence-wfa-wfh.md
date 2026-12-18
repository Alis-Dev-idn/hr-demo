# DES-016: Spesifikasi UI Map Lokasi Kerja, Multi-Lokasi Pegawai, Geofence Absensi, & Approval WFA/WFH

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | PM-002 |
| Dari | PM (PM-002) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 21:44 |

## Tugas
Merancang `UI-016` berdasarkan `REQ-002` (AC-1..AC-6):
1. Komponen reusable `MapLocationPicker` (`react-leaflet`) dengan pin klik/drag, tombol "Gunakan Lokasi Saya", input koordinat, dan visualisasi lingkaran radius.
2. Pembaruan modal Lokasi Kerja (`MasterDataPage`), multi-select lokasi kerja di `EmployeesPage`, serta kartu Absen Hari Ini (WFO vs WFA/WFH) + tab/wadah **Pengajuan & Approval WFA/WFH** di `AttendanceLogPage`.

## Referensi
- Requirement: [REQ-002](../../requirements/REQ-002-lokasi-map-radius-dan-wfa-wfh.md)
- Tiket induk: [PM-002](../pm/PM-002-lokasi-map-radius-dan-wfa-wfh.md)

## Kriteria Selesai
- [x] `docs/design/UI-016-lokasi-map-geofence-wfa-wfh.md` selesai & terdaftar di `docs/design/_index.md`.
- [x] Tiket `ARC-014` dibuat untuk Architect.

## Checklist Pengerjaan
- [x] Rancang komponen `MapLocationPicker` dan pembaruan modal Master Lokasi + Pegawai.
- [x] Rancang alur UI Absen WFO/WFA/WFH & wadah Pengajuan/Approval WFA/WFH.
- [x] Tulis `UI-016` dan daftarkan di `docs/design/_index.md`.
- [x] Buat tiket `ARC-014`, tutup `DES-016` (`done`), sinkronkan `docs/tickets/_index.md`.

## Log Progres
- 2026-12-06 21:44 — `UI-016` selesai dan didaftarkan. Tiket `ARC-014` dibuat untuk Architect. `DES-016` ditutup (`done`).
- 2026-12-06 21:43 — Memulai peran Designer (`DES-016` in-progress).

## Hasil
- Ringkasan: Spesifikasi `UI-016` selesai mencakup `MapLocationPicker`, modal Lokasi Kerja + radius, multi-lokasi di Pegawai, serta mode WFO/WFA/WFH & tab Pengajuan/Approval di `AttendanceLogPage`.
- Artefak: `docs/design/UI-016-lokasi-map-geofence-wfa-wfh.md`, `docs/design/_index.md`, `docs/tickets/architect/ARC-014-arsitektur-lokasi-map-geofence-wfa-wfh.md`
- Verifikasi: n/a — dokumen desain UI
- Handoff: `ARC-014` (Architect)
