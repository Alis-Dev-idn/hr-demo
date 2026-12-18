# DES-011: Spesifikasi UI Modul Absensi Batch 1 (`401`, `402`, `406`)

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 12:31 |

## Tugas
Merancang spesifikasi UI lengkap untuk Modul Absensi Batch 1 yang mencakup:
1. `402` Shift & Jadwal (`/attendance/shifts`)
2. `406` Kalender Libur (`/attendance/holidays`)
3. `401` Log Absensi & Clock-In/Out (`/attendance/logs`)

## Referensi
- Katalog Permission: `src/data/permissions.data.ts` (`400`, `401`, `402`, `406`)
- Pola UI existing: [UI-008](../../design/UI-008-reusable-page-header-compact-tabs.md), [UI-009](../../design/UI-009-hierarki-user-dan-detail-user.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-06 | Cakupan pengerjaan | Batch 1 (`402`, `406`, `401`), lalu Batch 2 (`405`, `403`, `404`). | User |
| 2026-12-06 | Relasi entitas | Terhubung ke `idUser` (`UsersModel`) dengan isolasi tenant (`ownerId` di `saas`, global di `standalone`). | User |
| 2026-12-06 | Fitur `401` & `402` | Clock-in/out + input/koreksi Admin; status otomatis dari Shift & Kalender Libur; catatan + lokasi teks/opsional GPS tanpa upload file. | User |
| 2026-12-06 | Rantai peran | Berjenjang `[Designer, Architect, Software Engineer]` (`lanjut-terus`, `penuh`). | User |

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-011 | done | Spesifikasi `UI-011` disetujui |
| 2 | Architect | ARC-009 | done | `ADR-006` + `api-spec.md` selesai |
| 3 | Software Engineer | SE-019 | done | Implementasi `hr-backend` & `hr-frontend` selesai & terverifikasi build |
Jalur: Designer → Architect → Software Engineer · Level: penuh · Mode: lanjut-terus
Dilewati: PM, Security, QC (sesuai `.agent/memory/project.md`)

## Kriteria Selesai
- [x] `docs/design/UI-011-absensi-shift-kalender-batch1.md` lengkap dan terdaftar di `docs/design/_index.md`.
- [x] Tiket `ARC-009` dibuat dan `DES-011` ditutup `done`.

## Checklist Pengerjaan
- [x] Audit struktur `Sidebar.tsx` dan komponen reusable
- [x] Tulis `docs/design/UI-011-absensi-shift-kalender-batch1.md`
- [x] Daftarkan `UI-011` di `docs/design/_index.md`
- [x] Buat `ARC-009` & tutup `DES-011`

## Log Progres
- 2026-12-06 12:31 — `UI-011` selesai & terdaftar. Handoff ke Architect (`ARC-009`). Tiket ditutup `done`.
- 2026-12-06 12:30 — Level: penuh — modul domain baru lintas BE & FE. Tiket `DES-011` dimulai.

## Hasil
- Ringkasan: Spesifikasi UI lengkap untuk Modul Absensi Batch 1 (`401` Log Absensi, `402` Shift & Jadwal, `406` Kalender Libur) beserta grup Sidebar baru.
- Artefak: [UI-011](../../design/UI-011-absensi-shift-kalender-batch1.md)
- Verifikasi: n/a — dokumen desain
- Handoff: [ARC-009](../architect/ARC-009-arsitektur-absensi-batch1.md)
