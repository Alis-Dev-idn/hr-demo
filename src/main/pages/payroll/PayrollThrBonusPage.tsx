import { formatRp } from '../../utils';
import { Gift, Pencil, Plus, Send } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Badge, Button, Card, Select, Skeleton } from '../../components/atoms';
import { ActionMenu, AlertBanner, ApprovalRowActions, EmptyState, PageHeader, RejectReasonModal, SearchInput } from '../../components/molecules';
import { ApprovalHistoryModal, ConfirmDialog, ResponsiveFilterBar } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { getMyApprovalPermissionsApi } from '../../features/attendance/attendance.api';
import { useAuth } from '../../features/auth/auth.context';
import {
  buildPayrollPeriodOptions,
  deleteThrBonusApi,
  listThrBonusesApi,
  reviewThrBonusApi,
  submitThrBonusApi,
} from '../../features/payroll/payroll.api';
import type { ThrBonusDto } from '../../features/payroll/payroll.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { buildReturnState, syncUrlSearchParams } from '../../lib/navigation';
import { hasPermission } from '../../lib/rbac';
import { notify } from '../../lib/toast';
import { useOrgDateFilters } from '../../lib/use-org-date-filters';

export function PayrollThrBonusPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const canCreate = hasPermission(user, PermissionSubMenuCode.MENU_THR_BONUS, PermissionActionCode.CREATE);
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_THR_BONUS, PermissionActionCode.UPDATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_THR_BONUS, PermissionActionCode.DELETE);

  const [canApproveThr, setCanApproveThr] = useState(false);
  const [items, setItems] = useState<ThrBonusDto[]>([]);
  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const [kindFilter, setKindFilter] = useState<'' | 'thr' | 'bonus'>(
    (searchParams.get('kind') as '' | 'thr' | 'bonus') || '',
  );
  const [periodFilter, setPeriodFilter] = useState(searchParams.get('period') ?? 'all');
  const [draftFilters, setDraftFilters] = useState<{
    kind: '' | 'thr' | 'bonus';
    deptId: string;
    posId: string;
    period: string;
  }>({
    kind: (searchParams.get('kind') as '' | 'thr' | 'bonus') || '',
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

  useEffect(() => {
    syncUrlSearchParams(
      searchParams,
      setSearchParams,
      {
        search: search.trim(),
        kind: kindFilter,
        dept: filterDeptId,
        pos: filterPosId,
        period: periodFilter,
      },
      { period: 'all' },
    );
  }, [search, kindFilter, filterDeptId, filterPosId, periodFilter, searchParams, setSearchParams]);

  const activeFilterCount =
    (kindFilter ? 1 : 0) +
    (filterDeptId ? 1 : 0) +
    (filterPosId ? 1 : 0) +
    (periodFilter !== 'all' ? 1 : 0);

  const openFilters = () => {
    setDraftFilters({
      kind: kindFilter,
      deptId: filterDeptId,
      posId: filterPosId,
      period: periodFilter,
    });
    void ensureDepartments();
    void ensurePositions();
  };

  const applyFilters = () => {
    setKindFilter(draftFilters.kind);
    setFilterDeptId(draftFilters.deptId);
    setFilterPosId(draftFilters.posId);
    setPeriodFilter(draftFilters.period || 'all');
  };

  const resetFilters = () => {
    setKindFilter('');
    setFilterDeptId('');
    setFilterPosId('');
    setPeriodFilter('all');
    setDraftFilters({ kind: '', deptId: '', posId: '', period: 'all' });
  };
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [rejectItem, setRejectItem] = useState<ThrBonusDto | null>(null);
  const [deletingItem, setDeletingItem] = useState<ThrBonusDto | null>(null);
  const [detailTarget, setDetailTarget] = useState<ThrBonusDto | null>(null);

  useEffect(() => {
    document.title = `${t.nav.payrollThrBonus} | ${t.common.appName}`;
  }, [t.nav.payrollThrBonus, t.common.appName]);

  useEffect(() => {
    void getMyApprovalPermissionsApi()
      .then((caps) => setCanApproveThr(Boolean(caps.isAdminOrSuper || caps.canApprove.thr)))
      .catch(() => setCanApproveThr(false));
  }, []);

  const loadData = useCallback(async () => {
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
      const data = await listThrBonusesApi({
        kind: kindFilter || undefined,
        periodMonth,
        periodYear,
        departmentId: filterDeptId || undefined,
        positionId: filterPosId || undefined,
        search: search || undefined,
      });
      setItems(data);
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [kindFilter, periodFilter, filterDeptId, filterPosId, search, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSubmitDraft = async (item: ThrBonusDto) => {
    try {
      await submitThrBonusApi(item.id);
      notify.success(`${item.title} diajukan untuk approval`);
      await loadData();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    }
  };

  const handleApprove = async (item: ThrBonusDto) => {
    try {
      await reviewThrBonusApi(item.id, { action: 'approve' });
      notify.success(`${item.title} disetujui`);
      await loadData();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    }
  };

  const handleReject = async (reason = '') => {
    if (!rejectItem) return;
    try {
      await reviewThrBonusApi(rejectItem.id, {
        action: 'reject',
        rejectionReason: reason.trim() || 'Ditolak',
      });
      setRejectItem(null);
      notify.success('Pengajuan THR/Bonus ditolak');
      await loadData();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    try {
      await deleteThrBonusApi(deletingItem.id);
      setDeletingItem(null);
      notify.success('Data dihapus');
      await loadData();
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
          title={t.nav.payrollThrBonus}
          subtitle="Kelola THR Keagamaan/Tahunan proporsional masa kerja dan bonus kinerja pegawai dengan alur persetujuan."
          action={
            canCreate ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'create-thr',
                    label: 'Buat THR / Bonus',
                    icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                    onClick: () => navigate('/payroll/thr-bonus/new', { state: buildReturnState(location) }),
                  },
                ]}
              />
            ) : undefined
          }
        />

        <Card padding="none" className="overflow-hidden">
          <ResponsiveFilterBar
            activeFilterCount={activeFilterCount}
            onOpenMobileFilters={openFilters}
            onApplyMobileFilters={applyFilters}
            onResetFilters={resetFilters}
            modalTitle="Filter THR & Bonus"
            search={
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Cari nama pegawai atau judul..."
                clearLabel={t.common.clear}
              />
            }
            renderFilters={() => (
              <>
                <Select
                  value={draftFilters.kind}
                  onChange={(v) =>
                    setDraftFilters((prev) => ({ ...prev, kind: v as '' | 'thr' | 'bonus' }))
                  }
                  options={[
                    { value: '', label: 'Semua Jenis' },
                    { value: 'thr', label: 'THR' },
                    { value: 'bonus', label: 'Bonus' },
                  ]}
                  className="w-full"
                />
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

          {errorMsg ? <AlertBanner variant="error" message={errorMsg} className="m-4" /> : null}

          {isLoading ? (
            <div className="space-y-3 p-5">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : items.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<Gift className="h-6 w-6" />}
                title="Belum ada data THR atau Bonus"
                description="Gunakan Generate THR Massal (otomatis dari Struktur Gaji) atau Tambah THR / Bonus secara manual."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface/60 text-xs uppercase text-neutral/65">
                  <tr>
                    <th className="px-4 py-3">Pegawai</th>
                    <th className="px-4 py-3">Jenis</th>
                    <th className="px-4 py-3">Judul & Keterangan</th>
                    <th className="px-4 py-3">Periode</th>
                    <th className="px-4 py-3">Nominal</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-surface/40">
                      <td className="px-4 py-3">
                        <p className="font-medium text-neutral">{item.fullName}</p>
                        <p className="text-xs text-neutral/60">{item.employeeNumber}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={item.kind === 'thr' ? 'primary' : 'tertiary'}>
                          {item.kind.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-neutral">{item.title}</p>
                        {item.basisNote ? (
                          <p className="text-xs text-neutral/60">{item.basisNote}</p>
                        ) : null}
                        {item.status === 'rejected' && item.rejectionReason ? (
                          <p className="text-xs text-danger">Alasan: {item.rejectionReason}</p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-xs text-neutral/75">
                        {item.periodMonth}/{item.periodYear}
                      </td>
                      <td className="px-4 py-3 font-semibold tabular-nums text-neutral">
                        {formatRp(item.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            item.status === 'paid' || item.status === 'approved'
                              ? 'primary'
                              : item.status === 'pending_approval'
                                ? 'tertiary'
                                : 'secondary'
                          }
                        >
                          {item.status === 'paid'
                            ? 'Dibayar'
                            : item.status === 'approved'
                              ? 'Disetujui'
                              : item.status === 'pending_approval'
                                ? 'Menunggu Approval'
                                : item.status === 'rejected'
                                  ? 'Ditolak'
                                  : 'Draft'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          {canUpdate && item.status === 'draft' ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/payroll/thr-bonus/${item.id}/edit`, { state: buildReturnState(location) })}
                              title="Edit Draft"
                              aria-label="Edit Draft"
                            >
                              <Pencil className="h-4 w-4 text-neutral/70" />
                            </Button>
                          ) : null}
                          {canUpdate && (item.status === 'draft' || item.status === 'rejected') ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => void handleSubmitDraft(item)}
                              title="Submit"
                              aria-label="Submit"
                            >
                              <Send className="h-4 w-4 text-primary" />
                            </Button>
                          ) : null}
                          <ApprovalRowActions
                            iconOnly
                            canReview={canApproveThr && item.status === 'pending_approval'}
                            canDelete={canDelete && item.status !== 'paid'}
                            approveLabel="Setujui"
                            rejectLabel="Tolak"
                            deleteLabel="Hapus"
                            onDetail={() => setDetailTarget(item)}
                            onApprove={() => void handleApprove(item)}
                            onReject={() => setRejectItem(item)}
                            onDelete={() => setDeletingItem(item)}
                          />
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

      <RejectReasonModal
        isOpen={Boolean(rejectItem)}
        title="Tolak Pengajuan THR/Bonus"
        onCancel={() => setRejectItem(null)}
        onConfirm={(reason) => void handleReject(reason)}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingItem)}
        onCancel={() => setDeletingItem(null)}
        onConfirm={() => void handleDelete()}
        title="Hapus Data THR / Bonus"
        description={`Yakin ingin menghapus "${deletingItem?.title ?? ''}"?`}
        confirmLabel={t.common.delete}
      />

      <ApprovalHistoryModal
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title="Detail & Riwayat Persetujuan THR / Bonus"
        subtitle={detailTarget?.fullName ?? undefined}
        status={
          detailTarget?.status === 'pending_approval'
            ? 'pending'
            : detailTarget?.status === 'paid'
              ? 'approved'
              : (detailTarget?.status ?? 'pending')
        }
        detailItems={
          detailTarget
            ? [
                { label: 'Pegawai', value: detailTarget.fullName },
                { label: 'Judul', value: detailTarget.title },
                { label: 'Nominal', value: formatRp(detailTarget.amount) },
                {
                  label: 'Periode',
                  value: `${detailTarget.periodMonth}/${detailTarget.periodYear}`,
                },
                ...(detailTarget.basisNote
                  ? [{ label: 'Catatan', value: detailTarget.basisNote }]
                  : []),
              ]
            : []
        }
        reviewNotes={detailTarget?.rejectionReason}
        createdAt={detailTarget?.createdAt}
      />
    </DashboardLayout>
  );
}
