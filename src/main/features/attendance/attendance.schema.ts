import { z } from 'zod';
import { paginationSchema } from '../users/users.schema';

export const attendanceWorkModeSchema = z.enum(['wfo', 'wfa', 'wfh']);
export type AttendanceWorkMode = z.infer<typeof attendanceWorkModeSchema>;

export const wfaTypeSchema = z.enum(['wfa', 'wfh']);
export type WfaType = z.infer<typeof wfaTypeSchema>;

export const approvalChainStepSchema = z.object({
  stepOrder: z.number(),
  stepMode: z.enum(['any', 'all']).optional(),
  positionId: z.string().nullable().optional(),
  positionName: z.string().nullable().optional(),
  approverUserId: z.string(),
  approverName: z.string().nullable().optional(),
  status: z.enum(['pending', 'approved', 'rejected']),
  actedAt: z.number().nullable().optional(),
  notes: z.string().nullable().optional(),
});
export type ApprovalChainStepDto = z.infer<typeof approvalChainStepSchema>;

export const wfaRequestDtoSchema = z.object({
  id: z.string(),
  ownerId: z.string().nullable().optional(),
  idUser: z.string(),
  user: z
    .object({
      idUser: z.string(),
      username: z.string(),
      email: z.string().nullable().optional(),
      fullName: z.string().nullable().optional(),
      employeeNumber: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  date: z.string(),
  type: wfaTypeSchema,
  locationName: z.string(),
  address: z.string().nullable().optional(),
  latitude: z.number(),
  longitude: z.number(),
  reason: z.string(),
  status: z.enum(['pending', 'approved', 'rejected']),
  approvalChain: z.array(approvalChainStepSchema).optional(),
  currentStepIndex: z.number().optional(),
  currentApproverUserId: z.string().nullable().optional(),
  currentApproverUserIds: z.array(z.string()).optional(),
  reviewedBy: z.string().nullable().optional(),
  reviewedAt: z.number().nullable().optional(),
  reviewNotes: z.string().nullable().optional(),
  createdAt: z.number().optional(),
  updatedAt: z.number().optional(),
});
export type WfaRequestDto = z.infer<typeof wfaRequestDtoSchema>;

export const listWfaRequestsResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    items: z.array(wfaRequestDtoSchema),
    pagination: paginationSchema,
  }),
});

export const wfaMutationResponseSchema = z.object({
  success: z.literal(true),
  data: wfaRequestDtoSchema,
});

export const attendanceStatusSchema = z.enum([
  'present',
  'late',
  'excused',
  'sick',
  'leave',
  'absent',
]);
export type AttendanceStatus = z.infer<typeof attendanceStatusSchema>;

export const listLogsStatusSchema = z.enum([
  'present',
  'late',
  'excused',
  'sick',
  'leave',
  'absent',
  'not_logged',
]);
export type ListLogsStatus = z.infer<typeof listLogsStatusSchema>;

export const holidayTypeSchema = z.enum(['national', 'company']);
export type HolidayType = z.infer<typeof holidayTypeSchema>;

export const shiftDtoSchema = z.object({
  id: z.string(),
  ownerId: z.string().nullable().optional(),
  name: z.string(),
  code: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  lateToleranceMinutes: z.number(),
  workDays: z.array(z.number()),
  isDefault: z.boolean(),
  isActive: z.boolean(),
  createdAt: z.number().optional(),
  updatedAt: z.number().optional(),
});
export type ShiftDto = z.infer<typeof shiftDtoSchema>;

export const shiftAssignmentDtoSchema = z.object({
  id: z.string(),
  idUser: z.string(),
  user: z
    .object({
      idUser: z.string(),
      username: z.string(),
      email: z.string().nullable().optional(),
      fullName: z.string().nullable().optional(),
      employeeNumber: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  shiftId: z.string(),
  shift: z
    .object({
      id: z.string(),
      name: z.string(),
      code: z.string(),
      startTime: z.string(),
      endTime: z.string(),
    })
    .nullable()
    .optional(),
  effectiveDate: z.string(),
  updatedAt: z.number().optional(),
});
export type ShiftAssignmentDto = z.infer<typeof shiftAssignmentDtoSchema>;

export const holidayDtoSchema = z.object({
  id: z.string(),
  ownerId: z.string().nullable().optional(),
  date: z.string(),
  name: z.string(),
  type: holidayTypeSchema,
  description: z.string().nullable().optional(),
  createdAt: z.number().optional(),
  updatedAt: z.number().optional(),
});
export type HolidayDto = z.infer<typeof holidayDtoSchema>;

export const attendanceLogDtoSchema = z.object({
  id: z.string(),
  ownerId: z.string().nullable().optional(),
  idUser: z.string(),
  user: z
    .object({
      idUser: z.string(),
      username: z.string(),
      email: z.string().nullable().optional(),
      fullName: z.string().nullable().optional(),
      employeeNumber: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  date: z.string(),
  shiftId: z.string().nullable().optional(),
  shiftName: z.string().nullable().optional(),
  workMode: attendanceWorkModeSchema.optional().default('wfo'),
  clockInAt: z.number().nullable().optional(),
  clockOutAt: z.number().nullable().optional(),
  clockInLocation: z.string().nullable().optional(),
  clockOutLocation: z.string().nullable().optional(),
  clockInAddress: z.string().nullable().optional(),
  clockOutAddress: z.string().nullable().optional(),
  clockInLat: z.number().nullable().optional(),
  clockInLng: z.number().nullable().optional(),
  clockOutLat: z.number().nullable().optional(),
  clockOutLng: z.number().nullable().optional(),
  status: listLogsStatusSchema,
  lateMinutes: z.number().default(0),
  workDurationMinutes: z.number().default(0),
  notes: z.string().nullable().optional(),
  source: z.enum(['self', 'admin']).default('self'),
  createdAt: z.number().optional(),
  updatedAt: z.number().optional(),
});
export type AttendanceLogDto = z.infer<typeof attendanceLogDtoSchema>;

export const todayStatusSchema = z.object({
  date: z.string(),
  isWorkingDay: z.boolean(),
  selfAttendanceEnabled: z.boolean().optional().default(true),
  canAttend: z.boolean().optional().default(true),
  attendanceBlockReason: z.string().nullable().optional(),
  isAdminExempt: z.boolean().optional().default(false),
  holiday: holidayDtoSchema.nullable(),
  shift: shiftDtoSchema.nullable(),
  log: attendanceLogDtoSchema.nullable(),
  approvedWfaToday: wfaRequestDtoSchema.nullable().optional(),
});
export type TodayAttendanceStatus = z.infer<typeof todayStatusSchema>;

export const todayStatusResponseSchema = z.object({
  success: z.literal(true),
  data: todayStatusSchema,
});

export const logMutationResponseSchema = z.object({
  success: z.literal(true),
  data: attendanceLogDtoSchema,
});

export const listLogsResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    items: z.array(attendanceLogDtoSchema),
    summary: z.object({
      present: z.number(),
      late: z.number(),
      excused: z.number(),
      sick: z.number(),
      leave: z.number(),
      absent: z.number(),
      notLogged: z.number().optional().default(0),
    }),
    hasSubordinates: z.boolean().optional().default(false),
    pagination: paginationSchema,
  }),
});

export const listShiftsResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(shiftDtoSchema),
});

export const shiftMutationResponseSchema = z.object({
  success: z.literal(true),
  data: shiftDtoSchema,
});

export const listShiftAssignmentsResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(shiftAssignmentDtoSchema),
});

export const listHolidaysResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(holidayDtoSchema),
});

export const holidayMutationResponseSchema = z.object({
  success: z.literal(true),
  data: holidayDtoSchema,
});

export const okDeleteResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({ ok: z.boolean(), id: z.string() }),
});

// ─── Batch 2: Leave Quotas (405), Leaves (403), Overtimes (404) ──────────────

export const leaveTypeSchema = z.enum(['annual', 'sick', 'excused']);
export type LeaveType = z.infer<typeof leaveTypeSchema>;

export const approvalStatusSchema = z.enum(['pending', 'approved', 'rejected']);
export type ApprovalStatus = z.infer<typeof approvalStatusSchema>;

const attendanceUserRef = z
  .object({
    idUser: z.string(),
    username: z.string(),
    email: z.string().nullable().optional(),
    fullName: z.string().nullable().optional(),
    employeeNumber: z.string().nullable().optional(),
  })
  .nullable()
  .optional();

export const leaveQuotaDtoSchema = z.object({
  id: z.string(),
  idUser: z.string(),
  user: attendanceUserRef,
  year: z.number(),
  totalDays: z.number(),
  usedDays: z.number(),
  remainingDays: z.number(),
  updatedAt: z.number().optional(),
});
export type LeaveQuotaDto = z.infer<typeof leaveQuotaDtoSchema>;

export const leaveRequestDtoSchema = z.object({
  id: z.string(),
  idUser: z.string(),
  user: attendanceUserRef,
  leaveType: leaveTypeSchema,
  startDate: z.string(),
  endDate: z.string(),
  totalDays: z.number(),
  reason: z.string(),
  status: approvalStatusSchema,
  approvalChain: z.array(approvalChainStepSchema).optional(),
  currentStepIndex: z.number().optional(),
  currentApproverUserId: z.string().nullable().optional(),
  currentApproverUserIds: z.array(z.string()).optional(),
  reviewedBy: z.string().nullable().optional(),
  reviewedAt: z.number().nullable().optional(),
  reviewNotes: z.string().nullable().optional(),
  createdAt: z.number().optional(),
});
export type LeaveRequestDto = z.infer<typeof leaveRequestDtoSchema>;

export const overtimeDtoSchema = z.object({
  id: z.string(),
  idUser: z.string(),
  user: attendanceUserRef,
  date: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  durationMinutes: z.number(),
  reason: z.string(),
  status: approvalStatusSchema,
  approvalChain: z.array(approvalChainStepSchema).optional(),
  currentStepIndex: z.number().optional(),
  currentApproverUserId: z.string().nullable().optional(),
  currentApproverUserIds: z.array(z.string()).optional(),
  reviewedBy: z.string().nullable().optional(),
  reviewedAt: z.number().nullable().optional(),
  reviewNotes: z.string().nullable().optional(),
  createdAt: z.number().optional(),
});
export type OvertimeDto = z.infer<typeof overtimeDtoSchema>;

export const sppdApprovalStepSchema = approvalChainStepSchema;

export const sppdRequestDtoSchema = z.object({
  id: z.string(),
  idUser: z.string(),
  user: attendanceUserRef,
  destination: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  totalDays: z.number(),
  purpose: z.string(),
  transportMode: z.string().nullable().optional(),
  estimatedBudget: z.number().nullable().optional(),
  status: approvalStatusSchema,
  approvalChain: z.array(sppdApprovalStepSchema).optional(),
  currentStepIndex: z.number().optional(),
  currentApproverUserId: z.string().nullable().optional(),
  currentApproverUserIds: z.array(z.string()).optional(),
  reviewedBy: z.string().nullable().optional(),
  reviewedAt: z.number().nullable().optional(),
  reviewNotes: z.string().nullable().optional(),
  createdAt: z.number().optional(),
});
export type SppdRequestDto = z.infer<typeof sppdRequestDtoSchema>;

export const listSppdRequestsResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    items: z.array(sppdRequestDtoSchema),
    pagination: paginationSchema,
  }),
});

export const sppdMutationResponseSchema = z.object({
  success: z.literal(true),
  data: sppdRequestDtoSchema,
});

export const listLeaveQuotasResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(leaveQuotaDtoSchema),
});

export const leaveQuotaMutationResponseSchema = z.object({
  success: z.literal(true),
  data: leaveQuotaDtoSchema,
});

export const listLeaveRequestsResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    items: z.array(leaveRequestDtoSchema),
    pagination: paginationSchema,
  }),
});

export const leaveRequestMutationResponseSchema = z.object({
  success: z.literal(true),
  data: leaveRequestDtoSchema,
});

export const listOvertimesResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    items: z.array(overtimeDtoSchema),
    pagination: paginationSchema,
  }),
});

export const overtimeMutationResponseSchema = z.object({
  success: z.literal(true),
  data: overtimeDtoSchema,
});

// ─── My Shift (407) & Approval Rules (408) ───────────────────────────────────

export const myShiftAssignmentResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    assignment: z
      .object({
        id: z.string(),
        idUser: z.string(),
        shiftId: z.string(),
        effectiveDate: z.string(),
        updatedAt: z.number().nullable().optional(),
      })
      .nullable(),
    shift: z
      .object({
        id: z.string(),
        name: z.string(),
        code: z.string(),
        startTime: z.string(),
        endTime: z.string(),
        lateToleranceMinutes: z.number(),
        workDays: z.array(z.number()),
        isDefault: z.boolean(),
        isActive: z.boolean(),
      })
      .nullable(),
  }),
});
export type MyShiftAssignmentData = z.infer<typeof myShiftAssignmentResponseSchema>['data'];

export const approvalCapabilitiesSchema = z.object({
  isAdminOrSuper: z.boolean(),
  positionId: z.string().nullable(),
  positionName: z.string().nullable(),
  canApprove: z.object({
    wfa: z.boolean(),
    leave: z.boolean(),
    overtime: z.boolean(),
    shift: z.boolean(),
    sppd: z.boolean().optional().default(false),
    reimbursement: z.boolean().optional().default(false),
    thr: z.boolean().optional().default(false),
    payroll: z.boolean().optional().default(false),
  }),
});
export type ApprovalCapabilities = z.infer<typeof approvalCapabilitiesSchema>;

export const approvalCapabilitiesResponseSchema = z.object({
  success: z.literal(true),
  data: approvalCapabilitiesSchema,
});

export const employeeApprovalStageSchema = z.object({
  mode: z.enum(['any', 'all']).default('all'),
  employeeIds: z.array(z.string()).default([]),
});
export type EmployeeApprovalStageDto = z.infer<typeof employeeApprovalStageSchema>;

export const approvalRuleItemSchema = z.object({
  departmentId: z.string().nullable().optional(),
  positionHierarchyIds: z.array(z.string()).default([]),
  wfaPositionIds: z.array(z.string()),
  wfaStopPositionId: z.string().nullable().optional(),
  leavePositionIds: z.array(z.string()),
  leaveStopPositionId: z.string().nullable().optional(),
  overtimePositionIds: z.array(z.string()),
  overtimeStopPositionId: z.string().nullable().optional(),
  shiftPositionIds: z.array(z.string()),
  shiftStopPositionId: z.string().nullable().optional(),
  sppdPositionIds: z.array(z.string()).default([]),
  sppdStopPositionId: z.string().nullable().optional(),
  reimbursementPositionIds: z.array(z.string()).default([]),
  reimbursementStopPositionId: z.string().nullable().optional(),
  thrPositionIds: z.array(z.string()).default([]),
  thrStopPositionId: z.string().nullable().optional(),
  payrollPositionIds: z.array(z.string()).default([]),
  payrollStopPositionId: z.string().nullable().optional(),
  wfaEmployeeIds: z.array(z.string()).default([]),
  leaveEmployeeIds: z.array(z.string()).default([]),
  overtimeEmployeeIds: z.array(z.string()).default([]),
  shiftEmployeeIds: z.array(z.string()).default([]),
  sppdEmployeeIds: z.array(z.string()).default([]),
  reimbursementEmployeeIds: z.array(z.string()).default([]),
  thrEmployeeIds: z.array(z.string()).default([]),
  payrollEmployeeIds: z.array(z.string()).default([]),
  wfaEmployeeStages: z.array(employeeApprovalStageSchema).default([]),
  leaveEmployeeStages: z.array(employeeApprovalStageSchema).default([]),
  overtimeEmployeeStages: z.array(employeeApprovalStageSchema).default([]),
  shiftEmployeeStages: z.array(employeeApprovalStageSchema).default([]),
  sppdEmployeeStages: z.array(employeeApprovalStageSchema).default([]),
  reimbursementEmployeeStages: z.array(employeeApprovalStageSchema).default([]),
  thrEmployeeStages: z.array(employeeApprovalStageSchema).default([]),
  payrollEmployeeStages: z.array(employeeApprovalStageSchema).default([]),
  wfaSelfApprovalEmployeeIds: z.array(z.string()).default([]),
  leaveSelfApprovalEmployeeIds: z.array(z.string()).default([]),
  overtimeSelfApprovalEmployeeIds: z.array(z.string()).default([]),
  shiftSelfApprovalEmployeeIds: z.array(z.string()).default([]),
  sppdSelfApprovalEmployeeIds: z.array(z.string()).default([]),
  reimbursementSelfApprovalEmployeeIds: z.array(z.string()).default([]),
  thrSelfApprovalEmployeeIds: z.array(z.string()).default([]),
  payrollSelfApprovalEmployeeIds: z.array(z.string()).default([]),
  updatedAt: z.number().nullable().optional(),
});
export type ApprovalRuleItemDto = z.infer<typeof approvalRuleItemSchema>;

export const approvalEmployeeRefSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  employeeNumber: z.string(),
  positionName: z.string().nullable().optional(),
});
export type ApprovalEmployeeRefDto = z.infer<typeof approvalEmployeeRefSchema>;

export const approvalRulesDtoSchema = approvalRuleItemSchema.extend({
  departmentRules: z.array(approvalRuleItemSchema).optional(),
  employeeRefs: z.record(z.string(), approvalEmployeeRefSchema).optional(),
});
export type ApprovalRulesDto = z.infer<typeof approvalRulesDtoSchema>;

export const approvalRulesResponseSchema = z.object({
  success: z.literal(true),
  data: approvalRulesDtoSchema,
});
