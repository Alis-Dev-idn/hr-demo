import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PermissionActionCode } from '../../../main/data';
import { mockSuperAdminAuth, renderWithProviders } from '../../test-utils';
import { UserFormModal } from '../../../main/features/users/UserFormModal';
import { UserPermissionModal } from '../../../main/features/users/UserPermissionModal';

const sampleRole = { id: 'r1', name: 'Staff', permission: [] };
const sampleUser = {
  idUser: 'u2',
  idRole: 'r1',
  username: 'bob',
  email: 'bob@example.com',
  isActive: true,
  customPermissions: [],
};
const samplePerms = [
  { id: 'p1', name: 'Kepegawaian', code: 100, type: 'menu' as const, actions: [PermissionActionCode.READ] },
];

describe('features/users/components', () => {
  it('renders UserFormModal and UserPermissionModal', () => {
    mockSuperAdminAuth();
    renderWithProviders(
      <div>
        <UserFormModal
          isOpen={true}
          editingUser={sampleUser}
          roles={[sampleRole]}
          actorIsSuperAdmin={true}
          onClose={vi.fn()}
          onSuccess={vi.fn()}
        />
        <UserPermissionModal
          isOpen={true}
          targetUser={sampleUser}
          roleName="Staff"
          permissions={samplePerms}
          onClose={vi.fn()}
          onSuccess={vi.fn()}
        />
      </div>,
    );

    expect(screen.getByDisplayValue('bob')).toBeInTheDocument();
  });
});
