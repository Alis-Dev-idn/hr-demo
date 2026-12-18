import { z } from 'zod';
import { http } from '../../lib/http';
import {
  payrollComponentSchema,
  payrollRunSchema,
  payrollSlipSchema,
  reimbursementSchema,
  salaryStructureItemSchema,
  taxBpjsSettingSchema,
  taxBpjsSimulationSchema,
  thrBonusSchema,
  type BpjsConfigDto,
  type PayrollComponentDto,
  type PayrollRunDto,
  type PayrollSlipDto,
  type Pph21ConfigDto,
  type PtkpStatus,
  type ReimbursementDto,
  type SalaryStructureDto,
  type TaxBpjsSettingDto,
  type TaxBpjsSimulationDto,
  type ThrBonusDto,
} from './payroll.schema';

const wrap = <T extends z.ZodTypeAny>(schema: T) =>
  z.object({ success: z.literal(true), data: schema });

export async function listPayrollComponentsApi(params?: {
  search?: string;
  type?: 'allowance' | 'deduction' | '';
  isActive?: boolean;
}): Promise<PayrollComponentDto[]> {
  const clean: Record<string, string> = {};
  if (params?.search?.trim()) clean.search = params.search.trim();
  if (params?.type) clean.type = params.type;
  if (params?.isActive !== undefined) clean.isActive = String(params.isActive);
  const res = await http.get('/payroll/components', { params: clean });
  return wrap(z.array(payrollComponentSchema)).parse(res.data).data;
}

export async function createPayrollComponentApi(payload: {
  code?: string;
  name: string;
  type: 'allowance' | 'deduction';
  calcMethod: 'fixed' | 'percentage_base' | 'per_attendance_day';
  defaultAmount: number;
  isTaxable: boolean;
  isActive: boolean;
  description?: string | null;
}): Promise<PayrollComponentDto> {
  const res = await http.post('/payroll/components', payload);
  return wrap(payrollComponentSchema).parse(res.data).data;
}

export async function updatePayrollComponentApi(
  id: string,
  payload: Partial<{
    code: string;
    name: string;
    type: 'allowance' | 'deduction';
    calcMethod: 'fixed' | 'percentage_base' | 'per_attendance_day';
    defaultAmount: number;
    isTaxable: boolean;
    isActive: boolean;
    description: string | null;
  }>
): Promise<PayrollComponentDto> {
  const res = await http.patch(`/payroll/components/${id}`, payload);
  return wrap(payrollComponentSchema).parse(res.data).data;
}

export async function deletePayrollComponentApi(id: string): Promise<void> {
  await http.delete(`/payroll/components/${id}`);
}

export async function listSalaryStructuresApi(params?: {
  page?: number;
  limit?: number;
  search?: string;
  ptkpStatus?: PtkpStatus | '';
  departmentId?: string;
  positionId?: string;
}): Promise<{
  items: SalaryStructureDto[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> {
  const clean: Record<string, string | number> = {
    page: params?.page ?? 1,
    limit: params?.limit ?? 5,
  };
  if (params?.search?.trim()) clean.search = params.search.trim();
  if (params?.ptkpStatus) clean.ptkpStatus = params.ptkpStatus;
  if (params?.departmentId) clean.departmentId = params.departmentId;
  if (params?.positionId) clean.positionId = params.positionId;
  const res = await http.get('/payroll/salary-structures', { params: clean });
  return wrap(
    z.object({
      items: z.array(salaryStructureItemSchema),
      pagination: z.object({
        page: z.number(),
        limit: z.number(),
        total: z.number(),
        totalPages: z.number(),
      }),
    })
  ).parse(res.data).data;
}

export async function upsertSalaryStructureApi(
  employeeId: string,
  payload: {
    baseSalary: number;
    ptkpStatus: PtkpStatus;
    participateBpjsKes: boolean;
    participateBpjsTk: boolean;
    taxScheme?: 'gross' | 'net' | 'gross_up' | 'mixed';
    taxGrossUpPct?: number;
    bpjsScheme?: 'gross' | 'net' | 'gross_up' | null;
    components: Array<{ componentId: string; amount: number; isEnabled: boolean }>;
    notes?: string | null;
  }
): Promise<void> {
  await http.put(`/payroll/salary-structures/${employeeId}`, payload);
}

export async function getTaxBpjsSettingsApi(): Promise<TaxBpjsSettingDto> {
  const res = await http.get('/payroll/tax-bpjs-settings');
  return wrap(taxBpjsSettingSchema).parse(res.data).data;
}

export async function upsertTaxBpjsSettingsApi(payload: {
  bpjs: BpjsConfigDto;
  pph21: Pph21ConfigDto;
}): Promise<TaxBpjsSettingDto> {
  const res = await http.put('/payroll/tax-bpjs-settings', payload);
  return wrap(taxBpjsSettingSchema).parse(res.data).data;
}

export async function simulateTaxBpjsApi(payload: {
  grossMonthly: number;
  ptkpStatus: PtkpStatus;
  participateBpjsKes: boolean;
  participateBpjsTk: boolean;
  taxScheme?: 'gross' | 'net' | 'gross_up' | 'mixed';
  taxGrossUpPct?: number;
  bpjsScheme?: 'gross' | 'net' | 'gross_up';
  bpjs?: BpjsConfigDto;
  pph21?: Pph21ConfigDto;
}): Promise<TaxBpjsSimulationDto> {
  const res = await http.post('/payroll/tax-bpjs-settings/simulate', payload);
  return wrap(taxBpjsSimulationSchema).parse(res.data).data;
}

// ─── Batch 2: 305 Reimbursement ─────────────────────────────────────────────

export async function listReimbursementsApi(params?: {
  status?: 'pending' | 'approved' | 'rejected' | '';
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{
  items: ReimbursementDto[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> {
  const clean: Record<string, string | number> = {
    page: params?.page ?? 1,
    limit: params?.limit ?? 5,
  };
  if (params?.status) clean.status = params.status;
  if (params?.search?.trim()) clean.search = params.search.trim();
  const res = await http.get('/payroll/reimbursements', { params: clean });
  return wrap(
    z.object({
      items: z.array(reimbursementSchema),
      pagination: z.object({
        page: z.number(),
        limit: z.number(),
        total: z.number(),
        totalPages: z.number(),
      }),
    })
  ).parse(res.data).data;
}

export async function createReimbursementApi(payload: {
  employeeId?: string;
  category: 'transport' | 'medical' | 'meal' | 'equipment' | 'other';
  expenseDate: string;
  amount: number;
  description: string;
  receiptFileId?: string | null;
}): Promise<void> {
  await http.post('/payroll/reimbursements', payload);
}

export async function reviewReimbursementApi(
  id: string,
  payload: { action: 'approve' | 'reject'; rejectionReason?: string }
): Promise<void> {
  await http.patch(`/payroll/reimbursements/${id}/review`, payload);
}

export async function deleteReimbursementApi(id: string): Promise<void> {
  await http.delete(`/payroll/reimbursements/${id}`);
}

// ─── Batch 2: 306 THR & Bonus ───────────────────────────────────────────────

const PAYROLL_MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function buildPayrollPeriodOptions(includeLast12 = false): Array<{ value: string; label: string }> {
  const now = new Date();
  const recent: Array<{ value: string; label: string }> = [];
  for (let i = 0; i < 12; i += 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const m = d.getMonth() + 1;
    const y = d.getFullYear();
    recent.push({ value: `${y}-${m}`, label: `${PAYROLL_MONTH_NAMES[m - 1]} ${y}` });
  }
  return [
    ...(includeLast12 ? [{ value: 'last12', label: 'Riwayat 12 Bulan Terakhir' }] : []),
    { value: 'all', label: 'Semua Periode' },
    ...recent,
  ];
}

export async function listThrBonusesApi(params?: {
  kind?: 'thr' | 'bonus' | '';
  status?: 'draft' | 'approved' | 'paid' | '';
  periodMonth?: number;
  periodYear?: number;
  departmentId?: string;
  positionId?: string;
  search?: string;
}): Promise<ThrBonusDto[]> {
  const clean: Record<string, string | number> = {};
  if (params?.kind) clean.kind = params.kind;
  if (params?.status) clean.status = params.status;
  if (params?.periodMonth) clean.periodMonth = params.periodMonth;
  if (params?.periodYear) clean.periodYear = params.periodYear;
  if (params?.departmentId) clean.departmentId = params.departmentId;
  if (params?.positionId) clean.positionId = params.positionId;
  if (params?.search?.trim()) clean.search = params.search.trim();
  const res = await http.get('/payroll/thr-bonuses', { params: clean });
  return wrap(z.array(thrBonusSchema)).parse(res.data).data;
}

export async function getThrBonusByIdApi(id: string): Promise<ThrBonusDto> {
  const res = await http.get(`/payroll/thr-bonuses/${id}`);
  return wrap(thrBonusSchema).parse(res.data).data;
}

export async function createThrBonusApi(payload: {
  employeeId: string;
  kind: 'thr' | 'bonus';
  title: string;
  periodMonth: number;
  periodYear: number;
  amountMode?: 'fixed' | 'percentage';
  amount: number;
  percentage?: number;
  basisNote?: string | null;
  submitAsApproval?: boolean;
}): Promise<void> {
  await http.post('/payroll/thr-bonuses', payload);
}

export async function updateThrBonusApi(
  id: string,
  payload: {
    title: string;
    periodMonth: number;
    periodYear: number;
    amountMode?: 'fixed' | 'percentage';
    amount: number;
    percentage?: number;
    basisNote?: string | null;
    submitAsApproval?: boolean;
  }
): Promise<void> {
  await http.patch(`/payroll/thr-bonuses/${id}`, payload);
}

export async function generateThrMassApi(payload: {
  title: string;
  periodMonth: number;
  periodYear: number;
  departmentId?: string;
  employeeIds?: string[];
  submitAsApproval?: boolean;
}): Promise<{ createdCount: number; skippedNoSalaryCount: number; skippedDuplicateCount: number }> {
  const res = await http.post('/payroll/thr-bonuses/generate-thr', payload);
  return wrap(
    z.object({
      ok: z.boolean(),
      createdCount: z.number(),
      skippedNoSalaryCount: z.number().optional().default(0),
      skippedDuplicateCount: z.number().optional().default(0),
    })
  ).parse(res.data).data;
}

export async function submitThrBonusApi(id: string): Promise<void> {
  await http.post(`/payroll/thr-bonuses/${id}/submit`);
}

export async function reviewThrBonusApi(
  id: string,
  payload: { action: 'approve' | 'reject'; rejectionReason?: string }
): Promise<void> {
  await http.patch(`/payroll/thr-bonuses/${id}/review`, payload);
}

export async function approveThrBonusApi(id: string): Promise<void> {
  await http.patch(`/payroll/thr-bonuses/${id}/approve`);
}

export async function deleteThrBonusApi(id: string): Promise<void> {
  await http.delete(`/payroll/thr-bonuses/${id}`);
}

// ─── Batch 3: 301 Proses, 307 Approval, 302 Slip Gaji ───────────────────────

export async function getPayrollAttendanceSummaryApi(params: {
  cutoffStartDate: string;
  cutoffEndDate: string;
  employeeIds?: string[];
}): Promise<Record<string, { presentDays: number; absentDays: number }>> {
  const clean: Record<string, string> = {
    cutoffStartDate: params.cutoffStartDate,
    cutoffEndDate: params.cutoffEndDate,
  };
  if (params.employeeIds && params.employeeIds.length > 0) {
    clean.employeeIds = params.employeeIds.join(',');
  }
  const res = await http.get('/payroll/attendance-summary', { params: clean });
  return wrap(
    z.object({
      summaryByEmployee: z.record(
        z.string(),
        z.object({ presentDays: z.number(), absentDays: z.number() })
      ),
    })
  ).parse(res.data).data.summaryByEmployee;
}

export async function listPayrollRunsApi(params?: {
  status?: 'draft' | 'pending_approval' | 'approved' | 'rejected' | '';
  periodMonth?: number;
  periodYear?: number;
  departmentId?: string;
  positionId?: string;
}): Promise<PayrollRunDto[]> {
  const clean: Record<string, string | number> = {};
  if (params?.status) clean.status = params.status;
  if (params?.periodMonth) clean.periodMonth = params.periodMonth;
  if (params?.periodYear) clean.periodYear = params.periodYear;
  if (params?.departmentId) clean.departmentId = params.departmentId;
  if (params?.positionId) clean.positionId = params.positionId;
  const res = await http.get('/payroll/runs', { params: clean });
  return wrap(z.array(payrollRunSchema)).parse(res.data).data;
}

export interface PayslipCompanyInfo {
  companyName: string;
  address?: string;
  phone?: string;
  email?: string;
  taxId?: string | null;
  logos?: Array<{ url: string; isPrimary?: boolean }>;
}

const payslipCompanySchema = z.object({
  companyName: z.string(),
  address: z.string().optional().default(''),
  phone: z.string().optional().default(''),
  email: z.string().optional().default(''),
  taxId: z.string().nullable().optional(),
  logos: z
    .array(
      z.object({
        url: z.string(),
        isPrimary: z.boolean().optional().default(false),
      })
    )
    .optional()
    .default([]),
});

export async function getPayrollRunDetailApi(id: string): Promise<{
  run: PayrollRunDto;
  slips: PayrollSlipDto[];
  payrollTaxBpjsEnabled?: boolean;
  company?: PayslipCompanyInfo | null;
}> {
  const res = await http.get(`/payroll/runs/${id}`);
  return wrap(
    z.object({
      run: payrollRunSchema,
      slips: z.array(payrollSlipSchema),
      payrollTaxBpjsEnabled: z.boolean().optional(),
      company: payslipCompanySchema.nullable().optional(),
    })
  ).parse(res.data).data;
}

export async function createPayrollRunApi(payload: {
  periodMonth: number;
  periodYear: number;
  cutoffStartDate: string;
  cutoffEndDate: string;
  includeReimbursements: boolean;
  includeThrBonuses: boolean;
  supervisorEmployeeId?: string;
  employeeIds?: string[];
  notes?: string | null;
}): Promise<{ id: string }> {
  const res = await http.post('/payroll/runs', payload);
  return wrap(z.object({ id: z.string() })).parse(res.data).data;
}

export async function updatePayrollRunApi(
  id: string,
  payload: {
    periodMonth: number;
    periodYear: number;
    cutoffStartDate: string;
    cutoffEndDate: string;
    includeReimbursements: boolean;
    includeThrBonuses: boolean;
    supervisorEmployeeId?: string;
    employeeIds?: string[];
    notes?: string | null;
  }
): Promise<void> {
  await http.patch(`/payroll/runs/${id}`, payload);
}

export async function recalculatePayrollRunApi(id: string): Promise<void> {
  await http.post(`/payroll/runs/${id}/recalculate`);
}

export async function submitPayrollRunApi(id: string): Promise<void> {
  await http.post(`/payroll/runs/${id}/submit`);
}

export async function approvePayrollRunApi(id: string): Promise<void> {
  await http.post(`/payroll/runs/${id}/approve`);
}

export async function rejectPayrollRunApi(id: string, rejectionReason: string): Promise<void> {
  await http.post(`/payroll/runs/${id}/reject`, { rejectionReason });
}

export async function deletePayrollRunApi(id: string): Promise<void> {
  await http.delete(`/payroll/runs/${id}`);
}

export async function listPayslipsApi(params?: {
  periodMonth?: number;
  periodYear?: number;
  lastMonths?: number;
  departmentId?: string;
  positionId?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{
  items: PayrollSlipDto[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  company: PayslipCompanyInfo | null;
  payrollTaxBpjsEnabled?: boolean;
}> {
  const clean: Record<string, string | number> = {
    page: params?.page ?? 1,
    limit: params?.limit ?? 5,
  };
  if (params?.periodMonth) clean.periodMonth = params.periodMonth;
  if (params?.periodYear) clean.periodYear = params.periodYear;
  if (params?.lastMonths) clean.lastMonths = params.lastMonths;
  if (params?.departmentId) clean.departmentId = params.departmentId;
  if (params?.positionId) clean.positionId = params.positionId;
  if (params?.search?.trim()) clean.search = params.search.trim();
  const res = await http.get('/payroll/payslips', { params: clean });
  return wrap(
    z.object({
      items: z.array(payrollSlipSchema),
      pagination: z.object({
        page: z.number(),
        limit: z.number(),
        total: z.number(),
        totalPages: z.number(),
      }),
      company: payslipCompanySchema.nullable().optional().default(null),
      payrollTaxBpjsEnabled: z.boolean().optional(),
    })
  ).parse(res.data).data;
}

export async function exportPayslipPdfApi(id: string): Promise<{ jobId: string; status: string }> {
  const res = await http.post(`/payroll/payslips/${id}/export-pdf`);
  return wrap(z.object({ jobId: z.string(), status: z.string() })).parse(res.data).data;
}

export async function exportPayrollRunExcelApi(id: string): Promise<{ jobId: string; status: string }> {
  const res = await http.post(`/payroll/runs/${id}/export-excel`);
  return wrap(z.object({ jobId: z.string(), status: z.string() })).parse(res.data).data;
}

export interface PayrollImportPreviewMeta {
  sheetsParsed: string[];
  totalRows: number;
  matchedCount: number;
  unmatchedCount: number;
  totalGross: number;
  totalNet: number;
}

export interface PayrollImportPreviewRow {
  rowIndex: number;
  sheetName: string;
  blockType: string;
  rowNumber: number;
  excelNik: string | null;
  excelName: string;
  pangkatGolongan: string | null;
  ptkpStatus: string;
  baseSalary: number;
  allowances: {
    istriSuami: number;
    anak: number;
    perumahan: number;
    jabatan: number;
    tukin: number;
    khusus: number;
  };
  totalAllowance: number;
  deductions: {
    dapenma: number;
    bpjsTk: number;
    bpjsKes: number;
  };
  pph21Amount: number;
  grossSalary: number;
  totalDeduction: number;
  netSalary: number;
  notes: string | null;
  matchedEmployeeId: string | null;
  matchedEmployeeName: string | null;
  matchedEmployeeNumber: string | null;
  matchStatus: 'matched' | 'unmatched';
}

export async function downloadPayrollImportTemplateApi(): Promise<void> {
  const { downloadExcelEndpointApi } = await import('../jobs/jobs.api');
  return downloadExcelEndpointApi('/payroll/import/template', 'template-import-payroll.xlsx');
}

export async function previewPayrollImportApi(
  file: File,
): Promise<{ jobId: string; status: string }> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await http.post('/payroll/import/preview', formData);
  return wrap(z.object({ jobId: z.string(), status: z.string() })).parse(res.data).data;
}

export async function applyPayrollImportApi(payload: {
  jobId: string;
  month: number;
  year: number;
  notes?: string;
  syncSalaryStructure?: boolean;
  overrides?: Record<string, string>;
}): Promise<{ jobId: string; status: string }> {
  const res = await http.post('/payroll/import/apply', payload);
  return wrap(z.object({ jobId: z.string(), status: z.string() })).parse(res.data).data;
}
