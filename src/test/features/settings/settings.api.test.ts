import { describe, expect, it, vi } from 'vitest';
import { http } from '../../../main/lib/http';
import {
  createDepartmentApi,
  createLocationApi,
  createPositionApi,
  deleteCompanyLogoApi,
  deleteDepartmentApi,
  deleteLocationApi,
  deletePositionApi,
  getAppBrandingApi,
  getCompanyProfileApi,
  getSystemRulesApi,
  listDepartmentsApi,
  listLocationsApi,
  listPositionsApi,
  updateCompanyLogoApi,
  updateDepartmentApi,
  updateLocationApi,
  updatePositionApi,
  uploadAppBrandingLogoApi,
  uploadCompanyLogoApi,
  upsertAppBrandingApi,
  upsertCompanyProfileApi,
  upsertSystemRulesApi,
} from '../../../main/features/settings/settings.api';

const company = { companyName: 'UpaJiwa', logos: [] };
const rules = {
  defaultWorkStartTime: '09:00',
  defaultWorkEndTime: '17:00',
  defaultLateToleranceMinutes: 15,
  standardWorkHoursPerDay: 8,
  defaultAnnualLeaveDays: 12,
  requireClockInLocation: false,
  autoAlphaEnabled: false,
};
const dept = { _id: 'd1', code: 'HR', name: 'HR', isActive: true };
const pos = { _id: 'p1', code: 'MGR', name: 'Manager', level: 'manager', isActive: true };
const loc = { _id: 'l1', code: 'HQ', name: 'HQ', radiusMeters: 100, isActive: true };

describe('features/settings/settings.api', () => {
  it('calls company, rules, master data, and branding endpoints', async () => {
    const getSpy = vi.spyOn(http, 'get');
    const putSpy = vi.spyOn(http, 'put');
    const patchSpy = vi.spyOn(http, 'patch');
    const postSpy = vi.spyOn(http, 'post');
    const delSpy = vi.spyOn(http, 'delete');

    getSpy.mockResolvedValueOnce({ data: { success: true, data: company } });
    await getCompanyProfileApi();
    putSpy.mockResolvedValueOnce({ data: { success: true, data: company } });
    await upsertCompanyProfileApi({ companyName: 'UpaJiwa' });
    postSpy.mockResolvedValueOnce({ data: { success: true, data: company } });
    await uploadCompanyLogoApi(new File(['a'], 'a.png'), 'Main', true);
    patchSpy.mockResolvedValueOnce({ data: { success: true, data: company } });
    await updateCompanyLogoApi('logo1', { label: 'New', isPrimary: true });
    delSpy.mockResolvedValueOnce({ data: { success: true, data: company } });
    await deleteCompanyLogoApi('logo1');

    getSpy.mockResolvedValueOnce({ data: { success: true, data: rules } });
    await getSystemRulesApi();
    putSpy.mockResolvedValueOnce({ data: { success: true, data: rules } });
    await upsertSystemRulesApi({ defaultLateToleranceMinutes: 10 });

    getSpy.mockResolvedValueOnce({ data: { success: true, data: [dept] } });
    await listDepartmentsApi();
    postSpy.mockResolvedValueOnce({ data: { success: true, data: dept } });
    await createDepartmentApi({ name: 'HR' });
    patchSpy.mockResolvedValueOnce({ data: { success: true, data: dept } });
    await updateDepartmentApi('d1', { name: 'HRD' });
    delSpy.mockResolvedValueOnce({ data: {} });
    await deleteDepartmentApi('d1');

    getSpy.mockResolvedValueOnce({ data: { success: true, data: [pos] } });
    await listPositionsApi('d1');
    postSpy.mockResolvedValueOnce({ data: { success: true, data: pos } });
    await createPositionApi({ name: 'Manager' });
    patchSpy.mockResolvedValueOnce({ data: { success: true, data: pos } });
    await updatePositionApi('p1', { name: 'Lead' });
    delSpy.mockResolvedValueOnce({ data: {} });
    await deletePositionApi('p1');

    getSpy.mockResolvedValueOnce({ data: { success: true, data: [loc] } });
    await listLocationsApi();
    postSpy.mockResolvedValueOnce({ data: { success: true, data: loc } });
    await createLocationApi({ name: 'HQ', radiusMeters: 100 });
    patchSpy.mockResolvedValueOnce({ data: { success: true, data: loc } });
    await updateLocationApi('l1', { name: 'Branch' });
    delSpy.mockResolvedValueOnce({ data: {} });
    await deleteLocationApi('l1');

    const branding = {
      appName: 'UpaJiwa',
      logoUrl: null,
      primaryColor: '#111',
      primaryHoverColor: '#222',
      secondaryColor: '#333',
      tertiaryColor: '#444',
      surfaceColor: '#fff',
    };
    getSpy.mockResolvedValueOnce({ data: { data: branding } });
    await getAppBrandingApi();
    putSpy.mockResolvedValueOnce({ data: { data: branding } });
    await upsertAppBrandingApi(branding);
    postSpy.mockResolvedValueOnce({ data: { data: { logoUrl: '/l.png' } } });
    await uploadAppBrandingLogoApi(new File(['a'], 'l.png'));
    expect(getSpy).toHaveBeenCalled();
  });
});
