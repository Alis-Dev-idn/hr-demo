import { useCallback, useEffect, useRef, useState } from 'react';
import { queryImportPreviewApi } from '../features/jobs/jobs.api';
import { extractApiErrorMessage } from './error';

interface UseImportPreviewOptions<TMeta> {
  step: string;
  jobId: string | null;
  filter: string;
  unexpectedError: string;
  networkError: string;
  onMeta?: (meta: TMeta) => void;
  onError: (msg: string) => void;
}

export function useImportPreviewPagination<TRow extends { rowNumber: number }, TMeta>({
  step,
  jobId,
  filter,
  unexpectedError,
  networkError,
  onMeta,
  onError,
}: UseImportPreviewOptions<TMeta>) {
  const [rows, setRows] = useState<TRow[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalFiltered, setTotalFiltered] = useState(0);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const isFetchingRef = useRef(false);
  const onMetaRef = useRef(onMeta);
  onMetaRef.current = onMeta;
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const fetchPreviewPage = useCallback(
    async (targetJobId: string, pageNum: number, searchVal: string, filterVal: string, append: boolean) => {
      if (append && isFetchingRef.current) return;
      isFetchingRef.current = true;
      setIsFetchingMore(true);
      try {
        const res = await queryImportPreviewApi<TRow>(targetJobId, {
          page: pageNum,
          limit: 30,
          search: searchVal,
          filter: filterVal,
        });
        if (res.meta && onMetaRef.current) {
          onMetaRef.current(res.meta as unknown as TMeta);
        }
        setRows((prev) => {
          if (!append) return res.items;
          const seen = new Set(prev.map((r) => r.rowNumber));
          return [...prev, ...res.items.filter((r) => !seen.has(r.rowNumber))];
        });
        setHasMore(res.pagination.hasMore);
        setTotalFiltered(res.pagination.total);
        setPage(pageNum);
      } catch (err) {
        onErrorRef.current(extractApiErrorMessage(err, unexpectedError, networkError));
      } finally {
        isFetchingRef.current = false;
        setIsFetchingMore(false);
      }
    },
    [networkError, unexpectedError],
  );

  useEffect(() => {
    if (step !== 'preview' || !jobId) return;
    void fetchPreviewPage(jobId, 1, debouncedSearch, filter, false);
  }, [step, jobId, debouncedSearch, filter, fetchPreviewPage]);

  useEffect(() => {
    if (step !== 'preview' || !jobId || !hasMore || isFetchingMore) return;
    const el = sentinelRef.current;
    const root = scrollContainerRef.current;
    if (!el || !root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasMore && !isFetchingMore) {
          void fetchPreviewPage(jobId, page + 1, debouncedSearch, filter, true);
        }
      },
      { root, rootMargin: '120px', threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [step, jobId, hasMore, isFetchingMore, page, debouncedSearch, filter, fetchPreviewPage]);

  const handleTableScroll = useCallback(() => {
    if (step !== 'preview' || !jobId || !hasMore || isFetchingMore || isFetchingRef.current) return;
    const root = scrollContainerRef.current;
    if (!root) return;
    if (root.scrollTop + root.clientHeight >= root.scrollHeight - 120) {
      void fetchPreviewPage(jobId, page + 1, debouncedSearch, filter, true);
    }
  }, [step, jobId, hasMore, isFetchingMore, page, debouncedSearch, filter, fetchPreviewPage]);

  const resetPreviewState = useCallback(() => {
    setRows([]);
    setPage(1);
    setHasMore(false);
    setTotalFiltered(0);
    setSearch('');
    setDebouncedSearch('');
  }, []);

  return {
    rows,
    setRows,
    hasMore,
    totalFiltered,
    isFetchingMore,
    search,
    setSearch,
    scrollContainerRef,
    sentinelRef,
    handleTableScroll,
    resetPreviewState,
  };
}
