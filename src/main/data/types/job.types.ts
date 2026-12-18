export interface AsyncJobState {
  jobId: string;
  type: string;
  status: 'queued' | 'processing' | 'ready' | 'completed' | 'failed';
  progress: number;
  message: string;
  result?: Record<string, unknown>;
  error?: string;
}

export interface PaginatedPreviewResponse<T> {
  meta: Record<string, unknown> | null;
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}
