import { z } from 'zod';
import { paginationSchema } from '../users/users.schema';

export const employmentStatusSchema = z.enum([
  'permanent',
  'contract',
  'intern',
  'honor',
  'capeg',
  'director',
  'inactive',
]);
export type EmploymentStatus = z.infer<typeof employmentStatusSchema>;

export const employeeAddressDetailSchema = z.object({
  street: z.string().nullable().optional(),
  rt: z.string().nullable().optional(),
  rw: z.string().nullable().optional(),
  provinceCode: z.string().nullable().optional(),
  provinceName: z.string().nullable().optional(),
  regencyCode: z.string().nullable().optional(),
  regencyName: z.string().nullable().optional(),
  districtCode: z.string().nullable().optional(),
  villageCode: z.string().nullable().optional(),
  village: z.string().nullable().optional(),
  district: z.string().nullable().optional(),
  postalCode: z.string().nullable().optional(),
});
export type EmployeeAddressDetail = z.infer<typeof employeeAddressDetailSchema>;

const refSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    code: z.string(),
  })
  .nullable()
  .optional();

const posRefSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    code: z.string(),
    gradeId: z.string().nullable().optional(),
    defaultRoleId: z.string().nullable().optional(),
  })
  .nullable()
  .optional();

export const employeeDtoSchema = z.object({
  id: z.string(),
  idUser: z.string().nullable().optional(),
  user: z.object({ idUser: z.string(), username: z.string() }).nullable().optional(),
  employeeNumber: z.string(),
  fullName: z.string(),
  email: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  departmentId: z.string().nullable().optional(),
  department: refSchema,
  positionId: z.string().nullable().optional(),
  position: posRefSchema,
  gradeId: z.string().nullable().optional(),
  grade: refSchema,
  locationId: z.string().nullable().optional(),
  location: refSchema,
  locationIds: z.array(z.string()).default([]),
  locations: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        code: z.string(),
        latitude: z.number().nullable().optional(),
        longitude: z.number().nullable().optional(),
        radiusMeters: z.number().optional(),
      })
    )
    .default([]),
  managerId: z.string().nullable().optional(),
  joinDate: z.string(),
  workTenureMonths: z.number().nullable().optional(),
  employmentStatus: employmentStatusSchema,
  isFlexibleHours: z.boolean().optional().default(false),
  nikKtp: z.string().nullable().optional(),
  gender: z.enum(['male', 'female']).nullable().optional(),
  birthPlace: z.string().nullable().optional(),
  birthDate: z.string().nullable().optional(),
  rankGrade: z.string().nullable().optional(),
  educationLevel: z.string().nullable().optional(),
  educationMajor: z.string().nullable().optional(),
  motherName: z.string().nullable().optional(),
  bloodType: z.string().nullable().optional(),
  addressDetail: employeeAddressDetailSchema.nullable().optional(),
  contractDate: z.string().nullable().optional(),
  honorDate: z.string().nullable().optional(),
  capegDate: z.string().nullable().optional(),
  permanentDate: z.string().nullable().optional(),
  bankAccountNumber: z.string().nullable().optional(),
  maritalTaxStatus: z.string().nullable().optional(),
  emailSent: z.boolean().optional(),
  emailError: z.string().optional(),
  attendanceSummary: z
    .object({
      presentDays: z.number(),
      absentDays: z.number(),
    })
    .optional(),
});
export type EmployeeDto = z.infer<typeof employeeDtoSchema>;

export type {
  CreatedAccountInfo,
  EmployeeImportApplyResponse,
  EmployeeImportPreviewResponse,
  EmployeeImportPreviewRow,
} from '../../data/types/employee.types';

const empRefSchema = z
  .object({
    id: z.string(),
    fullName: z.string(),
    employeeNumber: z.string(),
    departmentId: z.string().nullable().optional(),
    departmentName: z.string().nullable().optional(),
    positionId: z.string().nullable().optional(),
    positionName: z.string().nullable().optional(),
  })
  .nullable()
  .optional();

export const contractTypeSchema = z.enum(['new_contract', 'renewal', 'promotion', 'mutation']);
export type ContractActionType = z.infer<typeof contractTypeSchema>;

export const employeeContractDtoSchema = z.object({
  id: z.string(),
  employeeId: z.string(),
  employee: empRefSchema,
  type: contractTypeSchema,
  startDate: z.string(),
  endDate: z.string().nullable().optional(),
  positionName: z.string().nullable().optional(),
  departmentName: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  fileUrl: z.string().nullable().optional(),
  signatureDataUrl: z.string().nullable().optional(),
  signedAt: z.number().nullable().optional(),
  source: z.enum(['admin', 'employee']).optional().default('admin'),
  createdByUserId: z.string().nullable().optional(),
  allowEmployeeModify: z.boolean().optional().default(false),
});
export type EmployeeContractDto = z.infer<typeof employeeContractDtoSchema>;

export function formatWorkTenure(months: number | null | undefined, joinDate?: string): string {
  let total = typeof months === 'number' && months >= 0 ? Math.round(months) : null;
  if (total === null && joinDate) {
    const d = new Date(joinDate);
    if (!Number.isNaN(d.getTime())) {
      const now = new Date();
      total = Math.max(0, (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth()));
    }
  }
  if (total === null) return '—';
  const years = Math.floor(total / 12);
  const remMonths = total % 12;
  if (years === 0) return `${remMonths} bln`;
  if (remMonths === 0) return `${years} thn`;
  return `${years} thn ${remMonths} bln`;
}

export const documentCategorySchema = z.enum([
  'id_card',
  'tax_id',
  'contract',
  'certificate',
  'signature',
  'other',
]);
export type DocumentCategory = z.infer<typeof documentCategorySchema>;

export const employeeDocumentDtoSchema = z.object({
  id: z.string(),
  employeeId: z.string(),
  employee: empRefSchema,
  category: documentCategorySchema,
  title: z.string(),
  fileUrl: z.string(),
  mimeType: z.string().nullable().optional(),
  isActiveSignature: z.boolean().optional().default(false),
  source: z.enum(['admin', 'employee']).optional().default('admin'),
  createdByUserId: z.string().nullable().optional(),
  allowEmployeeModify: z.boolean().optional().default(false),
  expiresAt: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  createdAt: z.number().nullable().optional(),
});
export type EmployeeDocumentDto = z.infer<typeof employeeDocumentDtoSchema>;

export const onboardingItemSchema = z.object({
  label: z.string(),
  done: z.boolean(),
});

export const onboardingStatusSchema = z.enum(['todo', 'in_progress', 'done']);
export type OnboardingStatus = z.infer<typeof onboardingStatusSchema>;

export const employeeOnboardingDtoSchema = z.object({
  id: z.string(),
  employeeId: z.string(),
  employee: empRefSchema,
  processType: z.enum(['onboarding', 'offboarding']),
  status: onboardingStatusSchema.optional().default('todo'),
  targetDate: z.string(),
  items: z.array(onboardingItemSchema),
  notes: z.string().nullable().optional(),
});
export type EmployeeOnboardingDto = z.infer<typeof employeeOnboardingDtoSchema>;

export const listEmployeesResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    items: z.array(employeeDtoSchema),
    pagination: paginationSchema,
  }),
});

export const employeePerformanceSchema = z.object({
  employee: employeeDtoSchema,
  hasUserAccount: z.boolean(),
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
    presentRate: z.number(),
  }),
  logs: z.array(
    z.object({
      id: z.string(),
      date: z.string(),
      shiftName: z.string().nullable().optional(),
      workMode: z.string().optional(),
      clockInAt: z.number().nullable().optional(),
      clockOutAt: z.number().nullable().optional(),
      status: z.string(),
      lateMinutes: z.number().default(0),
      workDurationMinutes: z.number().default(0),
      notes: z.string().nullable().optional(),
    })
  ),
});
export type EmployeePerformanceData = z.infer<typeof employeePerformanceSchema>;
