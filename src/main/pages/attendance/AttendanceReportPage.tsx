import { BarChart3, FileSpreadsheet, FileText } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Badge, Button, Card, DatePicker, Select, Skeleton } from '../../components/atoms';
import { AlertBanner, CardToolbar, EmptyState, PageHeader, Pagination, SearchInput } from '../../components/molecules';
import { AttendanceTrendChart, DepartmentPerformanceCharts } from '../../components/organisms';
import { ConfirmDialog } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { useAuth } from '../../features/auth/auth.context';
import { downloadJobFileApi, pollAsyncJobUntilDone } from '../../features/jobs/jobs.api';
import {
  exportAttendanceReportApi,
  getAttendanceReportApi,
  type AttendanceReportData,
} from '../../features/reports/reports.api';
import { listDepartmentsApi } from '../../features/settings/settings.api';
import { extractApiErrorMessage } from '../../lib/error';
import { notify } from '../../lib/toast';
import { useOnDemandList } from '../../lib/use-on-demand-list';

export function AttendanceReportPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const {
    items: departments,
    isLoading: isLoadingDepts,
    ensureLoaded: ensureDepartments,
  } = useOnDemandList(listDepartmentsApi);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [report, setReport] = useState<AttendanceReportData | null>(null);
  const [isGlobalLoading, setIsGlobalLoading] = useState(true);
  const [isTableLoading, setIsTableLoading] = useState(true);
  const [exportingFormat, setExportingFormat] = useState<'excel' | 'pdf' | null>(null);
  const [confirmExportFormat, setConfirmExportFormat] = useState<'excel' | 'pdf' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const prevGlobalKeyRef = useRef<string>('');

  useEffect(() => {
    document.title = `${t.hrMod.reportAttendanceTitle} | ${t.common.appName}`;
  }, [t.hrMod.reportAttendanceTitle, t.common.appName]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [startDate, endDate, debouncedSearch, departmentId]);

  const loadData = useCallback(async () => {
    const globalKey = `${startDate}|${endDate}|${departmentId}`;
    const isGlobalChange = prevGlobalKeyRef.current !== globalKey;
    prevGlobalKeyRef.current = globalKey;

    if (isGlobalChange) setIsGlobalLoading(true);
    setIsTableLoading(true);
    setErrorMsg(null);
    try {
      const data = await getAttendanceReportApi({
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        search: debouncedSearch || undefined,
        departmentId: departmentId || undefined,
        page,
        limit: 5,
      });
      setReport((prev) => {
        if (!isGlobalChange && prev) {
          return {
            ...data,
            summary: prev.summary,
            departmentStats: prev.departmentStats,
          };
        }
        return data;
      });
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsGlobalLoading(false);
      setIsTableLoading(false);
    }
  }, [startDate, endDate, debouncedSearch, departmentId, page, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleExport = async (format: 'excel' | 'pdf') => {
    if (!report || report.rows.length === 0 || exportingFormat) return;
    const fmtLabel = format === 'pdf' ? 'PDF' : 'Excel';
    const toastId = notify.loading(`Menyiapkan laporan absensi (${fmtLabel})...`);
    setExportingFormat(format);
    setErrorMsg(null);
    try {
      const queued = await exportAttendanceReportApi({
        format,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        search: debouncedSearch || undefined,
        departmentId: departmentId || undefined,
      });
      const finalJob = await pollAsyncJobUntilDone(queued.jobId, (job) => {
        notify.progress(toastId, job.message, job.progress);
      });
      const resData = (finalJob.result ?? {}) as { fileName?: string };
      const fallbackName = `laporan-absensi-${new Date().toISOString().slice(0, 10)}.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
      await downloadJobFileApi(queued.jobId, resData.fileName || fallbackName);
      notify.update(toastId, 'success', `Laporan ${fmtLabel} berhasil diunduh.`);
    } catch (error) {
      const msg = extractApiErrorMessage(error, t.errors.unexpected, t.errors.network);
      notify.update(toastId, 'error', msg);
      setErrorMsg(msg);
    } finally {
      setExportingFormat(null);
    }
  };

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="w-full space-y-4 sm:space-y-6">
        <PageHeader
          title={t.hrMod.reportAttendanceTitle}
          subtitle={t.hrMod.reportAttendanceSubtitle}
          action={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => setConfirmExportFormat('excel')}
                isLoading={exportingFormat === 'excel'}
                loadingText="Menyiapkan..."
                disabled={!report || report.rows.length === 0 || Boolean(exportingFormat)}
                className="h-9 px-3 text-xs sm:h-10 sm:px-4 sm:text-sm"
              >
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                <span>Export Excel</span>
              </Button>
              <Button
                onClick={() => setConfirmExportFormat('pdf')}
                isLoading={exportingFormat === 'pdf'}
                loadingText="Menyiapkan..."
                disabled={!report || report.rows.length === 0 || Boolean(exportingFormat)}
                className="h-9 px-3 text-xs sm:h-10 sm:px-4 sm:text-sm"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>Export PDF</span>
              </Button>
            </div>
          }
        />

        <Card className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Select
              value={departmentId}
              onChange={setDepartmentId}
              isSearchable
              isLoading={isLoadingDepts}
              onMenuOpen={() => void ensureDepartments()}
              ariaLabel={t.hrMod.departmentLabel}
              options={[
                { value: '', label: 'Semua Departemen' },
                ...departments.map((d) => ({ value: d._id, label: d.name })),
              ]}
              className="w-full sm:w-56"
            />
            <DatePicker value={startDate} onChange={setStartDate} isClearable placeholder="Dari tanggal" className="w-full sm:w-44" ariaLabel="Start date" />
            <DatePicker value={endDate} onChange={setEndDate} isClearable placeholder="Sampai tanggal" className="w-full sm:w-44" ariaLabel="End date" />
          </div>
        </Card>

        {report ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Card className="p-4">
              <p className="text-xs font-medium uppercase text-neutral/55">{t.hrMod.totalLogs}</p>
              <p className="mt-1 font-display text-2xl font-bold text-neutral tabular-nums">{report.summary.totalLogs}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium uppercase text-neutral/55">{t.attendance.statusPresent}</p>
              <p className="mt-1 font-display text-2xl font-bold text-primary tabular-nums">{report.summary.present}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium uppercase text-neutral/55">{t.attendance.statusLate}</p>
              <p className="mt-1 font-display text-2xl font-bold text-secondary tabular-nums">{report.summary.late}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium uppercase text-neutral/55">{t.attendance.statusLeave}</p>
              <p className="mt-1 font-display text-2xl font-bold text-neutral tabular-nums">
                {report.summary.excused + report.summary.sick + report.summary.leave}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium uppercase text-neutral/55">{t.attendance.statusAbsent}</p>
              <p className="mt-1 font-display text-2xl font-bold text-danger tabular-nums">{report.summary.absent}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium uppercase text-neutral/55">{t.hrMod.totalWorkHours}</p>
              <p className="mt-1 font-display text-2xl font-bold text-primary tabular-nums">
                {(report.summary.totalWorkMinutes / 60).toFixed(1)}j
              </p>
            </Card>
          </div>
        ) : null}

        {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

        <AttendanceTrendChart />

        <DepartmentPerformanceCharts
          topDiligent={report?.departmentStats?.topDiligent ?? []}
          leastDiligent={report?.departmentStats?.leastDiligent ?? []}
          isLoading={isGlobalLoading}
        />

        <Card padding="none" className="overflow-hidden">
          <CardToolbar
            left={
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder={t.users.searchPlaceholder}
                clearLabel={t.common.clear}
                className="w-full sm:max-w-sm"
              />
            }
          />

          {isTableLoading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : !report || report.rows.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={<BarChart3 className="h-5 w-5" />} title={t.hrMod.reportEmpty} description={t.hrMod.reportAttendanceSubtitle} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-surface/75 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                  <tr>
                    <th className="px-6 py-3.5">{t.users.colUser}</th>
                    <th className="px-4 py-3.5">{t.hrMod.departmentLabel}</th>
                    <th className="px-4 py-3.5 text-right">{t.attendance.statusPresent}</th>
                    <th className="px-4 py-3.5 text-right">{t.attendance.statusLate}</th>
                    <th className="px-4 py-3.5 text-right">{t.attendance.statusLeave}</th>
                    <th className="px-4 py-3.5 text-right">{t.attendance.statusAbsent}</th>
                    <th className="px-4 py-3.5 text-right">{t.hrMod.totalWorkHours}</th>
                    <th className="px-6 py-3.5 text-right">{t.hrMod.totalLateMins}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-white">
                  {report.rows.map((row) => (
                    <tr key={row.idUser} className="hover:bg-surface/40">
                      <td className="px-6 py-4">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-neutral">
                            {row.user?.fullName || (row.user?.username ? `@${row.user.username}` : row.idUser)}
                          </p>
                          {row.user?.username ? (
                            <p className="truncate text-xs text-neutral/60">@{row.user.username}</p>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs text-neutral/75">{row.department?.name ?? '—'}</td>
                      <td className="px-4 py-4 text-right tabular-nums"><Badge variant="tertiary">{row.present}</Badge></td>
                      <td className="px-4 py-4 text-right tabular-nums"><Badge variant="secondary">{row.late}</Badge></td>
                      <td className="px-4 py-4 text-right tabular-nums">{row.excused + row.sick + row.leave}</td>
                      <td className="px-4 py-4 text-right tabular-nums text-danger font-semibold">{row.absent}</td>
                      <td className="px-4 py-4 text-right font-semibold text-primary tabular-nums">{(row.totalWorkMinutes / 60).toFixed(1)}j</td>
                      <td className="px-6 py-4 text-right text-xs text-neutral/70 tabular-nums">{row.totalLateMinutes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {report.pagination ? (
                <Pagination
                  page={report.pagination.page}
                  totalPages={report.pagination.totalPages}
                  total={report.pagination.total}
                  limit={report.pagination.limit}
                  summaryText={`Menampilkan halaman ${report.pagination.page} dari ${report.pagination.totalPages} (${report.pagination.total} pegawai)`}
                  prevLabel={t.common.previous}
                  nextLabel={t.common.next}
                  onPageChange={setPage}
                />
              ) : null}
            </div>
          )}
        </Card>
      </div>

      <ConfirmDialog
        isOpen={Boolean(confirmExportFormat)}
        variant="primary"
        title={`Export Laporan Absensi (${confirmExportFormat === 'pdf' ? 'PDF' : 'Excel'})?`}
        description={`Laporan absensi sesuai filter aktif akan diekspor ke format ${confirmExportFormat === 'pdf' ? 'PDF' : 'Excel (.xlsx)'} melalui worker.`}
        confirmLabel={confirmExportFormat === 'pdf' ? 'Export PDF' : 'Export Excel'}
        cancelLabel={t.common.cancel}
        isLoading={Boolean(exportingFormat)}
        onConfirm={() => {
          const fmt = confirmExportFormat;
          setConfirmExportFormat(null);
          if (fmt) void handleExport(fmt);
        }}
        onCancel={() => setConfirmExportFormat(null)}
      />
    </DashboardLayout>
  );
}
