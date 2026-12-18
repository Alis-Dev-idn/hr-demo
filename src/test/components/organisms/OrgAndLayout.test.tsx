import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as notificationsApi from '../../../main/features/notifications/notifications.api';
import { mockSuperAdminAuth, renderWithProviders } from '../../test-utils';
import { DashboardLayout } from '../../../main/components/templates/DashboardLayout';
import { AvatarCropModal, LocationPreviewModal, OrgHierarchyTree, SignaturePadModal } from '../../../main/components/organisms/index';

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  TileLayer: () => null,
  Marker: () => null,
  Circle: () => null,
  useMap: () => ({ invalidateSize: vi.fn(), setView: vi.fn() }),
}));

describe('components/organisms/OrgAndLayout', () => {
  it('renders DashboardLayout (Sidebar + Topbar) and OrgHierarchyTree', () => {
    mockSuperAdminAuth();
    vi.spyOn(notificationsApi, 'listNotificationsApi').mockResolvedValue({
      items: [],
      unreadCount: 0,
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });

    const employees = [
      {
        id: 'e1',
        employeeNumber: 'EMP-1',
        fullName: 'CEO Alice',
        joinDate: '2024-01-01',
        employmentStatus: 'permanent' as const,
        locations: [],
        locationIds: [],
        isFlexibleHours: false,
        managerId: null,
        department: { id: 'd1', code: 'EXEC', name: 'Executive' },
        position: { id: 'p1', code: 'CEO', name: 'CEO', level: 'c-level' },
      },
      {
        id: 'e2',
        employeeNumber: 'EMP-2',
        fullName: 'Staff Bob',
        joinDate: '2025-01-01',
        employmentStatus: 'permanent' as const,
        locations: [],
        locationIds: [],
        isFlexibleHours: false,
        managerId: 'e1',
        department: { id: 'd1', code: 'EXEC', name: 'Executive' },
        position: { id: 'p2', code: 'STF', name: 'Staff', level: 'staff' },
      },
    ];

    renderWithProviders(
      <DashboardLayout
        user={{ id: 'u1', username: 'superadmin', roles: ['SuperAdmin'], permissions: [], systemMode: 'saas' }}
        onLogout={vi.fn()}
      >
        <OrgHierarchyTree items={employees} canUpdate={true} onEditTeam={vi.fn()} />
        <SignaturePadModal isOpen={true} onClose={vi.fn()} onSave={vi.fn()} />
        <AvatarCropModal isOpen={true} imageSrc="data:image/png;base64,iVBOR" onClose={vi.fn()} onConfirm={vi.fn()} />
        <LocationPreviewModal
          isOpen={true}
          onClose={vi.fn()}
          location={{ name: 'HQ', latitude: -6.2, longitude: 106.8, radiusMeters: 100 }}
        />
      </DashboardLayout>,
    );

    expect(screen.getByText('CEO Alice')).toBeInTheDocument();
    expect(screen.getByText('Staff Bob')).toBeInTheDocument();
  });
});
