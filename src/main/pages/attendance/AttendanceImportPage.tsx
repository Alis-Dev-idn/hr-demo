import { ArrowLeft } from 'lucide-react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card } from '../../components/atoms';
import { PageHeader } from '../../components/molecules';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { AttendanceExcelImportModal } from '../../features/attendance/AttendanceExcelImportModal';
import { useAuth } from '../../features/auth/auth.context';
import { notify } from '../../lib/toast';

export function AttendanceImportPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = `Import Absensi Harian | ${t.common.appName}`;
  }, [t.common.appName]);

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="w-full space-y-6">
        <PageHeader
          title="Import Absensi Harian dari Excel"
          subtitle="Unggah file Excel rekap absensi, tinjau pemetaan pegawai, lalu simpan ke log absensi."
          action={
            <Button variant="secondary" onClick={() => navigate('/attendance/logs')}>
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Kembali ke Log Absensi
            </Button>
          }
        />

        <Card className="p-5 sm:p-6">
          <AttendanceExcelImportModal
            isOpen={true}
            mode="page"
            onClose={() => navigate('/attendance/logs')}
            onSuccess={(msg) => {
              notify.success(msg);
              void navigate('/attendance/logs');
            }}
          />
        </Card>
      </div>
    </DashboardLayout>
  );
}
