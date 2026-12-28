import { http } from '../../lib/http';
import { downloadExcelEndpointApi } from '../jobs/jobs.api';
import {
  approvalCapabilitiesResponseSchema,
  approvalRulesResponseSchema,
  holidayMutationResponseSchema,
  leaveQuotaMutationResponseSchema,
  leaveRequestMutationResponseSchema,
  listHolidaysResponseSchema,
  listLeaveQuotasResponseSchema,
  listLeaveRequestsResponseSchema,
  listLogsResponseSchema,
  listOvertimesResponseSchema,
  listShiftAssignmentsResponseSchema,
  listShiftsResponseSchema,
  listSppdRequestsResponseSchema,
  listWfaRequestsResponseSchema,
  logMutationResponseSchema,
  myShiftAssignmentResponseSchema,
  okDeleteResponseSchema,
  overtimeMutationResponseSchema,
  shiftMutationResponseSchema,
  sppdMutationResponseSchema,
  todayStatusResponseSchema,
  wfaMutationResponseSchema,
  type ApprovalCapabilities,
  type ApprovalRulesDto,
  type ApprovalStatus,
  type AttendanceLogDto,
  type AttendanceStatus,
  type ListLogsStatus,
  type AttendanceWorkMode,
  type HolidayDto,
  type HolidayType,
  type MyShiftAssignmentData,
  type LeaveQuotaDto,
  type LeaveRequestDto,
  type LeaveType,
  type OvertimeDto,
  type ShiftAssignmentDto,
  type ShiftDto,
  type SppdRequestDto,
  type TodayAttendanceStatus,
  type WfaRequestDto,
  type WfaType,
} from './attendance.schema';

export async function getTodayAttendanceApi(): Promise<TodayAttendanceStatus> {
  const res = await http.get('/attendance/today');
  return todayStatusResponseSchema.parse(res.data).data;
}

export async function clockInApi(payload: {
  workMode?: AttendanceWorkMode;
  latitude?: number | null;
  longitude?: number | null;
  location?: string;
  address?: string;
  notes?: string;
}): Promise<AttendanceLogDto> {
  const res = await http.post('/attendance/clock-in', payload);
  return logMutationResponseSchema.parse(res.data).data;
}

export async function clockOutApi(payload: {
  workMode?: AttendanceWorkMode;
  latitude?: number | null;
  longitude?: number | null;
  location?: string;
  address?: string;
  notes?: string;
}): Promise<AttendanceLogDto> {
  const res = await http.post('/attendance/clock-out', payload);
  return logMutationResponseSchema.parse(res.data).data;
}

export async function listWfaRequestsApi(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: ApprovalStatus | '';
  type?: WfaType | '';
}) {
  const clean: Record<string, string | number> = {
    page: params.page ?? 1,
    limit: params.limit ?? 5,
  };
  if (params.search?.trim()) clean.search = params.search.trim();
  if (params.status) clean.status = params.status;
  if (params.type) clean.type = params.type;
  const res = await http.get('/attendance/wfa', { params: clean });
  return listWfaRequestsResponseSchema.parse(res.data).data;
}

export async function createWfaRequestApi(payload: {
  date: string;
  type: WfaType;
  locationName: string;
  address?: string;
  latitude: number;
  longitude: number;
  reason: string;
}): Promise<WfaRequestDto> {
  const res = await http.post('/attendance/wfa', payload);
  return wfaMutationResponseSchema.parse(res.data).data;
}

export async function reviewWfaRequestApi(
  id: string,
  payload: { status: 'approved' | 'rejected'; reviewNotes?: string }
): Promise<WfaRequestDto> {
  const res = await http.patch(`/attendance/wfa/${id}/review`, payload);
  return wfaMutationResponseSchema.parse(res.data).data;
}

export async function deleteWfaRequestApi(id: string): Promise<void> {
  const res = await http.delete(`/attendance/wfa/${id}`);
  okDeleteResponseSchema.parse(res.data);
}

export async function listAttendanceLogsApi(params: {
  page?: number;
  limit?: number;
  search?: string;
  idUser?: string;
  startDate?: string;
  endDate?: string;
  status?: ListLogsStatus | '';
}) {
  const clean: Record<string, string | number> = {
    page: params.page ?? 1,
    limit: params.limit ?? 5,
  };
  if (params.search?.trim()) clean.search = params.search.trim();
  if (params.idUser) clean.idUser = params.idUser;
  if (params.startDate) clean.startDate = params.startDate;
  if (params.endDate) clean.endDate = params.endDate;
  if (params.status) clean.status = params.status;

  const res = await http.get('/attendance/logs', { params: clean });
  return listLogsResponseSchema.parse(res.data).data;
}

export async function createManualLogApi(payload: {
  idUser: string;
  date: string;
  shiftId?: string | null;
  clockInTime?: string | null;
  clockOutTime?: string | null;
  status: AttendanceStatus;
  notes?: string;
}): Promise<AttendanceLogDto> {
  const res = await http.post('/attendance/logs', payload);
  return logMutationResponseSchema.parse(res.data).data;
}

export async function updateAttendanceLogApi(
  id: string,
  payload: {
    shiftId?: string | null;
    clockInTime?: string | null;
    clockOutTime?: string | null;
    status?: AttendanceStatus;
    notes?: string;
  },
): Promise<AttendanceLogDto> {
  const res = await http.patch(`/attendance/logs/${id}`, payload);
  return logMutationResponseSchema.parse(res.data).data;
}

export async function deleteAttendanceLogApi(id: string): Promise<void> {
  const res = await http.delete(`/attendance/logs/${id}`);
  okDeleteResponseSchema.parse(res.data);
}

// ─── Shifts ──────────────────────────────────────────────────────────────────

export async function listShiftsApi(): Promise<ShiftDto[]> {
  const res = await http.get('/attendance/shifts');
  return listShiftsResponseSchema.parse(res.data).data;
}

export async function createShiftApi(payload: {
  name: string;
  code: string;
  startTime: string;
  endTime: string;
  lateToleranceMinutes: number;
  workDays: number[];
  isDefault: boolean;
  isActive: boolean;
}): Promise<ShiftDto> {
  const res = await http.post('/attendance/shifts', payload);
  return shiftMutationResponseSchema.parse(res.data).data;
}

export async function updateShiftApi(
  id: string,
  payload: Partial<{
    name: string;
    code: string;
    startTime: string;
    endTime: string;
    lateToleranceMinutes: number;
    workDays: number[];
    isDefault: boolean;
    isActive: boolean;
  }>,
): Promise<ShiftDto> {
  const res = await http.patch(`/attendance/shifts/${id}`, payload);
  return shiftMutationResponseSchema.parse(res.data).data;
}

export async function deleteShiftApi(id: string): Promise<void> {
  const res = await http.delete(`/attendance/shifts/${id}`);
  okDeleteResponseSchema.parse(res.data);
}

export async function listShiftAssignmentsApi(): Promise<ShiftAssignmentDto[]> {
  const res = await http.get('/attendance/shift-assignments');
  return listShiftAssignmentsResponseSchema.parse(res.data).data;
}

export async function assignShiftApi(payload: {
  idUser: string;
  shiftId: string;
  effectiveDate: string;
}): Promise<void> {
  await http.post('/attendance/shift-assignments', payload);
}

// ─── Holidays ────────────────────────────────────────────────────────────────

export async function listHolidaysApi(params?: {
  year?: number;
  type?: HolidayType | '';
}): Promise<HolidayDto[]> {
  const clean: Record<string, string | number> = {};
  if (params?.year) clean.year = params.year;
  if (params?.type) clean.type = params.type;
  const res = await http.get('/attendance/holidays', { params: clean });
  return listHolidaysResponseSchema.parse(res.data).data;
}

export async function createHolidayApi(payload: {
  date: string;
  name: string;
  type: HolidayType;
  description?: string;
}): Promise<HolidayDto> {
  const res = await http.post('/attendance/holidays', payload);
  return holidayMutationResponseSchema.parse(res.data).data;
}

export async function updateHolidayApi(
  id: string,
  payload: Partial<{
    date: string;
    name: string;
    type: HolidayType;
    description: string;
  }>,
): Promise<HolidayDto> {
  const res = await http.patch(`/attendance/holidays/${id}`, payload);
  return holidayMutationResponseSchema.parse(res.data).data;
}

export async function deleteHolidayApi(id: string): Promise<void> {
  const res = await http.delete(`/attendance/holidays/${id}`);
  okDeleteResponseSchema.parse(res.data);
}

// ─── Batch 2: Leave Quotas (405), Leaves (403), Overtimes (404) ──────────────

export async function listLeaveQuotasApi(params?: {
  year?: number;
  idUser?: string;
}): Promise<LeaveQuotaDto[]> {
  const clean: Record<string, string | number> = {};
  if (params?.year) clean.year = params.year;
  if (params?.idUser) clean.idUser = params.idUser;
  const res = await http.get('/attendance/leave-quotas', { params: clean });
  return listLeaveQuotasResponseSchema.parse(res.data).data;
}

export async function upsertLeaveQuotaApi(payload: {
  idUser: string;
  year: number;
  totalDays: number;
}): Promise<LeaveQuotaDto> {
  const res = await http.post('/attendance/leave-quotas', payload);
  return leaveQuotaMutationResponseSchema.parse(res.data).data;
}

export async function listLeaveRequestsApi(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: ApprovalStatus | '';
  leaveType?: LeaveType | '';
}) {
  const clean: Record<string, string | number> = {
    page: params.page ?? 1,
    limit: params.limit ?? 5,
  };
  if (params.search?.trim()) clean.search = params.search.trim();
  if (params.status) clean.status = params.status;
  if (params.leaveType) clean.leaveType = params.leaveType;
  const res = await http.get('/attendance/leaves', { params: clean });
  return listLeaveRequestsResponseSchema.parse(res.data).data;
}

export async function createLeaveRequestApi(payload: {
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
}): Promise<LeaveRequestDto> {
  const res = await http.post('/attendance/leaves', payload);
  return leaveRequestMutationResponseSchema.parse(res.data).data;
}

export async function reviewLeaveRequestApi(
  id: string,
  payload: { status: 'approved' | 'rejected'; reviewNotes?: string },
): Promise<LeaveRequestDto> {
  const res = await http.patch(`/attendance/leaves/${id}/review`, payload);
  return leaveRequestMutationResponseSchema.parse(res.data).data;
}

export async function deleteLeaveRequestApi(id: string): Promise<void> {
  const res = await http.delete(`/attendance/leaves/${id}`);
  okDeleteResponseSchema.parse(res.data);
}

export async function listOvertimesApi(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: ApprovalStatus | '';
}) {
  const clean: Record<string, string | number> = {
    page: params.page ?? 1,
    limit: params.limit ?? 5,
  };
  if (params.search?.trim()) clean.search = params.search.trim();
  if (params.status) clean.status = params.status;
  const res = await http.get('/attendance/overtimes', { params: clean });
  return listOvertimesResponseSchema.parse(res.data).data;
}

export async function createOvertimeApi(payload: {
  date: string;
  startTime: string;
  endTime: string;
  reason: string;
}): Promise<OvertimeDto> {
  const res = await http.post('/attendance/overtimes', payload);
  return overtimeMutationResponseSchema.parse(res.data).data;
}

export async function reviewOvertimeApi(
  id: string,
  payload: { status: 'approved' | 'rejected'; reviewNotes?: string },
): Promise<OvertimeDto> {
  const res = await http.patch(`/attendance/overtimes/${id}/review`, payload);
  return overtimeMutationResponseSchema.parse(res.data).data;
}

export async function deleteOvertimeApi(id: string): Promise<void> {
  const res = await http.delete(`/attendance/overtimes/${id}`);
  okDeleteResponseSchema.parse(res.data);
}

// ─── SPPD (308) ──────────────────────────────────────────────────────────────

export async function listSppdRequestsApi(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: ApprovalStatus | '';
}) {
  const clean: Record<string, string | number> = {
    page: params.page ?? 1,
    limit: params.limit ?? 5,
  };
  if (params.search?.trim()) clean.search = params.search.trim();
  if (params.status) clean.status = params.status;
  const res = await http.get('/attendance/sppd', { params: clean });
  return listSppdRequestsResponseSchema.parse(res.data).data;
}

export async function createSppdRequestApi(payload: {
  destination: string;
  startDate: string;
  endDate: string;
  purpose: string;
  transportMode?: string;
  estimatedBudget?: number | null;
}): Promise<SppdRequestDto> {
  const res = await http.post('/attendance/sppd', payload);
  return sppdMutationResponseSchema.parse(res.data).data;
}

export async function reviewSppdRequestApi(
  id: string,
  payload: { status: 'approved' | 'rejected'; reviewNotes?: string }
): Promise<SppdRequestDto> {
  const res = await http.patch(`/attendance/sppd/${id}/review`, payload);
  return sppdMutationResponseSchema.parse(res.data).data;
}

export async function deleteSppdRequestApi(id: string): Promise<void> {
  const res = await http.delete(`/attendance/sppd/${id}`);
  okDeleteResponseSchema.parse(res.data);
}

// ─── My Shift (407) & Approval Rules (408) ───────────────────────────────────

export async function getMyShiftAssignmentApi(): Promise<MyShiftAssignmentData> {
  const res = await http.get('/attendance/shift-assignments/me');
  return myShiftAssignmentResponseSchema.parse(res.data).data;
}

export async function getMyApprovalPermissionsApi(): Promise<ApprovalCapabilities> {
  const res = await http.get('/attendance/approval-permissions/me');
  return approvalCapabilitiesResponseSchema.parse(res.data).data;
}

export async function getApprovalRulesApi(departmentId?: string): Promise<ApprovalRulesDto> {
  const res = await http.get('/attendance/approval-rules', {
    params: departmentId ? { departmentId } : undefined,
  });
  return approvalRulesResponseSchema.parse(res.data).data;
}

import type { UpsertApprovalRulesPayload } from '../../data/types/attendance.types';

export type {
  AttendanceImportEntryPreview,
  AttendanceImportPreviewResponse,
  AttendanceImportRowPreview,
} from '../../data/types/attendance.types';

export type { UpsertApprovalRulesPayload };

export async function upsertApprovalRulesApi(
  payload: UpsertApprovalRulesPayload
): Promise<ApprovalRulesDto> {
  const res = await http.put('/attendance/approval-rules', payload);
  return approvalRulesResponseSchema.parse(res.data).data;
}

export async function previewAttendanceImportApi(
  file: File,
  year?: number
): Promise<{ jobId: string; status: string }> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await http.post('/attendance/logs/import/preview', formData, {
    params: year ? { year } : undefined,
  });
  return (res.data as { data: { jobId: string; status: string } }).data;
}

export async function applyAttendanceImportApi(payload: {
  jobId: string;
  overrides?: Record<string, string>;
  overwriteExisting?: boolean;
}): Promise<{
  jobId: string;
  status: string;
  result?: {
    savedLogs: number;
    skippedExisting: number;
    skippedEmployees: { excelName: string; reason: string }[];
  };
}> {
  const res = await http.post('/attendance/logs/import/apply', payload);
  return (
    res.data as {
      data: {
        jobId: string;
        status: string;
        result?: {
          savedLogs: number;
          skippedExisting: number;
          skippedEmployees: { excelName: string; reason: string }[];
        };
      };
    }
  ).data;
}

export async function downloadAttendanceImportTemplateApi(params?: {
  month?: number;
  year?: number;
}): Promise<void> {
  const clean: Record<string, number> = {};
  if (params?.month) clean.month = params.month;
  if (params?.year) clean.year = params.year;
  return downloadExcelEndpointApi(
    '/attendance/logs/import/template',
    'template-import-absensi.xlsx',
    clean,
  );
}
