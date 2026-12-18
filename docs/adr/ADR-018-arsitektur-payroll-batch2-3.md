# ADR-018: Arsitektur Payroll & Kompensasi Batch 2 & 3 (`305` Reimbursement, `306` THR/Bonus, `301` Proses, `307` Approval, `302` Slip Gaji)

| Field | Nilai |
|---|---|
| Status | diterima |
| Requirement / Tiket | DES-032 / ARC-023 |
| Tanggal | 2026-12-11 |

## Konteks
Melanjutkan `ADR-017` (Batch 1), Batch 2 & 3 melengkapi seluruh siklus kompensasi dan penggajian (`305`, `306`, `301`, `307`, `302`) hingga penerbitan slip gaji.

## Keputusan
Menambahkan 4 koleksi baru di `src/models/payroll/payroll.model.ts` dan memperluas modul `src/modules/payroll/`:

### 1. Skema Data
- **`payroll_reimbursements`** (`PayrollReimbursementModel`):
  - `ownerId`, `employeeId`, `category` (`transport | medical | meal | equipment | other`), `expenseDate` (`YYYY-MM-DD`), `amount`, `description`, `receiptFileUrl` (opsional, dari `fileId` `/api/files/:fileId`), `status` (`pending | approved | rejected`), `rejectionReason`, `reviewedBy`, `reviewedAt`, `includedInPayrollId` (ObjectId opsional agar tidak dibayar ganda).
- **`payroll_thr_bonuses`** (`PayrollThrBonusModel`):
  - `ownerId`, `employeeId`, `kind` (`thr | bonus`), `title`, `periodYear`, `periodMonth`, `amount`, `basisNote`, `status` (`draft | approved | paid`), `approvedBy`, `approvedAt`, `includedInPayrollId`.
- **`payroll_runs`** (`PayrollRunModel`):
  - `ownerId`, `periodMonth` (1–12), `periodYear`, `cutoffStartDate`, `cutoffEndDate`, `includeReimbursements`, `includeThrBonuses`, `status` (`draft | pending_approval | approved | rejected`), `summary` (`employeeCount`, `totalGross`, `totalDeductions`, `totalTax`, `totalBpjsEmployee`, `totalBpjsCompany`, `totalNet`), `createdBy`, `submittedAt`, `reviewedBy`, `reviewedAt`, `rejectionReason`.
- **`payroll_slips`** (`PayrollSlipModel`):
  - `ownerId`, `payrollRunId`, `employeeId`, `employeeNumber`, `fullName`, `departmentName`, `positionName`, `ptkpStatus`, `periodMonth`, `periodYear`, `cutoffStartDate`, `cutoffEndDate`, `attendanceSummary` (`presentDays`, `absentDays`, `overtimeMinutes`), `baseSalary`, `earnings` (`Array<{ label, amount, category }>`), `deductions` (`Array<{ label, amount, category }>`), `totalEarnings`, `totalDeductions`, `bpjsEmployee`, `bpjsCompany`, `pph21Amount`, `netTakeHomePay`, `status` (`draft | issued`), `issuedAt`.

### 2. Kalkulasi Proses Payroll (`301`)
Saat `POST /api/payroll/runs` (atau `POST /api/payroll/runs/:id/recalculate`):
1. Tarik seluruh pegawai aktif milik `ownerId` + struktur gaji (`EmployeeSalaryStructureModel`).
2. Tarik rekap `AttendanceLogModel` pada `[cutoffStartDate, cutoffEndDate]` (hitung hari hadir `presentDays` & hari alpha `absentDays` berdasarkan hari kerja di rentang tanggal tersebut).
3. Tarik `OvertimeModel` berstatus `approved` pada `[cutoffStartDate, cutoffEndDate]` (upah lembur per jam = `(baseSalary / 173) * 1.5` sebagai standar sederhana yang jelas).
4. Tarik `PayrollReimbursementModel` (`status: 'approved'`, `includedInPayrollId: null`) dan `PayrollThrBonusModel` (`status: 'approved'`, `includedInPayrollId: null`) sesuai toggle.
5. Hitung BPJS & PPh 21 memakai `calculateBpjsBreakdown` dan `calculateMonthlyPph21` dari `payroll.calculator.ts`.
6. Saat `POST /api/payroll/runs/:id/approve` (`307`): kunci `payroll_runs` menjadi `approved`, ubah semua `payroll_slips` terkait menjadi `issued`, dan tandai `includedInPayrollId` pada reimbursement & THR/bonus yang ikut terhitung.

### 3. Kontrak Endpoint (`/api/payroll`)
- **Reimbursement (`305`):** `GET /reimbursements`, `POST /reimbursements`, `PATCH /reimbursements/:id/review`, `DELETE /reimbursements/:id`
- **THR & Bonus (`306`):** `GET /thr-bonuses`, `POST /thr-bonuses`, `POST /thr-bonuses/generate-thr`, `PATCH /thr-bonuses/:id/approve`, `DELETE /thr-bonuses/:id`
- **Proses Payroll (`301`) & Approval (`307`):** `GET /runs`, `GET /runs/:id`, `POST /runs`, `POST /runs/:id/recalculate`, `POST /runs/:id/submit`, `POST /runs/:id/approve`, `POST /runs/:id/reject`, `DELETE /runs/:id`
- **Slip Gaji (`302`):** `GET /payslips` (scoped ke pegawai sendiri jika bukan admin/tidak punya akses penuh), `GET /payslips/:id`
