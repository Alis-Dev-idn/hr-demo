import { formatRp } from '../../utils';
import { Eye, Plus, Receipt } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AsyncSelect, Badge, Button, Card, CurrencyInput, DatePicker, Input, Select, Skeleton } from '../../components/atoms';
import { ActionMenu, AlertBanner, ApprovalRowActions, CardToolbar, EmptyState, FormField, PageHeader, Pagination, RejectReasonModal, SearchInput, Tabs } from '../../components/molecules';
import { ApprovalHistoryModal, ConfirmDialog, FilePreviewModal, Modal } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { getMyApprovalPermissionsApi } from '../../features/attendance/attendance.api';
import { useAuth } from '../../features/auth/auth.context';
import { uploadEmployeeFileApi } from '../../features/employees/employees.api';
import {
  createReimbursementApi,
  deleteReimbursementApi,
  listReimbursementsApi,
  reviewReimbursementApi,
} from '../../features/payroll/payroll.api';
import type { ReimbursementDto } from '../../features/payroll/payroll.schema';
import { loadEmployeeSelectOptions } from '../../lib/async-options';
import { extractApiErrorMessage } from '../../lib/error';
import { hasPermission } from '../../lib/rbac';
import { notify } from '../../lib/toast';

export function PayrollReimbursementsPage({
  embedded = false,
  createTrigger = 0,
}: {
  embedded?: boolean;
  createTrigger?: number;
}) {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const canCreate = hasPermission(user, PermissionSubMenuCode.MENU_REIMBURSEMENT, PermissionActionCode.CREATE);
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_REIMBURSEMENT, PermissionActionCode.UPDATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_REIMBURSEMENT, PermissionActionCode.DELETE);
  const [canApproveReimb, setCanApproveReimb] = useState(false);

  const [activeTab, setActiveTab] = useState<'all' | 'pending'>('all');
  const [items, setItems] = useState<ReimbursementDto[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modal Create
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [employeeId, setEmployeeId] = useState('');
  const [category, setCategory] = useState<'transport' | 'medical' | 'meal' | 'equipment' | 'other'>('transport');
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Reject / Delete / Preview
  const [rejectItem, setRejectItem] = useState<ReimbursementDto | null>(null);
  const [deletingItem, setDeletingItem] = useState<ReimbursementDto | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [detailTarget, setDetailTarget] = useState<ReimbursementDto | null>(null);

  useEffect(() => {
    if (!embedded) {
      document.title = `${t.nav.payrollReimbursements} | ${t.common.appName}`;
    }
  }, [embedded, t.nav.payrollReimbursements, t.common.appName]);

  useEffect(() => {
    if (createTrigger > 0 && canCreate) {
      setIsModalOpen(true);
    }
  }, [createTrigger, canCreate]);

  useEffect(() => {
    void getMyApprovalPermissionsApi()
      .then((caps) => setCanApproveReimb(Boolean(caps.isAdminOrSuper || caps.canApprove.reimbursement)))
      .catch(() => setCanApproveReimb(false));
  }, []);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await listReimbursementsApi({
        status: activeTab === 'pending' ? 'pending' : '',
        search: search || undefined,
        page,
        limit: 5,
      });
      setItems(res.items);
      setTotalPages(res.pagination.totalPages);
      setTotal(res.pagination.total);
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, search, page, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      let receiptFileId: string | null = null;
      if (receiptFile) {
        const up = await uploadEmployeeFileApi(receiptFile);
        receiptFileId = up.fileId;
      }
      await createReimbursementApi({
        employeeId: employeeId || undefined,
        category,
        expenseDate,
        amount: Math.max(1, Number(amount) || 0),
        description: description.trim(),
        receiptFileId,
      });
      notify.success('Klaim reimbursement berhasil diajukan');
      setIsModalOpen(false);
      setDescription('');
      setAmount('');
      setReceiptFile(null);
      await loadData();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSaving(false);
    }
  };

  const handleApprove = async (item: ReimbursementDto) => {
    try {
      await reviewReimbursementApi(item.id, { action: 'approve' });
      notify.success('Klaim reimbursement disetujui');
      await loadData();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    }
  };

  const handleReject = async (reason: string) => {
    if (!rejectItem) return;
    try {
      await reviewReimbursementApi(rejectItem.id, {
        action: 'reject',
        rejectionReason: reason.trim() || 'Ditolak',
      });
      setRejectItem(null);
      notify.success('Klaim reimbursement ditolak');
      await loadData();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    try {
      await deleteReimbursementApi(deletingItem.id);
      setDeletingItem(null);
      notify.success('Klaim dihapus');
      await loadData();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    }
  };

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  const content = (
    <>
      <div className="w-full space-y-4">
        {!embedded ? (
          <PageHeader
            title={t.nav.payrollReimbursements}
            subtitle="Pengajuan dan persetujuan klaim reimbursement pegawai untuk dibayarkan melalui payroll."
            action={
              canCreate ? (
                <ActionMenu
                  alwaysMenu
                  size="md"
                  triggerVariant="ghost"
                  items={[
                    {
                      key: 'create-reimb',
                      label: 'Ajukan Klaim',
                      icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                      onClick: () => setIsModalOpen(true),
                    },
                  ]}
                />
              ) : undefined
            }
          />
        ) : null}

        <Card padding="none" className="overflow-hidden">
          <CardToolbar
            left={
              <SearchInput
                value={search}
                onChange={(v) => {
                  setSearch(v);
                  setPage(1);
                }}
                placeholder="Cari nama pegawai atau keterangan..."
                clearLabel={t.common.clear}
                className="w-full sm:max-w-sm"
              />
            }
            right={
              canUpdate ? (
                <Tabs
                  variant="segmented"
                  items={[
                    { id: 'all', label: 'Semua Klaim' },
                    { id: 'pending', label: 'Menunggu Persetujuan' },
                  ]}
                  activeId={activeTab}
                  onChange={(id) => {
                    setActiveTab(id as 'all' | 'pending');
                    setPage(1);
                  }}
                />
              ) : undefined
            }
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
                icon={<Receipt className="h-6 w-6" />}
                title="Belum ada klaim reimbursement"
                description="Klaim yang diajukan pegawai akan muncul di sini."
              />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-surface/60 text-xs uppercase text-neutral/65">
                    <tr>
                      <th className="px-4 py-3">Pegawai</th>
                      <th className="px-4 py-3">Tanggal</th>
                      <th className="px-4 py-3">Kategori</th>
                      <th className="px-4 py-3">Keterangan</th>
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
                        <td className="px-4 py-3 text-xs text-neutral/75">{item.expenseDate}</td>
                        <td className="px-4 py-3 capitalize text-xs">{item.category}</td>
                        <td className="px-4 py-3 text-neutral/85">{item.description}</td>
                        <td className="px-4 py-3 font-semibold tabular-nums text-neutral">
                          {formatRp(item.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              item.status === 'approved'
                                ? 'primary'
                                : item.status === 'rejected'
                                  ? 'secondary'
                                  : 'tertiary'
                            }
                          >
                            {item.status === 'approved'
                              ? item.includedInPayrollId
                                ? 'Dibayar'
                                : 'Disetujui'
                              : item.status === 'rejected'
                                ? 'Ditolak'
                                : 'Menunggu'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            {item.receiptFileUrl ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setPreviewUrl(item.receiptFileUrl!)}
                                aria-label="Lihat bukti"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            ) : null}
                            <ApprovalRowActions
                              iconOnly
                              canReview={canUpdate && canApproveReimb && item.status === 'pending'}
                              canDelete={canDelete && !item.includedInPayrollId}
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
              <div className="border-t border-border p-4">
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  total={total}
                  limit={5}
                  prevLabel={t.common.previous}
                  nextLabel={t.common.next}
                  onPageChange={setPage}
                  summaryText={`Total ${total} klaim`}
                />
              </div>
            </>
          )}
        </Card>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Ajukan Reimbursement">
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <FormField id="reimb-emp" label="Pegawai (Opsional untuk diri sendiri)">
            <AsyncSelect
              id="reimb-emp"
              value={employeeId}
              onChange={(v) => setEmployeeId(v)}
              loadOptions={(p) => loadEmployeeSelectOptions(p)}
              placeholder="Pilih pegawai..."
            />
          </FormField>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="reimb-cat" label="Kategori" required>
              <Select
                id="reimb-cat"
                value={category}
                onChange={(v) => setCategory(v as typeof category)}
                options={[
                  { value: 'transport', label: 'Transportasi' },
                  { value: 'medical', label: 'Kesehatan' },
                  { value: 'meal', label: 'Konsumsi / Makan' },
                  { value: 'equipment', label: 'Perlengkapan Kerja' },
                  { value: 'other', label: 'Lainnya' },
                ]}
              />
            </FormField>
            <FormField id="reimb-date" label="Tanggal Transaksi" required>
              <DatePicker id="reimb-date" value={expenseDate} onChange={setExpenseDate} />
            </FormField>
          </div>
          <FormField id="reimb-amt" label="Nominal (Rp)" required>
            <CurrencyInput
              id="reimb-amt"
              mode="currency"
              value={amount}
              onChange={setAmount}
              required
            />
          </FormField>
          <FormField id="reimb-desc" label="Keterangan" required>
            <Input
              id="reimb-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contoh: Biaya tol & parkir kunjungan klien"
              required
            />
          </FormField>
          <FormField id="reimb-file" label="Bukti / Struk (PDF/Gambar, maks 10 MB)">
            <input
              id="reimb-file"
              type="file"
              accept="application/pdf,image/png,image/jpeg,image/webp"
              onChange={(e) => setReceiptFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm text-neutral/80 file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-primary"
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit" variant="primary" disabled={isSaving}>
              {isSaving ? 'Mengirim...' : t.common.save}
            </Button>
          </div>
        </form>
      </Modal>

      <RejectReasonModal
        isOpen={Boolean(rejectItem)}
        title="Tolak Klaim"
        onCancel={() => setRejectItem(null)}
        onConfirm={handleReject}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingItem)}
        onCancel={() => setDeletingItem(null)}
        onConfirm={() => void handleDelete()}
        title="Hapus Klaim Reimbursement"
        description="Yakin ingin menghapus klaim ini?"
        confirmLabel={t.common.delete}
      />

      <FilePreviewModal
        isOpen={Boolean(previewUrl)}
        onClose={() => setPreviewUrl(null)}
        fileUrl={previewUrl ?? ''}
        title="Bukti Reimbursement"
      />

      <ApprovalHistoryModal
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title="Detail & Riwayat Persetujuan Reimbursement"
        subtitle={detailTarget?.fullName ?? undefined}
        status={detailTarget?.status ?? 'pending'}
        detailItems={
          detailTarget
            ? [
                { label: 'Pegawai', value: detailTarget.fullName },
                { label: 'Kategori', value: detailTarget.category },
                { label: 'Nominal', value: formatRp(detailTarget.amount) },
                { label: 'Tanggal Pengeluaran', value: detailTarget.expenseDate },
                ...(detailTarget.description
                  ? [{ label: 'Keterangan', value: detailTarget.description }]
                  : []),
              ]
            : []
        }
        reviewNotes={detailTarget?.rejectionReason}
        createdAt={detailTarget?.createdAt}
      />
    </>
  );

  if (embedded) return content;

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      {content}
    </DashboardLayout>
  );
}
