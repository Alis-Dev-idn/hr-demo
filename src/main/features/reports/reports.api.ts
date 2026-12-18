import { z } from 'zod';
import { http } from '../../lib/http';

export const attendanceReportRowSchema = z.object({
  idUser: z.string(),
  user: z
    .object({
      idUser: z.string(),
      username: z.string(),
      fullName: z.string().nullable().optional(),
      email: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  department: z
    .object({
      id: z.string(),
      name: z.string(),
      code: z.string(),
    })
    .nullable()
    .optional(),
  present: z.number(),
  late: z.number(),
  excused: z.number(),
  sick: z.number(),
  leave: z.number(),
  absent: z.number(),
  totalWorkMinutes: z.number(),
  totalLateMinutes: z.number(),
});

export const departmentStatSchema = z.object({
  departmentId: z.string(),
  departmentName: z.string(),
  departmentCode: z.string(),
  employeeCount: z.number(),
  totalLogs: z.number(),
  present: z.number(),
  late: z.number(),
  excused: z.number(),
  sick: z.number(),
  leave: z.number(),
  absent: z.number(),
  totalWorkMinutes: z.number(),
  presentRate: z.number(),
});
export type DepartmentStatDto = z.infer<typeof departmentStatSchema>;

export const attendanceReportResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    summary: z.object({
      totalLogs: z.number(),
      present: z.number(),
      late: z.number(),
      excused: z.number(),
      sick: z.number(),
      leave: z.number(),
      absent: z.number(),
      totalWorkMinutes: z.number(),
      totalLateMinutes: z.number(),
    }),
    rows: z.array(attendanceReportRowSchema),
    pagination: z
      .object({
        page: z.number(),
        limit: z.number(),
        total: z.number(),
        totalPages: z.number(),
      })
      .optional(),
    departmentStats: z
      .object({
        allDepartments: z.array(departmentStatSchema),
        topDiligent: z.array(departmentStatSchema),
        leastDiligent: z.array(departmentStatSchema),
      })
      .optional(),
  }),
});

export type AttendanceReportData = z.infer<typeof attendanceReportResponseSchema>['data'];

export async function getAttendanceReportApi(params: {
  startDate?: string;
  endDate?: string;
  search?: string;
  departmentId?: string;
  page?: number;
  limit?: number;
}): Promise<AttendanceReportData> {
  const clean: Record<string, string | number> = {};
  if (params.startDate) clean.startDate = params.startDate;
  if (params.endDate) clean.endDate = params.endDate;
  if (params.search?.trim()) clean.search = params.search.trim();
  if (params.departmentId) clean.departmentId = params.departmentId;
  if (params.page) clean.page = params.page;
  if (params.limit) clean.limit = params.limit;
  const res = await http.get('/reports/attendance', { params: clean });
  return attendanceReportResponseSchema.parse(res.data).data;
}

const exportJobResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    jobId: z.string(),
    status: z.string(),
  }),
});

export async function exportAttendanceReportApi(params: {
  format: 'excel' | 'pdf';
  startDate?: string;
  endDate?: string;
  search?: string;
  departmentId?: string;
}): Promise<{ jobId: string; status: string }> {
  const payload: Record<string, string> = { format: params.format };
  if (params.startDate) payload.startDate = params.startDate;
  if (params.endDate) payload.endDate = params.endDate;
  if (params.search?.trim()) payload.search = params.search.trim();
  if (params.departmentId) payload.departmentId = params.departmentId;
  const res = await http.post('/reports/attendance/export', payload);
  return exportJobResponseSchema.parse(res.data).data;
}

export async function exportEmployeeReportApi(params: {
  search?: string;
  departmentId?: string;
  positionId?: string;
  locationId?: string;
  employmentStatus?: string;
  gender?: string;
}): Promise<{ jobId: string; status: string }> {
  const payload: Record<string, string> = {};
  if (params.search?.trim()) payload.search = params.search.trim();
  if (params.departmentId) payload.departmentId = params.departmentId;
  if (params.positionId) payload.positionId = params.positionId;
  if (params.locationId) payload.locationId = params.locationId;
  if (params.employmentStatus) payload.employmentStatus = params.employmentStatus;
  if (params.gender) payload.gender = params.gender;
  const res = await http.post('/reports/employees/export', payload);
  return exportJobResponseSchema.parse(res.data).data;
}

export async function exportPayrollReportApi(params: {
  periodYear: number;
  departmentId?: string;
  status?: 'draft' | 'issued';
  search?: string;
}): Promise<{ jobId: string; status: string }> {
  const payload: Record<string, string | number> = {
    periodYear: params.periodYear,
  };
  if (params.departmentId) payload.departmentId = params.departmentId;
  if (params.status) payload.status = params.status;
  if (params.search?.trim()) payload.search = params.search.trim();
  const res = await http.post('/reports/payroll/export', payload);
  return exportJobResponseSchema.parse(res.data).data;
}

export const quotaItemSchema = z.object({
  limit: z.number().nullable(),
  used: z.number(),
  remaining: z.number().nullable(),
  isExceeded: z.boolean(),
});

export const adminQuotaMonitoringItemSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: z.string().nullable(),
  isActive: z.boolean(),
  userQuota: quotaItemSchema,
  employeeQuota: quotaItemSchema,
  createdAt: z.number().nullable(),
});

export const monitoringSummarySchema = z.object({
  systemMode: z.enum(['saas', 'standalone']),
  totalAdmins: z.number(),
  activeAdmins: z.number(),
  inactiveAdmins: z.number(),
  totalUsers: z.number(),
  activeUsers: z.number(),
  inactiveUsers: z.number(),
  totalSubUsers: z.number(),
  totalRoles: z.number(),
  nearLimitAdmins: z.number(),
  exceededLimitAdmins: z.number(),
  adminQuotas: z.array(adminQuotaMonitoringItemSchema),
});

export type MonitoringSummaryData = z.infer<typeof monitoringSummarySchema>;

export const monitoringSummaryResponseSchema = z.object({
  success: z.literal(true),
  data: monitoringSummarySchema,
});

export async function getMonitoringSummaryApi(): Promise<MonitoringSummaryData> {
  const res = await http.get('/reports/monitoring');
  return monitoringSummaryResponseSchema.parse(res.data).data;
}

export const dashboardSummaryResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    scope: z.enum(['company', 'personal']).optional(),
    users: z.object({
      active: z.number(),
      inactive: z.number(),
    }),
    employees: z.object({
      active: z.number(),
      permanent: z.number(),
      contract: z.number(),
      intern: z.number(),
      onboardingActive: z.number(),
    }),
    attendanceToday: z.object({
      date: z.string(),
      present: z.number(),
      late: z.number(),
      leaveOrExcused: z.number(),
      myClockInAt: z.number().nullable(),
      myClockOutAt: z.number().nullable(),
      myStatus: z.string().nullable(),
    }),
    approvals: z.object({
      pendingLeaves: z.number(),
      pendingOvertimes: z.number(),
    }),
    master: z.object({
      departments: z.number(),
      positions: z.number(),
      locations: z.number(),
      shifts: z.number(),
      upcomingHoliday: z
        .object({
          date: z.string(),
          name: z.string(),
          type: z.string(),
        })
        .nullable(),
    }),
  }),
});

export type DashboardSummaryData = z.infer<typeof dashboardSummaryResponseSchema>['data'];

export async function getDashboardSummaryApi(): Promise<DashboardSummaryData> {
  const res = await http.get('/reports/dashboard');
  return dashboardSummaryResponseSchema.parse(res.data).data;
}

import type { TrendPeriod } from '../../data/types/report.types';

export type { TrendPeriod };

export const attendanceTrendsResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    period: z.enum(['daily', 'weekly', 'monthly', 'yearly']),
    items: z.array(
      z.object({
        key: z.string(),
        label: z.string(),
        present: z.number(),
        late: z.number(),
        leaveOrExcused: z.number(),
        absent: z.number(),
      }),
    ),
  }),
});

export type AttendanceTrendsData = z.infer<typeof attendanceTrendsResponseSchema>['data'];

export async function getAttendanceTrendsApi(period: TrendPeriod): Promise<AttendanceTrendsData> {
  const res = await http.get('/reports/attendance-trends', { params: { period } });
  return attendanceTrendsResponseSchema.parse(res.data).data;
}

export const employeeReportResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    summary: z.object({
      totalEmployees: z.number(),
      activeEmployees: z.number(),
      inactiveEmployees: z.number(),
      maleCount: z.number(),
      femaleCount: z.number(),
      flexibleHoursCount: z.number(),
    }),
    statusBreakdown: z.array(
      z.object({
        status: z.string(),
        count: z.number(),
      }),
    ),
    departmentBreakdown: z.array(
      z.object({
        departmentId: z.string(),
        departmentName: z.string(),
        count: z.number(),
        activeCount: z.number(),
      }),
    ),
    rows: z.array(
      z.object({
        id: z.string(),
        employeeNumber: z.string(),
        fullName: z.string(),
        email: z.string().nullable().optional(),
        phone: z.string().nullable().optional(),
        departmentName: z.string(),
        positionName: z.string(),
        locationName: z.string(),
        employmentStatus: z.string(),
        gender: z.string().nullable().optional(),
        joinDate: z.string(),
        isFlexibleHours: z.boolean(),
      }),
    ),
    pagination: z.object({
      page: z.number(),
      limit: z.number(),
      total: z.number(),
      totalPages: z.number(),
    }),
  }),
});

export type EmployeeReportData = z.infer<typeof employeeReportResponseSchema>['data'];

export async function getEmployeeReportApi(params?: {
  search?: string;
  departmentId?: string;
  positionId?: string;
  locationId?: string;
  employmentStatus?: string;
  gender?: string;
  page?: number;
  limit?: number;
}): Promise<EmployeeReportData> {
  const res = await http.get('/reports/employees', {
    params: { ...params, limit: params?.limit ?? 5 },
  });
  return employeeReportResponseSchema.parse(res.data).data;
}

export const payrollReportResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    payrollTaxBpjsEnabled: z.boolean().optional().default(true),
    summary: z.object({
      slipCount: z.number(),
      issuedCount: z.number(),
      draftCount: z.number(),
      totalBaseSalary: z.number(),
      totalAllowance: z.number().default(0),
      totalEarnings: z.number(),
      totalDeductions: z.number(),
      totalBpjsEmployee: z.number(),
      totalBpjsCompany: z.number(),
      totalPph21: z.number(),
      totalNetTakeHomePay: z.number(),
    }),
    departmentBreakdown: z.array(
      z.object({
        departmentName: z.string(),
        slipCount: z.number(),
        totalGross: z.number(),
        totalNet: z.number(),
        totalTax: z.number(),
        totalBpjs: z.number(),
      }),
    ),
    monthlyTrend: z.array(
      z.object({
        periodKey: z.string(),
        periodYear: z.number(),
        periodMonth: z.number(),
        slipCount: z.number(),
        totalGross: z.number(),
        totalNet: z.number(),
      }),
    ),
    rows: z.array(
      z.object({
        id: z.string(),
        payrollRunId: z.string(),
        employeeNumber: z.string(),
        fullName: z.string(),
        departmentName: z.string(),
        positionName: z.string(),
        periodMonth: z.number(),
        periodYear: z.number(),
        baseSalary: z.number(),
        totalAllowance: z.number().default(0),
        totalEarnings: z.number(),
        totalDeductions: z.number(),
        bpjsEmployee: z.number(),
        bpjsCompany: z.number(),
        pph21Amount: z.number(),
        netTakeHomePay: z.number(),
        status: z.enum(['draft', 'issued']),
        issuedAt: z.number().nullable().optional(),
      }),
    ),
    pagination: z.object({
      page: z.number(),
      limit: z.number(),
      total: z.number(),
      totalPages: z.number(),
    }),
  }),
});

export type PayrollReportData = z.infer<typeof payrollReportResponseSchema>['data'];

export async function getPayrollReportApi(params?: {
  periodMonth?: number;
  periodYear?: number;
  departmentId?: string;
  status?: 'draft' | 'issued';
  search?: string;
  page?: number;
  limit?: number;
}): Promise<PayrollReportData> {
  const res = await http.get('/reports/payroll', {
    params: { ...params, limit: params?.limit ?? 5 },
  });
  return payrollReportResponseSchema.parse(res.data).data;
}
