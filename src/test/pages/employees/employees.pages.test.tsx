import { cleanup, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as employeesApi from '../../../main/features/employees/employees.api';
import * as promotionsApi from '../../../main/features/promotions/promotions.api';
import * as rolesApi from '../../../main/features/roles/roles.api';
import * as settingsApi from '../../../main/features/settings/settings.api';
import { mockSuperAdminAuth, renderWithProviders } from '../../test-utils';
import { ContractsPage } from '../../../main/pages/employees/ContractsPage';
import { EmployeeDetailPage } from '../../../main/pages/employees/EmployeeDetailPage';
import { EmployeeDocumentsPage } from '../../../main/pages/employees/EmployeeDocumentsPage';
import { EmployeeImportPage } from '../../../main/pages/employees/EmployeeImportPage';
import { EmployeesPage } from '../../../main/pages/employees/EmployeesPage';
import { OnboardingPage } from '../../../main/pages/employees/OnboardingPage';
import { OrgChartPage } from '../../../main/pages/employees/OrgChartPage';
import { PromotionsPage } from '../../../main/pages/employees/PromotionsPage';

describe('pages/employees', () => {
  it('renders all 8 employee domain pages', () => {
    mockSuperAdminAuth();
    vi.spyOn(employeesApi, 'listEmployeesApi').mockResolvedValue({
      items: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
    vi.spyOn(employeesApi, 'getEmployeeByIdApi').mockResolvedValue({
      id: 'e1',
      employeeNumber: 'EMP-1',
      fullName: 'Alice',
      joinDate: '2025-01-01',
      employmentStatus: 'permanent',
      locations: [],
      isFlexibleHours: false,
    });
    vi.spyOn(employeesApi, 'getEmployeePerformanceApi').mockResolvedValue({
      employee: { id: 'e1', employeeNumber: 'EMP-1', fullName: 'Alice', joinDate: '2025-01-01', employmentStatus: 'permanent', locations: [], isFlexibleHours: false },
      hasUserAccount: true,
      summary: { totalLogs: 0, present: 0, late: 0, excused: 0, sick: 0, leave: 0, absent: 0, totalWorkMinutes: 0, totalLateMinutes: 0, presentRate: 0 },
      logs: [],
      leaveRequests: [],
      overtimeRequests: [],
    });
    vi.spyOn(employeesApi, 'getOrgChartApi').mockResolvedValue([]);
    vi.spyOn(employeesApi, 'listContractsApi').mockResolvedValue([]);
    vi.spyOn(employeesApi, 'listDocumentsApi').mockResolvedValue([]);
    vi.spyOn(employeesApi, 'listOnboardingApi').mockResolvedValue([]);
    vi.spyOn(settingsApi, 'listDepartmentsApi').mockResolvedValue([]);
    vi.spyOn(settingsApi, 'listPositionsApi').mockResolvedValue([]);
    vi.spyOn(settingsApi, 'listLocationsApi').mockResolvedValue([]);
    vi.spyOn(rolesApi, 'listRolesApi').mockResolvedValue([]);
    vi.spyOn(promotionsApi, 'listPromotionsApi').mockResolvedValue({
      items: [],
      summary: { red: 0, yellow: 0, green: 0, totalActive: 0 },
      yellowThresholdDays: 30,
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
    vi.spyOn(promotionsApi, 'getPromotionSettingsApi').mockResolvedValue({
      yellowThresholdDays: 30,
      designatedPositionIds: [],
    });

    for (const Page of [
      EmployeesPage,
      EmployeeDetailPage,
      EmployeeImportPage,
      EmployeeDocumentsPage,
      ContractsPage,
      OnboardingPage,
      OrgChartPage,
      PromotionsPage,
    ]) {
      renderWithProviders(<Page />);
      cleanup();
    }
    renderWithProviders(<PromotionsPage />);
    expect(screen.getAllByText(/promosi|kenaikan/i).length).toBeGreaterThan(0);
  });
});
