import { describe, expect, it, vi } from 'vitest';
import { http } from '../../../main/lib/http';
import {
  downloadJobFileApi,
  getAsyncJobStatusApi,
  pollAsyncJobUntilDone,
  queryImportPreviewApi,
} from '../../../main/features/jobs/jobs.api';

describe('features/jobs/jobs.api', () => {
  it('fetches job status and polls until ready/failed', async () => {
    const getSpy = vi.spyOn(http, 'get');
    getSpy.mockResolvedValueOnce({
      data: { data: { jobId: 'j1', type: 'import', status: 'ready', progress: 100, message: 'ok' } },
    });
    const status = await getAsyncJobStatusApi('j1');
    expect(status.status).toBe('ready');

    getSpy.mockResolvedValueOnce({
      data: { data: { jobId: 'j2', type: 'import', status: 'completed', progress: 100, message: 'done' } },
    });
    const onProgress = vi.fn();
    const done = await pollAsyncJobUntilDone('j2', onProgress);
    expect(done.status).toBe('completed');
    expect(onProgress).toHaveBeenCalled();

    getSpy.mockResolvedValueOnce({
      data: { data: { jobId: 'j3', type: 'import', status: 'failed', progress: 50, message: 'err', error: 'Boom' } },
    });
    await expect(pollAsyncJobUntilDone('j3')).rejects.toThrow('Boom');
  });

  it('queries import preview and downloads job file', async () => {
    vi.spyOn(http, 'get').mockResolvedValueOnce({
      data: { data: { meta: null, items: [], pagination: { page: 1, limit: 30, total: 0, hasMore: false } } },
    });
    const preview = await queryImportPreviewApi('j1', { search: 'alice', filter: 'matched' });
    expect(preview.items).toEqual([]);

    vi.spyOn(http, 'get').mockResolvedValueOnce({
      data: new Uint8Array([1, 2, 3]),
      headers: { 'content-disposition': 'attachment; filename="export.xlsx"' },
    });
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn().mockReturnValue('blob:mock');
    URL.revokeObjectURL = vi.fn();
    await downloadJobFileApi('j1', 'fallback.xlsx');
    expect(URL.createObjectURL).toHaveBeenCalled();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock');
    URL.createObjectURL = origCreate;
    URL.revokeObjectURL = origRevoke;
  });
});
