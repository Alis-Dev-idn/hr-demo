import { CalendarClock, Database, Download, History, ShieldCheck, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AsyncSelect, Badge, Button, Card, Input, Select, Skeleton } from '../../components/atoms';
import { AlertBanner, EmptyState, PageHeader } from '../../components/molecules';
import { ConfirmDialog } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { useAuth } from '../../features/auth/auth.context';
import {
  deleteDataDumpHistoryApi,
  downloadDataDumpHistoryApi,
  exportDataDumpApi,
  getDataDumpScheduleApi,
  listDataDumpHistoryApi,
  listDataDumpTargetsApi,
  previewDataDumpApi,
  upsertDataDumpScheduleApi,
  type DataDumpFormat,
  type DataDumpHistoryItem,
  type DataDumpPreviewData,
  type DataDumpSchedule,
} from '../../features/data-dump/dataDump.api';
import { downloadJobFileApi, pollAsyncJobUntilDone } from '../../features/jobs/jobs.api';
import { extractApiErrorMessage } from '../../lib/error';
import { isActualSuperAdmin, isAdminOrSuperAdmin, isStandaloneMode } from '../../lib/rbac';
import { notify } from '../../lib/toast';

export function DataDumpPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isStandalone = isStandaloneMode(user);
  const isTenantAdmin = !isStandalone && !isActualSuperAdmin(user) && isAdminOrSuperAdmin(user);
  const allowAllDump = isStandalone || isTenantAdmin;
  const [selectedUserId, setSelectedUserId] = useState(() => searchParams.get('userId') ?? '');
  const [selectedUserLabel, setSelectedUserLabel] = useState('');
  const [format, setFormat] = useState<DataDumpFormat>('zip');
  const [preview, setPreview] = useState<DataDumpPreviewData | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [confirmExportOpen, setConfirmExportOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [history, setHistory] = useState<DataDumpHistoryItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [schedule, setSchedule] = useState<DataDumpSchedule | null>(null);
  const [schedEnabled, setSchedEnabled] = useState(false);
  const [schedTarget, setSchedTarget] = useState('all');
  const [schedFormat, setSchedFormat] = useState<DataDumpFormat>('zip');
  const [schedIntervalDays, setSchedIntervalDays] = useState('7');
  const [schedRunTime, setSchedRunTime] = useState('02:00');
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);

  useEffect(() => {
    document.title = t.dataDump.pageTitle;
  }, [t.dataDump.pageTitle]);

  const loadTargetOptions = useCallback(
    async (params: { search: string; page: number; limit: number }) => {
      const res = await listDataDumpTargetsApi({
        search: params.search || undefined,
        page: params.page,
        limit: params.limit,
      });
      return {
        options: res.targets.map((item) => ({
          value: item.id,
          label: `${item.username}${item.email ? ` (${item.email})` : ''}`,
        })),
        hasMore: res.pagination
          ? res.pagination.page < res.pagination.totalPages
          : false,
      };
    },
    []
  );

  const loadHistoryAndSchedule = useCallback(async () => {
    setIsLoadingHistory(true);
    try {
      const [histList, sched] = await Promise.all([
        listDataDumpHistoryApi(),
        getDataDumpScheduleApi(),
      ]);
      setHistory(histList);
      setSchedule(sched);
      setSchedEnabled(sched.enabled);
      setSchedTarget(sched.targetUserId);
      setSchedFormat(sched.format);
      setSchedIntervalDays(String(sched.intervalDays));
      setSchedRunTime(sched.runTime);
    } catch {
      // non-blocking
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    void loadHistoryAndSchedule();
  }, [loadHistoryAndSchedule]);

  useEffect(() => {
    if (!selectedUserId) {
      setPreview(null);
      return;
    }
    let active = true;
    const fetchPreview = async () => {
      setIsLoadingPreview(true);
      setErrorMsg(null);
      try {
        const res = await previewDataDumpApi(selectedUserId);
        if (active) setPreview(res);
      } catch (error) {
        if (active) {
          setPreview(null);
          setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
        }
      } finally {
        if (active) setIsLoadingPreview(false);
      }
    };
    void fetchPreview();
    return () => {
      active = false;
    };
  }, [selectedUserId, t.errors.unexpected, t.errors.network]);

  const handleDownload = async () => {
    if (!selectedUserId || isDownloading) return;
    setConfirmExportOpen(false);
    setIsDownloading(true);
    const toastId = notify.loading(`Menyiapkan backup ${format.toUpperCase()} via worker...`);
    try {
      const targetName =
        selectedUserId === 'all'
          ? isStandalone
            ? 'all-system'
            : `${user?.username ?? 'tenant'}-all`
          : preview?.target.username || selectedUserLabel || 'user';
      const started = await exportDataDumpApi(selectedUserId, format);
      const doneState = await pollAsyncJobUntilDone(
        started.jobId,
        (job) => notify.progress(toastId, job.message, job.progress),
        ['completed']
      );
      const ext = format === 'excel' ? 'xlsx' : 'zip';
      const fileName =
        (doneState.result?.fileName as string | undefined) ?? `backup-${targetName}.${ext}`;
      await downloadJobFileApi(started.jobId, fileName);
      notify.update(toastId, 'success', t.dataDump.downloadSuccess);
      void loadHistoryAndSchedule();
    } catch (error) {
      notify.update(
        toastId,
        'error',
        extractApiErrorMessage(error, t.errors.unexpected, t.errors.network)
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSaveSchedule = async () => {
    const days = Math.max(1, Math.min(365, Number(schedIntervalDays) || 7));
    setIsSavingSchedule(true);
    try {
      const saved = await upsertDataDumpScheduleApi({
        enabled: schedEnabled,
        targetUserId: schedTarget || (allowAllDump ? 'all' : ''),
        format: schedFormat,
        intervalDays: days,
        runTime: schedRunTime || '02:00',
      });
      setSchedule(saved);
      notify.success('Jadwal backup otomatis berhasil disimpan');
    } catch (error) {
      notify.error(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSavingSchedule(false);
    }
  };

  const handleDeleteHistoryItem = async (id: string) => {
    try {
      await deleteDataDumpHistoryApi(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      notify.success('Riwayat backup dihapus');
    } catch (error) {
      notify.error(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    }
  };

  const formatBytes = (bytes: number) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  const allOptionLabel = isStandalone
    ? t.dataDump.allSystemOption
    : t.dataDump.allTenantOption;
  const staticPrefixOptions = allowAllDump
    ? [{ value: 'all', label: allOptionLabel }]
    : [];

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="w-full space-y-6">
        <PageHeader title={t.dataDump.title} subtitle={t.dataDump.subtitle} />

        <AlertBanner variant="info" message={t.dataDump.privacyNotice} />

        {errorMsg ? (
          <AlertBanner variant="error" message={errorMsg} />
        ) : null}

        <Card className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="w-full max-w-md space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wide text-neutral/70">
                {t.dataDump.targetLabel}
              </label>
              <AsyncSelect
                value={selectedUserId}
                selectedOption={
                  selectedUserId && selectedUserId !== 'all' && preview?.target.id === selectedUserId
                    ? { value: selectedUserId, label: preview.target.username }
                    : null
                }
                staticPrefixOptions={staticPrefixOptions}
                onChange={(val, opt) => {
                  setSelectedUserId(val);
                  setSelectedUserLabel(opt?.label ?? '');
                }}
                loadOptions={loadTargetOptions}
                placeholder={t.dataDump.targetPlaceholder}
              />
            </div>

            <div className="w-full sm:w-64">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral/70">
                Format File Backup
              </label>
              <Select
                options={[
                  { value: 'zip', label: 'ZIP (JSON per koleksi)' },
                  { value: 'excel', label: 'Excel (.xlsx Multi-Tab Link)' },
                ]}
                value={format}
                onChange={(val) => setFormat((val as DataDumpFormat) || 'zip')}
              />
            </div>

            <Button
              variant="primary"
              disabled={!selectedUserId || isLoadingPreview || isDownloading}
              onClick={() => setConfirmExportOpen(true)}
              className="active:scale-95 transition-transform duration-150"
            >
              <Download className="mr-2 h-4 w-4" aria-hidden="true" />
              {isDownloading ? t.dataDump.downloadingBtn : t.dataDump.downloadBtn}
            </Button>
          </div>
        </Card>

        {!selectedUserId ? (
          <Card className="p-6">
            <EmptyState
              icon={<Database className="h-6 w-6" />}
              title={t.dataDump.emptyTitle}
              description={t.dataDump.emptyDesc}
            />
          </Card>
        ) : isLoadingPreview ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        ) : preview ? (
          <Card className="animate-card-enter p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-neutral">
                    {t.dataDump.previewTitle}: {preview.target.username}
                  </h2>
                  <p className="text-xs text-neutral/60">
                    {t.dataDump.totalRecordsLabel.replace('{total}', String(preview.totalRecords))}
                  </p>
                </div>
              </div>
              <Badge variant="tertiary">
                {format === 'excel' ? 'EXCEL MULTI-TAB' : 'ZIP + JSON'}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {Object.entries(preview.counts).map(([collection, count]) => (
                <div
                  key={collection}
                  className="rounded-xl border border-border bg-surface/60 p-3.5"
                >
                  <p className="truncate text-xs font-medium text-neutral/70">{collection}</p>
                  <p className="mt-1 font-display text-2xl font-bold text-neutral tabular-nums">
                    {count}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        ) : null}

        <Card className="p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <CalendarClock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-neutral">
                  Pengaturan Backup Otomatis
                </h2>
                <p className="text-xs text-neutral/60">
                  Jadwalkan backup berkala (maksimal 10 arsip tersimpan, arsip terlama otomatis digeser).
                </p>
              </div>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-neutral">
              <input
                type="checkbox"
                checked={schedEnabled}
                onChange={(e) => setSchedEnabled(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              Aktifkan Otomatis
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral/70">
                Target Backup
              </label>
              <AsyncSelect
                value={schedTarget}
                staticPrefixOptions={staticPrefixOptions}
                onChange={(val) => setSchedTarget(val)}
                loadOptions={loadTargetOptions}
                placeholder={t.dataDump.targetPlaceholder}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral/70">
                Format
              </label>
              <Select
                options={[
                  { value: 'zip', label: 'ZIP (JSON)' },
                  { value: 'excel', label: 'Excel (.xlsx)' },
                ]}
                value={schedFormat}
                onChange={(val) => setSchedFormat((val as DataDumpFormat) || 'zip')}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral/70">
                Interval (Hari)
              </label>
              <Input
                type="number"
                min={1}
                max={365}
                value={schedIntervalDays}
                onChange={(e) => setSchedIntervalDays(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral/70">
                Jam Eksekusi
              </label>
              <Input
                type="time"
                value={schedRunTime}
                onChange={(e) => setSchedRunTime(e.target.value)}
              />
            </div>
            <Button
              variant="primary"
              disabled={isSavingSchedule}
              onClick={() => void handleSaveSchedule()}
            >
              {isSavingSchedule ? 'Menyimpan...' : 'Simpan Jadwal'}
            </Button>
          </div>

          {schedule ? (
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-neutral/65">
              <span>
                Terakhir dijalankan:{' '}
                <strong className="text-neutral">
                  {schedule.lastRunAt ? new Date(schedule.lastRunAt).toLocaleString('id-ID') : 'Belum pernah'}
                </strong>
              </span>
              <span>
                Jadwal berikutnya:{' '}
                <strong className="text-neutral">
                  {schedule.enabled && schedule.nextRunAt
                    ? new Date(schedule.nextRunAt).toLocaleString('id-ID')
                    : 'Nonaktif'}
                </strong>
              </span>
            </div>
          ) : null}
        </Card>

        <Card padding="none" className="overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-border p-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <History className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-neutral">
                  Riwayat Backup/Dump (Maks. 10)
                </h2>
                <p className="text-xs text-neutral/60">
                  Unduh ulang arsip backup sebelumnya tanpa perlu proses ulang.
                </p>
              </div>
            </div>
          </div>

          {isLoadingHistory ? (
            <div className="space-y-3 p-5">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : history.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<History className="h-6 w-6" />}
                title="Belum ada riwayat backup"
                description="Hasil backup manual maupun otomatis akan muncul di sini."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface/60 text-xs uppercase text-neutral/65">
                  <tr>
                    <th className="px-4 py-3">Nama File</th>
                    <th className="px-4 py-3">Target</th>
                    <th className="px-4 py-3">Format</th>
                    <th className="px-4 py-3">Ukuran</th>
                    <th className="px-4 py-3">Tipe</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {history.map((item) => (
                    <tr key={item.id} className="hover:bg-surface/40">
                      <td className="px-4 py-3 font-medium text-neutral">{item.fileName}</td>
                      <td className="px-4 py-3 text-neutral/80">{item.targetUsername}</td>
                      <td className="px-4 py-3 uppercase text-xs font-semibold text-neutral/75">
                        {item.format}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-neutral/75">
                        {formatBytes(item.size)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={item.isAuto ? 'secondary' : 'tertiary'}>
                          {item.isAuto ? 'Otomatis' : 'Manual'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={item.status === 'completed' ? 'primary' : 'secondary'}>
                          {item.status === 'completed' ? 'Siap' : item.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-neutral/70">
                        {new Date(item.createdAt).toLocaleString('id-ID')}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          {item.status === 'completed' ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => void downloadDataDumpHistoryApi(item.id, item.fileName)}
                            >
                              <Download className="mr-1.5 h-3.5 w-3.5" />
                              Unduh
                            </Button>
                          ) : null}
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label="Hapus riwayat"
                            onClick={() => void handleDeleteHistoryItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4 text-danger" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
      <ConfirmDialog
        isOpen={confirmExportOpen}
        variant="primary"
        title={`Export Backup Data (${format.toUpperCase()})?`}
        description="Sistem akan menyiapkan arsip backup data sesuai target yang dipilih melalui worker."
        confirmLabel="Export Backup"
        cancelLabel={t.common.cancel}
        isLoading={isDownloading}
        onConfirm={() => void handleDownload()}
        onCancel={() => setConfirmExportOpen(false)}
      />
    </DashboardLayout>
  );
}
