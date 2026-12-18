import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import * as authApi from '../../../main/features/auth/auth.api';
import { AuthProvider, useAuth } from '../../../main/features/auth/auth.context';

describe('features/auth/auth.context', () => {
  it('throws when useAuth is used outside AuthProvider', () => {
    expect(() => renderHook(() => useAuth())).toThrow('useAuth must be used within an AuthProvider');
  });

  it('bootstraps session, logs in, refreshes, and logs out', async () => {
    const profile = { id: 'u1', username: 'alice', roles: ['admin'], permissions: [], systemMode: 'saas' as const };
    vi.spyOn(authApi, 'fetchMeApi').mockRejectedValueOnce(new Error('401')).mockResolvedValue(profile);
    vi.spyOn(authApi, 'loginApi').mockResolvedValue('tok');
    vi.spyOn(authApi, 'logoutApi').mockResolvedValue(undefined);

    const wrapper = ({ children }: { children: ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.isInitializing).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);

    await act(async () => {
      await result.current.login({ username: 'alice', password: 'secret12' });
    });
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user?.username).toBe('alice');

    await act(async () => {
      await result.current.refreshUser();
    });

    await act(async () => {
      await result.current.logout();
    });
    expect(result.current.isAuthenticated).toBe(false);
  });
});
