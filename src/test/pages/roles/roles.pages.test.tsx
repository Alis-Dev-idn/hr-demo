import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as rolesApi from '../../../main/features/roles/roles.api';
import { mockSuperAdminAuth, renderWithProviders } from '../../test-utils';
import { RolesPage } from '../../../main/pages/roles/RolesPage';

describe('pages/roles', () => {
  it('renders RolesPage', () => {
    mockSuperAdminAuth();
    vi.spyOn(rolesApi, 'listRolesApi').mockResolvedValue([]);
    vi.spyOn(rolesApi, 'listPermissionsApi').mockResolvedValue([]);

    renderWithProviders(<RolesPage />);
    expect(screen.getAllByText(/role|peran/i).length).toBeGreaterThan(0);
  });
});
