import { formatRp } from '../../utils';
import { CheckCircle2, ClipboardCheck, XCircle } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Badge, Button, Card, Input, Select, Skeleton } from '../../components/atoms';
import { AlertBanner, EmptyState, FormField, PageHeader, SearchInput, Tabs } from '../../components/molecules';
import { Modal, ResponsiveFilterBar } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { getMyApprovalPermissionsApi } from '../../features/attendance/attendance.api';
import { useAuth } from '../../features/auth/auth.context';
import {
  approvePayrollRunApi,
  buildPayrollPeriodOptions,
  getPayrollRunDetailApi,
  listPayrollRunsApi,
  rejectPayrollRunApi,
} from '../../features/payroll/payroll.api';
import type { PayrollRunDto, PayrollSlipDto } from '../../features/payroll/payroll.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { syncUrlSearchParams } from '../../lib/navigation';
import { hasPermission } from '../../lib/rbac';
import { notify } from '../../lib/toast';
import { useOrgDateFilters } from '../../lib/use-org-date-filters';

export function PayrollApprovalsPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const canApprove = hasPermission(user, PermissionSubMenuCode.MENU_APPROVAL_PAYROLL, PermissionActionCode.UPDATE);
  const [canApproveRole, setCanApproveRole] = useState(false);

  const [activeTab, setActiveTab] = useState<'pending' | 'history'>(
    searchParams.get('view') === 'history' ? 'history' : 'pending',
  );
  const [runs, setRuns] = useState<PayrollRunDto[]>([]);
  const [search, setSearch] = useState(searchParams.get('search') ?? '');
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

  useEffect(() => {
    syncUrlSearchParams(
      searchParams,
      setSearchParams,
      {
        search: search.trim(),
        dept: filterDeptId,
        pos: filterPosId,
        period: periodFilter,
        view: activeTab,
      },
      { period: 'all', view: 'pending' },
    );
  }, [search, filterDeptId, filterPosId, periodFilter, activeTab, searchParams, setSearchParams]);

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
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [reviewRun, setReviewRun] = useState<{ run: PayrollRunDto; slips: PayrollSlipDto[] } | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    document.title = `${t.nav.payrollApprovals} | ${t.common.appName}`;
  }, [t.nav.payrollApprovals, t.common.appName]);

  useEffect(() => {
    void getMyApprovalPermissionsApi()
      .then((caps) => setCanApproveRole(Boolean(caps.isAdminOrSuper || caps.canApprove.payroll)))
      .catch(() => setCanApproveRole(false));
  }, []);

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
      setRuns(
        activeTab === 'pending'
          ? data.filter((r) => r.status === 'pending_approval')
          : data.filter((r) => r.status === 'approved' || r.status === 'rejected')
      );
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, filterDeptId, filterPosId, periodFilter, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadRuns();
  }, [loadRuns]);

  const filteredRuns = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return runs;
    return runs.filter(
      (r) =>
        `${r.periodMonth}/${r.periodYear}`.includes(q) ||
        r.cutoffStartDate.toLowerCase().includes(q) ||
        r.cutoffEndDate.toLowerCase().includes(q) ||
        (r.rejectionReason ?? '').toLowerCase().includes(q)
    );
  }, [runs, search]);

  const openReview = async (id: string) => {
    try {
      const detail = await getPayrollRunDetailApi(id);
      setReviewRun(detail);
      setIsRejecting(false);
      setRejectReason('');
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    }
  };

  const handleApprove = async () => {
    if (!reviewRun) return;
    setIsProcessing(true);
    try {
      await approvePayrollRunApi(reviewRun.run.id);
      notify.success('Payroll disetujui & Slip Gaji resmi diterbitkan');
      setReviewRun(null);
      await loadRuns();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async (e: FormEvent) => {
    e.preventDefault();
    if (!reviewRun) return;
    setIsProcessing(true);
    try {
      await rejectPayrollRunApi(reviewRun.run.id, rejectReason);
      notify.success('Payroll ditolak dan dikembalikan ke Draft/Revisi');
      setReviewRun(null);
      await loadRuns();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsProcessing(false);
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
          title={t.nav.payrollApprovals}
          subtitle="Tinjau dan setujui finalisasi penggajian sebelum Slip Gaji diterbitkan ke pegawai."
        />

        {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

        <Card padding="none" className="overflow-hidden">
          <div className="border-b border-border px-4 py-3">
            <Tabs
              variant="segmented"
              items={[
                { id: 'pending', label: 'Menunggu Approval' },
                { id: 'history', label: 'Riwayat Approval' },
              ]}
              activeId={activeTab}
              onChange={(id) => setActiveTab(id as 'pending' | 'history')}
            />
          </div>
          <ResponsiveFilterBar
            activeFilterCount={activeFilterCount}
            onOpenMobileFilters={openFilters}
            onApplyMobileFilters={applyFilters}
            onResetFilters={resetFilters}
            modalTitle="Filter Approval Payroll"
            search={
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Cari periode (mis. 12/2026) atau catatan..."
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
          ) : filteredRuns.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<ClipboardCheck className="h-6 w-6" />}
                title={
                  activeTab === 'pending'
                    ? 'Tidak ada payroll menunggu persetujuan'
                    : 'Belum ada riwayat approval payroll'
                }
                description="Proses payroll yang diajukan dari menu Proses Payroll akan muncul di sini."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface/60 text-xs uppercase text-neutral/65">
                  <tr>
                    <th className="px-4 py-3">Periode</th>
                    <th className="px-4 py-3">Pegawai</th>
                    <th className="px-4 py-3">Total Bruto</th>
                    <th className="px-4 py-3">Total Take-Home Pay</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredRuns.map((run) => (
                    <tr key={run.id} className="hover:bg-surface/40">
                      <td className="px-4 py-3 font-semibold">
                        {run.periodMonth}/{run.periodYear}
                      </td>
                      <td className="px-4 py-3 tabular-nums">{run.summary.employeeCount}</td>
                      <td className="px-4 py-3 tabular-nums">{formatRp(run.summary.totalGross)}</td>
                      <td className="px-4 py-3 font-semibold tabular-nums text-primary">
                        {formatRp(run.summary.totalNet)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={run.status === 'approved' ? 'primary' : 'secondary'}>
                          {run.status === 'approved'
                            ? 'Disetujui'
                            : run.status === 'rejected'
                              ? 'Ditolak'
                              : 'Menunggu Approval'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => void openReview(run.id)}
                        >
                          {run.status === 'pending_approval' ? 'Tinjau & Proses' : 'Lihat Detail'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <Modal
        isOpen={Boolean(reviewRun)}
        onClose={() => setReviewRun(null)}
        title={`Tinjau Payroll ${reviewRun?.run.periodMonth}/${reviewRun?.run.periodYear}`}
        size="2xl"
      >
        {reviewRun ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-surface/60 p-3">
                <p className="text-xs text-neutral/60">Pegawai</p>
                <p className="font-bold tabular-nums">{reviewRun.run.summary.employeeCount}</p>
              </div>
              <div className="rounded-xl bg-surface/60 p-3">
                <p className="text-xs text-neutral/60">Total Bruto</p>
                <p className="font-bold tabular-nums">{formatRp(reviewRun.run.summary.totalGross)}</p>
              </div>
              <div className="rounded-xl bg-surface/60 p-3">
                <p className="text-xs text-neutral/60">Total PPh 21</p>
                <p className="font-bold tabular-nums text-danger">
                  {formatRp(reviewRun.run.summary.totalTax)}
                </p>
              </div>
              <div className="rounded-xl bg-primary/10 p-3">
                <p className="text-xs text-primary">Total Take-Home Pay</p>
                <p className="font-bold tabular-nums text-primary">
                  {formatRp(reviewRun.run.summary.totalNet)}
                </p>
              </div>
            </div>

            <div className="max-h-72 overflow-y-auto rounded-xl border border-border">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-surface/60 uppercase text-neutral/65">
                  <tr>
                    <th className="px-3 py-2">Pegawai</th>
                    <th className="px-3 py-2">Bruto</th>
                    <th className="px-3 py-2">Potongan + Pajak</th>
                    <th className="px-3 py-2 text-right">Neto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {reviewRun.slips.map((s) => (
                    <tr key={s.id}>
                      <td className="px-3 py-2 font-medium">{s.fullName}</td>
                      <td className="px-3 py-2 tabular-nums">{formatRp(s.totalEarnings)}</td>
                      <td className="px-3 py-2 tabular-nums text-danger">
                        -{formatRp(s.totalDeductions)}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold tabular-nums text-primary">
                        {formatRp(s.netTakeHomePay)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {canApprove && canApproveRole && reviewRun.run.status === 'pending_approval' ? (
              isRejecting ? (
                <form onSubmit={(e) => void handleReject(e)} className="space-y-3 border-t border-border pt-3">
                  <FormField id="apr-rej" label="Alasan Penolakan" required>
                    <Input
                      id="apr-rej"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      required
                    />
                  </FormField>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="ghost" onClick={() => setIsRejecting(false)}>
                      Batal
                    </Button>
                    <Button type="submit" variant="danger" disabled={isProcessing}>
                      Konfirmasi Tolak
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-3">
                  <Button variant="danger" onClick={() => setIsRejecting(true)}>
                    <XCircle className="mr-1.5 h-4 w-4" />
                    Tolak
                  </Button>
                  <Button
                    variant="primary"
                    disabled={isProcessing}
                    onClick={() => void handleApprove()}
                  >
                    <CheckCircle2 className="mr-1.5 h-4 w-4" />
                    {isProcessing ? 'Memproses...' : 'Setujui & Terbitkan Slip Gaji'}
                  </Button>
                </div>
              )
            ) : null}
          </div>
        ) : null}
      </Modal>
    </DashboardLayout>
  );
}
