import { ShieldAlert } from 'lucide-react';
import { Suspense } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import { hasAnyMenuPermission } from '../../lib/rbac';
import { Button } from '../atoms/Button';
import { Card } from '../atoms/Card';
import { Spinner } from '../atoms/Spinner';
import { DashboardLayout } from './DashboardLayout';

function LoaderBody({ label }: { label: string }) {
  return (
    <>
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-md shadow-primary/10 ring-1 ring-border/60">
        <Spinner size="lg" className="text-primary" />
      </div>
      <div className="flex flex-col items-center gap-2">
        <p className="font-display text-sm font-semibold text-neutral">{label}</p>
        <div className="h-1 w-40 overflow-hidden rounded-full bg-primary/15">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
        </div>
      </div>
    </>
  );
}

export function FullscreenPageLoader() {
  const { t } = useI18n();
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex min-h-screen flex-col items-center justify-center gap-4 bg-surface/95 px-6 text-neutral backdrop-blur-xs"
    >
      <LoaderBody label={t.common.loading} />
    </div>
  );
}

function AuthenticatedContentLoader() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-neutral"
      >
        <LoaderBody label={t.common.loading} />
      </div>
    </DashboardLayout>
  );
}

export function ProtectedRoute() {
  const { isAuthenticated, isInitializing } = useAuth();
  const { pathname } = useLocation();

  if (isInitializing) {
    return <FullscreenPageLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Suspense key={pathname} fallback={<AuthenticatedContentLoader />}>
      <Outlet />
    </Suspense>
  );
}

export function GuestRoute() {
  const { isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return <FullscreenPageLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export function PermissionRoute({ requiredCodes }: { requiredCodes: number[] }) {
  const { t } = useI18n();
  const { user, isInitializing } = useAuth();

  if (isInitializing) {
    return <FullscreenPageLoader />;
  }

  const allowed =
    requiredCodes.length === 0 ||
    hasAnyMenuPermission(user, requiredCodes) ||
    (user !== null &&
      requiredCodes.includes(202) &&
      hasAnyMenuPermission(user, [201]) &&
      PermissionActionCode.READ === 'READ');

  if (!allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface p-4">
        <Card padding="lg" className="max-w-md text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-danger/10 text-danger">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-xl font-bold text-neutral">{t.common.forbiddenTitle}</h1>
          <p className="mt-2 text-sm text-neutral/70">{t.common.forbiddenDesc}</p>
          <div className="mt-6">
            <Link to="/dashboard">
              <Button>{t.common.backToDashboard}</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return <Outlet />;
}
