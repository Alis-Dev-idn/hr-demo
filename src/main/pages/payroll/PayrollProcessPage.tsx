import { formatRp } from '../../utils';
import { ClipboardCheck, Eye, FileSpreadsheet, Play, RefreshCw, Send, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Badge, Button, Card, Select, Skeleton } from '../../components/atoms';
import { AlertBanner, EmptyState, PageHeader, SearchInput, Tabs } from '../../components/molecules';
import { ConfirmDialog, ResponsiveFilterBar } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import { PayrollExcelImportModal } from '../../features/payroll/PayrollExcelImportModal';
import {
  buildPayrollPeriodOptions,
  deletePayrollRunApi,
  listPayrollRunsApi,
  recalculatePayrollRunApi,
  submitPayrollRunApi,
} from '../../features/payroll/payroll.api';
import type { PayrollRunDto } from '../../features/payroll/payroll.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { buildReturnState, syncUrlSearchParams } from '../../lib/navigation';
import { hasPermission } from '../../lib/rbac';
import { notify } from '../../lib/toast';
import { useOrgDateFilters } from '../../lib/use-org-date-filters';

export interface PayrollProcessPageProps {
  defaultTab?: 'process' | 'approvals';
}

export function PayrollProcessPage({ defaultTab = 'process' }: PayrollProcessPageProps) {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const canReadProcess = hasPermission(user, PermissionSubMenuCode.MENU_PROSES_PAYROLL, PermissionActionCode.READ);
  const canCreate = hasPermission(user, PermissionSubMenuCode.MENU_PROSES_PAYROLL, PermissionActionCode.CREATE);
  const canImportPayroll = hasPermission(user, PermissionSubMenuCode.MENU_PROSES_PAYROLL, PermissionActionCode.IMPORT);
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_PROSES_PAYROLL, PermissionActionCode.UPDATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_PROSES_PAYROLL, PermissionActionCode.DELETE);

  const canReadApprovals = hasPermission(user, PermissionSubMenuCode.MENU_APPROVAL_PAYROLL, PermissionActionCode.READ);

  const initialTab: 'process' | 'approvals' =
    defaultTab === 'approvals' && canReadApprovals
      ? 'approvals'
      : canReadProcess
        ? 'process'
        : 'approvals';
  const [activeTab, setActiveTab] = useState<'process' | 'approvals'>(initialTab);
  const [approvalFilter, setApprovalFilter] = useState<'pending' | 'history'>(
    searchParams.get('view') === 'history' ? 'history' : 'pending',
  );
  const [runSearch, setRunSearch] = useState(searchParams.get('search') ?? '');
  const [periodFilter, setPeriodFilter] = useState(searchParams.get('period') ?? 'all');
  const [draftFilters, setDraftFilters] = useState({
    deptId: searchParams.get('dept') ?? '',
    posId: searchParams.get('pos') ?? '',
    period: searchParams.get('period') ?? 'all',
  });

  const orgFilters = useOrgDateFilters(true, {
    deptId: searchParams.get('dept') ?? '',
    posId: searchParams.get('pos') ?? '',
  });
  const {
    filterDeptId,
    setFilterDeptId,
    filterPosId,
    setFilterPosId,
    departments,
    positions,
    isLoadingDepts,
    isLoadingPositions,
    ensureDepartments,
    ensurePositions,
  } = orgFilters;
  const periodOptions = useMemo(() => buildPayrollPeriodOptions(false), []);

  const activeFilterCount =
    (filterDeptId ? 1 : 0) + (filterPosId ? 1 : 0) + (periodFilter !== 'all' ? 1 : 0);

  const openFilters = () => {
    setDraftFilters({ deptId: filterDeptId, posId: filterPosId, period: periodFilter });
    void ensureDepartments();
    void ensurePositions();
  };

  const applyFilters = () => {
    setFilterDeptId(draftFilters.deptId);
    setFilterPosId(draftFilters.posId);
    setPeriodFilter(draftFilters.period || 'all');
  };

  const resetFilters = () => {
    setFilterDeptId('');
    setFilterPosId('');
    setPeriodFilter('all');
    setDraftFilters({ deptId: '', posId: '', period: 'all' });
  };

  const [runs, setRuns] = useState<PayrollRunDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deletingRun, setDeletingRun] = useState<PayrollRunDto | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);

  useEffect(() => {
    document.title = `${t.nav.payrollGroup} | ${t.common.appName}`;
  }, [t.nav.payrollGroup, t.common.appName]);

  const loadRuns = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      let periodMonth: number | undefined;
      let periodYear: number | undefined;
      if (periodFilter !== 'all' && periodFilter.includes('-')) {
        const [y, m] = periodFilter.split('-').map(Number);
        if (y && m) {
          periodYear = y;
          periodMonth = m;
        }
      }
      const data = await listPayrollRunsApi({
        departmentId: filterDeptId || undefined,
        positionId: filterPosId || undefined,
        periodMonth,
        periodYear,
      });
      setRuns(data);
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [filterDeptId, filterPosId, periodFilter, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadRuns();
  }, [loadRuns]);

  useEffect(() => {
    syncUrlSearchParams(
      searchParams,
      setSearchParams,
      {
        search: runSearch.trim(),
        dept: filterDeptId,
        pos: filterPosId,
        period: periodFilter,
        view: activeTab === 'approvals' ? approvalFilter : '',
      },
      { period: 'all', view: 'pending' },
    );
  }, [runSearch, filterDeptId, filterPosId, periodFilter, activeTab, approvalFilter, searchParams, setSearchParams]);

  const handleViewDetail = (runId: string) => {
    void navigate(`/payroll/process/${runId}${activeTab === 'approvals' ? '?tab=approvals' : ''}`, {
      state: buildReturnState(location),
    });
  };

  const displayedRuns = useMemo(() => {
    const base =
      activeTab === 'process'
        ? runs.filter((r) => r.status === 'draft')
        : approvalFilter === 'pending'
          ? runs.filter((r) => r.status === 'pending_approval')
          : runs.filter((r) => r.status === 'approved' || r.status === 'rejected');
    const q = runSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (r) =>
        `${r.periodMonth}/${r.periodYear}`.includes(q) ||
        r.cutoffStartDate.toLowerCase().includes(q) ||
        r.cutoffEndDate.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q)
    );
  }, [activeTab, approvalFilter, runSearch, runs]);

  const tabItems = useMemo(() => {
    const items: Array<{ id: string; label: string }> = [];
    if (canReadProcess) items.push({ id: 'process', label: t.nav.payrollProcess });
    if (canReadApprovals) items.push({ id: 'approvals', label: t.nav.payrollApprovals });
    return items;
  }, [canReadProcess, canReadApprovals, t.nav.payrollProcess, t.nav.payrollApprovals]);

  const handleRecalculate = async (runId: string) => {
    try {
      await recalculatePayrollRunApi(runId);
      notify.success('Payroll berhasil dihitung ulang');
      await loadRuns();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    }
  };

  const handleSubmitApproval = async (runId: string) => {
    try {
      await submitPayrollRunApi(runId);
      notify.success('Payroll diajukan ke Approval Payroll');
      await loadRuns();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    }
  };

  const handleDelete = async () => {
    if (!deletingRun) return;
    try {
      await deletePayrollRunApi(deletingRun.id);
      setDeletingRun(null);
      notify.success('Proses payroll dihapus');
      await loadRuns();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    }
  };

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="w-full space-y-6">
        <PageHeader
          title={t.nav.payrollGroup}
          subtitle="Kelola perhitungan penggajian bulanan dan persetujuan finalisasi Slip Gaji."
          action={
            activeTab === 'process' && (canCreate || canImportPayroll) ? (
              <div className="flex flex-wrap items-center justify-end gap-2">
                {canImportPayroll ? (
                  <Button variant="secondary" onClick={() => setIsImportOpen(true)}>
                    <FileSpreadsheet className="mr-1.5 h-4 w-4" />
                    Import Excel
                  </Button>
                ) : null}
                {canCreate ? (
                  <Button variant="primary" onClick={() => navigate('/payroll/process/new')}>
                    <Play className="mr-1.5 h-4 w-4" />
                    Buat Proses Payroll
                  </Button>
                ) : null}
              </div>
            ) : undefined
          }
        />

        {tabItems.length > 1 ? (
          <Tabs
            items={tabItems}
            activeId={activeTab}
            onChange={(id) => setActiveTab(id as 'process' | 'approvals')}
          />
        ) : null}

        {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

        <Card padding="none" className="overflow-hidden">
          {activeTab === 'approvals' ? (
            <div className="border-b border-border px-4 py-3">
              <Tabs
                variant="segmented"
                activeId={approvalFilter}
                onChange={(id) => setApprovalFilter(id as 'pending' | 'history')}
                items={[
                  { id: 'pending', label: 'Menunggu Approval' },
                  { id: 'history', label: 'Riwayat Approval' },
                ]}
              />
            </div>
          ) : null}
          <ResponsiveFilterBar
            activeFilterCount={activeFilterCount}
            onOpenMobileFilters={openFilters}
            onApplyMobileFilters={applyFilters}
            onResetFilters={resetFilters}
            modalTitle="Filter Proses Payroll"
            search={
              <SearchInput
                value={runSearch}
                onChange={setRunSearch}
                placeholder="Cari periode (mis. 12/2026) atau status..."
                clearLabel={t.common.clear}
              />
            }
            renderFilters={() => (
              <>
                <Select
                  value={draftFilters.deptId}
                  onChange={(val) => {
                    let nextPos = draftFilters.posId;
                    if (val && nextPos) {
                      const matched = positions.find((p) => p._id === nextPos);
                      if (matched && matched.departmentId !== val) {
                        nextPos = '';
                      }
                    }
                    setDraftFilters((prev) => ({ ...prev, deptId: val, posId: nextPos }));
                  }}
                  isSearchable
                  isLoading={isLoadingDepts}
                  onMenuOpen={() => void ensureDepartments()}
                  ariaLabel="Filter Departemen"
                  options={[
                    { value: '', label: 'Semua Departemen' },
                    ...departments.map((d) => ({ value: d._id, label: d.name })),
                  ]}
                  className="w-full"
                />
                <Select
                  value={draftFilters.posId}
                  onChange={(val) => setDraftFilters((prev) => ({ ...prev, posId: val }))}
                  isSearchable
                  isLoading={isLoadingPositions}
                  onMenuOpen={() => void ensurePositions()}
                  ariaLabel="Filter Jabatan"
                  options={[
                    { value: '', label: 'Semua Jabatan' },
                    ...(draftFilters.deptId
                      ? positions.filter((p) => p.departmentId === draftFilters.deptId)
                      : positions
                    ).map((p) => ({ value: p._id, label: p.name })),
                  ]}
                  className="w-full"
                />
                <Select
                  value={draftFilters.period}
                  onChange={(val) => setDraftFilters((prev) => ({ ...prev, period: val || 'all' }))}
                  ariaLabel="Filter Periode"
                  options={periodOptions}
                  className="w-full"
                />
              </>
            )}
          />
          {isLoading ? (
            <div className="space-y-3 p-5">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : displayedRuns.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={activeTab === 'approvals' ? <ClipboardCheck className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                title={
                  activeTab === 'approvals'
                    ? approvalFilter === 'pending'
                      ? 'Tidak ada payroll menunggu persetujuan'
                      : 'Belum ada riwayat approval payroll'
                    : 'Belum ada proses payroll'
                }
                description={
                  activeTab === 'approvals'
                    ? 'Proses payroll yang diajukan dari tab Proses Payroll akan muncul di sini.'
                    : "Klik 'Buat Proses Payroll' untuk menghitung gaji periode berjalan."
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface/60 text-xs uppercase text-neutral/65">
                  <tr>
                    <th className="px-4 py-3">Periode</th>
                    <th className="px-4 py-3">Cut-off Absensi</th>
                    <th className="px-4 py-3">Pegawai</th>
                    <th className="px-4 py-3">Total Bruto</th>
                    <th className="px-4 py-3">Total Take-Home Pay</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {displayedRuns.map((run) => (
                    <tr key={run.id} className="hover:bg-surface/40">
                      <td className="px-4 py-3 font-semibold text-neutral">
                        {run.periodMonth}/{run.periodYear}
                      </td>
                      <td className="px-4 py-3 text-xs text-neutral/75">
                        {run.cutoffStartDate} s.d. {run.cutoffEndDate}
                      </td>
                      <td className="px-4 py-3 tabular-nums">{run.summary.employeeCount}</td>
                      <td className="px-4 py-3 tabular-nums">{formatRp(run.summary.totalGross)}</td>
                      <td className="px-4 py-3 font-semibold tabular-nums text-primary">
                        {formatRp(run.summary.totalNet)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={run.status === 'approved' ? 'primary' : 'secondary'}>
                          {run.status === 'approved'
                            ? 'Disetujui & Terbit'
                            : run.status === 'pending_approval'
                              ? 'Menunggu Approval'
                              : run.status === 'rejected'
                                ? 'Ditolak'
                                : 'Draft'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => void handleViewDetail(run.id)}
                            title={
                              activeTab === 'approvals' && run.status === 'pending_approval'
                                ? 'Tinjau & Proses'
                                : 'Lihat rincian'
                            }
                            aria-label={
                              activeTab === 'approvals' && run.status === 'pending_approval'
                                ? 'Tinjau & Proses'
                                : 'Lihat rincian'
                            }
                            className="h-8 w-8 p-0 text-primary hover:bg-primary/10"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          {activeTab === 'process' && canUpdate && (run.status === 'draft' || run.status === 'rejected') ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => void handleRecalculate(run.id)}
                              aria-label="Hitung ulang"
                            >
                              <RefreshCw className="h-4 w-4" />
                            </Button>
                          ) : null}
                          {activeTab === 'process' && canUpdate && run.status === 'draft' ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => void handleSubmitApproval(run.id)}
                              aria-label="Ajukan approval"
                            >
                              <Send className="h-4 w-4 text-primary" />
                            </Button>
                          ) : null}
                          {activeTab === 'process' && canDelete && run.status !== 'approved' ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeletingRun(run)}
                              aria-label="Hapus"
                            >
                              <Trash2 className="h-4 w-4 text-danger" />
                            </Button>
                          ) : null}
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
        isOpen={Boolean(deletingRun)}
        onCancel={() => setDeletingRun(null)}
        onConfirm={() => void handleDelete()}
        title="Hapus Proses Payroll"
        description="Yakin ingin menghapus draft payroll ini?"
        confirmLabel={t.common.delete}
      />

      <PayrollExcelImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onSuccess={(msg, runId) => {
          notify.success(msg);
          if (runId) {
            void navigate(`/payroll/process/${runId}`);
          } else {
            void loadRuns();
          }
        }}
      />
    </DashboardLayout>
  );
}
