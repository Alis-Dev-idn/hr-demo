import { cleanup, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as attendanceApi from '../../../main/features/attendance/attendance.api';
import * as employeesApi from '../../../main/features/employees/employees.api';
import * as payrollApi from '../../../main/features/payroll/payroll.api';
import * as settingsApi from '../../../main/features/settings/settings.api';
import { mockSuperAdminAuth, renderWithProviders } from '../../test-utils';
import { PayrollApprovalsPage } from '../../../main/pages/payroll/PayrollApprovalsPage';
import { PayrollComponentsPage } from '../../../main/pages/payroll/PayrollComponentsPage';
import { PayrollPayslipsPage } from '../../../main/pages/payroll/PayrollPayslipsPage';
import { PayrollProcessDetailPage } from '../../../main/pages/payroll/PayrollProcessDetailPage';
import { PayrollProcessFormPage } from '../../../main/pages/payroll/PayrollProcessFormPage';
import { PayrollProcessPage } from '../../../main/pages/payroll/PayrollProcessPage';
import { PayrollReimbursementsPage } from '../../../main/pages/payroll/PayrollReimbursementsPage';
import { PayrollTaxBpjsPage } from '../../../main/pages/payroll/PayrollTaxBpjsPage';
import { PayrollThrBonusPage } from '../../../main/pages/payroll/PayrollThrBonusPage';
import { SppdPage } from '../../../main/pages/payroll/SppdPage';

describe('pages/payroll', () => {
  it('renders all 10 payroll domain pages', () => {
    mockSuperAdminAuth();
    vi.spyOn(payrollApi, 'listPayrollComponentsApi').mockResolvedValue([]);
    vi.spyOn(payrollApi, 'listSalaryStructuresApi').mockResolvedValue({
      items: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
    vi.spyOn(payrollApi, 'getTaxBpjsSettingsApi').mockResolvedValue({
      bpjs: { bpjsScheme: 'gross', kesEmployeePct: 1, kesCompanyPct: 4, kesSalaryCap: 12000000, jhtEmployeePct: 2, jhtCompanyPct: 3.7, jpEmployeePct: 1, jpCompanyPct: 2, jpSalaryCap: 10000000, jkkCompanyPct: 0.24, jkmCompanyPct: 0.3 },
      pph21: { enabled: true, method: 'ter', biayaJabatanPct: 5, biayaJabatanMaxMonthly: 500000, ptkpValues: { 'TK/0': 54000000, 'TK/1': 58500000, 'TK/2': 63000000, 'TK/3': 67500000, 'K/0': 58500000, 'K/1': 63000000, 'K/2': 67500000, 'K/3': 72000000 } },
    });
    vi.spyOn(payrollApi, 'listReimbursementsApi').mockResolvedValue({
      items: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
    vi.spyOn(payrollApi, 'listThrBonusesApi').mockResolvedValue([]);
    vi.spyOn(payrollApi, 'listPayrollRunsApi').mockResolvedValue([]);
    vi.spyOn(payrollApi, 'getPayrollRunDetailApi').mockResolvedValue({
      run: {
        id: 'run1',
        periodMonth: 12,
        periodYear: 2026,
        cutoffStartDate: '2026-12-01',
        cutoffEndDate: '2026-12-31',
        includeReimbursements: true,
        includeThrBonuses: true,
        status: 'draft',
        summary: { employeeCount: 0, totalGross: 0, totalDeductions: 0, totalTax: 0, totalBpjsEmployee: 0, totalBpjsCompany: 0, totalNet: 0 },
        targetEmployeeIds: [],
        createdAt: 1000,
      },
      slips: [],
    });
    vi.spyOn(payrollApi, 'listPayslipsApi').mockResolvedValue({
      items: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
    vi.spyOn(attendanceApi, 'listSppdRequestsApi').mockResolvedValue({
      items: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
    vi.spyOn(attendanceApi, 'getMyApprovalPermissionsApi').mockResolvedValue({
      isAdminOrSuper: true,
      positionId: null,
      positionName: null,
      canApprove: { wfa: true, leave: true, overtime: true, shift: true, sppd: true, reimbursement: true, thr: true, payroll: true },
    });
    vi.spyOn(employeesApi, 'listEmployeesApi').mockResolvedValue({
      items: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
    vi.spyOn(settingsApi, 'listDepartmentsApi').mockResolvedValue([]);
    vi.spyOn(settingsApi, 'listPositionsApi').mockResolvedValue([]);

    for (const Page of [
      PayrollApprovalsPage,
      PayrollComponentsPage,
      PayrollPayslipsPage,
      PayrollProcessDetailPage,
      PayrollProcessFormPage,
      PayrollProcessPage,
      PayrollReimbursementsPage,
      PayrollTaxBpjsPage,
      PayrollThrBonusPage,
      SppdPage,
    ]) {
      renderWithProviders(<Page />);
      cleanup();
    }
    renderWithProviders(<PayrollPayslipsPage />);
    expect(screen.getAllByText(/slip|payslip/i).length).toBeGreaterThan(0);
  });
});
