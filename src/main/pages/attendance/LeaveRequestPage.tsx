import { CalendarOff, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Badge, Button, DatePicker, Input, Select } from '../../components/atoms';
import { ActionMenu, ApprovalRowActions, ApprovalStatusBadge, FormField, PageHeader, RejectReasonModal, Tabs } from '../../components/molecules';
import { ApprovalHistoryModal, ApprovalListCard, ApprovalPageAlerts, ConfirmDialog, Modal } from '../../components/organisms';
import { useAttendanceGuard } from '../../lib/use-attendance-guard';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import {
  createLeaveRequestApi,
  deleteLeaveRequestApi,
  listLeaveRequestsApi,
  reviewLeaveRequestApi,
} from '../../features/attendance/attendance.api';
import type { ApprovalStatus, LeaveRequestDto, LeaveType } from '../../features/attendance/attendance.schema';
import { useAuth } from '../../features/auth/auth.context';
import { extractApiErrorMessage } from '../../lib/error';
import { useFeedback } from '../../lib/toast';
import { hasPermission, isAdminOrSuperAdmin } from '../../lib/rbac';
import { useApprovalCapability, useApprovalList } from '../../lib/use-approval-list';
import { toLocalDateString } from '../../utils';
import { LeaveQuotaPage } from './LeaveQuotaPage';

const PAGE_LIMIT = 5;

export interface LeaveRequestPageProps {
  defaultTab?: 'leaves' | 'quotas';
}

export function LeaveRequestPage({ defaultTab = 'leaves' }: LeaveRequestPageProps) {
  const { t } = useI18n();
  const { user, logout } = useAuth();

  const canReadLeaves = hasPermission(user, PermissionSubMenuCode.MENU_CUTI_IZIN, PermissionActionCode.READ);
  const canReadQuotas = hasPermission(user, PermissionSubMenuCode.MENU_KUOTA_CUTI, PermissionActionCode.READ);
  const [topTab, setTopTab] = useState<'leaves' | 'quotas'>(
    defaultTab === 'quotas' && canReadQuotas ? 'quotas' : canReadLeaves ? 'leaves' : 'quotas',
  );

  const { canAttend, attendBlockReason } = useAttendanceGuard();
  const [feedback, setFeedback] = useFeedback();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [leaveType, setLeaveType] = useState<LeaveType>('annual');
  const todayStr = toLocalDateString();
  const [startDate, setStartDate] = useState(() => toLocalDateString());
  const [endDate, setEndDate] = useState(() => toLocalDateString());
  const [reason, setReason] = useState('');
  const [detailTarget, setDetailTarget] = useState<LeaveRequestDto | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const actorIsAdminOrSuper = isAdminOrSuperAdmin(user);
  const canApproveLeave = useApprovalCapability(user, 'leave');
  const canCreate =
    !actorIsAdminOrSuper &&
    hasPermission(user, PermissionSubMenuCode.MENU_CUTI_IZIN, PermissionActionCode.CREATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_CUTI_IZIN, PermissionActionCode.DELETE);

  const fetchLeaves = useCallback(
    (params: { page: number; limit: number; search: string; status: '' | ApprovalStatus }) =>
      listLeaveRequestsApi(params),
    [],
  );
  const reviewLeave = useCallback(
    (id: string, status: 'approved' | 'rejected', reviewNotes?: string) =>
      reviewLeaveRequestApi(id, { status, ...(reviewNotes ? { reviewNotes } : {}) }),
    [],
  );

  const approval = useApprovalList<LeaveRequestDto, '' | ApprovalStatus>({
    limit: PAGE_LIMIT,
    currentUserId: user?.id,
    canApprove: canApproveLeave,
    fetchList: fetchLeaves,
    reviewItem: reviewLeave,
    deleteItem: deleteLeaveRequestApi,
    reviewedMessage: t.attendance.leaveReviewed,
    deletedMessage: t.attendance.leaveDeleted,
    unexpectedError: t.errors.unexpected,
    networkError: t.errors.network,
    setFeedback,
  });

  useEffect(() => {
    document.title = t.attendance.leavesPageTitle;
  }, [t.attendance.leavesPageTitle]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (startDate < toLocalDateString()) {
      setFeedback({
        variant: 'error',
        message: 'Tanggal mulai cuti tidak boleh sebelum hari ini (backdate tidak diperbolehkan).',
      });
      return;
    }
    setIsSaving(true);
    setFeedback(null);
    try {
      await createLeaveRequestApi({
        leaveType,
        startDate,
        endDate,
        reason: reason.trim(),
      });
      setIsModalOpen(false);
      setReason('');
      setFeedback({ variant: 'success', message: t.attendance.leaveSaved });
      await approval.loadData();
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const typeLabel = (lt: LeaveType) =>
    lt === 'annual' ? t.attendance.leaveAnnual : lt === 'sick' ? t.attendance.leaveSick : t.attendance.leaveExcused;

  const statusBadge = (status: ApprovalStatus) => (
    <ApprovalStatusBadge
      status={status}
      approvedLabel={t.attendance.statusApproved}
      rejectedLabel={t.attendance.statusRejected}
      pendingLabel={t.attendance.statusPending}
    />
  );

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="w-full space-y-4 sm:space-y-6">
        <PageHeader
          title={topTab === 'quotas' ? t.attendance.leaveQuotasTitle : t.attendance.leavesTitle}
          subtitle={topTab === 'quotas' ? t.attendance.leaveQuotasSubtitle : t.attendance.leavesSubtitle}
          action={
            topTab === 'leaves' && canCreate ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'add-leave',
                    label: t.attendance.addLeave,
                    icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                    disabled: !canAttend,
                    onClick: () => setIsModalOpen(true),
                  },
                ]}
              />
            ) : null
          }
        />

        {canReadLeaves && canReadQuotas ? (
          <Tabs
            activeId={topTab}
            onChange={(id) => setTopTab(id as 'leaves' | 'quotas')}
            items={[
              { id: 'leaves', label: t.nav.attendanceLeaves },
              { id: 'quotas', label: t.nav.attendanceLeaveQuotas },
            ]}
          />
        ) : null}

        {topTab === 'quotas' ? (
          <LeaveQuotaPage embedded />
        ) : (
          <>

        <ApprovalPageAlerts
          canAttend={canAttend}
          attendBlockReason={attendBlockReason}
          feedback={feedback}
          errorMsg={approval.errorMsg}
          onRetry={() => void approval.loadData()}
        />

        <ApprovalListCard
          canApprove={canApproveLeave}
          list={approval}
          searchPlaceholder={t.users.searchPlaceholder}
          emptyIcon={<CalendarOff className="h-5 w-5" />}
          emptyTitle={t.attendance.leavesEmptyTitle}
          emptyDescription={t.attendance.leavesEmptyDesc}
        >
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-surface/75 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                    <tr>
                      <th className="px-6 py-3.5">{t.users.colUser}</th>
                      <th className="px-6 py-3.5">{t.attendance.leaveType}</th>
                      <th className="px-6 py-3.5">{t.attendance.colDate}</th>
                      <th className="px-6 py-3.5">{t.attendance.totalDays}</th>
                      <th className="px-6 py-3.5">{t.attendance.reason}</th>
                      <th className="px-6 py-3.5">{t.attendance.colStatus}</th>
                      <th className="px-6 py-3.5 text-right">{t.common.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-white">
                    {approval.displayedItems.map((item) => (
                      <tr key={item.id} className="hover:bg-surface/40">
                        <td className="px-6 py-4 font-semibold text-neutral">
                          @{item.user?.username ?? item.idUser}
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant="primary">{typeLabel(item.leaveType)}</Badge>
                        </td>
                        <td className="px-6 py-4 text-xs text-neutral/75 tabular-nums">
                          {item.startDate} – {item.endDate}
                        </td>
                        <td className="px-6 py-4 text-xs font-semibold text-neutral tabular-nums">
                          {item.totalDays} {t.attendance.daysUnit}
                        </td>
                        <td className="max-w-xs px-6 py-4 text-xs text-neutral/75">
                          <p className="truncate">{item.reason}</p>
                          {item.status === 'rejected' && item.reviewNotes ? (
                            <p className="mt-1 truncate text-[11px] font-medium text-danger">
                              {t.attendance.rejectionReasonPrefix}: {item.reviewNotes}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-6 py-4">{statusBadge(item.status)}</td>
                        <td className="px-6 py-4 text-right">
                          <ApprovalRowActions
                            canReview={
                              approval.activeTab === 'approval' &&
                              canApproveLeave &&
                              item.status === 'pending' &&
                              item.idUser !== user?.id
                            }
                            canDelete={
                              approval.activeTab === 'request' &&
                              canDelete &&
                              item.status === 'pending' &&
                              item.idUser === user?.id
                            }
                            approveLabel={t.attendance.approve}
                            rejectLabel={t.attendance.reject}
                            deleteLabel={t.common.delete}
                            onDetail={() => setDetailTarget(item)}
                            onApprove={() => void approval.handleReview(item.id, 'approved')}
                            onReject={() => approval.setRejecting(item)}
                            onDelete={() => approval.setDeleting(item)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
        </ApprovalListCard>
          </>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        title={t.attendance.addLeave}
        size="md"
        onClose={() => setIsModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField id="leave-type" label={t.attendance.leaveType} required>
            <Select
              id="leave-type"
              value={leaveType}
              onChange={(val) => setLeaveType(val as LeaveType)}
              options={[
                { value: 'annual', label: t.attendance.leaveAnnual },
                { value: 'sick', label: t.attendance.leaveSick },
                { value: 'excused', label: t.attendance.leaveExcused },
              ]}
            />
          </FormField>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="leave-start" label={t.attendance.startDate} required>
              <DatePicker id="leave-start" value={startDate} onChange={setStartDate} min={todayStr} ariaLabel={t.attendance.startDate} />
            </FormField>
            <FormField id="leave-end" label={t.attendance.endDate} required>
              <DatePicker id="leave-end" value={endDate} onChange={setEndDate} min={startDate >= todayStr ? startDate : todayStr} ariaLabel={t.attendance.endDate} />
            </FormField>
          </div>
          <FormField id="leave-reason" label={t.attendance.reason} required>
            <Input id="leave-reason" value={reason} onChange={(e) => setReason(e.target.value)} required minLength={3} />
          </FormField>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)} disabled={isSaving}>
              {t.common.cancel}
            </Button>
            <Button type="submit" isLoading={isSaving} loadingText={t.common.saving}>
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(approval.deleting)}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" />}
        title={t.common.delete}
        description={`${approval.deleting?.startDate ?? ''} – ${approval.deleting?.endDate ?? ''}`}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        isLoading={approval.isDeleting}
        onConfirm={approval.handleConfirmDelete}
        onCancel={() => approval.setDeleting(null)}
      />

      <RejectReasonModal
        isOpen={Boolean(approval.rejecting)}
        targetLabel={
          approval.rejecting
            ? `@${approval.rejecting.user?.username ?? approval.rejecting.idUser} — ${approval.rejecting.startDate} s/d ${approval.rejecting.endDate}`
            : undefined
        }
        isSubmitting={approval.isRejecting}
        onCancel={() => approval.setRejecting(null)}
        onConfirm={approval.handleConfirmReject}
      />

      <ApprovalHistoryModal
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title="Detail & Riwayat Persetujuan Cuti / Izin"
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
                { label: 'Jenis', value: detailTarget.leaveType },
                {
                  label: 'Tanggal',
                  value: `${detailTarget.startDate} s/d ${detailTarget.endDate} (${detailTarget.totalDays} hari)`,
                },
                { label: 'Alasan', value: detailTarget.reason },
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
