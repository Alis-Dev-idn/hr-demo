import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from '../auth/auth.context';
import { getMyThemeApi, type UserThemePreferencesDto } from '../users/users.api';
import { getAppBrandingApi, type AppBrandingDto } from './settings.api';

export const DEFAULT_BRANDING: AppBrandingDto = {
  appName: 'UpaJiwa',
  logoUrl: null,
  primaryColor: '#155e3b',
  primaryHoverColor: '#10492e',
  secondaryColor: '#d97706',
  tertiaryColor: '#10b981',
  surfaceColor: '#edf4f0',
};

interface BrandingContextValue {
  branding: AppBrandingDto;
  globalBranding: AppBrandingDto;
  userTheme: UserThemePreferencesDto | null;
  setBranding: (next: AppBrandingDto) => void;
  setUserTheme: (next: UserThemePreferencesDto | null) => void;
  refreshBranding: () => Promise<void>;
}

const BrandingContext = createContext<BrandingContextValue>({
  branding: DEFAULT_BRANDING,
  globalBranding: DEFAULT_BRANDING,
  userTheme: null,
  setBranding: () => undefined,
  setUserTheme: () => undefined,
  refreshBranding: async () => undefined,
});

function applyBrandingToDom(b: AppBrandingDto) {
  const root = document.documentElement;
  root.style.setProperty('--color-primary', b.primaryColor);
  root.style.setProperty('--color-primary-hover', b.primaryHoverColor);
  root.style.setProperty('--color-secondary', b.secondaryColor);
  root.style.setProperty('--color-tertiary', b.tertiaryColor);
  root.style.setProperty('--color-surface', b.surfaceColor);

  const appName = b.appName?.trim() || 'UpaJiwa';
  if (document.title.includes('UpaJiwa') && appName !== 'UpaJiwa') {
    document.title = document.title.replace(/UpaJiwa/g, appName);
  }

  const iconHref = b.logoUrl?.trim() || '/logo.png';
  const iconEl = document.querySelector<HTMLLinkElement>('link[rel~="icon"]');
  if (iconEl) {
    iconEl.href = iconHref;
    iconEl.removeAttribute('type');
  }
  const appleIconEl = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
  if (appleIconEl) {
    appleIconEl.href = iconHref;
  }
}

export function BrandingProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [globalBranding, setGlobalBranding] = useState<AppBrandingDto>(DEFAULT_BRANDING);
  const [userTheme, setUserThemeState] = useState<UserThemePreferencesDto | null>(null);

  const branding = useMemo<AppBrandingDto>(() => {
    if (!userTheme) return globalBranding;
    return {
      ...globalBranding,
      appName: userTheme.appName?.trim() || globalBranding.appName,
      logoUrl: userTheme.logoUrl || globalBranding.logoUrl,
      primaryColor: userTheme.primaryColor,
      primaryHoverColor: userTheme.primaryHoverColor,
      secondaryColor: userTheme.secondaryColor,
      tertiaryColor: userTheme.tertiaryColor,
      surfaceColor: userTheme.surfaceColor,
    };
  }, [globalBranding, userTheme]);

  useEffect(() => {
    applyBrandingToDom(branding);
  }, [branding]);

  const setBranding = useCallback((next: AppBrandingDto) => {
    setGlobalBranding(next);
  }, []);

  const setUserTheme = useCallback((next: UserThemePreferencesDto | null) => {
    setUserThemeState(next);
  }, []);

  const refreshBranding = useCallback(async () => {
    try {
      const data = await getAppBrandingApi();
      setGlobalBranding(data);
    } catch {
      // Gunakan default jika endpoint belum tersedia
    }
  }, []);

  useEffect(() => {
    void refreshBranding();
  }, [refreshBranding]);

  // Muat tema pribadi user saat login, dan reset ke global default saat logout
  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setUserThemeState(null);
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const theme = await getMyThemeApi();
        if (!cancelled) {
          setUserThemeState(theme);
        }
      } catch {
        if (!cancelled) {
          setUserThemeState(null);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user?.id]);

  // Sinkronkan title web ketika halaman lain mengubah document.title
  useEffect(() => {
    const appName = branding.appName?.trim() || 'UpaJiwa';
    if (appName === 'UpaJiwa') return;

    const syncTitle = () => {
      if (document.title.includes('UpaJiwa')) {
        document.title = document.title.replace(/UpaJiwa/g, appName);
      }
    };
    syncTitle();

    const titleEl = document.querySelector('title');
    if (!titleEl) return;
    const observer = new MutationObserver(syncTitle);
    observer.observe(titleEl, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [branding.appName]);

  return (
    <BrandingContext.Provider
      value={{
        branding,
        globalBranding,
        userTheme,
        setBranding,
        setUserTheme,
        refreshBranding,
      }}
    >
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding() {
  return useContext(BrandingContext);
}
