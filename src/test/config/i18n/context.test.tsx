import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { LanguageProvider, useI18n } from '../../../main/config/i18n/context';

describe('config/i18n/context', () => {
  it('throws when useI18n is used outside LanguageProvider', () => {
    expect(() => renderHook(() => useI18n())).toThrow('useI18n must be used within a LanguageProvider');
  });

  it('defaults to id and switches locale with persistence', () => {
    window.localStorage.clear();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <LanguageProvider>{children}</LanguageProvider>
    );
    const { result } = renderHook(() => useI18n(), { wrapper });
    expect(result.current.locale).toBe('id');

    act(() => {
      result.current.setLocale('en');
    });
    expect(result.current.locale).toBe('en');
    expect(window.localStorage.getItem('hr_locale')).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });
});
