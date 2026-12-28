import { ArrowLeft } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/atoms';
import { ActionMenu, PageHeader } from '../../components/molecules';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { useAuth } from '../../features/auth/auth.context';
import { EmployeeExcelImportModal } from '../../features/employees/EmployeeExcelImportModal';
import { listRolesApi } from '../../features/roles/roles.api';
import type { RoleDto } from '../../features/roles/roles.schema';
import { notify } from '../../lib/toast';

export function EmployeeImportPage() {
  const { t } = useI18n();
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [roles, setRoles] = useState<RoleDto[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);

  const ensureRoles = useCallback(async () => {
    setIsLoadingRoles(true);
    try {
      const list = await listRolesApi();
      setRoles(list);
    } catch {
      // handled silently
    } finally {
      setIsLoadingRoles(false);
    }
  }, []);

  useEffect(() => {
    document.title = `Import Data Pegawai | ${t.common.appName}`;
    void ensureRoles();
  }, [t.common.appName, ensureRoles]);

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="w-full space-y-6">
        <PageHeader
          title="Import Data Pegawai dari Excel"
          subtitle="Unggah file Excel pegawai, tinjau pemetaan departemen/jabatan/lokasi, lalu terapkan ke sistem."
          action={
            <ActionMenu
              alwaysMenu
              size="md"
              triggerVariant="ghost"
              items={[
                {
                  key: 'back',
                  label: 'Kembali ke Daftar Pegawai',
                  icon: <ArrowLeft className="h-4 w-4" aria-hidden="true" />,
                  onClick: () => navigate('/employees/list'),
                },
              ]}
            />
          }
        />

        <Card className="p-5 sm:p-6">
          <EmployeeExcelImportModal
            isOpen={true}
            mode="page"
            roles={roles}
            isLoadingRoles={isLoadingRoles}
            onEnsureRoles={ensureRoles}
            onClose={() => navigate('/employees/list')}
            onSuccess={(msg) => {
              notify.success(msg);
              void refreshUser();
            }}
          />
        </Card>
      </div>
    </DashboardLayout>
  );
}
