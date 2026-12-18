import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import * as authCtx from '../../../main/features/auth/auth.context';
import * as usersApi from '../../../main/features/users/users.api';
import { BrandingProvider, DEFAULT_BRANDING, useBranding } from '../../../main/features/settings/branding.context';
import * as settingsApi from '../../../main/features/settings/settings.api';

describe('features/settings/branding.context', () => {
  it('loads global branding and applies user theme override when authenticated', async () => {
    vi.spyOn(authCtx, 'useAuth').mockReturnValue({
      user: { id: 'u1', username: 'alice', roles: ['admin'], permissions: [], systemMode: 'saas' } as never,
      isAuthenticated: true,
      isInitializing: false,
      login: vi.fn(),
      logout: vi.fn(),
      refreshUser: vi.fn(),
    });
    vi.spyOn(settingsApi, 'getAppBrandingApi').mockResolvedValue(DEFAULT_BRANDING);
    vi.spyOn(usersApi, 'getMyThemeApi').mockResolvedValue({
      appName: 'CustomHR',
      logoUrl: '/custom.png',
      primaryColor: '#000000',
      primaryHoverColor: '#111111',
      secondaryColor: '#222222',
      tertiaryColor: '#333333',
      surfaceColor: '#ffffff',
    });

    const wrapper = ({ children }: { children: ReactNode }) => (
      <BrandingProvider>{children}</BrandingProvider>
    );
    const { result } = renderHook(() => useBranding(), { wrapper });

    await waitFor(() => expect(result.current.branding.appName).toBe('CustomHR'));
    expect(result.current.branding.primaryColor).toBe('#000000');
  });
});
