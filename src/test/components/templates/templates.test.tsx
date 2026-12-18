import { cleanup, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { PermissionActionCode } from '../../../main/data';
import * as authCtx from '../../../main/features/auth/auth.context';
import { renderWithProviders } from '../../test-utils';
import { AuthLayout, GuestRoute, PermissionRoute, ProtectedRoute } from '../../../main/components/templates/index';

describe('components/templates', () => {
  it('renders AuthLayout', () => {
    renderWithProviders(
      <AuthLayout>
        <div>LoginForm</div>
      </AuthLayout>,
    );
    expect(screen.getByText('LoginForm')).toBeInTheDocument();
  });

  it('handles ProtectedRoute, GuestRoute, and PermissionRoute', () => {
    vi.spyOn(authCtx, 'useAuth').mockReturnValue({
      user: {
        id: 'u1',
        username: 'alice',
        roles: ['admin'],
        permissions: [{ permissionId: 'p1', code: 101, name: 'Emp', actions: [PermissionActionCode.READ] }],
        systemMode: 'saas',
      },
      isAuthenticated: true,
      isInitializing: false,
      login: vi.fn(),
      logout: vi.fn(),
      refreshUser: vi.fn(),
    });

    renderWithProviders(
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route element={<PermissionRoute requiredCodes={[101]} />}>
            <Route path="/ok" element={<div>Allowed</div>} />
          </Route>
        </Route>
      </Routes>,
      { initialEntries: ['/ok'] },
    );
    expect(screen.getByText('Allowed')).toBeInTheDocument();

    cleanup();
    vi.spyOn(authCtx, 'useAuth').mockReturnValue({
      user: null,
      isAuthenticated: false,
      isInitializing: false,
      login: vi.fn(),
      logout: vi.fn(),
      refreshUser: vi.fn(),
    });

    renderWithProviders(
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<div>GuestLogin</div>} />
        </Route>
      </Routes>,
      { initialEntries: ['/login'] },
    );
    expect(screen.getByText('GuestLogin')).toBeInTheDocument();
  });
});
