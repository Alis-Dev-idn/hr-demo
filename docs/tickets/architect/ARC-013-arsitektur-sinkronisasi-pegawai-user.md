# ARC-013: Arsitektur Sinkronisasi Tambah Pegawai, Pembuatan Akun User, & Validasi Kuota

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Induk | DES-015 |
| Dari | Designer (DES-015) |
| Dibuat | 2026-12-06 |
| Update | 2026-12-06 21:24 |

## Tugas
Merancang arsitektur teknis, kontrak API `POST /api/employees` & `PATCH /api/employees/:id`, validasi atomik `employeeQuota` + `userQuota`, serta sinkronisasi status `inactive` → `isActive = false` pada akun user terkait sesuai `UI-015`.

## Referensi
- Requirement: [DES-015](../desain/DES-015-sinkronisasi-pegawai-dan-akun-user.md)
- Desain / ADR / API: [UI-015](../../design/UI-015-sinkronisasi-pegawai-akun-user.md), [ADR-005](../../adr/ADR-005-mode-sistem-dan-kuota-user.md), [ADR-008](../../adr/ADR-008-arsitektur-pengaturan-kepegawaian-laporan.md)

## Kriteria Selesai
- [x] `docs/adr/ADR-010-sinkronisasi-pegawai-dan-akun-user.md` ditulis & terdaftar di `docs/adr/_index.md`.
- [x] Kontrak API di `docs/api-spec.md` diperbarui untuk `POST /api/employees` (`createAccount` object) & `PATCH /api/employees/:id`.
- [x] Tiket implementasi `SE-031` dibuat untuk Software Engineer.

## Checklist Pengerjaan
- [x] Baca kontrak & kode terkait (`api-spec.md`, `employee.schema.ts`, `employee.service.ts`, `user.service.ts`, `employees.schema.ts`).
- [x] Tulis `ADR-010` dengan opsi, keputusan atomik (rollback jika salah satu gagal), & catatan keamanan.
- [x] Update `docs/api-spec.md` dan `docs/adr/_index.md`.
- [x] Buat tiket `SE-031`, tutup `ARC-013` (`done`), sinkronkan `docs/tickets/_index.md`.

## Log Progres
- 2026-12-06 21:24 — `ADR-010` dan pembaruan `docs/api-spec.md` selesai. Tiket `SE-031` dibuat untuk Software Engineer. `ARC-013` ditutup (`done`).
- 2026-12-06 21:23 — Memulai peran Architect (`ARC-013` in-progress).

## Hasil
- Ringkasan: Desain atomik `POST /api/employees` dengan `createAccount` opsional + compensating rollback dan sinkronisasi status `inactive` → `isActive = false` pada `PATCH /api/employees/:id`.
- Artefak: `docs/adr/ADR-010-sinkronisasi-pegawai-dan-akun-user.md`, `docs/adr/_index.md`, `docs/api-spec.md`, `docs/tickets/software-engineer/SE-031-implementasi-sinkronisasi-pegawai-user.md`
- Verifikasi: n/a — dokumen arsitektur dan kontrak API lengkap.
- Handoff: `SE-031` (Software Engineer)
