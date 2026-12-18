import { cleanup, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as attendanceApi from '../../../main/features/attendance/attendance.api';
import * as employeesApi from '../../../main/features/employees/employees.api';
import * as reportsApi from '../../../main/features/reports/reports.api';
import * as settingsApi from '../../../main/features/settings/settings.api';
import { mockSuperAdminAuth, renderWithProviders } from '../../test-utils';
import { AttendanceImportPage } from '../../../main/pages/attendance/AttendanceImportPage';
import { AttendanceLogPage } from '../../../main/pages/attendance/AttendanceLogPage';
import { AttendanceReportPage } from '../../../main/pages/attendance/AttendanceReportPage';
import { HolidayCalendarPage } from '../../../main/pages/attendance/HolidayCalendarPage';
import { LeaveQuotaPage } from '../../../main/pages/attendance/LeaveQuotaPage';
import { LeaveRequestPage } from '../../../main/pages/attendance/LeaveRequestPage';
import { MyShiftPage } from '../../../main/pages/attendance/MyShiftPage';
import { OvertimePage } from '../../../main/pages/attendance/OvertimePage';
import { ShiftSchedulePage } from '../../../main/pages/attendance/ShiftSchedulePage';

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  BarChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Bar: () => null,
  PieChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Pie: () => null,
  Cell: () => null,
  XAxis: () => null,
  YAxis: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,
  Legend: () => null,
}));

describe('pages/attendance', () => {
  it('renders all 9 attendance domain pages', () => {
    mockSuperAdminAuth();
    vi.spyOn(attendanceApi, 'getTodayAttendanceApi').mockResolvedValue({
      date: '2026-12-14',
      isWorkingDay: true,
      holiday: null,
      log: null,
      shift: null,
      isFlexibleHours: false,
      hasApprovedWfaToday: false,
      approvedWfa: null,
      requiresLocation: false,
      locations: [],
    });
    vi.spyOn(attendanceApi, 'listAttendanceLogsApi').mockResolvedValue({
      items: [],
      summary: { total: 0, present: 0, late: 0, excused: 0, sick: 0, leave: 0, absent: 0 },
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
    vi.spyOn(attendanceApi, 'listWfaRequestsApi').mockResolvedValue({
      items: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
    vi.spyOn(attendanceApi, 'listShiftsApi').mockResolvedValue([]);
    vi.spyOn(attendanceApi, 'listShiftAssignmentsApi').mockResolvedValue([]);
    vi.spyOn(attendanceApi, 'getMyShiftAssignmentApi').mockResolvedValue({ assignment: null, shift: null });
    vi.spyOn(attendanceApi, 'listHolidaysApi').mockResolvedValue([]);
    vi.spyOn(attendanceApi, 'listLeaveQuotasApi').mockResolvedValue([]);
    vi.spyOn(attendanceApi, 'listLeaveRequestsApi').mockResolvedValue({
      items: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
    vi.spyOn(attendanceApi, 'listOvertimesApi').mockResolvedValue({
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
    vi.spyOn(reportsApi, 'getAttendanceReportApi').mockResolvedValue({
      period: { startDate: '2026-12-01', endDate: '2026-12-31' },
      summary: { totalLogs: 0, present: 0, late: 0, excused: 0, sick: 0, leave: 0, absent: 0, wfaCount: 0, wfhCount: 0, totalLateMinutes: 0, totalWorkMinutes: 0 },
      byDepartment: [],
      rows: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });

    for (const Page of [
      AttendanceImportPage,
      AttendanceLogPage,
      AttendanceReportPage,
      HolidayCalendarPage,
      LeaveQuotaPage,
      LeaveRequestPage,
      MyShiftPage,
      OvertimePage,
      ShiftSchedulePage,
    ]) {
      renderWithProviders(<Page />);
      cleanup();
    }
    renderWithProviders(<OvertimePage />);
    expect(screen.getAllByText(/lembur|overtime/i).length).toBeGreaterThan(0);
  });
});
