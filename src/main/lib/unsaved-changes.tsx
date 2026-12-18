import { AlertTriangle } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useBlocker } from 'react-router-dom';
import { ConfirmDialog } from '../components/organisms';
import { useI18n } from '../config/i18n/context';

interface UnsavedChangesContextValue {
  hasUnsavedChanges: boolean;
  setDirtyKey: (key: string, dirty: boolean) => void;
}

const UnsavedChangesContext = createContext<UnsavedChangesContextValue>({
  hasUnsavedChanges: false,
  setDirtyKey: () => {},
});

export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const [dirtyKeys, setDirtyKeys] = useState<Record<string, boolean>>({});

  const setDirtyKey = useCallback((key: string, dirty: boolean) => {
    setDirtyKeys((prev) => {
      const current = Boolean(prev[key]);
      if (current === dirty) return prev;
      if (!dirty) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: true };
    });
  }, []);

  const hasUnsavedChanges = useMemo(
    () => Object.values(dirtyKeys).some(Boolean),
    [dirtyKeys],
  );

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const value = useMemo(
    () => ({ hasUnsavedChanges, setDirtyKey }),
    [hasUnsavedChanges, setDirtyKey],
  );

  return (
    <UnsavedChangesContext.Provider value={value}>
      {children}
    </UnsavedChangesContext.Provider>
  );
}

/**
 * Mendaftarkan status perubahan belum disimpan untuk halaman/form aktif.
 * Otomatis memicu peringatan saat reload/tutup browser maupun pindah route di aplikasi.
 */
export function useUnsavedChanges(isDirty: boolean): void {
  const id = useId();
  const { setDirtyKey } = useContext(UnsavedChangesContext);

  useEffect(() => {
    setDirtyKey(id, isDirty);
    return () => {
      setDirtyKey(id, false);
    };
  }, [id, isDirty, setDirtyKey]);
}

export function UnsavedChangesBlocker() {
  const { t } = useI18n();
  const { hasUnsavedChanges } = useContext(UnsavedChangesContext);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasUnsavedChanges && currentLocation.pathname !== nextLocation.pathname,
  );

  return (
    <ConfirmDialog
      isOpen={blocker.state === 'blocked'}
      variant="secondary"
      icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
      title={t.common.unsavedTitle}
      description={t.common.unsavedDesc}
      confirmLabel={t.common.leavePage}
      cancelLabel={t.common.stayOnPage}
      onConfirm={() => blocker.proceed?.()}
      onCancel={() => blocker.reset?.()}
    />
  );
}
