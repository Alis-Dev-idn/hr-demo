import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as rolesApi from '../../../main/features/roles/roles.api';
import * as usersApi from '../../../main/features/users/users.api';
import { mockSuperAdminAuth, renderWithProviders } from '../../test-utils';
import { UserDetailPage } from '../../../main/pages/users/UserDetailPage';
import { UsersPage } from '../../../main/pages/users/UsersPage';

describe('pages/users', () => {
  it('renders UsersPage and UserDetailPage', () => {
    mockSuperAdminAuth();
    vi.spyOn(usersApi, 'listUsersApi').mockResolvedValue({
      items: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
    vi.spyOn(usersApi, 'getUserByIdApi').mockResolvedValue({
      idUser: 'u1',
      idRole: 'r1',
      username: 'alice',
      email: 'alice@example.com',
      isActive: true,
      customPermissions: [],
    });
    vi.spyOn(rolesApi, 'listRolesApi').mockResolvedValue([]);
    vi.spyOn(rolesApi, 'listPermissionsApi').mockResolvedValue([]);

    renderWithProviders(<UsersPage />);
    renderWithProviders(<UserDetailPage />);
    expect(screen.getAllByText(/pengguna|users/i).length).toBeGreaterThan(0);
  });
});
