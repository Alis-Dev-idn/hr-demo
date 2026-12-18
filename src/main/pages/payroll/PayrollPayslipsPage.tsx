import { formatRp } from '../../utils';
import { Download, Eye, FileSpreadsheet } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Select, Skeleton } from '../../components/atoms';
import { AlertBanner, EmptyState, PageHeader, Pagination, SearchInput } from '../../components/molecules';
import { ConfirmDialog, Modal, PayslipPreviewCard, ResponsiveFilterBar } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import { downloadPayslipPdfViaWorker } from '../../features/payroll/payroll-export.helper';
import { buildPayrollPeriodOptions, listPayslipsApi, type PayslipCompanyInfo } from '../../features/payroll/payroll.api';
import type { PayrollSlipDto } from '../../features/payroll/payroll.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { hasPermission, isAdminOrSuperAdmin, isFeatureEnabled } from '../../lib/rbac';
import { useOrgDateFilters } from '../../lib/use-org-date-filters';

export function PayrollPayslipsPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [items, setItems] = useState<PayrollSlipDto[]>([]);
  const [company, setCompany] = useState<PayslipCompanyInfo | null>(null);
  const [serverTaxBpjsEnabled, setServerTaxBpjsEnabled] = useState(true);
  const showTaxBpjs = serverTaxBpjsEnabled && isFeatureEnabled(user, 'payrollTaxBpjsEnabled');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [periodFilter, setPeriodFilter] = useState('last12');
  const [draftFilters, setDraftFilters] = useState({ deptId: '', posId: '', period: 'last12' });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedSlip, setSelectedSlip] = useState<PayrollSlipDto | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [confirmPdfOpen, setConfirmPdfOpen] = useState(false);

  const canFilterOrg =
    isAdminOrSuperAdmin(user) ||
    hasPermission(user, PermissionSubMenuCode.MENU_SLIP_GAJI, PermissionActionCode.VIEW_ALL) ||
    hasPermission(user, PermissionSubMenuCode.MENU_SLIP_GAJI, PermissionActionCode.VIEW_SUBORDINATES);
  const orgFilters = useOrgDateFilters(canFilterOrg);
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

  const periodOptions = useMemo(() => buildPayrollPeriodOptions(true), []);

  const activeFilterCount =
    (canFilterOrg && filterDeptId ? 1 : 0) +
    (canFilterOrg && filterPosId ? 1 : 0) +
    (periodFilter !== 'last12' ? 1 : 0);

  const openFilters = () => {
    setDraftFilters({ deptId: filterDeptId, posId: filterPosId, period: periodFilter });
    if (canFilterOrg) {
      void ensureDepartments();
      void ensurePositions();
    }
  };

  const applyFilters = () => {
    setFilterDeptId(draftFilters.deptId);
    setFilterPosId(draftFilters.posId);
    setPeriodFilter(draftFilters.period || 'last12');
    setPage(1);
  };

  const resetFilters = () => {
    setFilterDeptId('');
    setFilterPosId('');
    setPeriodFilter('last12');
    setDraftFilters({ deptId: '', posId: '', period: 'last12' });
    setPage(1);
  };

  useEffect(() => {
    document.title = `${t.nav.payrollPayslips} | ${t.common.appName}`;
  }, [t.nav.payrollPayslips, t.common.appName]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      let periodMonth: number | undefined;
      let periodYear: number | undefined;
      let lastMonths: number | undefined;
      if (periodFilter === 'last12') {
        lastMonths = 12;
      } else if (periodFilter !== 'all' && periodFilter.includes('-')) {
        const [y, m] = periodFilter.split('-').map(Number);
        if (y && m) {
          periodYear = y;
          periodMonth = m;
        }
      }
      const res = await listPayslipsApi({
        page,
        limit: 5,
        search: debouncedSearch || undefined,
        departmentId: canFilterOrg && filterDeptId ? filterDeptId : undefined,
        positionId: canFilterOrg && filterPosId ? filterPosId : undefined,
        periodMonth,
        periodYear,
        lastMonths,
      });
      setItems(res.items);
      setTotalPages(res.pagination.totalPages);
      setTotal(res.pagination.total);
      if (res.company) setCompany(res.company);
      if (typeof res.payrollTaxBpjsEnabled === 'boolean') {
        setServerTaxBpjsEnabled(res.payrollTaxBpjsEnabled);
      }
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, canFilterOrg, filterDeptId, filterPosId, periodFilter, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleDownloadWorkerPdf = async (slip: PayrollSlipDto) => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      await downloadPayslipPdfViaWorker(slip, t.errors.unexpected, t.errors.network);
    } finally {
      setIsDownloadingPdf(false);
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
          title={t.nav.payrollPayslips}
          subtitle="Daftar slip gaji resmi yang telah disetujui dan diterbitkan."
        />

        <Card padding="none" className="overflow-hidden">
          <ResponsiveFilterBar
            activeFilterCount={activeFilterCount}
            onOpenMobileFilters={openFilters}
            onApplyMobileFilters={applyFilters}
            onResetFilters={resetFilters}
            modalTitle="Filter Slip Gaji"
            search={
              <SearchInput
                value={search}
                onChange={(v) => {
                  setSearch(v);
                  setPage(1);
                }}
                placeholder="Cari nama atau NIP pegawai..."
                clearLabel={t.common.clear}
              />
            }
            renderFilters={() => (
              <>
                {canFilterOrg ? (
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
                  </>
                ) : null}
                <Select
                  value={draftFilters.period}
                  onChange={(val) =>
                    setDraftFilters((prev) => ({ ...prev, period: val || 'last12' }))
                  }
                  ariaLabel="Filter riwayat periode slip gaji"
                  options={periodOptions}
                  className="w-full"
                />
              </>
            )}
          />

          {errorMsg ? <AlertBanner variant="error" message={errorMsg} className="m-4" /> : null}

          {isLoading ? (
            <div className="space-y-3 p-5">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : items.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<FileSpreadsheet className="h-6 w-6" />}
                title="Belum ada slip gaji terbit"
                description="Slip gaji akan muncul setelah proses payroll disetujui pada tab Approval Payroll."
              />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-surface/60 text-xs uppercase text-neutral/65">
                    <tr>
                      <th className="px-4 py-3">Periode</th>
                      <th className="px-4 py-3">Pegawai</th>
                      <th className="px-4 py-3">Bruto</th>
                      {showTaxBpjs ? <th className="px-4 py-3">BPJS + PPh 21</th> : null}
                      <th className="px-4 py-3">Take-Home Pay</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {items.map((slip) => (
                      <tr key={slip.id} className="hover:bg-surface/40">
                        <td className="px-4 py-3 font-semibold">
                          {slip.periodMonth}/{slip.periodYear}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-neutral">{slip.fullName}</p>
                          <p className="text-xs text-neutral/60">
                            {slip.employeeNumber}
                            {slip.positionName ? ` · ${slip.positionName}` : ''}
                          </p>
                        </td>
                        <td className="px-4 py-3 tabular-nums">{formatRp(slip.totalEarnings)}</td>
                        {showTaxBpjs ? (
                          <td className="px-4 py-3 tabular-nums text-danger">
                            -{formatRp(slip.bpjsEmployee + slip.pph21Amount)}
                          </td>
                        ) : null}
                        <td className="px-4 py-3 font-bold tabular-nums text-primary">
                          {formatRp(slip.netTakeHomePay)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedSlip(slip)}
                            title="Lihat / Unduh PDF"
                            aria-label={`Lihat / Unduh PDF ${slip.fullName}`}
                            className="h-8 w-8 p-0 text-primary hover:bg-primary/10"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-border p-4">
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  total={total}
                  limit={5}
                  prevLabel={t.common.previous}
                  nextLabel={t.common.next}
                  onPageChange={setPage}
                  summaryText={`Total ${total} slip gaji`}
                />
              </div>
            </>
          )}
        </Card>
      </div>

      <Modal
        isOpen={Boolean(selectedSlip)}
        onClose={() => setSelectedSlip(null)}
        title={`Preview Slip Gaji · ${selectedSlip?.fullName ?? ''}`}
        size="2xl"
      >
        {selectedSlip ? (
          <div className="space-y-4">
            <PayslipPreviewCard slip={selectedSlip} company={company} showTaxBpjs={showTaxBpjs} />
            <div className="flex justify-end gap-2">
              <Button
                variant="primary"
                disabled={isDownloadingPdf}
                onClick={() => setConfirmPdfOpen(true)}
              >
                <Download className="mr-1.5 h-4 w-4" />
                {isDownloadingPdf ? 'Membuat PDF...' : 'Download PDF'}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        isOpen={confirmPdfOpen}
        variant="primary"
        title="Export PDF Slip Gaji?"
        description={`Slip gaji untuk ${selectedSlip?.fullName ?? 'pegawai ini'} akan dibuat dalam format PDF melalui worker.`}
        confirmLabel="Download PDF"
        cancelLabel={t.common.cancel}
        isLoading={isDownloadingPdf}
        onConfirm={() => {
          setConfirmPdfOpen(false);
          if (selectedSlip) void handleDownloadWorkerPdf(selectedSlip);
        }}
        onCancel={() => setConfirmPdfOpen(false)}
      />
    </DashboardLayout>
  );
}
