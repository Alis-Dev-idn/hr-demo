import { describe, expect, it, vi } from 'vitest';
import { http } from '../../../main/lib/http';
import {
  applyAttendanceImportApi,
  clockInApi,
  clockOutApi,
  createHolidayApi,
  createLeaveRequestApi,
  createManualLogApi,
  createOvertimeApi,
  createShiftApi,
  createSppdRequestApi,
  createWfaRequestApi,
  deleteHolidayApi,
  deleteLeaveRequestApi,
  deleteOvertimeApi,
  deleteShiftApi,
  deleteSppdRequestApi,
  deleteWfaRequestApi,
  getApprovalRulesApi,
  getMyApprovalPermissionsApi,
  getMyShiftAssignmentApi,
  getTodayAttendanceApi,
  listAttendanceLogsApi,
  listHolidaysApi,
  listLeaveQuotasApi,
  listLeaveRequestsApi,
  listOvertimesApi,
  listShiftsApi,
  listSppdRequestsApi,
  listWfaRequestsApi,
  previewAttendanceImportApi,
  reviewLeaveRequestApi,
  reviewOvertimeApi,
  reviewSppdRequestApi,
  reviewWfaRequestApi,
  upsertApprovalRulesApi,
} from '../../../main/features/attendance/attendance.api';

const empRef = { id: 'e1', employeeNumber: 'EMP-1', fullName: 'Alice' };
const logItem = {
  id: 'log1',
  idUser: 'u1',
  employeeId: 'e1',
  employee: empRef,
  date: '2026-01-15',
  status: 'present' as const,
  workMode: 'wfo' as const,
  lateMinutes: 0,
  workDurationMinutes: 480,
};
const wfaItem = {
  id: 'w1',
  idUser: 'u1',
  employeeId: 'e1',
  employee: empRef,
  date: '2026-01-15',
  type: 'wfa' as const,
  locationName: 'Cafe',
  latitude: -6.2,
  longitude: 106.8,
  reason: 'Remote',
  status: 'pending' as const,
};
const shiftItem = {
  id: 's1',
  name: 'Pagi',
  code: 'PG',
  startTime: '08:00',
  endTime: '17:00',
  lateToleranceMinutes: 15,
  workDays: [1, 2, 3, 4, 5],
  isActive: true,
  isDefault: true,
};
const holidayItem = { id: 'h1', date: '2026-01-01', name: 'New Year', type: 'national' as const };
const leaveItem = {
  id: 'l1',
  idUser: 'u1',
  employeeId: 'e1',
  employee: empRef,
  leaveType: 'annual' as const,
  startDate: '2026-02-01',
  endDate: '2026-02-02',
  totalDays: 2,
  reason: 'Rest',
  status: 'pending' as const,
};
const overtimeItem = {
  id: 'o1',
  idUser: 'u1',
  employeeId: 'e1',
  employee: empRef,
  date: '2026-01-15',
  startTime: '17:00',
  endTime: '19:00',
  durationMinutes: 120,
  reason: 'Deploy',
  status: 'pending' as const,
};
const sppdItem = {
  id: 'sp1',
  idUser: 'u1',
  employeeId: 'e1',
  employee: empRef,
  destination: 'Bandung',
  purpose: 'Meeting',
  startDate: '2026-03-01',
  endDate: '2026-03-02',
  totalDays: 2,
  status: 'pending' as const,
};

describe('features/attendance/attendance.api', () => {
  it('calls today, clock-in/out, wfa, and log endpoints', async () => {
    const getSpy = vi.spyOn(http, 'get');
    const postSpy = vi.spyOn(http, 'post');
    const patchSpy = vi.spyOn(http, 'patch');
    const delSpy = vi.spyOn(http, 'delete');

    getSpy.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          hasEmployeeProfile: true,
          date: '2026-01-15',
          isWorkingDay: true,
          holiday: null,
          log: logItem,
          shift: shiftItem,
          isFlexibleHours: false,
          hasApprovedWfaToday: false,
          approvedWfa: null,
          requiresLocation: false,
          locations: [],
        },
      },
    });
    expect((await getTodayAttendanceApi()).date).toBe('2026-01-15');

    postSpy.mockResolvedValueOnce({ data: { success: true, data: logItem } });
    await clockInApi({ workMode: 'wfo' });
    postSpy.mockResolvedValueOnce({ data: { success: true, data: logItem } });
    await clockOutApi({ workMode: 'wfo' });

    getSpy.mockResolvedValueOnce({
      data: { success: true, data: { items: [wfaItem], pagination: { page: 1, limit: 10, total: 1, totalPages: 1 } } },
    });
    await listWfaRequestsApi({ page: 1 });
    postSpy.mockResolvedValueOnce({ data: { success: true, data: wfaItem } });
    await createWfaRequestApi({ date: '2026-01-15', type: 'wfa', locationName: 'Cafe', latitude: -6.2, longitude: 106.8, reason: 'Remote' });
    patchSpy.mockResolvedValueOnce({ data: { success: true, data: wfaItem } });
    await reviewWfaRequestApi('w1', { status: 'approved' });
    delSpy.mockResolvedValue({ data: { success: true, data: { ok: true, id: '1' } } });
    await deleteWfaRequestApi('w1');

    getSpy.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          items: [logItem],
          summary: { total: 1, present: 1, late: 0, excused: 0, sick: 0, leave: 0, absent: 0 },
          pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
        },
      },
    });
    await listAttendanceLogsApi({ page: 1 });
    postSpy.mockResolvedValueOnce({ data: { success: true, data: logItem } });
    await createManualLogApi({ employeeId: 'e1', date: '2026-01-15', status: 'present' });
  });

  it('calls shift, holiday, leave, overtime, sppd, approval, and import endpoints', async () => {
    const getSpy = vi.spyOn(http, 'get');
    const postSpy = vi.spyOn(http, 'post');
    const putSpy = vi.spyOn(http, 'put');
    const patchSpy = vi.spyOn(http, 'patch');
    const delSpy = vi.spyOn(http, 'delete');

    getSpy.mockResolvedValueOnce({ data: { success: true, data: [shiftItem] } });
    await listShiftsApi();
    postSpy.mockResolvedValueOnce({ data: { success: true, data: shiftItem } });
    await createShiftApi({ name: 'Pagi', code: 'PG', startTime: '08:00', endTime: '17:00', gracePeriodMinutes: 15, isDefault: true });
    delSpy.mockResolvedValue({ data: { success: true, data: { ok: true, id: '1' } } });
    await deleteShiftApi('s1');

    getSpy.mockResolvedValueOnce({ data: { success: true, data: [holidayItem] } });
    await listHolidaysApi();
    postSpy.mockResolvedValueOnce({ data: { success: true, data: holidayItem } });
    await createHolidayApi({ date: '2026-01-01', name: 'New Year', type: 'national' });
    delSpy.mockResolvedValue({ data: { success: true, data: { ok: true, id: '1' } } });
    await deleteHolidayApi('h1');

    getSpy.mockResolvedValueOnce({ data: { success: true, data: [] } });
    await listLeaveQuotasApi();

    getSpy.mockResolvedValueOnce({
      data: { success: true, data: { items: [leaveItem], pagination: { page: 1, limit: 10, total: 1, totalPages: 1 } } },
    });
    await listLeaveRequestsApi({ page: 1 });
    postSpy.mockResolvedValueOnce({ data: { success: true, data: leaveItem } });
    await createLeaveRequestApi({ leaveType: 'annual', startDate: '2026-02-01', endDate: '2026-02-02', reason: 'Rest' });
    patchSpy.mockResolvedValueOnce({ data: { success: true, data: leaveItem } });
    await reviewLeaveRequestApi('l1', { status: 'approved' });
    delSpy.mockResolvedValue({ data: { success: true, data: { ok: true, id: '1' } } });
    await deleteLeaveRequestApi('l1');

    getSpy.mockResolvedValueOnce({
      data: { success: true, data: { items: [overtimeItem], pagination: { page: 1, limit: 10, total: 1, totalPages: 1 } } },
    });
    await listOvertimesApi({ page: 1 });
    postSpy.mockResolvedValueOnce({ data: { success: true, data: overtimeItem } });
    await createOvertimeApi({ date: '2026-01-15', startTime: '17:00', endTime: '19:00', reason: 'Deploy' });
    patchSpy.mockResolvedValueOnce({ data: { success: true, data: overtimeItem } });
    await reviewOvertimeApi('o1', { status: 'approved' });
    delSpy.mockResolvedValue({ data: { success: true, data: { ok: true, id: '1' } } });
    await deleteOvertimeApi('o1');

    getSpy.mockResolvedValueOnce({
      data: { success: true, data: { items: [sppdItem], pagination: { page: 1, limit: 10, total: 1, totalPages: 1 } } },
    });
    await listSppdRequestsApi({ page: 1 });
    postSpy.mockResolvedValueOnce({ data: { success: true, data: sppdItem } });
    await createSppdRequestApi({ destination: 'Bandung', purpose: 'Meeting', startDate: '2026-03-01', endDate: '2026-03-02' });
    patchSpy.mockResolvedValueOnce({ data: { success: true, data: sppdItem } });
    await reviewSppdRequestApi('sp1', { status: 'approved' });
    delSpy.mockResolvedValue({ data: { success: true, data: { ok: true, id: '1' } } });
    await deleteSppdRequestApi('sp1');

    getSpy.mockResolvedValueOnce({ data: { success: true, data: { assignment: null, shift: null } } });
    await getMyShiftAssignmentApi();

    getSpy.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          isAdminOrSuper: true,
          positionId: 'p1',
          positionName: 'Mgr',
          canApprove: {
            wfa: true,
            leave: true,
            overtime: true,
            shift: true,
            sppd: true,
            reimbursement: true,
            thr: true,
            payroll: true,
          },
        },
      },
    });
    await getMyApprovalPermissionsApi();

    const rulesDto = {
      positionHierarchyIds: [],
      wfaPositionIds: [],
      leavePositionIds: [],
      overtimePositionIds: [],
      shiftPositionIds: [],
      sppdPositionIds: [],
      reimbursementPositionIds: [],
      thrPositionIds: [],
      payrollPositionIds: [],
      wfaEmployeeIds: [],
      leaveEmployeeIds: [],
      overtimeEmployeeIds: [],
      shiftEmployeeIds: [],
      sppdEmployeeIds: [],
      reimbursementEmployeeIds: [],
      thrEmployeeIds: [],
      payrollEmployeeIds: [],
      positions: [],
      employees: [],
    };
    getSpy.mockResolvedValueOnce({ data: { success: true, data: rulesDto } });
    await getApprovalRulesApi();
    putSpy.mockResolvedValueOnce({ data: { success: true, data: rulesDto } });
    await upsertApprovalRulesApi({ wfaPositionIds: [], leavePositionIds: [], overtimePositionIds: [], shiftPositionIds: [] });

    postSpy.mockResolvedValueOnce({ data: { data: { jobId: 'j1', status: 'queued' } } });
    await previewAttendanceImportApi(new File(['a'], 'att.xlsx'));
    postSpy.mockResolvedValueOnce({ data: { data: { jobId: 'j2', status: 'queued' } } });
    await applyAttendanceImportApi({ jobId: 'j2' });
    expect(postSpy).toHaveBeenCalled();
  });
});
