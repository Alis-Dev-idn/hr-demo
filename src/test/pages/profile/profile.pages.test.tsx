import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as employeesApi from '../../../main/features/employees/employees.api';
import * as notificationsApi from '../../../main/features/notifications/notifications.api';
import * as promotionsApi from '../../../main/features/promotions/promotions.api';
import { mockSuperAdminAuth, renderWithProviders } from '../../test-utils';
import { MyEmployeeProfilePage } from '../../../main/pages/profile/MyEmployeeProfilePage';
import { NotificationsPage } from '../../../main/pages/profile/NotificationsPage';
import { ProfilePage } from '../../../main/pages/profile/ProfilePage';

describe('pages/profile', () => {
  it('renders ProfilePage, MyEmployeeProfilePage, and NotificationsPage', () => {
    mockSuperAdminAuth();
    vi.spyOn(employeesApi, 'getMyEmployeeProfileApi').mockResolvedValue(null);
    vi.spyOn(notificationsApi, 'listNotificationsApi').mockResolvedValue({
      items: [],
      unreadCount: 0,
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
    vi.spyOn(promotionsApi, 'getDashboardPromotionRemindersApi').mockResolvedValue({
      canViewOrg: false,
      isDesignated: false,
      yellowThresholdDays: 30,
      orgReminders: [],
      myReminders: [],
    });

    renderWithProviders(<ProfilePage />);
    renderWithProviders(<MyEmployeeProfilePage />);
    renderWithProviders(<NotificationsPage />);
    expect(screen.getAllByText(/profil|profile|notifikasi|notifications/i).length).toBeGreaterThan(0);
  });
});
