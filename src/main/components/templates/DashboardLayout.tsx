import { LogOut } from 'lucide-react';
import { createContext, useContext, useState, type Context, type ReactNode } from 'react';
import { useI18n } from '../../config/i18n/context';
import type { UserProfile } from '../../features/auth/auth.schema';
import { NavbarSearchProvider } from '../../lib/navbar-search';
import { DemoBanner } from '../molecules/DemoBanner';
import { ConfirmDialog } from '../organisms/ConfirmDialog';
import { Sidebar, resetSidebarState } from '../organisms/Sidebar';
import { Topbar } from '../organisms/Topbar';

const SHELL_CONTEXT_KEY = '__hrDashboardShellContext__';
const globalScope = globalThis as typeof globalThis & {
  [SHELL_CONTEXT_KEY]?: Context<boolean>;
};
const DashboardShellContext: Context<boolean> =
  globalScope[SHELL_CONTEXT_KEY] ??
  (globalScope[SHELL_CONTEXT_KEY] = createContext(false));

interface DashboardLayoutProps {
  user: UserProfile | null;
  onLogout: () => Promise<void>;
  children: ReactNode;
}

export function DashboardShell({ user, onLogout, children }: DashboardLayoutProps) {
  const { t } = useI18n();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      resetSidebarState();
      await onLogout();
      setIsConfirmOpen(false);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <DashboardShellContext.Provider value={true}>
      <NavbarSearchProvider>
        <div className="flex min-h-screen overflow-x-clip bg-surface">
          <Sidebar
            user={user}
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            onRequestLogout={() => {
              setIsSidebarOpen(false);
              setIsConfirmOpen(true);
            }}
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <DemoBanner showReset />
            <Topbar
              user={user}
              onOpenMenu={() => setIsSidebarOpen(true)}
              onRequestLogout={() => setIsConfirmOpen(true)}
            />
            <main className="min-w-0 max-w-full flex-1 p-4 pb-24 sm:p-6 lg:p-8">{children}</main>
          </div>

          <ConfirmDialog
            isOpen={isConfirmOpen}
            variant="danger"
            icon={<LogOut className="h-5 w-5" aria-hidden="true" />}
            title={t.auth.logoutConfirm.title}
            description={t.auth.logoutConfirm.description}
            confirmLabel={t.auth.logoutConfirm.confirm}
            cancelLabel={t.common.cancel}
            isLoading={isLoggingOut}
            onConfirm={handleConfirmLogout}
            onCancel={() => setIsConfirmOpen(false)}
          />
        </div>
      </NavbarSearchProvider>
    </DashboardShellContext.Provider>
  );
}

export function DashboardLayout({ user, onLogout, children }: DashboardLayoutProps) {
  const isInsideShell = useContext(DashboardShellContext);
  if (isInsideShell) {
    return <>{children}</>;
  }
  return (
    <DashboardShell user={user} onLogout={onLogout}>
      {children}
    </DashboardShell>
  );
}
