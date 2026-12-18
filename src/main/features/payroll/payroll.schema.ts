import { z } from 'zod';

export const ptkpStatusSchema = z.enum([
  'TK/0',
  'TK/1',
  'TK/2',
  'TK/3',
  'K/0',
  'K/1',
  'K/2',
  'K/3',
]);
export type PtkpStatus = z.infer<typeof ptkpStatusSchema>;

export const taxSchemeSchema = z.enum(['gross', 'net', 'gross_up', 'mixed']);
export type TaxScheme = z.infer<typeof taxSchemeSchema>;

export const bpjsSchemeSchema = z.enum(['gross', 'net', 'gross_up']);
export type BpjsScheme = z.infer<typeof bpjsSchemeSchema>;

export const payrollComponentSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  type: z.enum(['allowance', 'deduction']),
  calcMethod: z.enum(['fixed', 'percentage_base', 'per_attendance_day']),
  defaultAmount: z.number(),
  isTaxable: z.boolean(),
  isActive: z.boolean(),
  description: z.string().nullable().optional(),
  updatedAt: z.number().optional(),
});
export type PayrollComponentDto = z.infer<typeof payrollComponentSchema>;

export const salaryStructureItemSchema = z.object({
  employeeId: z.string(),
  employeeNumber: z.string(),
  fullName: z.string(),
  employmentStatus: z.string(),
  hasStructure: z.boolean(),
  baseSalary: z.number(),
  ptkpStatus: ptkpStatusSchema,
  participateBpjsKes: z.boolean(),
  participateBpjsTk: z.boolean(),
  taxScheme: taxSchemeSchema.optional().default('gross'),
  taxGrossUpPct: z.number().optional().default(50),
  bpjsScheme: bpjsSchemeSchema.nullable().optional(),
  components: z.array(
    z.object({
      componentId: z.string(),
      code: z.string(),
      name: z.string(),
      type: z.enum(['allowance', 'deduction']),
      calcMethod: z.enum(['fixed', 'percentage_base', 'per_attendance_day']),
      amount: z.number(),
      isEnabled: z.boolean(),
    })
  ),
  totalAllowances: z.number(),
  totalDeductions: z.number(),
  estimatedGross: z.number(),
  notes: z.string().nullable().optional(),
  updatedAt: z.number().nullable().optional(),
});
export type SalaryStructureDto = z.infer<typeof salaryStructureItemSchema>;

export const bpjsConfigSchema = z.object({
  bpjsScheme: bpjsSchemeSchema.optional().default('gross'),
  kesEmployeePct: z.number(),
  kesCompanyPct: z.number(),
  kesSalaryCap: z.number(),
  jhtEmployeePct: z.number(),
  jhtCompanyPct: z.number(),
  jpEmployeePct: z.number(),
  jpCompanyPct: z.number(),
  jpSalaryCap: z.number(),
  jkkCompanyPct: z.number(),
  jkmCompanyPct: z.number(),
});
export type BpjsConfigDto = z.infer<typeof bpjsConfigSchema>;

export const pph21ConfigSchema = z.object({
  method: z.enum(['ter', 'progressive']),
  taxScheme: taxSchemeSchema.optional().default('gross'),
  biayaJabatanPct: z.number(),
  biayaJabatanMaxMonthly: z.number(),
  ptkpValues: z.record(ptkpStatusSchema, z.number()),
});
export type Pph21ConfigDto = z.infer<typeof pph21ConfigSchema>;

export const taxBpjsSettingSchema = z.object({
  bpjs: bpjsConfigSchema,
  pph21: pph21ConfigSchema,
  updatedAt: z.number().nullable().optional(),
});
export type TaxBpjsSettingDto = z.infer<typeof taxBpjsSettingSchema>;

export const taxBpjsSimulationSchema = z.object({
  grossMonthly: z.number(),
  ptkpStatus: ptkpStatusSchema,
  bpjs: z.object({
    bpjsScheme: bpjsSchemeSchema.optional().default('gross'),
    kesEmployee: z.number(),
    kesCompany: z.number(),
    jhtEmployee: z.number(),
    jhtCompany: z.number(),
    jpEmployee: z.number(),
    jpCompany: z.number(),
    jkkCompany: z.number(),
    jkmCompany: z.number(),
    totalEmployee: z.number(),
    totalCompany: z.number(),
    employeeDeducted: z.number().optional(),
    employeeAllowance: z.number().optional().default(0),
    employeeCompanyBorne: z.number().optional().default(0),
    totalCompanyCost: z.number().optional(),
  }),
  pph21: z.object({
    method: z.enum(['ter', 'progressive']),
    terCategory: z.string().nullable(),
    effectiveRatePct: z.number(),
    taxScheme: taxSchemeSchema.optional().default('gross'),
    taxGrossUpPct: z.number().optional().default(0),
    taxMonthly: z.number(),
    taxAllowance: z.number().optional().default(0),
    taxEmployeeDeducted: z.number().optional().default(0),
    taxCompanyBorne: z.number().optional().default(0),
  }),
  netTakeHomePay: z.number(),
});
export type TaxBpjsSimulationDto = z.infer<typeof taxBpjsSimulationSchema>;

// ─── Batch 2: 305 Reimbursement ─────────────────────────────────────────────

export const reimbursementSchema = z.object({
  id: z.string(),
  employeeId: z.string(),
  employeeNumber: z.string(),
  fullName: z.string(),
  category: z.enum(['transport', 'medical', 'meal', 'equipment', 'other']),
  expenseDate: z.string(),
  amount: z.number(),
  description: z.string(),
  receiptFileUrl: z.string().nullable().optional(),
  status: z.enum(['pending', 'approved', 'rejected']),
  rejectionReason: z.string().nullable().optional(),
  includedInPayrollId: z.string().nullable().optional(),
  createdAt: z.number(),
});
export type ReimbursementDto = z.infer<typeof reimbursementSchema>;

// ─── Batch 2: 306 THR & Bonus ───────────────────────────────────────────────

export const thrBonusSchema = z.object({
  id: z.string(),
  employeeId: z.string(),
  employeeNumber: z.string(),
  fullName: z.string(),
  kind: z.enum(['thr', 'bonus']),
  title: z.string(),
  periodMonth: z.number(),
  periodYear: z.number(),
  amount: z.number(),
  basisNote: z.string().nullable().optional(),
  status: z.enum(['draft', 'pending_approval', 'approved', 'rejected', 'paid']),
  rejectionReason: z.string().nullable().optional(),
  includedInPayrollId: z.string().nullable().optional(),
  createdAt: z.number(),
});
export type ThrBonusDto = z.infer<typeof thrBonusSchema>;

// ─── Batch 3: 301 Proses, 307 Approval, 302 Slip Gaji ───────────────────────

export const payrollRunSummarySchema = z.object({
  employeeCount: z.number(),
  totalGross: z.number(),
  totalDeductions: z.number(),
  totalTax: z.number(),
  totalBpjsEmployee: z.number(),
  totalBpjsCompany: z.number(),
  totalNet: z.number(),
});

export const payrollRunSchema = z.object({
  id: z.string(),
  periodMonth: z.number(),
  periodYear: z.number(),
  cutoffStartDate: z.string(),
  cutoffEndDate: z.string(),
  includeReimbursements: z.boolean(),
  includeThrBonuses: z.boolean(),
  status: z.enum(['draft', 'pending_approval', 'approved', 'rejected']),
  summary: payrollRunSummarySchema,
  notes: z.string().nullable().optional(),
  targetEmployeeIds: z.array(z.string()).optional().default([]),
  supervisorEmployeeId: z.string().nullable().optional(),
  supervisorName: z.string().nullable().optional(),
  supervisorTitle: z.string().nullable().optional(),
  signatures: z
    .object({
      approvers: z.array(
        z.object({
          name: z.string().nullable().optional(),
          title: z.string().nullable().optional(),
          nip: z.string().nullable().optional(),
          signatureImageUrl: z.string().nullable().optional(),
        })
      ),
      creator: z.object({
        name: z.string().nullable().optional(),
        title: z.string().nullable().optional(),
        nip: z.string().nullable().optional(),
        signatureImageUrl: z.string().nullable().optional(),
      }),
    })
    .optional(),
  rejectionReason: z.string().nullable().optional(),
  submittedAt: z.number().nullable().optional(),
  reviewedAt: z.number().nullable().optional(),
  createdAt: z.number(),
});
export type PayrollRunDto = z.infer<typeof payrollRunSchema>;

export const payrollSlipLineSchema = z.object({
  label: z.string(),
  amount: z.number(),
  category: z.string(),
});

export const payrollSlipSchema = z.object({
  id: z.string(),
  payrollRunId: z.string(),
  employeeId: z.string(),
  employeeNumber: z.string(),
  fullName: z.string(),
  departmentName: z.string().nullable().optional(),
  positionName: z.string().nullable().optional(),
  employmentStatus: z.string().nullable().optional(),
  supervisorName: z.string().nullable().optional(),
  supervisorTitle: z.string().nullable().optional(),
  signatures: z
    .object({
      approvers: z.array(
        z.object({
          name: z.string().nullable().optional(),
          title: z.string().nullable().optional(),
          nip: z.string().nullable().optional(),
          signatureImageUrl: z.string().nullable().optional(),
        })
      ),
      creator: z.object({
        name: z.string().nullable().optional(),
        title: z.string().nullable().optional(),
        nip: z.string().nullable().optional(),
        signatureImageUrl: z.string().nullable().optional(),
      }),
    })
    .optional(),
  ptkpStatus: z.string(),
  periodMonth: z.number(),
  periodYear: z.number(),
  cutoffStartDate: z.string(),
  cutoffEndDate: z.string(),
  attendanceSummary: z.object({
    presentDays: z.number(),
    absentDays: z.number(),
    overtimeMinutes: z.number(),
  }),
  baseSalary: z.number(),
  earnings: z.array(payrollSlipLineSchema),
  deductions: z.array(payrollSlipLineSchema),
  totalEarnings: z.number(),
  totalDeductions: z.number(),
  bpjsEmployee: z.number(),
  bpjsKesEmployee: z.number().optional().default(0),
  bpjsTkEmployee: z.number().optional().default(0),
  bpjsCompany: z.number(),
  pph21Amount: z.number(),
  netTakeHomePay: z.number(),
  status: z.string(),
  issuedAt: z.number().nullable().optional(),
  payrollTaxBpjsEnabled: z.boolean().optional(),
});
export type PayrollSlipDto = z.infer<typeof payrollSlipSchema>;
