import { useCallback, useEffect, useMemo, useState } from 'react';
import { getMyApprovalPermissionsApi } from '../features/attendance/attendance.api';
import type { ApprovalStatus } from '../features/attendance/attendance.schema';
import type { UserDto } from '../features/auth/auth.schema';
import { extractApiErrorMessage } from './error';
import { isAdminOrSuperAdmin } from './rbac';
import { useMobileFilterDraft } from './use-mobile-filter-draft';
import type { FeedbackState } from './toast';

export function useApprovalCapability(user: UserDto | null, key: 'leave' | 'overtime'): boolean {
  const actorIsAdminOrSuper = isAdminOrSuperAdmin(user);
  const [canApprove, setCanApprove] = useState(actorIsAdminOrSuper);

  useEffect(() => {
    let active = true;
    getMyApprovalPermissionsApi()
      .then((caps) => {
        if (active) setCanApprove(caps.isAdminOrSuper || caps.canApprove[key]);
      })
      .catch(() => {
        if (active) setCanApprove(actorIsAdminOrSuper);
      });
    return () => {
      active = false;
    };
  }, [actorIsAdminOrSuper, key]);

  return canApprove;
}

export interface ApprovalPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ApprovalListItem {
  id: string;
  idUser?: string;
  status: string;
}

interface UseApprovalListOptions<T extends ApprovalListItem, F extends string = string> {
  limit?: number;
  currentUserId?: string;
  canApprove?: boolean;
  defaultTab?: 'request' | 'approval' | 'history';
  fetchList: (params: {
    page: number;
    limit: number;
    search: string;
    status: F;
  }) => Promise<{ items: T[]; pagination: ApprovalPagination }>;
  reviewItem: (id: string, status: 'approved' | 'rejected', reviewNotes?: string) => Promise<unknown>;
  deleteItem: (id: string) => Promise<unknown>;
  reviewedMessage: string;
  deletedMessage: string;
  unexpectedError: string;
  networkError: string;
  setFeedback: (next: FeedbackState | null) => void;
}

export function useApprovalList<T extends ApprovalListItem, F extends string = string>({
  limit = 10,
  currentUserId,
  canApprove = true,
  defaultTab = 'request',
  fetchList,
  reviewItem,
  deleteItem,
  reviewedMessage,
  deletedMessage,
  unexpectedError,
  networkError,
  setFeedback,
}: UseApprovalListOptions<T, F>) {
  const [items, setItems] = useState<T[]>([]);
  const [pagination, setPagination] = useState<ApprovalPagination>({
    page: 1,
    limit,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<F>('' as F);
  const [activeTab, setActiveTab] = useState<'request' | 'approval' | 'history'>(defaultTab);
  const [deleting, setDeleting] = useState<T | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [rejecting, setRejecting] = useState<T | null>(null);
  const [isRejecting, setIsRejecting] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetchList({ page, limit, search: debouncedSearch, status: filterStatus });
      setItems(res.items);
      setPagination(res.pagination);
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, unexpectedError, networkError));
    } finally {
      setIsLoading(false);
    }
  }, [fetchList, page, limit, debouncedSearch, filterStatus, unexpectedError, networkError]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleReview = useCallback(
    async (id: string, status: 'approved' | 'rejected', reviewNotes?: string) => {
      setFeedback(null);
      try {
        await reviewItem(id, status, reviewNotes);
        setFeedback({ variant: 'success', message: reviewedMessage });
        await loadData();
      } catch (error) {
        setFeedback({
          variant: 'error',
          message: extractApiErrorMessage(error, unexpectedError, networkError),
        });
      }
    },
    [reviewItem, reviewedMessage, loadData, unexpectedError, networkError, setFeedback],
  );

  const handleConfirmReject = useCallback(
    async (reason?: string) => {
      if (!rejecting) return;
      setIsRejecting(true);
      try {
        await handleReview(rejecting.id, 'rejected', reason);
        setRejecting(null);
      } finally {
        setIsRejecting(false);
      }
    },
    [rejecting, handleReview],
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await deleteItem(deleting.id);
      setDeleting(null);
      setFeedback({ variant: 'success', message: deletedMessage });
      await loadData();
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, unexpectedError, networkError),
      });
    } finally {
      setIsDeleting(false);
    }
  }, [deleting, deleteItem, deletedMessage, loadData, unexpectedError, networkError, setFeedback]);

  const pendingApprovals = useMemo(
    () => items.filter((item) => item.status === 'pending' && item.idUser !== currentUserId),
    [items, currentUserId],
  );
  const historyApprovals = useMemo(
    () => items.filter((item) => item.status !== 'pending'),
    [items],
  );
  const myRequests = useMemo(
    () => items.filter((item) => item.idUser === currentUserId),
    [items, currentUserId],
  );

  const displayedItems = useMemo(() => {
    if (!canApprove || activeTab === 'request') return myRequests;
    if (activeTab === 'approval') return pendingApprovals;
    return historyApprovals;
  }, [canApprove, activeTab, pendingApprovals, historyApprovals, myRequests]);

  const appliedFilters = useMemo(() => ({ filterStatus }), [filterStatus]);
  const { draft, setDraft, openMobileFilters, applyMobileFilters } = useMobileFilterDraft(
    appliedFilters,
    (next) => {
      setFilterStatus(next.filterStatus);
      setPage(1);
    },
  );

  const resetFilters = useCallback(() => {
    setSearch('');
    setDebouncedSearch('');
    setFilterStatus('' as F);
    setPage(1);
  }, []);

  return {
    items,
    pagination,
    isLoading,
    errorMsg,
    page,
    setPage,
    search,
    setSearch,
    filterStatus,
    setFilterStatus,
    activeTab,
    setActiveTab,
    deleting,
    setDeleting,
    isDeleting,
    rejecting,
    setRejecting,
    isRejecting,
    loadData,
    handleReview,
    handleConfirmReject,
    handleConfirmDelete,
    pendingApprovals,
    historyApprovals,
    myRequests,
    displayedItems,
    draftFilters: draft,
    setDraftFilters: setDraft,
    openMobileFilters,
    applyMobileFilters,
    resetFilters,
  };
}

export type ApprovalListState<T extends ApprovalListItem, F extends string = '' | ApprovalStatus> = ReturnType<
  typeof useApprovalList<T, F>
>;
