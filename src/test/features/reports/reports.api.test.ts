import { describe, expect, it, vi } from 'vitest';
import { http } from '../../../main/lib/http';
import {
  getAttendanceReportApi,
  getAttendanceTrendsApi,
  getDashboardSummaryApi,
  getMonitoringSummaryApi,
} from '../../../main/features/reports/reports.api';

describe('features/reports/reports.api', () => {
  it('fetches attendance report, monitoring summary, dashboard summary, and trends', async () => {
    const getSpy = vi.spyOn(http, 'get');
    getSpy.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          period: { startDate: '2026-01-01', endDate: '2026-01-31' },
          summary: {
            totalLogs: 10,
            present: 8,
            late: 1,
            excused: 0,
            sick: 0,
            leave: 1,
            absent: 0,
            wfaCount: 0,
            wfhCount: 0,
            totalLateMinutes: 10,
            totalWorkMinutes: 4800,
          },
          byDepartment: [],
          rows: [],
          pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
        },
      },
    });
    await getAttendanceReportApi({ startDate: '2026-01-01', endDate: '2026-01-31' });

    getSpy.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          systemMode: 'saas',
          totalAdmins: 2,
          activeAdmins: 2,
          inactiveAdmins: 0,
          totalUsers: 10,
          activeUsers: 10,
          inactiveUsers: 0,
          totalSubUsers: 8,
          totalRoles: 3,
          nearLimitAdmins: 0,
          exceededLimitAdmins: 0,
          adminQuotas: [],
        },
      },
    });
    await getMonitoringSummaryApi();

    getSpy.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          users: { active: 10, inactive: 0 },
          employees: { active: 8, permanent: 6, contract: 2, intern: 0, onboardingActive: 1 },
          attendanceToday: {
            date: '2026-01-15',
            present: 6,
            late: 1,
            leaveOrExcused: 0,
            myClockInAt: null,
            myClockOutAt: null,
            myStatus: null,
          },
          approvals: { pendingLeaves: 0, pendingOvertimes: 0 },
          master: { departments: 2, positions: 4, locations: 1, shifts: 2, upcomingHoliday: null },
        },
      },
    });
    await getDashboardSummaryApi();

    getSpy.mockResolvedValueOnce({
      data: { success: true, data: { period: 'daily', items: [] } },
    });
    await getAttendanceTrendsApi('daily');
    expect(getSpy).toHaveBeenCalled();
  });
});
