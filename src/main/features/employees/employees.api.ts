import { z } from 'zod';
import { http } from '../../lib/http';
import {
  employeeContractDtoSchema,
  employeeDocumentDtoSchema,
  employeeDtoSchema,
  employeeOnboardingDtoSchema,
  employeePerformanceSchema,
  listEmployeesResponseSchema,
  type ContractActionType,
  type DocumentCategory,
  type EmployeeAddressDetail,
  type EmployeeContractDto,
  type EmployeeDocumentDto,
  type EmployeeDto,
  type EmployeeImportApplyResponse,
  type EmployeeOnboardingDto,
  type EmployeePerformanceData,
  type EmploymentStatus,
  type OnboardingStatus,
} from './employees.schema';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ALLOWED_UPLOAD_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

export function validateEmployeeUploadFile(file: File): string | null {
  if (file.size <= 0) {
    return 'File kosong atau korup tidak dapat diunggah.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'Ukuran file melebihi batas maksimum 10 MB.';
  }
  if (!ALLOWED_UPLOAD_TYPES.has(file.type.toLowerCase())) {
    return 'Format file tidak didukung. Hanya PDF dan gambar (PNG, JPG, WebP) yang diperbolehkan.';
  }
  return null;
}

export async function uploadEmployeeFileApi(file: File): Promise<{
  fileId: string;
  fileName: string;
  mimeType: string;
  size: number;
}> {
  const err = validateEmployeeUploadFile(file);
  if (err) {
    throw new Error(err);
  }
  const formData = new FormData();
  formData.append('file', file);
  const res = await http.post('/employees/upload', formData);
  return wrap(
    z.object({
      fileId: z.string(),
      fileName: z.string(),
      mimeType: z.string(),
      size: z.number(),
    }),
  ).parse(res.data).data;
}

const wrap = <T extends z.ZodTypeAny>(schema: T) =>
  z.object({ success: z.literal(true), data: schema });

export async function listEmployeesApi(params: {
  page?: number;
  limit?: number;
  search?: string;
  departmentId?: string;
  positionId?: string;
  employmentStatus?: EmploymentStatus | '';
  excludeActivePromotion?: boolean;
  includeAttendanceSummary?: boolean;
  cutoffStartDate?: string;
  cutoffEndDate?: string;
}) {
  const clean: Record<string, string | number | boolean> = {
    page: params.page ?? 1,
    limit: params.limit ?? 5,
  };
  if (params.search?.trim()) clean.search = params.search.trim();
  if (params.departmentId) clean.departmentId = params.departmentId;
  if (params.positionId) clean.positionId = params.positionId;
  if (params.employmentStatus) clean.employmentStatus = params.employmentStatus;
  if (params.excludeActivePromotion) clean.excludeActivePromotion = true;
  if (params.includeAttendanceSummary && params.cutoffStartDate && params.cutoffEndDate) {
    clean.includeAttendanceSummary = true;
    clean.cutoffStartDate = params.cutoffStartDate;
    clean.cutoffEndDate = params.cutoffEndDate;
  }
  const res = await http.get('/employees', { params: clean });
  return listEmployeesResponseSchema.parse(res.data).data;
}

export async function getOrgChartApi(): Promise<EmployeeDto[]> {
  const res = await http.get('/employees/org-chart');
  return wrap(z.array(employeeDtoSchema)).parse(res.data).data;
}

export async function getEmployeeByIdApi(id: string): Promise<EmployeeDto> {
  const res = await http.get(`/employees/${id}`);
  return wrap(employeeDtoSchema).parse(res.data).data;
}

export async function getEmployeePerformanceApi(
  id: string,
  params?: { startDate?: string; endDate?: string },
): Promise<EmployeePerformanceData> {
  const clean: Record<string, string> = {};
  if (params?.startDate) clean.startDate = params.startDate;
  if (params?.endDate) clean.endDate = params.endDate;
  const res = await http.get(`/employees/${id}/performance`, { params: clean });
  return wrap(employeePerformanceSchema).parse(res.data).data;
}

import type { EmployeeProfilePayloadFields } from '../../data/types/employee.types';

export type { EmployeeProfilePayloadFields };

export async function getMyEmployeeProfileApi(): Promise<EmployeeDto | null> {
  const res = await http.get('/employees/me');
  return z.object({ success: z.literal(true), data: employeeDtoSchema.nullable() }).parse(res.data).data;
}

export async function updateMyEmployeeProfileApi(
  payload: Partial<{
    email: string;
    phone: string;
    nikKtp: string;
    gender: 'male' | 'female' | null;
    birthPlace: string;
    birthDate: string | null;
    educationLevel: string;
    educationMajor: string;
    motherName: string;
    bloodType: string;
    addressDetail: EmployeeAddressDetail;
    bankAccountNumber: string;
    maritalTaxStatus: string;
  }>,
): Promise<EmployeeDto> {
  const res = await http.patch('/employees/me', payload);
  return wrap(employeeDtoSchema).parse(res.data).data;
}

export async function createEmployeeApi(
  payload: {
    employeeNumber: string;
    fullName: string;
    email?: string;
    phone?: string;
    idUser?: string | null;
    createAccount?: {
      username: string;
      password: string;
      idRole?: string;
      sendRandomPasswordEmail?: boolean;
    };
    syncRoleFromPosition?: boolean;
    departmentId: string;
    positionId: string;
    locationId?: string | null;
    locationIds?: string[];
    managerId?: string | null;
    joinDate: string;
    workTenureMonths?: number | null;
    employmentStatus: EmploymentStatus;
    isFlexibleHours?: boolean;
  } & EmployeeProfilePayloadFields,
): Promise<EmployeeDto> {
  const res = await http.post('/employees', payload);
  return wrap(employeeDtoSchema).parse(res.data).data;
}

export async function updateEmployeeApi(
  id: string,
  payload: Partial<
    {
      employeeNumber: string;
      fullName: string;
      email: string;
      phone: string;
      idUser: string | null;
      syncRoleFromPosition: boolean;
      departmentId: string;
      positionId: string;
      locationId: string | null;
      locationIds: string[];
      managerId: string | null;
      joinDate: string;
      workTenureMonths: number | null;
      employmentStatus: EmploymentStatus;
      isFlexibleHours: boolean;
    } & EmployeeProfilePayloadFields
  >,
): Promise<EmployeeDto> {
  const res = await http.patch(`/employees/${id}`, payload);
  return wrap(employeeDtoSchema).parse(res.data).data;
}

export async function previewEmployeeImportApi(
  file: File,
): Promise<{ jobId: string; status: string }> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await http.post('/employees/import/preview', formData);
  return (res.data as { data: { jobId: string; status: string } }).data;
}

export async function applyEmployeeImportApi(payload: {
  jobId: string;
  autoCreateMasters?: boolean;
  createAccounts?: boolean;
  defaultPassword?: string;
  defaultRoleId?: string;
  positionConfigs?: Array<{
    name: string;
    departmentName?: string | null;
    gradeName?: string | null;
    defaultRoleId?: string | null;
  }>;
  rowOverrides?: Array<{
    rowNumber: number;
    employeeNumber?: string;
    departmentName?: string | null;
    positionName?: string | null;
    rankGrade?: string | null;
  }>;
}): Promise<{ jobId: string; status: string; result?: EmployeeImportApplyResponse }> {
  const res = await http.post('/employees/import/apply', payload);
  return (res.data as { data: { jobId: string; status: string; result?: EmployeeImportApplyResponse } }).data;
}

export async function exportEmployeeAccountsApi(
  accounts: NonNullable<EmployeeImportApplyResponse['createdAccounts']>,
): Promise<{ jobId: string; status: string; result?: { objectKey: string; fileName: string; count: number } }> {
  const res = await http.post('/employees/import/export-accounts', { accounts });
  return (res.data as {
    data: { jobId: string; status: string; result?: { objectKey: string; fileName: string; count: number } };
  }).data;
}

export async function downloadEmployeeImportTemplateApi(): Promise<void> {
  const { downloadExcelEndpointApi } = await import('../jobs/jobs.api');
  return downloadExcelEndpointApi('/employees/import/template', 'template-import-pegawai.xlsx');
}

export async function deleteEmployeeApi(id: string): Promise<void> {
  await http.delete(`/employees/${id}`);
}

export async function listContractsApi(): Promise<EmployeeContractDto[]> {
  const res = await http.get('/employees/contracts');
  return wrap(z.array(employeeContractDtoSchema)).parse(res.data).data;
}

export async function createContractApi(payload: {
  employeeId: string;
  type: ContractActionType;
  startDate: string;
  endDate?: string | null;
  positionName?: string;
  departmentName?: string;
  notes?: string;
  fileId?: string | null;
  fileUrl?: string | null;
  allowEmployeeModify?: boolean;
}): Promise<EmployeeContractDto> {
  const res = await http.post('/employees/contracts', payload);
  return wrap(employeeContractDtoSchema).parse(res.data).data;
}

export async function signContractApi(
  id: string,
  signatureDataUrl: string,
): Promise<EmployeeContractDto> {
  const res = await http.post(`/employees/contracts/${id}/sign`, { signatureDataUrl });
  return wrap(employeeContractDtoSchema).parse(res.data).data;
}

export async function deleteContractApi(id: string): Promise<void> {
  await http.delete(`/employees/contracts/${id}`);
}

export async function listDocumentsApi(): Promise<EmployeeDocumentDto[]> {
  const res = await http.get('/employees/documents');
  return wrap(z.array(employeeDocumentDtoSchema)).parse(res.data).data;
}

export async function createDocumentApi(payload: {
  employeeId: string;
  category: DocumentCategory;
  title: string;
  fileId?: string;
  fileUrl?: string;
  mimeType?: string | null;
  isActiveSignature?: boolean;
  allowEmployeeModify?: boolean;
  expiresAt?: string | null;
  notes?: string;
}): Promise<EmployeeDocumentDto> {
  const res = await http.post('/employees/documents', payload);
  return wrap(employeeDocumentDtoSchema).parse(res.data).data;
}

export async function activateSignatureDocumentApi(id: string): Promise<EmployeeDocumentDto> {
  const res = await http.patch(`/employees/documents/${id}/activate-signature`);
  return wrap(employeeDocumentDtoSchema).parse(res.data).data;
}

export async function deleteDocumentApi(id: string): Promise<void> {
  await http.delete(`/employees/documents/${id}`);
}

export async function listOnboardingApi(): Promise<EmployeeOnboardingDto[]> {
  const res = await http.get('/employees/onboarding');
  return wrap(z.array(employeeOnboardingDtoSchema)).parse(res.data).data;
}

export async function createOnboardingApi(payload: {
  employeeId: string;
  processType: 'onboarding' | 'offboarding';
  status?: OnboardingStatus;
  targetDate: string;
  items: Array<{ label: string; done: boolean }>;
  notes?: string;
}): Promise<EmployeeOnboardingDto> {
  const res = await http.post('/employees/onboarding', payload);
  return wrap(employeeOnboardingDtoSchema).parse(res.data).data;
}

export async function updateOnboardingApi(
  id: string,
  payload: Partial<{
    status: OnboardingStatus;
    targetDate: string;
    items: Array<{ label: string; done: boolean }>;
    notes: string;
  }>,
): Promise<EmployeeOnboardingDto> {
  const res = await http.patch(`/employees/onboarding/${id}`, payload);
  return wrap(employeeOnboardingDtoSchema).parse(res.data).data;
}

export async function deleteOnboardingApi(id: string): Promise<void> {
  await http.delete(`/employees/onboarding/${id}`);
}

export async function exportEmployeesExcelApi(params: {
  search?: string;
  departmentId?: string;
  positionId?: string;
  employmentStatus?: EmploymentStatus | '';
}): Promise<{ jobId: string; status: string }> {
  const payload: Record<string, string> = {};
  if (params.search?.trim()) payload.search = params.search.trim();
  if (params.departmentId) payload.departmentId = params.departmentId;
  if (params.positionId) payload.positionId = params.positionId;
  if (params.employmentStatus) payload.employmentStatus = params.employmentStatus;
  const res = await http.post('/employees/export', payload);
  return res.data.data;
}
