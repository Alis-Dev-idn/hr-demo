export interface UpsertApprovalRulesPayload {
  departmentId?: string | null;
  positionHierarchyIds?: string[];
  wfaPositionIds: string[];
  wfaStopPositionId?: string | null;
  leavePositionIds: string[];
  leaveStopPositionId?: string | null;
  overtimePositionIds: string[];
  overtimeStopPositionId?: string | null;
  shiftPositionIds: string[];
  shiftStopPositionId?: string | null;
  sppdPositionIds?: string[];
  sppdStopPositionId?: string | null;
  reimbursementPositionIds?: string[];
  reimbursementStopPositionId?: string | null;
  thrPositionIds?: string[];
  thrStopPositionId?: string | null;
  payrollPositionIds?: string[];
  payrollStopPositionId?: string | null;
  wfaEmployeeIds?: string[];
  leaveEmployeeIds?: string[];
  overtimeEmployeeIds?: string[];
  shiftEmployeeIds?: string[];
  sppdEmployeeIds?: string[];
  reimbursementEmployeeIds?: string[];
  thrEmployeeIds?: string[];
  payrollEmployeeIds?: string[];
  wfaEmployeeStages?: Array<{ mode: 'any' | 'all'; employeeIds: string[] }>;
  leaveEmployeeStages?: Array<{ mode: 'any' | 'all'; employeeIds: string[] }>;
  overtimeEmployeeStages?: Array<{ mode: 'any' | 'all'; employeeIds: string[] }>;
  shiftEmployeeStages?: Array<{ mode: 'any' | 'all'; employeeIds: string[] }>;
  sppdEmployeeStages?: Array<{ mode: 'any' | 'all'; employeeIds: string[] }>;
  reimbursementEmployeeStages?: Array<{ mode: 'any' | 'all'; employeeIds: string[] }>;
  thrEmployeeStages?: Array<{ mode: 'any' | 'all'; employeeIds: string[] }>;
  payrollEmployeeStages?: Array<{ mode: 'any' | 'all'; employeeIds: string[] }>;
  wfaSelfApprovalEmployeeIds?: string[];
  leaveSelfApprovalEmployeeIds?: string[];
  overtimeSelfApprovalEmployeeIds?: string[];
  shiftSelfApprovalEmployeeIds?: string[];
  sppdSelfApprovalEmployeeIds?: string[];
  reimbursementSelfApprovalEmployeeIds?: string[];
  thrSelfApprovalEmployeeIds?: string[];
  payrollSelfApprovalEmployeeIds?: string[];
}

export interface AttendanceImportEntryPreview {
  date: string;
  status: string;
  workMode: string;
  clockInAt: number | null;
  clockOutAt: number | null;
  lateMinutes: number;
  workDurationMinutes: number;
  notes?: string;
  rawCell: string;
}

export interface AttendanceImportRowPreview {
  rowNumber: number;
  excelName: string;
  matchedEmployeeId: string | null;
  matchedEmployeeName: string | null;
  matchedEmployeeNumber: string | null;
  hasUserAccount: boolean;
  matchStatus: 'matched' | 'unmatched' | 'no_user_account';
  entries: AttendanceImportEntryPreview[];
  summary: {
    total: number;
    present: number;
    tl: number;
    sick: number;
    excused: number;
    leave: number;
    absent: number;
  };
}

export interface AttendanceImportPreviewResponse {
  sheetName: string;
  periodLabel: string;
  detectedYear: number;
  totalEmployees: number;
  totalEntries: number;
  unmatchedCount: number;
  noUserAccountCount: number;
  rows: AttendanceImportRowPreview[];
}
