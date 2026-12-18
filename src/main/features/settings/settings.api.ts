import { z } from 'zod';
import { http } from '../../lib/http';
import {
  companyProfileSchema,
  masterDepartmentSchema,
  masterGradeSchema,
  masterLocationSchema,
  masterPositionSchema,
  masterRegionSchema,
  regionSyncResponseSchema,
  regionsBrowseResponseSchema,
  regionsStatusSchema,
  systemRuleSchema,
  type CompanyProfileDto,
  type MasterDepartmentDto,
  type MasterGradeDto,
  type MasterLocationDto,
  type MasterPositionDto,
  type MasterRegionDto,
  type RegionSyncResponseDto,
  type RegionsBrowseResponseDto,
  type RegionsStatusDto,
  type SystemRuleDto,
} from './settings.schema';

const wrap = <T extends z.ZodTypeAny>(schema: T) =>
  z.object({ success: z.literal(true), data: schema });

export async function getCompanyProfileApi(): Promise<CompanyProfileDto> {
  const res = await http.get('/settings/company');
  return wrap(companyProfileSchema).parse(res.data).data;
}

export async function upsertCompanyProfileApi(
  payload: Omit<CompanyProfileDto, '_id' | 'ownerId' | 'logos'>,
): Promise<CompanyProfileDto> {
  const res = await http.put('/settings/company', payload);
  return wrap(companyProfileSchema).parse(res.data).data;
}

export async function uploadCompanyLogoApi(
  file: File,
  label?: string,
): Promise<CompanyProfileDto> {
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Ukuran file logo maksimal 10 MB.');
  }
  const formData = new FormData();
  formData.append('file', file);
  const res = await http.post('/settings/company/logos', formData, {
    params: label?.trim() ? { label: label.trim() } : undefined,
  });
  return wrap(companyProfileSchema).parse(res.data).data;
}

export async function updateCompanyLogoApi(
  logoId: string,
  payload: { label?: string; isPrimary?: boolean },
): Promise<CompanyProfileDto> {
  const res = await http.patch(`/settings/company/logos/${logoId}`, payload);
  return wrap(companyProfileSchema).parse(res.data).data;
}

export async function deleteCompanyLogoApi(logoId: string): Promise<CompanyProfileDto> {
  const res = await http.delete(`/settings/company/logos/${logoId}`);
  return wrap(companyProfileSchema).parse(res.data).data;
}

export async function listRegionsApi(params: {
  level?: 'province' | 'regency' | 'district' | 'village' | 'postal_code';
  parentCode?: string;
  q?: string;
}): Promise<MasterRegionDto[]> {
  const res = await http.get('/settings/regions', { params });
  return wrap(z.array(masterRegionSchema)).parse(res.data).data;
}

export async function browseRegionsApi(params: {
  level: 'province' | 'regency' | 'district' | 'village' | 'postal_code';
  parentCode?: string;
  q?: string;
  page?: number;
  limit?: number;
}): Promise<RegionsBrowseResponseDto> {
  const res = await http.get('/settings/regions/browse', { params });
  return wrap(regionsBrowseResponseSchema).parse(res.data).data;
}

export async function getRegionsStatusApi(): Promise<RegionsStatusDto> {
  const res = await http.get('/settings/regions/status');
  return wrap(regionsStatusSchema).parse(res.data).data;
}

export async function syncRegionsApi(payload?: {
  wilayahSqlUrl?: string;
  kodeposSqlUrl?: string;
}): Promise<RegionSyncResponseDto> {
  const res = await http.post('/settings/regions/sync', payload ?? {});
  return wrap(regionSyncResponseSchema).parse(res.data).data;
}

export async function getSystemRulesApi(): Promise<SystemRuleDto> {
  const res = await http.get('/settings/rules');
  return wrap(systemRuleSchema).parse(res.data).data;
}

export async function upsertSystemRulesApi(
  payload: Omit<
    SystemRuleDto,
    | '_id'
    | 'ownerId'
    | 'selfAttendanceEnabled'
    | 'payrollTaxBpjsEnabled'
    | 'payrollReimbursementEnabled'
    | 'payrollThrBonusEnabled'
  > &
    Partial<
      Pick<
        SystemRuleDto,
        | 'selfAttendanceEnabled'
        | 'payrollTaxBpjsEnabled'
        | 'payrollReimbursementEnabled'
        | 'payrollThrBonusEnabled'
      >
    >,
): Promise<SystemRuleDto> {
  const res = await http.put('/settings/rules', payload);
  return wrap(systemRuleSchema).parse(res.data).data;
}

export async function listDepartmentsApi(): Promise<MasterDepartmentDto[]> {
  const res = await http.get('/settings/departments');
  return wrap(z.array(masterDepartmentSchema)).parse(res.data).data;
}

export async function createDepartmentApi(payload: {
  code?: string;
  name: string;
  description?: string;
  isActive: boolean;
}): Promise<MasterDepartmentDto> {
  const res = await http.post('/settings/departments', payload);
  return wrap(masterDepartmentSchema).parse(res.data).data;
}

export async function updateDepartmentApi(
  id: string,
  payload: Partial<{ code: string; name: string; description: string; isActive: boolean }>,
): Promise<MasterDepartmentDto> {
  const res = await http.patch(`/settings/departments/${id}`, payload);
  return wrap(masterDepartmentSchema).parse(res.data).data;
}

export async function deleteDepartmentApi(id: string): Promise<void> {
  await http.delete(`/settings/departments/${id}`);
}

export async function listPositionsApi(departmentId?: string): Promise<MasterPositionDto[]> {
  const res = await http.get('/settings/positions', {
    params: departmentId ? { departmentId } : undefined,
  });
  return wrap(z.array(masterPositionSchema)).parse(res.data).data;
}

export async function createPositionApi(payload: {
  departmentId: string;
  gradeId?: string | null;
  code?: string;
  name: string;
  level?: string;
  defaultRoleId?: string | null;
  isActive: boolean;
}): Promise<MasterPositionDto> {
  const res = await http.post('/settings/positions', payload);
  return wrap(masterPositionSchema).parse(res.data).data;
}

export async function updatePositionApi(
  id: string,
  payload: Partial<{
    departmentId: string;
    gradeId: string | null;
    code: string;
    name: string;
    level: string;
    defaultRoleId: string | null;
    isActive: boolean;
  }>,
): Promise<MasterPositionDto> {
  const res = await http.patch(`/settings/positions/${id}`, payload);
  return wrap(masterPositionSchema).parse(res.data).data;
}

export async function deletePositionApi(id: string): Promise<void> {
  await http.delete(`/settings/positions/${id}`);
}

export async function listGradesApi(params?: {
  departmentId?: string;
  positionId?: string;
}): Promise<MasterGradeDto[]> {
  const res = await http.get('/settings/grades', {
    params: params && (params.departmentId || params.positionId) ? params : undefined,
  });
  return wrap(z.array(masterGradeSchema)).parse(res.data).data;
}

export async function createGradeApi(payload: {
  code?: string;
  name: string;
  description?: string;
  departmentIds?: string[];
  positionIds?: string[];
  isActive: boolean;
}): Promise<MasterGradeDto> {
  const res = await http.post('/settings/grades', payload);
  return wrap(masterGradeSchema).parse(res.data).data;
}

export async function updateGradeApi(
  id: string,
  payload: Partial<{
    code: string;
    name: string;
    description: string;
    departmentIds: string[];
    positionIds: string[];
    isActive: boolean;
  }>,
): Promise<MasterGradeDto> {
  const res = await http.patch(`/settings/grades/${id}`, payload);
  return wrap(masterGradeSchema).parse(res.data).data;
}

export async function deleteGradeApi(id: string): Promise<void> {
  await http.delete(`/settings/grades/${id}`);
}

export async function listLocationsApi(params?: {
  departmentId?: string;
  positionId?: string;
}): Promise<MasterLocationDto[]> {
  const res = await http.get('/settings/locations', {
    params: params && (params.departmentId || params.positionId) ? params : undefined,
  });
  return wrap(z.array(masterLocationSchema)).parse(res.data).data;
}

export async function createLocationApi(payload: {
  code?: string;
  name: string;
  address?: string;
  latitude?: number | null;
  longitude?: number | null;
  radiusMeters?: number;
  departmentIds?: string[];
  positionIds?: string[];
  isActive: boolean;
}): Promise<MasterLocationDto> {
  const res = await http.post('/settings/locations', payload);
  return wrap(masterLocationSchema).parse(res.data).data;
}

export async function updateLocationApi(
  id: string,
  payload: Partial<{
    code: string;
    name: string;
    address: string;
    latitude: number | null;
    longitude: number | null;
    radiusMeters: number;
    departmentIds: string[];
    positionIds: string[];
    isActive: boolean;
  }>,
): Promise<MasterLocationDto> {
  const res = await http.patch(`/settings/locations/${id}`, payload);
  return wrap(masterLocationSchema).parse(res.data).data;
}

export async function deleteLocationApi(id: string): Promise<void> {
  await http.delete(`/settings/locations/${id}`);
}

import type { AppBrandingDto } from '../../data/types/settings.types';

export type { AppBrandingDto };

export async function getAppBrandingApi(): Promise<AppBrandingDto> {
  const res = await http.get('/settings/branding');
  return res.data.data;
}

export async function upsertAppBrandingApi(payload: AppBrandingDto): Promise<AppBrandingDto> {
  const res = await http.put('/settings/branding', payload);
  return res.data.data;
}

export async function uploadAppBrandingLogoApi(file: File): Promise<{ logoUrl: string }> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await http.post('/settings/branding/logo', formData);
  const data = res.data.data as { fileId: string; logoUrl?: string };
  return {
    logoUrl: data.logoUrl ?? `/api/files/${data.fileId}`,
  };
}
