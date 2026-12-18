import { describe, expect, it, vi } from 'vitest';
import { http } from '../../../main/lib/http';
import {
  approvePayrollRunApi,
  approveThrBonusApi,
  createPayrollComponentApi,
  createPayrollRunApi,
  createReimbursementApi,
  createThrBonusApi,
  deletePayrollComponentApi,
  deletePayrollRunApi,
  deleteReimbursementApi,
  deleteThrBonusApi,
  exportPayslipPdfApi,
  generateThrMassApi,
  getPayrollAttendanceSummaryApi,
  getPayrollRunDetailApi,
  getTaxBpjsSettingsApi,
  listPayrollComponentsApi,
  listPayrollRunsApi,
  listPayslipsApi,
  listReimbursementsApi,
  listSalaryStructuresApi,
  listThrBonusesApi,
  recalculatePayrollRunApi,
  rejectPayrollRunApi,
  reviewReimbursementApi,
  reviewThrBonusApi,
  simulateTaxBpjsApi,
  submitPayrollRunApi,
  submitThrBonusApi,
  updatePayrollComponentApi,
  updatePayrollRunApi,
  upsertSalaryStructureApi,
  upsertTaxBpjsSettingsApi,
} from '../../../main/features/payroll/payroll.api';

const comp = { id: 'c1', code: 'TJ', name: 'Tunjangan', type: 'allowance' as const, calcMethod: 'fixed' as const, defaultAmount: 100000, isTaxable: true, isActive: true };
const taxSetting = {
  bpjs: { bpjsScheme: 'gross' as const, kesEmployeePct: 1, kesCompanyPct: 4, kesSalaryCap: 12000000, jhtEmployeePct: 2, jhtCompanyPct: 3.7, jpEmployeePct: 1, jpCompanyPct: 2, jpSalaryCap: 10000000, jkkCompanyPct: 0.24, jkmCompanyPct: 0.3 },
  pph21: { enabled: true, method: 'ter' as const, biayaJabatanPct: 5, biayaJabatanMaxMonthly: 500000, ptkpValues: { 'TK/0': 54000000, 'TK/1': 58500000, 'TK/2': 63000000, 'TK/3': 67500000, 'K/0': 58500000, 'K/1': 63000000, 'K/2': 67500000, 'K/3': 72000000 } },
};

describe('features/payroll/payroll.api', () => {
  it('calls payroll components, salary structures, tax/bpjs, reimbursements, thr, runs, and payslips', async () => {
    const getSpy = vi.spyOn(http, 'get').mockResolvedValue({ data: { success: true, data: {} } });
    const postSpy = vi.spyOn(http, 'post').mockResolvedValue({ data: { success: true, data: {} } });
    const putSpy = vi.spyOn(http, 'put').mockResolvedValue({ data: { success: true, data: {} } });
    const patchSpy = vi.spyOn(http, 'patch').mockResolvedValue({ data: { success: true, data: {} } });
    const delSpy = vi.spyOn(http, 'delete').mockResolvedValue({ data: {} });

    getSpy.mockResolvedValueOnce({ data: { success: true, data: [comp] } });
    await listPayrollComponentsApi({ search: 'tj', type: 'allowance', isActive: true });
    postSpy.mockResolvedValueOnce({ data: { success: true, data: comp } });
    await createPayrollComponentApi(comp);
    patchSpy.mockResolvedValueOnce({ data: { success: true, data: comp } });
    await updatePayrollComponentApi('c1', { name: 'TJ 2' });
    delSpy.mockResolvedValueOnce({ data: {} });
    await deletePayrollComponentApi('c1');

    getSpy.mockResolvedValueOnce({ data: { success: true, data: { items: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 1 } } } });
    await listSalaryStructuresApi({ search: 'a' });
    putSpy.mockResolvedValueOnce({ data: { success: true, data: {} } });
    await upsertSalaryStructureApi('e1', { baseSalary: 5000000, ptkpStatus: 'TK/0', participateBpjsKes: true, participateBpjsTk: true, components: [] });

    getSpy.mockResolvedValueOnce({ data: { success: true, data: taxSetting } });
    await getTaxBpjsSettingsApi();
    putSpy.mockResolvedValueOnce({ data: { success: true, data: taxSetting } });
    await upsertTaxBpjsSettingsApi({});
    postSpy.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          grossMonthly: 5000000,
          ptkpStatus: 'TK/0',
          bpjs: { kesEmployee: 0, kesCompany: 0, jhtEmployee: 0, jhtCompany: 0, jpEmployee: 0, jpCompany: 0, jkkCompany: 0, jkmCompany: 0, totalEmployee: 0, totalCompany: 0 },
          pph21: { method: 'ter', terCategory: 'A', effectiveRatePct: 0, taxMonthly: 0, taxableIncome: 5000000, annualGross: 60000000, annualPtkp: 54000000, pkp: 6000000, ratePct: 0, monthlyTax: 0 },
          netTakeHomePay: 5000000,
        },
      },
    });
    await simulateTaxBpjsApi({ grossSalary: 5000000, ptkpStatus: 'TK/0', participateBpjsKes: true, participateBpjsTk: true });

    const reimbItem = {
      id: 'r1',
      employeeId: 'e1',
      employeeNumber: 'EMP-1',
      fullName: 'Alice',
      category: 'transport' as const,
      title: 'Grab',
      description: 'Grab',
      amount: 50000,
      expenseDate: '2026-01-01',
      status: 'pending' as const,
      createdAt: 1000,
    };
    getSpy.mockResolvedValueOnce({ data: { success: true, data: { items: [reimbItem], pagination: { page: 1, limit: 10, total: 1, totalPages: 1 } } } });
    await listReimbursementsApi({ status: 'pending' });
    postSpy.mockResolvedValueOnce({ data: { success: true, data: reimbItem } });
    await createReimbursementApi({ category: 'transport', title: 'Grab', amount: 50000, expenseDate: '2026-01-01' });
    patchSpy.mockResolvedValueOnce({ data: { success: true, data: reimbItem } });
    await reviewReimbursementApi('r1', 'approved');
    delSpy.mockResolvedValueOnce({ data: {} });
    await deleteReimbursementApi('r1');

    const thrItem = {
      id: 't1',
      employeeId: 'e1',
      employeeNumber: 'EMP-1',
      fullName: 'Alice',
      kind: 'thr' as const,
      title: 'THR 2026',
      periodMonth: 4,
      periodYear: 2026,
      amount: 5000000,
      status: 'draft' as const,
      createdAt: 1000,
    };
    getSpy.mockResolvedValueOnce({ data: { success: true, data: [thrItem] } });
    await listThrBonusesApi({ year: 2026 });
    postSpy.mockResolvedValueOnce({ data: { success: true, data: thrItem } });
    await createThrBonusApi({ employeeId: 'e1', type: 'thr', year: 2026, amount: 5000000 });
    postSpy.mockResolvedValueOnce({ data: { success: true, data: { ok: true, createdCount: 1 } } });
    await generateThrMassApi({ year: 2026 });
    await submitThrBonusApi('t1');
    await reviewThrBonusApi('t1', 'approved');
    await approveThrBonusApi('t1');
    await deleteThrBonusApi('t1');

    const runItem = {
      id: 'run1',
      periodMonth: 1,
      periodYear: 2026,
      cutoffStartDate: '2026-01-01',
      cutoffEndDate: '2026-01-31',
      includeReimbursements: true,
      includeThrBonuses: true,
      status: 'draft' as const,
      summary: { employeeCount: 0, totalGross: 0, totalDeductions: 0, totalTax: 0, totalBpjsEmployee: 0, totalBpjsCompany: 0, totalNet: 0 },
      createdAt: 1000,
    };
    getSpy.mockResolvedValueOnce({ data: { success: true, data: { summaryByEmployee: {} } } });
    await getPayrollAttendanceSummaryApi({ employeeIds: ['e1'], startDate: '2026-01-01', endDate: '2026-01-31' });
    getSpy.mockResolvedValueOnce({ data: { success: true, data: [runItem] } });
    await listPayrollRunsApi({ year: 2026 });
    getSpy.mockResolvedValueOnce({ data: { success: true, data: { run: runItem, slips: [] } } });
    await getPayrollRunDetailApi('run1');
    postSpy.mockResolvedValueOnce({ data: { success: true, data: { id: 'run1' } } });
    await createPayrollRunApi({ month: 1, year: 2026, periodStart: '2026-01-01', periodEnd: '2026-01-31' });
    putSpy.mockResolvedValueOnce({ data: { success: true, data: runItem } });
    await updatePayrollRunApi('run1', { notes: 'ok' });
    postSpy.mockResolvedValueOnce({ data: { success: true, data: {} } });
    await recalculatePayrollRunApi('run1');
    postSpy.mockResolvedValueOnce({ data: { success: true, data: {} } });
    await submitPayrollRunApi('run1');
    postSpy.mockResolvedValueOnce({ data: { success: true, data: {} } });
    await approvePayrollRunApi('run1');
    postSpy.mockResolvedValueOnce({ data: { success: true, data: {} } });
    await rejectPayrollRunApi('run1', 'wrong');
    delSpy.mockResolvedValueOnce({ data: {} });
    await deletePayrollRunApi('run1');

    getSpy.mockResolvedValueOnce({ data: { success: true, data: { items: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 1 } } } });
    await listPayslipsApi({ year: 2026 });
    postSpy.mockResolvedValueOnce({ data: { success: true, data: { jobId: 'j1', status: 'queued' } } });
    await exportPayslipPdfApi('s1');
    expect(getSpy).toHaveBeenCalled();
  });
});
