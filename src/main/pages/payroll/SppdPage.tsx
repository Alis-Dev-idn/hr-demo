import { Briefcase, Check, Eye, Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, DatePicker, Input, Select, Skeleton } from '../../components/atoms';
import {
  ActionMenu,
  AlertBanner,
  CardToolbar,
  EmptyState,
  FormField,
  PageHeader,
  Pagination,
  RejectReasonModal,
  SearchInput,
  Tabs,
} from '../../components/molecules';
import { ApprovalHistoryModal, ConfirmDialog, Modal } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import {
  createSppdRequestApi,
  deleteSppdRequestApi,
  getMyApprovalPermissionsApi,
  listSppdRequestsApi,
  reviewSppdRequestApi,
} from '../../features/attendance/attendance.api';
import type { ApprovalStatus, SppdRequestDto } from '../../features/attendance/attendance.schema';
import { useAuth } from '../../features/auth/auth.context';
import { extractApiErrorMessage, runNotifyAction } from '../../lib/error';
import { hasPermission, isAdminOrSuperAdmin } from '../../lib/rbac';
import { notify } from '../../lib/toast';
import { PayrollReimbursementsPage } from './PayrollReimbursementsPage';

export interface SppdPageProps {
  defaultTab?: 'sppd' | 'reimbursements';
}

export function SppdPage({ defaultTab = 'sppd' }: SppdPageProps) {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const canReadSppd = hasPermission(user, PermissionSubMenuCode.MENU_SPPD, PermissionActionCode.READ);
  const canReadReimb = hasPermission(user, PermissionSubMenuCode.MENU_REIMBURSEMENT, PermissionActionCode.READ);
  const canCreateReimb = hasPermission(user, PermissionSubMenuCode.MENU_REIMBURSEMENT, PermissionActionCode.CREATE);
  const [topTab, setTopTab] = useState<'sppd' | 'reimbursements'>(
    defaultTab === 'reimbursements' && canReadReimb ? 'reimbursements' : canReadSppd ? 'sppd' : 'reimbursements',
  );
  const [reimbCreateTrigger, setReimbCreateTrigger] = useState(0);

  const actorIsAdminOrSuper = isAdminOrSuperAdmin(user);
  const canCreate =
    !actorIsAdminOrSuper &&
    hasPermission(user, PermissionSubMenuCode.MENU_SPPD, PermissionActionCode.CREATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_SPPD, PermissionActionCode.DELETE);

  const [tab, setTab] = useState<'pending' | 'history'>('pending');
  const [items, setItems] = useState<SppdRequestDto[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [historyStatusFilter, setHistoryStatusFilter] = useState<'' | 'approved' | 'rejected'>('');
  const [canApproveSppd, setCanApproveSppd] = useState(actorIsAdminOrSuper);
  const [detailTarget, setDetailTarget] = useState<SppdRequestDto | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [purpose, setPurpose] = useState('');
  const [transportMode, setTransportMode] = useState('Pesawat');
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [rejectTarget, setRejectTarget] = useState<SppdRequestDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SppdRequestDto | null>(null);
  const [isActing, setIsActing] = useState(false);

  useEffect(() => {
    document.title = `${t.nav.attendanceSppd} | ${t.common.appName}`;
  }, [t.nav.attendanceSppd, t.common.appName]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const effectiveStatus: ApprovalStatus | '' =
        tab === 'pending' ? 'pending' : historyStatusFilter;
      const [res, caps] = await Promise.all([
        listSppdRequestsApi({
          page,
          limit: 5,
          search: search.trim() || undefined,
          status: effectiveStatus,
        }),
        getMyApprovalPermissionsApi().catch(() => null),
      ]);
      const filteredItems =
        tab === 'history' && !historyStatusFilter
          ? res.items.filter((x) => x.status !== 'pending')
          : res.items;
      setItems(filteredItems);
      setTotal(res.pagination.total);
      setTotalPages(res.pagination.totalPages);
      if (caps) {
        setCanApproveSppd(Boolean(caps.isAdminOrSuper || caps.canApprove.sppd));
      }
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [tab, historyStatusFilter, page, search, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!destination.trim() || !startDate || !endDate || !purpose.trim()) {
      notify.error('Tujuan, tanggal berangkat/kembali, dan keperluan wajib diisi.');
      return;
    }
    setIsSaving(true);
    try {
      await createSppdRequestApi({
        destination: destination.trim(),
        startDate,
        endDate,
        purpose: purpose.trim(),
        transportMode: transportMode || undefined,
        estimatedBudget: estimatedBudget ? Number(estimatedBudget) : null,
      });
      notify.success('Pengajuan SPPD berhasil dikirim untuk proses approval.');
      setIsModalOpen(false);
      setDestination('');
      setStartDate('');
      setEndDate('');
      setPurpose('');
      setEstimatedBudget('');
      await loadData();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSaving(false);
    }
  };

  const handleApprove = async (item: SppdRequestDto) => {
    setIsActing(true);
    try {
      await reviewSppdRequestApi(item.id, { status: 'approved' });
      notify.success('Pengajuan SPPD disetujui.');
      await loadData();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsActing(false);
    }
  };

  const handleConfirmReject = async (notes?: string) => {
    if (!rejectTarget) return;
    await runNotifyAction(() => reviewSppdRequestApi(rejectTarget.id, { status: 'rejected', reviewNotes: notes }), {
      setBusy: setIsActing,
      successMessage: 'Pengajuan SPPD ditolak.',
      unexpectedError: t.errors.unexpected,
      networkError: t.errors.network,
      onSuccess: async () => {
        setRejectTarget(null);
        await loadData();
      },
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await runNotifyAction(() => deleteSppdRequestApi(deleteTarget.id), {
      setBusy: setIsActing,
      successMessage: 'Pengajuan SPPD dibatalkan.',
      unexpectedError: t.errors.unexpected,
      networkError: t.errors.network,
      onSuccess: async () => {
        setDeleteTarget(null);
        await loadData();
      },
    });
  };

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  const canActOnStep = (item: SppdRequestDto) => {
    if (item.status !== 'pending' || !(actorIsAdminOrSuper || canApproveSppd)) return false;
    if (item.idUser === user?.id) return false;
    if (actorIsAdminOrSuper) return true;
    if (user?.id && item.currentApproverUserIds && item.currentApproverUserIds.length > 0) {
      return item.currentApproverUserIds.includes(user.id);
    }
    if (item.currentApproverUserId && user?.id) {
      return item.currentApproverUserId === user.id;
    }
    return true;
  };

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="w-full space-y-4">
        <PageHeader
          title={topTab === 'reimbursements' ? t.nav.payrollReimbursements : 'SPPD & Reimbursement'}
          subtitle={
            topTab === 'reimbursements'
              ? 'Pengajuan dan persetujuan klaim reimbursement pegawai untuk dibayarkan melalui payroll.'
              : 'Kelola pengajuan Surat Perintah Perjalanan Dinas (SPPD) dan klaim reimbursement pegawai.'
          }
          action={
            topTab === 'sppd' && canCreate ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'add-sppd',
                    label: 'Ajukan SPPD',
                    icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                    onClick: () => setIsModalOpen(true),
                  },
                ]}
              />
            ) : topTab === 'reimbursements' && canCreateReimb ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'add-reimb',
                    label: 'Ajukan Klaim',
                    icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                    onClick: () => setReimbCreateTrigger((c) => c + 1),
                  },
                ]}
              />
            ) : undefined
          }
        />

        {canReadSppd && canReadReimb ? (
          <Tabs
            activeId={topTab}
            onChange={(id) => setTopTab(id as 'sppd' | 'reimbursements')}
            items={[
              { id: 'sppd', label: t.nav.attendanceSppd },
              { id: 'reimbursements', label: t.nav.payrollReimbursements },
            ]}
          />
        ) : null}

        {topTab === 'reimbursements' ? (
          <PayrollReimbursementsPage embedded createTrigger={reimbCreateTrigger} />
        ) : (
          <>
            <Card padding="none" className="overflow-hidden">
              <CardToolbar
                left={
                  <>
                    <SearchInput
                      value={search}
                      onChange={(val) => {
                        setSearch(val);
                        setPage(1);
                      }}
                      placeholder="Cari tujuan, keperluan, atau nama..."
                      className="w-full sm:max-w-sm"
                    />
                    {tab === 'history' ? (
                      <Select
                        value={historyStatusFilter}
                        onChange={(val) => {
                          setHistoryStatusFilter((val as '' | 'approved' | 'rejected') || '');
                          setPage(1);
                        }}
                        options={[
                          { value: '', label: 'Semua Status Riwayat' },
                          { value: 'approved', label: 'Disetujui' },
                          { value: 'rejected', label: 'Ditolak' },
                        ]}
                        className="sm:w-52"
                      />
                    ) : null}
                  </>
                }
                right={
                  <Tabs
                    variant="segmented"
                    mobilePlacement="inline"
                    activeId={tab}
                    onChange={(id) => {
                      setTab(id as 'pending' | 'history');
                      setPage(1);
                    }}
                    items={[
                      { id: 'pending', label: 'Pengajuan Menunggu' },
                      { id: 'history', label: 'Riwayat' },
                    ]}
                  />
                }
              />

              {errorMsg ? <AlertBanner variant="error" message={errorMsg} className="m-4" /> : null}

              <div className="p-4">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={<Briefcase className="h-10 w-10 text-primary/60" />}
              title="Belum Ada Pengajuan SPPD"
              description="Pengajuan perjalanan dinas yang dibuat akan tampil di sini untuk diproses approval."
              action={
                canCreate && tab === 'pending' ? (
                  <Button onClick={() => setIsModalOpen(true)}>
                    <Plus className="h-4 w-4" />
                    <span>Ajukan SPPD</span>
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase text-neutral/60">
                    <th className="px-3 py-3">Pegawai</th>
                    <th className="px-3 py-3">Tujuan &amp; Keperluan</th>
                    <th className="px-3 py-3">Tanggal &amp; Durasi</th>
                    <th className="px-3 py-3">Transport &amp; Estimasi</th>
                    <th className="px-3 py-3">Status &amp; Approval</th>
                    <th className="px-3 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-surface/40">
                      <td className="px-3 py-3 font-medium text-neutral">
                        {item.user?.username ?? item.idUser}
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-semibold text-neutral">{item.destination}</p>
                        <p className="text-xs text-neutral/70">{item.purpose}</p>
                      </td>
                      <td className="px-3 py-3 tabular-nums text-xs">
                        <p>
                          {item.startDate} &rarr; {item.endDate}
                        </p>
                        <p className="text-neutral/60">{item.totalDays} hari</p>
                      </td>
                      <td className="px-3 py-3 text-xs">
                        <p>{item.transportMode || '—'}</p>
                        <p className="tabular-nums text-neutral/65">
                          {typeof item.estimatedBudget === 'number'
                            ? `Rp ${item.estimatedBudget.toLocaleString('id-ID')}`
                            : '—'}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        <Badge
                          variant={
                            item.status === 'approved'
                              ? 'tertiary'
                              : item.status === 'rejected'
                                ? 'neutral'
                                : 'secondary'
                          }
                          className={
                            item.status === 'rejected'
                              ? '!border-danger/25 !bg-danger/10 !text-danger'
                              : undefined
                          }
                        >
                          {item.status === 'approved'
                            ? 'Disetujui'
                            : item.status === 'rejected'
                              ? 'Ditolak'
                              : 'Menunggu'}
                        </Badge>
                        {item.approvalChain && item.approvalChain.length > 0 ? (
                          <p className="mt-1 text-[11px] text-neutral/60">
                            {item.approvalChain
                              .map((s) => `${s.positionName || s.approverName || 'Approver'}: ${s.status}`)
                              .join(' → ')}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <ActionMenu
                          items={[
                            {
                              key: 'detail',
                              label: 'Detail & Riwayat Persetujuan',
                              icon: <Eye className="h-4 w-4" aria-hidden="true" />,
                              onClick: () => setDetailTarget(item),
                            },
                            {
                              key: 'approve',
                              label: 'Setujui',
                              icon: <Check className="h-4 w-4 text-primary" aria-hidden="true" />,
                              disabled: isActing,
                              onClick: () => void handleApprove(item),
                              hidden: !canActOnStep(item),
                            },
                            {
                              key: 'reject',
                              label: 'Tolak',
                              icon: <X className="h-4 w-4" aria-hidden="true" />,
                              variant: 'danger',
                              disabled: isActing,
                              onClick: () => setRejectTarget(item),
                              hidden: !canActOnStep(item),
                            },
                            {
                              key: 'cancel',
                              label: 'Batalkan',
                              icon: <Trash2 className="h-4 w-4" aria-hidden="true" />,
                              variant: 'danger',
                              disabled: isActing,
                              onClick: () => setDeleteTarget(item),
                              hidden: !(item.status === 'pending' && (canDelete || item.idUser === user?.id)),
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 ? (
            <div className="mt-4">
              <Pagination
                page={page}
                totalPages={totalPages}
                total={total}
                limit={5}
                summaryText={`${total} pengajuan`}
                prevLabel={t.common.previous}
                nextLabel={t.common.next}
                onPageChange={setPage}
              />
            </div>
          ) : null}
              </div>
        </Card>
          </>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Ajukan SPPD">
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <FormField id="sppd-dest" label="Kota / Tujuan Perjalanan Dinas" required>
            <Input
              id="sppd-dest"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Contoh: Jakarta / Surabaya"
            />
          </FormField>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField id="sppd-start" label="Tanggal Berangkat" required>
              <DatePicker id="sppd-start" value={startDate} onChange={setStartDate} />
            </FormField>
            <FormField id="sppd-end" label="Tanggal Kembali" required>
              <DatePicker id="sppd-end" value={endDate} onChange={setEndDate} />
            </FormField>
          </div>

          <FormField id="sppd-purpose" label="Keperluan / Agenda" required>
            <Input
              id="sppd-purpose"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Contoh: Kunjungan klien & audit cabang"
            />
          </FormField>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField id="sppd-transport" label="Transportasi">
              <Select
                id="sppd-transport"
                value={transportMode}
                onChange={setTransportMode}
                options={[
                  { value: 'Pesawat', label: 'Pesawat' },
                  { value: 'Kereta', label: 'Kereta' },
                  { value: 'Mobil Dinas', label: 'Mobil Dinas' },
                  { value: 'Kendaraan Pribadi', label: 'Kendaraan Pribadi' },
                  { value: 'Lainnya', label: 'Lainnya' },
                ]}
              />
            </FormField>
            <FormField id="sppd-budget" label="Estimasi Biaya (Rp)">
              <Input
                id="sppd-budget"
                type="number"
                min={0}
                value={estimatedBudget}
                onChange={(e) => setEstimatedBudget(e.target.value)}
                placeholder="Opsional"
              />
            </FormField>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" isLoading={isSaving}>
              Kirim Pengajuan
            </Button>
          </div>
        </form>
      </Modal>

      <RejectReasonModal
        isOpen={Boolean(rejectTarget)}
        targetLabel={rejectTarget?.destination}
        isSubmitting={isActing}
        onCancel={() => setRejectTarget(null)}
        onConfirm={(notes) => void handleConfirmReject(notes)}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Batalkan Pengajuan SPPD?"
        description="Pengajuan SPPD yang masih menunggu approval akan dihapus."
        confirmLabel="Ya, Batalkan"
        variant="danger"
        isLoading={isActing}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />

      <ApprovalHistoryModal
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title="Detail & Riwayat Persetujuan SPPD"
        subtitle={
          detailTarget
            ? detailTarget.user?.fullName ||
              `@${detailTarget.user?.username ?? detailTarget.idUser}`
            : undefined
        }
        status={detailTarget?.status ?? 'pending'}
        detailItems={
          detailTarget
            ? [
                {
                  label: 'Pegawai',
                  value:
                    detailTarget.user?.fullName ||
                    `@${detailTarget.user?.username ?? detailTarget.idUser}`,
                },
                { label: 'Tujuan', value: detailTarget.destination },
                {
                  label: 'Tanggal',
                  value: `${detailTarget.startDate} s/d ${detailTarget.endDate} (${detailTarget.totalDays} hari)`,
                },
                { label: 'Keperluan', value: detailTarget.purpose },
              ]
            : []
        }
        approvalChain={detailTarget?.approvalChain}
        reviewedBy={detailTarget?.reviewedBy}
        reviewedAt={detailTarget?.reviewedAt}
        reviewNotes={detailTarget?.reviewNotes}
        createdAt={detailTarget?.createdAt}
      />
    </DashboardLayout>
  );
}
