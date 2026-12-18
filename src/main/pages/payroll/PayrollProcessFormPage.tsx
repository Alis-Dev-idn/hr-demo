import { ArrowLeft } from 'lucide-react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card } from '../../components/atoms';
import { PageHeader } from '../../components/molecules';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { useAuth } from '../../features/auth/auth.context';
import { PayrollProcessForm } from '../../features/payroll/PayrollProcessForm';

export function PayrollProcessFormPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = `Buat Proses Payroll | ${t.common.appName}`;
  }, [t.common.appName]);

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="w-full space-y-6">
        <PageHeader
          title="Buat Proses Payroll"
          subtitle="Tentukan periode, tanggal cut-off, target pegawai, serta penanggung jawab slip gaji."
          action={
            <Button variant="secondary" onClick={() => navigate('/payroll/process')}>
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Kembali
            </Button>
          }
        />

        <Card className="p-5 sm:p-6">
          <PayrollProcessForm
            mode="create"
            onCancel={() => navigate('/payroll/process')}
            onSuccess={() => navigate('/payroll/process')}
          />
        </Card>
      </div>
    </DashboardLayout>
  );
}
