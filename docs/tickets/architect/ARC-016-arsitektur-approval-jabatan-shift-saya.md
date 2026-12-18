# ARC-016: Arsitektur Approval Berbasis Jabatan, Pengaturan Approval, & Isolasi Jadwal Shift Saya

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Induk | DES-019 |
| Dari | Designer (DES-019) |
| Dibuat | 2026-12-08 |
| Update | 2026-12-08 11:50 |

## Tugas
Merancang kontrak API, skema database MongoDB, katalog permission (`407`, `408`), aturan otorisasi approval berbasis jabatan (`MasterPosition`), serta isolasi data jadwal shift pegawai (`Jadwal Shift Saya`) untuk `hr-backend` dan `hr-frontend` sesuai [UI-019](../../design/UI-019-approval-shift-picker-preview.md).

## Referensi
- Desain: [UI-019](../../design/UI-019-approval-shift-picker-preview.md)
- Tiket Induk: [DES-019](../desain/DES-019-approval-shift-picker-preview.md)

## Keputusan & Klarifikasi
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-08 | Scope pegawai yang dapat di-approve jabatan approver | Semua pegawai dalam perusahaan/tenant yang sama (`ownerId`) | user (DES-019) |
| 2026-12-08 | Penempatan menu Pengaturan Approval & Jadwal Shift Saya | Keduanya di bawah grup Absensi (`400`) | user (DES-019) |
| 2026-12-08 | Penentu hak approval | Jabatan (`MasterPosition`) + Admin/SuperAdmin default penuh | user (DES-019) |

<!-- Level: penuh — menyentuh otorisasi approval lintas modul, 2 submenu baru, skema DB baru, & endpoint API baru. -->

## Kriteria Selesai
- [x] Kontrak API & skema data terdokumentasi jelas (modul Approval Rules, resolusi `canApprove`, Shift Saya, dan penegakan otorisasi di WFA/Leave/Overtime/Shift).
- [x] Peta file & komponen `hr-backend` dan `hr-frontend` terdokumentasi untuk SE.
- [x] Tiket `SE-040` dibuat di `docs/tickets/software-engineer/` (status `open`) dan `ARC-016` ditutup `done`.

## Checklist Pengerjaan
- [x] Baca `ARCHITECT_SKILL.md` dan rules wajib (`01`, `10`, `12`, `13`, `15`, `16`).
- [x] Audit skema/service existing (`employee.model.ts`, `settings.model.ts`, `attendance.service.ts`, `attendance-batch2.service.ts`, `permissions.data.ts`).
- [x] Tulis desain teknis lengkap & buat tiket handoff `SE-040` (`hr-frontend`) dan `SE-030` (`hr-backend`).

## Log Progres
- 2026-12-08 11:55 — Selesai: ADR-012 ditulis & didaftarkan di `docs/adr/_index.md`. Handoff ke `SE-030` (backend) dan `SE-040` (frontend).
- 2026-12-08 11:50 — Tiket `ARC-016` dibuat oleh Designer (`DES-019`) dan langsung dimulai oleh Architect dalam rantai `lanjut-terus`.
