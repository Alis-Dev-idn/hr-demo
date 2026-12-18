import { cleanup, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as attendanceApi from '../../../main/features/attendance/attendance.api';
import * as settingsApi from '../../../main/features/settings/settings.api';
import { mockSuperAdminAuth, renderWithProviders } from '../../test-utils';
import { ApprovalSettingsPage } from '../../../main/pages/settings/ApprovalSettingsPage';
import { BrandingSettingsPage } from '../../../main/pages/settings/BrandingSettingsPage';
import { CompanyProfilePage } from '../../../main/pages/settings/CompanyProfilePage';
import { MasterDataPage } from '../../../main/pages/settings/MasterDataPage';
import { SystemRulesPage } from '../../../main/pages/settings/SystemRulesPage';

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  TileLayer: () => null,
  Marker: () => null,
  Circle: () => null,
  useMap: () => ({ setView: vi.fn() }),
  useMapEvents: () => null,
}));

describe('pages/settings', () => {
  it('renders all 5 settings pages', () => {
    mockSuperAdminAuth();
    vi.spyOn(settingsApi, 'getCompanyProfileApi').mockResolvedValue({ companyName: 'UpaJiwa', logos: [] });
    vi.spyOn(settingsApi, 'getAppBrandingApi').mockResolvedValue({
      appName: 'UpaJiwa',
      logoUrl: null,
      primaryColor: '#155e3b',
      primaryHoverColor: '#10492e',
      secondaryColor: '#d97706',
      tertiaryColor: '#10b981',
      surfaceColor: '#edf4f0',
    });
    vi.spyOn(settingsApi, 'getSystemRulesApi').mockResolvedValue({
      defaultWorkStartTime: '09:00',
      defaultWorkEndTime: '17:00',
      defaultLateToleranceMinutes: 15,
      standardWorkHoursPerDay: 8,
      defaultAnnualLeaveDays: 12,
      requireClockInLocation: false,
      autoAlphaEnabled: false,
    });
    vi.spyOn(settingsApi, 'listDepartmentsApi').mockResolvedValue([]);
    vi.spyOn(settingsApi, 'listPositionsApi').mockResolvedValue([]);
    vi.spyOn(settingsApi, 'listLocationsApi').mockResolvedValue([]);
    vi.spyOn(attendanceApi, 'getApprovalRulesApi').mockResolvedValue({
      positionHierarchyIds: [],
      wfaPositionIds: [],
      leavePositionIds: [],
      overtimePositionIds: [],
      shiftPositionIds: [],
      sppdPositionIds: [],
      reimbursementPositionIds: [],
      thrPositionIds: [],
      payrollPositionIds: [],
      wfaEmployeeIds: [],
      leaveEmployeeIds: [],
      overtimeEmployeeIds: [],
      shiftEmployeeIds: [],
      sppdEmployeeIds: [],
      reimbursementEmployeeIds: [],
      thrEmployeeIds: [],
      payrollEmployeeIds: [],
      positions: [],
      employees: [],
    });

    renderWithProviders(<CompanyProfilePage />);
    cleanup();
    renderWithProviders(<BrandingSettingsPage />);
    cleanup();
    renderWithProviders(<ApprovalSettingsPage />);
    cleanup();
    renderWithProviders(<MasterDataPage />);
    cleanup();
    renderWithProviders(<SystemRulesPage />);
    expect(screen.getAllByText(/aturan|rules|sistem/i).length).toBeGreaterThan(0);
  });
});
