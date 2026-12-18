import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as authCtx from '../../../main/features/auth/auth.context';
import { renderWithProviders } from '../../test-utils';
import { ForgotPasswordPage } from '../../../main/pages/auth/ForgotPasswordPage';
import { LoginPage } from '../../../main/pages/auth/LoginPage';

describe('pages/auth', () => {
  it('renders LoginPage and validates/submits', async () => {
    const login = vi.fn().mockResolvedValue(undefined);
    vi.spyOn(authCtx, 'useAuth').mockReturnValue({
      user: null,
      isAuthenticated: false,
      isInitializing: false,
      login,
      logout: vi.fn(),
      refreshUser: vi.fn(),
    });

    renderWithProviders(<LoginPage />);
    const submitBtn = screen.getByRole('button', { name: /masuk|sign in/i });
    fireEvent.click(submitBtn);
    expect(login).not.toHaveBeenCalled();
  });

  it('renders ForgotPasswordPage', () => {
    renderWithProviders(<ForgotPasswordPage />);
    expect(screen.getByRole('button', { name: /kirim|send/i })).toBeInTheDocument();
  });
});
