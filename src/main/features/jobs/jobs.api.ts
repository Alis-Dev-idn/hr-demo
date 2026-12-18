import { http } from '../../lib/http';
import { isWsConnected, subscribeRealtimeEvent, waitForWsReady } from '../../lib/ws';
import type { AsyncJobState, PaginatedPreviewResponse } from '../../data/types/job.types';

export type { AsyncJobState, PaginatedPreviewResponse };

export async function getAsyncJobStatusApi(jobId: string): Promise<AsyncJobState> {
  const res = await http.get(`/jobs/${jobId}`);
  return (res.data as { data: AsyncJobState }).data;
}

export async function pollAsyncJobUntilDone(
  jobId: string,
  onProgress?: (state: AsyncJobState) => void,
  doneStatuses: AsyncJobState['status'][] = ['ready', 'completed']
): Promise<AsyncJobState> {
  await waitForWsReady(1500);

  return new Promise<AsyncJobState>((resolve, reject) => {
    let settled = false;
    let queuedSeconds = 0;
    let totalSeconds = 0;
    let pollTimer: number | null = null;
    let watchdogTimer: number | null = null;
    let hasReceivedProgress = false;

    const cleanup = (unsub: () => void) => {
      if (pollTimer !== null) {
        window.clearTimeout(pollTimer);
        pollTimer = null;
      }
      if (watchdogTimer !== null) {
        window.clearTimeout(watchdogTimer);
        watchdogTimer = null;
      }
      unsub();
    };

    const handleState = (state: AsyncJobState, unsub: () => void) => {
      if (settled) return;
      if (state.status !== 'queued') {
        hasReceivedProgress = true;
        queuedSeconds = 0;
      }
      onProgress?.(state);
      if (state.status === 'failed') {
        settled = true;
        cleanup(unsub);
        reject(new Error(state.error ?? state.message ?? 'Proses pemrosesan data gagal.'));
        return;
      }
      if (doneStatuses.includes(state.status)) {
        settled = true;
        cleanup(unsub);
        resolve(state);
      }
    };

    const unsub = subscribeRealtimeEvent('job:progress', (raw) => {
      const state = raw as AsyncJobState | null;
      if (state && state.jobId === jobId) {
        handleState(state, unsub);
      }
    });

    let watchdogQueuedHits = 0;
    const resetWatchdog = () => {
      if (watchdogTimer !== null) window.clearTimeout(watchdogTimer);
      watchdogTimer = window.setTimeout(async () => {
        if (settled) return;
        try {
          const state = await getAsyncJobStatusApi(jobId);
          handleState(state, unsub);
          if (settled) return;
          if (state.status === 'queued' && !hasReceivedProgress) {
            watchdogQueuedHits += 1;
            if (watchdogQueuedHits >= 15) {
              settled = true;
              cleanup(unsub);
              reject(
                new Error(
                  'Antrean tidak diproses oleh worker. Pastikan layanan worker aktif atau sudah dijalankan ulang.'
                )
              );
              return;
            }
          } else {
            watchdogQueuedHits = 0;
          }
          resetWatchdog();
        } catch {
          if (!settled) resetWatchdog();
        }
      }, 4000);
    };

    const fallbackPollTick = async () => {
      if (settled) return;
      if (isWsConnected()) {
        // Saat WS aktif, tidak perlu hit API /jobs/:id berulang; cukup andalkan WS + watchdog 30 detik
        return;
      }
      try {
        const state = await getAsyncJobStatusApi(jobId);
        handleState(state, unsub);
        if (settled) return;
        if (state.status === 'queued') {
          queuedSeconds += 1;
          if (queuedSeconds >= 60) {
            settled = true;
            cleanup(unsub);
            reject(
              new Error(
                'Antrean tidak diproses oleh worker. Pastikan layanan worker aktif atau sudah dijalankan ulang.'
              )
            );
            return;
          }
        }
      } catch {
        // retry sampai timeout total
      }

      totalSeconds += 1;
      if (totalSeconds >= 180) {
        settled = true;
        cleanup(unsub);
        reject(new Error('Waktu tunggu pemrosesan data habis (timeout).'));
        return;
      }
      pollTimer = window.setTimeout(() => void fallbackPollTick(), 1000);
    };

    resetWatchdog();
    if (!isWsConnected()) {
      void fallbackPollTick();
    }
  });
}

export async function queryImportPreviewApi<T>(
  jobId: string,
  params: { page?: number; limit?: number; search?: string; filter?: string }
): Promise<PaginatedPreviewResponse<T>> {
  const clean: Record<string, string | number> = {
    page: params.page ?? 1,
    limit: params.limit ?? 30,
  };
  if (params.search?.trim()) clean.search = params.search.trim();
  if (params.filter?.trim()) clean.filter = params.filter.trim();
  const res = await http.get(`/jobs/${jobId}/preview`, { params: clean });
  return (res.data as { data: PaginatedPreviewResponse<T> }).data;
}

export async function downloadExcelEndpointApi(
  endpoint: string,
  fallbackFileName: string,
  params?: Record<string, string | number>,
): Promise<void> {
  const res = await http.get(endpoint, { params, responseType: 'blob' });
  const disposition = String(res.headers['content-disposition'] ?? '');
  const match = disposition.match(/filename="?([^";]+)"?/i);
  const fileName = match?.[1] || fallbackFileName;
  const blob = new Blob([res.data as BlobPart], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function downloadJobFileApi(jobId: string, fallbackFileName: string): Promise<void> {
  return downloadExcelEndpointApi(`/jobs/${jobId}/download`, fallbackFileName);
}
