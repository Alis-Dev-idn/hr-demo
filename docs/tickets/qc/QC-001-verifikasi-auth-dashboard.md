# QC-001: Verifikasi Fungsional & Visual SE-001

| Field | Nilai |
|---|---|
| Peran | QC |
| Status | open |
| Jenis | review-qc |
| Prioritas | P1 |
| Severity | n/a |
| Induk | PM-001 |
| Dari | Software Engineer (SE-001) |
| Dibuat | 2026-12-02 |
| Update | 2026-12-02 14:48 |

## Tugas
Memverifikasi implementasi `SE-001` terhadap seluruh Acceptance Criteria (`AC-1..AC-11` pada `REQ-001`) dan spesifikasi desain `UI-001`, termasuk uji live bersama `hr-backend` pada `/login`, `/forgot-password`, dan `/dashboard`.

## Referensi
- Requirement: [REQ-001](../../requirements/REQ-001-auth-dashboard-shell.md)
- Desain: [UI-001](../../design/UI-001-auth-dashboard-shell.md)
- Implementasi: [SE-001](../software-engineer/SE-001-setup-auth-dashboard-shell.md)

## Kriteria Selesai
- [ ] Laporan `docs/reports/qc/QC-001-auth-dashboard-shell.md` dibuat dan terdaftar di `docs/reports/_index.md`.
- [ ] Seluruh AC (`AC-1..AC-11`) diverifikasi dengan bukti dan verdict (`PASS` / `FAIL`) tercatat.

## Checklist Pengerjaan
- [ ] Verifikasi build (`npm.cmd run typecheck`, `npm.cmd run build`).
- [ ] Uji alur Login (valid, invalid, error 401), Forgot Password (valid, invalid), Dashboard Shell (`/users/me`), Route Guards, dan Logout bersama `hr-backend`.
- [ ] Uji switch bahasa ID ↔ EN dan responsivitas (375px, 768px, 1280px+).
- [ ] Tulis laporan `QC-001` dan tutup tiket.

## Log Progres
- 2026-12-02 14:48 — Tiket dibuat oleh SE dari `SE-001`.

## Hasil
- Ringkasan:
- Artefak:
- Verifikasi:
- Handoff:
