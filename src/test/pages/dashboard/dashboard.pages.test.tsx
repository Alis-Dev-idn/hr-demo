import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as promotionsApi from '../../../main/features/promotions/promotions.api';
import * as reportsApi from '../../../main/features/reports/reports.api';
import { mockSuperAdminAuth, renderWithProviders } from '../../test-utils';
import { DashboardPage } from '../../../main/pages/dashboard/DashboardPage';
import { MonitoringDashboardPage } from '../../../main/pages/dashboard/MonitoringDashboardPage';

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AreaChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Area: () => null,
  BarChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Bar: () => null,
  XAxis: () => null,
  YAxis: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,
  Legend: () => null,
}));

describe('pages/dashboard', () => {
  it('renders DashboardPage and MonitoringDashboardPage', () => {
    mockSuperAdminAuth();
    vi.spyOn(reportsApi, 'getDashboardSummaryApi').mockResolvedValue({
      users: { active: 5, inactive: 1 },
      employees: { active: 5, permanent: 4, contract: 1, intern: 0, onboardingActive: 0 },
      attendanceToday: {
        date: '2026-12-14',
        present: 4,
        late: 1,
        leaveOrExcused: 0,
        myClockInAt: null,
        myClockOutAt: null,
        myStatus: null,
      },
      approvals: { pendingLeaves: 1, pendingOvertimes: 0 },
      master: { departments: 2, positions: 3, locations: 1, shifts: 2, upcomingHoliday: null },
    });
    vi.spyOn(reportsApi, 'getAttendanceTrendsApi').mockResolvedValue({ period: 'daily', items: [] });
    vi.spyOn(reportsApi, 'getMonitoringSummaryApi').mockResolvedValue({
      systemMode: 'saas',
      totalAdmins: 1,
      activeAdmins: 1,
      inactiveAdmins: 0,
      totalUsers: 5,
      activeUsers: 5,
      inactiveUsers: 0,
      totalSubUsers: 4,
      totalRoles: 2,
      nearLimitAdmins: 0,
      exceededLimitAdmins: 0,
      adminQuotas: [],
    });
    vi.spyOn(promotionsApi, 'getDashboardPromotionRemindersApi').mockResolvedValue({
      canViewOrg: true,
      isDesignated: false,
      yellowThresholdDays: 30,
      orgReminders: [],
      myReminders: [],
    });

    renderWithProviders(<DashboardPage />);
    renderWithProviders(<MonitoringDashboardPage />);
    expect(screen.getAllByText(/dashboard|monitoring/i).length).toBeGreaterThan(0);
  });
});
