# PM-002: Lokasi Kerja Map & Radius Geofence, Multi-Lokasi Pegawai, serta Pengajuan & Approval WFA/WFH

| Field | Nilai |
|---|---|
| Peran | PM |
| Status | done |
| Jenis | requirement |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 21:48 |

## Tugas
Menyusun requirement dan mengorkestrasi fitur:
1. Titik map & radius geofence pada Master Lokasi Kerja (`react-leaflet`).
2. Satu pegawai dapat memiliki lebih dari 1 lokasi kerja (`locationIds`).
3. Validasi radius pada Clock In & Clock Out terhadap lokasi kerja pegawai (atau lokasi tenant aktif jika belum di-assign).
4. Opsi absen WFA/WFH di menu Absensi dengan pengajuan terlebih dahulu (wajib pilih titik/lokasi pada peta) serta wadah/halaman Approval WFA/WFH.

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | PM | PM-002 | done | REQ-002 disetujui |
| 2 | Designer | DES-016 | done | UI-016 disetujui |
| 3 | Architect | ARC-014 | done | ADR-011 + api-spec selesai |
| 4 | Software Engineer | SE-032 | done | Implementasi BE & FE selesai |
Jalur: Fitur standar (`PM → Designer → Architect → Software Engineer`, QC dilewati sesuai `project.md` 2026-12-02) · Level: standar · Mode: lanjut-terus
Dilewati: QC (instruksi eksplisit user 2026-12-02 di `.agent/memory/project.md`)

## Referensi
- Requirement: [REQ-002](../../requirements/REQ-002-lokasi-map-radius-dan-wfa-wfh.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-06 | Rantai peran berjenjang | `PM → Designer → Architect → Software Engineer` | user (1a) |
| 2026-12-06 | Acuan lokasi & radius absen | Prioritas lokasi milik pegawai (`locationIds`); jika kosong cocokkan lokasi aktif tenant (default radius 100m) | user (2a) |
| 2026-12-06 | Cakupan validasi radius | Clock In dan Clock Out (kecuali hari itu ada pengajuan WFA/WFH `approved`) | user (3a) |
| 2026-12-06 | Penempatan & mekanisme WFA/WFH | Terintegrasi di menu Absensi (`401`) dengan opsi WFO vs WFA/WFH, wajib pilih lokasi saat pengajuan, dan tersedia wadah Approval | user (4a + tambahan) |
| 2026-12-06 | Multi-lokasi per user/pegawai | Satu user/pegawai dapat di-assign lebih dari 1 lokasi kerja | user |
| 2026-12-06 | Library peta | `leaflet` (`1.9.4`), `react-leaflet` (`5.0.0`), `@types/leaflet` (`1.9.23`) + tile OpenStreetMap | user (5 setuju) |

## Kriteria Selesai
- [x] `REQ-002` disetujui dan terdaftar di `docs/requirements/_index.md`.
- [x] Tiket `DES-016` dibuat untuk Designer.

## Checklist Pengerjaan
- [x] Analisis permintaan & klarifikasi terpadu dengan user.
- [x] Tulis `REQ-002` dan daftarkan di `docs/requirements/_index.md`.
- [x] Buat tiket `DES-016` dan perbarui `docs/tickets/_index.md`.

## Log Progres
- 2026-12-06 21:43 — `REQ-002` selesai & disetujui; `DES-016` dibuat. Lanjut ke peran Designer.

## Hasil
- Ringkasan: Requirement `REQ-002` dengan AC-1..AC-6 selesai disusun dan disetujui.
- Artefak: `docs/requirements/REQ-002-lokasi-map-radius-dan-wfa-wfh.md`, `docs/requirements/_index.md`, `docs/tickets/desain/DES-016-ui-lokasi-map-geofence-wfa-wfh.md`
- Verifikasi: n/a — dokumen requirement
- Handoff: `DES-016` (Designer) — seluruh rantai selesai & ditutup (`done`) pada 2026-12-06.
