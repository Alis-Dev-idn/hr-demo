# SE-092: Revisi Frontend Payroll (`CurrencyInput` Global, Simulasi Detail, Struk Payroll, THR Draft→Ajukan, & Approval Settings)

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | done |
| Jenis | design-change |
| Prioritas | P1 |
| Induk | DES-033 |
| Dari | Designer (DES-033) |
| Dibuat | 2026-12-11 |
| Update | 2026-12-11 17:05 |

## Hasil
- Perubahan: `CurrencyInput.tsx` + `atoms/index.ts`, `PayrollComponentsPage.tsx` (CurrencyInput + simulasi detail hadir/alpha/pajak/BPJS/%), `PayrollProcessPage.tsx` (daftar ringkas + popup Struk Gaji), `PayrollThrBonusPage.tsx` (Draft→Ajukan→Approval + info generate massal), `ApprovalSettingsPage.tsx` (modul Reimbursement, THR, & Payroll), `PayrollTaxBpjsPage.tsx`, `PayrollReimbursementsPage.tsx`, `PayrollApprovalsPage.tsx`.
- Verifikasi: `npm.cmd run typecheck` & `npm.cmd run build` → 0 error.
- Handoff: Ditutup oleh Software Engineer (`project.md`).
