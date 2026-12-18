import { z } from 'zod';

export const companyLogoItemSchema = z.object({
  _id: z.string(),
  label: z.string(),
  url: z.string(),
  fileName: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number(),
  isPrimary: z.boolean().default(false),
  uploadedAt: z.number().optional(),
});
export type CompanyLogoItemDto = z.infer<typeof companyLogoItemSchema>;

export const companyProfileSchema = z.object({
  _id: z.string().optional(),
  ownerId: z.string().nullable().optional(),
  companyName: z.string(),
  companyCode: z.string().optional().nullable(),
  industry: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  provinceCode: z.string().optional().nullable(),
  provinceName: z.string().optional().nullable(),
  regencyCode: z.string().optional().nullable(),
  regencyName: z.string().optional().nullable(),
  districtCode: z.string().optional().nullable(),
  districtName: z.string().optional().nullable(),
  villageCode: z.string().optional().nullable(),
  villageName: z.string().optional().nullable(),
  postalCode: z.string().optional().nullable(),
  taxId: z.string().optional().nullable(),
  website: z.string().optional().nullable(),
  logos: z.array(companyLogoItemSchema).optional().default([]),
});
export type CompanyProfileDto = z.infer<typeof companyProfileSchema>;

export const systemRuleSchema = z.object({
  _id: z.string().optional(),
  ownerId: z.string().nullable().optional(),
  defaultWorkStartTime: z.string().optional().default('09:00'),
  defaultWorkEndTime: z.string().optional().default('17:00'),
  defaultLateToleranceMinutes: z.number(),
  standardWorkHoursPerDay: z.number(),
  defaultAnnualLeaveDays: z.number(),
  requireClockInLocation: z.boolean(),
  autoAlphaEnabled: z.boolean(),
  selfAttendanceEnabled: z.boolean().default(true),
  payrollTaxBpjsEnabled: z.boolean().default(true),
  payrollReimbursementEnabled: z.boolean().default(true),
  payrollThrBonusEnabled: z.boolean().default(true),
});
export type SystemRuleDto = z.infer<typeof systemRuleSchema>;

export const masterDepartmentSchema = z.object({
  _id: z.string(),
  code: z.string(),
  name: z.string(),
  description: z.string().optional().nullable(),
  isActive: z.boolean(),
});
export type MasterDepartmentDto = z.infer<typeof masterDepartmentSchema>;

export const masterPositionSchema = z.object({
  _id: z.string(),
  departmentId: z.string().nullable().optional(),
  department: z
    .object({ _id: z.string(), code: z.string(), name: z.string() })
    .nullable()
    .optional(),
  gradeId: z.string().nullable().optional(),
  grade: z
    .object({ _id: z.string(), code: z.string(), name: z.string() })
    .nullable()
    .optional(),
  code: z.string(),
  name: z.string(),
  level: z.string().optional().nullable(),
  defaultRoleId: z.string().nullable().optional(),
  defaultRole: z.object({ id: z.string(), name: z.string() }).nullable().optional(),
  isActive: z.boolean(),
});
export type MasterPositionDto = z.infer<typeof masterPositionSchema>;

const masterDeptRefSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
});

const masterPosRefSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  departmentId: z.string().nullable().optional(),
});

export const masterGradeSchema = z.object({
  _id: z.string(),
  code: z.string(),
  name: z.string(),
  description: z.string().optional().nullable(),
  departmentIds: z.array(z.string()).optional().default([]),
  departments: z.array(masterDeptRefSchema).optional().default([]),
  positionIds: z.array(z.string()).optional().default([]),
  positions: z.array(masterPosRefSchema).optional().default([]),
  isActive: z.boolean(),
});
export type MasterGradeDto = z.infer<typeof masterGradeSchema>;

export const masterLocationSchema = z.object({
  _id: z.string(),
  code: z.string(),
  name: z.string(),
  address: z.string().optional().nullable(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  radiusMeters: z.number().default(100),
  departmentIds: z.array(z.string()).optional().default([]),
  departments: z.array(masterDeptRefSchema).optional().default([]),
  positionIds: z.array(z.string()).optional().default([]),
  positions: z.array(masterPosRefSchema).optional().default([]),
  isActive: z.boolean(),
});
export type MasterLocationDto = z.infer<typeof masterLocationSchema>;

export const masterRegionSchema = z.object({
  code: z.string(),
  name: z.string(),
  level: z.enum(['province', 'regency', 'district', 'village', 'postal_code']),
  parentCode: z.string().nullable().optional(),
  postalCode: z.string().nullable().optional(),
});
export type MasterRegionDto = z.infer<typeof masterRegionSchema>;

export const regionsBrowseResponseSchema = z.object({
  items: z.array(masterRegionSchema),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});
export type RegionsBrowseResponseDto = z.infer<typeof regionsBrowseResponseSchema>;

export const regionsStatusSchema = z.object({
  totalRegions: z.number(),
  provinces: z.number(),
  regencies: z.number(),
  districts: z.number(),
  villages: z.number(),
  withPostalCode: z.number(),
  isComplete: z.boolean(),
  archiveExists: z.boolean(),
  syncedAt: z.number().optional(),
  defaultWilayahSqlUrl: z.string().optional(),
  defaultKodeposSqlUrl: z.string().optional(),
});
export type RegionsStatusDto = z.infer<typeof regionsStatusSchema>;

export const regionSyncResponseSchema = z.union([
  z.object({
    mode: z.literal('async'),
    jobId: z.string(),
    status: z.string(),
    wilayahSqlUrl: z.string(),
    kodeposSqlUrl: z.string(),
  }),
  regionsStatusSchema.extend({
    mode: z.literal('sync').optional(),
  }),
]);
export type RegionSyncResponseDto = z.infer<typeof regionSyncResponseSchema>;
