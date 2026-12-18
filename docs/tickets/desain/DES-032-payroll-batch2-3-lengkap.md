# DES-032: Spesifikasi UI Payroll Batch 2 & 3 (`305` Reimbursement, `306` THR/Bonus, `301` Proses, `307` Approval, `302` Slip Gaji)

| Field | Nilai |
|---|---|
| Peran | Designer |
| Status | done |
| Jenis | design |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung — lanjutan rantai `[Designer, Architect, Software Engineer]`) |
| Dibuat | 2026-12-11 |
| Update | 2026-12-11 16:38 |

## Rantai Eksekusi
| # | Peran | Tiket | Status | Catatan |
|---|---|---|---|---|
| 1 | Designer | DES-032 | done | Spesifikasi UI `UI-030` |
| 2 | Architect | ARC-023 | done | Skema DB & Kontrak API Batch 2 & 3 (`ADR-018`) |
| 3 | Software Engineer | SE-070 (BE), SE-091 (FE) | done | Implementasi penuh Batch 2 & 3 |

Jalur: Fitur Baru (`Designer → Architect → SE`, QC & unit test diabaikan sesuai `project.md`) · Level: `penuh` · Mode: `lanjut-terus`

## Tugas
Merancang spesifikasi UI untuk seluruh sisa submenu Payroll (`305`, `306`, `301`, `307`, `302`):
- `305` Reimbursement (`/payroll/reimbursements`)
- `306` THR & Bonus (`/payroll/thr-bonus`)
- `301` Proses Payroll (`/payroll/process`)
- `307` Approval Payroll (`/payroll/approvals`)
- `302` Slip Gaji (`/payroll/payslips`)

## Referensi
- `docs/design/UI-029-payroll-batch1-komponen-pajak-bpjs.md`

## Kriteria Selesai
- [x] `docs/design/UI-030-payroll-batch2-3-reimbursement-thr-proses-slip.md` selesai & terdaftar di `docs/design/_index.md`.
- [x] Tiket `ARC-023` dibuat untuk Architect.

## Log Progres
- 2026-12-11 16:38 — Tiket induk `DES-032` dibuat (`in-progress`), Level: penuh.

## Hasil
<!-- diisi saat status jadi done -->
