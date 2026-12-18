# ARC-022: Arsitektur DB & Kontrak API Payroll Batch 1 (`303` Komponen & Struktur Gaji + `304` Pajak PPh 21 & BPJS)

| Field | Nilai |
|---|---|
| Peran | Architect |
| Status | done |
| Jenis | architecture |
| Prioritas | P1 |
| Induk | DES-031 |
| Dari | Designer (DES-031) |
| Dibuat | 2026-12-11 |
| Update | 2026-12-11 16:25 |

## Tugas
Menyusun ADR & kontrak API (`ADR-022` / `api-spec.md`) untuk Payroll Batch 1:
1. Skema DB MongoDB (`payroll_components`, `employee_salary_structures`, `payroll_tax_bpjs_settings`) yang scoped per `ownerId` (SaaS vs Standalone) dan siap untuk Batch 2–3 (`301` Proses Payroll, `307` Approval, `302` Slip Gaji, `305` Reimbursement, `306` THR/Bonus).
2. Kontrak endpoint `/api/payroll/components`, `/api/payroll/salary-structures`, dan `/api/payroll/tax-bpjs-settings` (+ endpoint simulasi hitung cepat).

## Referensi
- Desain UI: `docs/design/UI-029-payroll-batch1-komponen-pajak-bpjs.md`
- Tiket Induk: `docs/tickets/desain/DES-031-payroll-batch1-komponen-pajak-bpjs.md`

## Kriteria Selesai
- [x] `docs/adr/ADR-022-arsitektur-payroll-batch1.md` selesai & terdaftar di `docs/adr/_index.md`.
- [x] Tiket SE (`SE-069` di `hr-backend` & `SE-090` di `hr-frontend`) dibuat untuk implementasi.

## Log Progres
- 2026-12-11 16:28 — `ADR-017` selesai & terdaftar. Handoff ke SE (`SE-069` & `SE-090`).
- 2026-12-11 16:25 — Tiket dibuat dari handoff `DES-031` (`in-progress`).

## Hasil
- Ringkasan: Skema DB & kontrak API Payroll Batch 1 (`303` + `304`) ditetapkan di `ADR-017`.
- Artefak: `docs/adr/ADR-017-arsitektur-payroll-batch1.md`, `docs/adr/_index.md`
- Handoff: `SE-069` (`hr-backend`), `SE-090` (`hr-frontend`)
