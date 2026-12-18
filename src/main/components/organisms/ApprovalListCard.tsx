import type { ReactNode } from 'react';
import { useI18n } from '../../config/i18n/context';
import type { ApprovalStatus } from '../../features/attendance/attendance.schema';
import type { ApprovalListState } from '../../lib/use-approval-list';
import type { FeedbackState } from '../../lib/toast';
import { Button, Card, Select, Skeleton } from '../atoms';
import { AlertBanner, EmptyState, Pagination, SearchInput, Tabs } from '../molecules';

interface ApprovalPageAlertsProps {
  canAttend: boolean;
  attendBlockReason?: string | null;
  feedback: FeedbackState | null;
  errorMsg: string | null;
  onRetry: () => void;
}

export function ApprovalPageAlerts({
  canAttend,
  attendBlockReason,
  feedback,
  errorMsg,
  onRetry,
}: Readonly<ApprovalPageAlertsProps>) {
  const { t } = useI18n();
  return (
    <>
      {!canAttend && attendBlockReason ? <AlertBanner variant="error" message={attendBlockReason} /> : null}
      {feedback ? <AlertBanner variant={feedback.variant} message={feedback.message} /> : null}
      {errorMsg ? (
        <AlertBanner
          variant="error"
          message={errorMsg}
          action={
            <Button variant="ghost" onClick={onRetry} className="h-9 px-3 text-xs">
              {t.common.retry}
            </Button>
          }
        />
      ) : null}
    </>
  );
}

interface ApprovalListCardProps<T extends { id: string; idUser?: string; status: string }> {
  canApprove: boolean;
  list: ApprovalListState<T, '' | ApprovalStatus>;
  searchPlaceholder: string;
  emptyIcon: ReactNode;
  emptyTitle: string;
  emptyDescription: string;
  children: ReactNode;
}

export function ApprovalListCard<T extends { id: string; idUser?: string; status: string }>({
  canApprove,
  list,
  searchPlaceholder,
  emptyIcon,
  emptyTitle,
  emptyDescription,
  children,
}: Readonly<ApprovalListCardProps<T>>) {
  const { t } = useI18n();
  const {
    activeTab,
    setActiveTab,
    pendingApprovals,
    search,
    setSearch,
    filterStatus,
    setFilterStatus,
    setPage,
    isLoading,
    displayedItems,
    pagination,
  } = list;

  const statusOptions =
    activeTab === 'history'
      ? [
          { value: '', label: t.users.filterStatus },
          { value: 'approved', label: t.attendance.statusApproved },
          { value: 'rejected', label: t.attendance.statusRejected },
        ]
      : [
          { value: '', label: t.users.filterStatus },
          { value: 'pending', label: t.attendance.statusPending },
          { value: 'approved', label: t.attendance.statusApproved },
          { value: 'rejected', label: t.attendance.statusRejected },
        ];

  const fromIdx = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const toIdx = Math.min(pagination.page * pagination.limit, pagination.total);

  return (
    <>
      {canApprove ? (
        <Tabs
          activeId={activeTab}
          onChange={(id) => {
            setActiveTab(id as 'request' | 'approval' | 'history');
            setFilterStatus('');
            setPage(1);
          }}
          items={[
            { id: 'request', label: t.attendance.tabMyRequest },
            { id: 'approval', label: t.attendance.tabApproval, badge: pendingApprovals.length || undefined },
            { id: 'history', label: t.attendance.tabHistory },
          ]}
        />
      ) : null}

      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder={searchPlaceholder}
            clearLabel={t.common.clear}
            className="sm:max-w-xs"
          />
          {activeTab !== 'approval' ? (
            <Select
              value={filterStatus}
              onChange={(val) => {
                setFilterStatus(val as '' | ApprovalStatus);
                setPage(1);
              }}
              ariaLabel={t.attendance.colStatus}
              options={statusOptions}
              className="sm:w-44"
            />
          ) : null}
        </div>

        {isLoading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : displayedItems.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={emptyIcon}
              title={activeTab === 'approval' ? t.attendance.noPendingApprovalsTitle : emptyTitle}
              description={
                activeTab === 'approval' ? t.attendance.noPendingApprovalsDesc : emptyDescription
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">{children}</div>
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={pagination.limit}
              summaryText={t.users.paginationSummary
                .replace('{from}', String(fromIdx))
                .replace('{to}', String(toIdx))
                .replace('{total}', String(pagination.total))}
              prevLabel={t.common.previous}
              nextLabel={t.common.next}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>
    </>
  );
}
