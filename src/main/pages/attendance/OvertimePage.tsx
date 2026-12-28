import { Plus, Timer, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Button, DatePicker, Input, TimePicker } from '../../components/atoms';
import { ActionMenu, ApprovalRowActions, ApprovalStatusBadge, FormField, PageHeader, RejectReasonModal } from '../../components/molecules';
import { ApprovalHistoryModal, ApprovalListCard, ApprovalPageAlerts, ConfirmDialog, Modal } from '../../components/organisms';
import { useAttendanceGuard } from '../../lib/use-attendance-guard';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import {
  createOvertimeApi,
  deleteOvertimeApi,
  listOvertimesApi,
  reviewOvertimeApi,
} from '../../features/attendance/attendance.api';
import type { ApprovalStatus, OvertimeDto } from '../../features/attendance/attendance.schema';
import { useAuth } from '../../features/auth/auth.context';
import { extractApiErrorMessage } from '../../lib/error';
import { useFeedback } from '../../lib/toast';
import { hasPermission, isAdminOrSuperAdmin } from '../../lib/rbac';
import { useApprovalCapability, useApprovalList } from '../../lib/use-approval-list';

import { formatDuration, toLocalDateString } from '../../utils';

const PAGE_LIMIT = 5;

export function OvertimePage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();

  const [feedback, setFeedback] = useFeedback();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const todayStr = toLocalDateString();
  const [date, setDate] = useState(() => toLocalDateString());
  const [startTime, setStartTime] = useState('17:30');
  const [endTime, setEndTime] = useState('20:00');
  const [reason, setReason] = useState('');
  const [detailTarget, setDetailTarget] = useState<OvertimeDto | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const actorIsAdminOrSuper = isAdminOrSuperAdmin(user);
  const canApproveOvertime = useApprovalCapability(user, 'overtime');
  const canCreate =
    !actorIsAdminOrSuper &&
    hasPermission(user, PermissionSubMenuCode.MENU_LEMBUR, PermissionActionCode.CREATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_LEMBUR, PermissionActionCode.DELETE);

  const fetchOvertimes = useCallback(
    (params: { page: number; limit: number; search: string; status: '' | ApprovalStatus }) =>
      listOvertimesApi(params),
    [],
  );
  const reviewOvertime = useCallback(
    (id: string, status: 'approved' | 'rejected', reviewNotes?: string) =>
      reviewOvertimeApi(id, { status, ...(reviewNotes ? { reviewNotes } : {}) }),
    [],
  );

  const approval = useApprovalList<OvertimeDto, '' | ApprovalStatus>({
    limit: PAGE_LIMIT,
    currentUserId: user?.id,
    canApprove: canApproveOvertime,
    fetchList: fetchOvertimes,
    reviewItem: reviewOvertime,
    deleteItem: deleteOvertimeApi,
    reviewedMessage: t.attendance.overtimeReviewed,
    deletedMessage: t.attendance.overtimeDeleted,
    unexpectedError: t.errors.unexpected,
    networkError: t.errors.network,
    setFeedback,
  });

  useEffect(() => {
    document.title = t.attendance.overtimesPageTitle;
  }, [t.attendance.overtimesPageTitle]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (date < toLocalDateString()) {
      setFeedback({
        variant: 'error',
        message: 'Tanggal pengajuan lembur tidak boleh sebelum hari ini (backdate tidak diperbolehkan).',
      });
      return;
    }
    setIsSaving(true);
    setFeedback(null);
    try {
      await createOvertimeApi({
        date,
        startTime,
        endTime,
        reason: reason.trim(),
      });
      setIsModalOpen(false);
      setReason('');
      setFeedback({ variant: 'success', message: t.attendance.overtimeSaved });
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

  const { canAttend, attendBlockReason } = useAttendanceGuard();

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
          title={t.attendance.overtimesTitle}
          subtitle={t.attendance.overtimesSubtitle}
          action={
            canCreate ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'add-overtime',
                    label: t.attendance.addOvertime,
                    icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                    disabled: !canAttend,
                    onClick: () => setIsModalOpen(true),
                  },
                ]}
              />
            ) : null
          }
        />

        <ApprovalPageAlerts
          canAttend={canAttend}
          attendBlockReason={attendBlockReason}
          feedback={feedback}
          errorMsg={approval.errorMsg}
          onRetry={() => void approval.loadData()}
        />

        <ApprovalListCard
          canApprove={canApproveOvertime}
          list={approval}
          searchPlaceholder={t.users.searchPlaceholder}
          emptyIcon={<Timer className="h-5 w-5" />}
          emptyTitle={t.attendance.overtimesEmptyTitle}
          emptyDescription={t.attendance.overtimesEmptyDesc}
        >
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-surface/75 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                    <tr>
                      <th className="px-6 py-3.5">{t.users.colUser}</th>
                      <th className="px-6 py-3.5">{t.attendance.colDate}</th>
                      <th className="px-6 py-3.5">{t.attendance.shiftStart} – {t.attendance.shiftEnd}</th>
                      <th className="px-6 py-3.5">{t.attendance.colDuration}</th>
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
                        <td className="px-6 py-4 text-xs text-neutral/75 tabular-nums">{item.date}</td>
                        <td className="px-6 py-4 text-xs font-medium text-neutral tabular-nums">
                          {item.startTime} – {item.endTime}
                        </td>
                        <td className="px-6 py-4 text-xs font-semibold text-primary tabular-nums">
                          {formatDuration(item.durationMinutes, '0m')}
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
                              canApproveOvertime &&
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
      </div>

      <Modal
        isOpen={isModalOpen}
        title={t.attendance.addOvertime}
        size="md"
        onClose={() => setIsModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField id="ot-date" label={t.attendance.colDate} required>
            <DatePicker id="ot-date" value={date} onChange={setDate} min={todayStr} ariaLabel={t.attendance.colDate} />
          </FormField>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="ot-start" label={t.attendance.shiftStart} required>
              <TimePicker id="ot-start" value={startTime} onChange={setStartTime} ariaLabel={t.attendance.shiftStart} />
            </FormField>
            <FormField id="ot-end" label={t.attendance.shiftEnd} required>
              <TimePicker id="ot-end" value={endTime} onChange={setEndTime} ariaLabel={t.attendance.shiftEnd} />
            </FormField>
          </div>
          <FormField id="ot-reason" label={t.attendance.reason} required>
            <Input id="ot-reason" value={reason} onChange={(e) => setReason(e.target.value)} required minLength={3} />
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
        description={`${approval.deleting?.date ?? ''} (${approval.deleting?.startTime ?? ''} – ${approval.deleting?.endTime ?? ''})`}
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
            ? `@${approval.rejecting.user?.username ?? approval.rejecting.idUser} — ${approval.rejecting.date} (${approval.rejecting.startTime}–${approval.rejecting.endTime})`
            : undefined
        }
        isSubmitting={approval.isRejecting}
        onCancel={() => approval.setRejecting(null)}
        onConfirm={approval.handleConfirmReject}
      />

      <ApprovalHistoryModal
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title="Detail & Riwayat Persetujuan Lembur"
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
                { label: 'Tanggal', value: detailTarget.date },
                {
                  label: 'Jam Lembur',
                  value: `${detailTarget.startTime} – ${detailTarget.endTime} (${detailTarget.durationMinutes} menit)`,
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
