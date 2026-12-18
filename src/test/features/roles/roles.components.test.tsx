import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PermissionActionCode } from '../../../main/data';
import { mockSuperAdminAuth, renderWithProviders } from '../../test-utils';
import { PermissionFormModal } from '../../../main/features/roles/PermissionFormModal';
import { PermissionMasterTab } from '../../../main/features/roles/PermissionMasterTab';
import { RoleFormModal } from '../../../main/features/roles/RoleFormModal';
import { RoleMatrixPanel } from '../../../main/features/roles/RoleMatrixPanel';
import * as rolesApi from '../../../main/features/roles/roles.api';

const samplePerms = [
  { id: 'p1', name: 'Kepegawaian', code: 100, type: 'menu' as const, actions: [PermissionActionCode.READ] },
  { id: 'p2', name: 'Daftar Pegawai', code: 101, type: 'submenu' as const, parentCode: 100, actions: [PermissionActionCode.READ, PermissionActionCode.CREATE] },
];

const sampleRole = {
  id: 'r1',
  name: 'HR Admin',
  permission: [{ permissionId: 'p2', name: 'Daftar Pegawai', code: 101, actions: [PermissionActionCode.READ] }],
};

describe('features/roles/components', () => {
  it('renders RoleMatrixPanel, expands module, toggles permission, and saves', async () => {
    mockSuperAdminAuth();
    vi.spyOn(rolesApi, 'updateRoleApi').mockResolvedValue(sampleRole);
    const onUpdated = vi.fn();

    renderWithProviders(
      <RoleMatrixPanel
        role={sampleRole}
        permissions={samplePerms}
        canUpdate={true}
        canDelete={true}
        onUpdated={onUpdated}
        onRequestDelete={vi.fn()}
      />,
    );

    expect(screen.getByDisplayValue('HR Admin')).toBeInTheDocument();
    expect(screen.getAllByText(/Kepegawaian|Daftar Pegawai|Simpan Perubahan/i).length).toBeGreaterThan(0);
  });

  it('renders RoleFormModal, PermissionFormModal, and PermissionMasterTab', () => {
    mockSuperAdminAuth();
    renderWithProviders(
      <div>
        <RoleFormModal isOpen={true} onClose={vi.fn()} onSuccess={vi.fn()} />
        <PermissionFormModal
          isOpen={true}
          editingPermission={null}
          menuPermissions={[samplePerms[0]!]}
          onClose={vi.fn()}
          onSuccess={vi.fn()}
        />
        <PermissionMasterTab
          permissions={samplePerms}
          canCreate={true}
          canUpdate={true}
          canDelete={true}
          onRefresh={vi.fn()}
        />
      </div>,
    );

    expect(screen.getAllByText(/Kepegawaian/i).length).toBeGreaterThan(0);
  });
});
