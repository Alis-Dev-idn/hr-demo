import { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { MonitoringDashboardView } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { useAuth } from '../../features/auth/auth.context';
import { isActualSuperAdmin, isStandaloneMode } from '../../lib/rbac';

export function MonitoringDashboardPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = t.monitoringDashboard.pageTitle;
  }, [t.monitoringDashboard.pageTitle]);

  if (!isActualSuperAdmin(user) || isStandaloneMode(user)) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <MonitoringDashboardView />
    </DashboardLayout>
  );
}
