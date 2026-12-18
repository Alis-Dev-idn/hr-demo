import { describe, expect, it, vi } from 'vitest';
import { http } from '../../../main/lib/http';
import {
  deleteDataDumpHistoryApi,
  exportDataDumpApi,
  getDataDumpScheduleApi,
  listDataDumpHistoryApi,
  listDataDumpTargetsApi,
  previewDataDumpApi,
  upsertDataDumpScheduleApi,
} from '../../../main/features/data-dump/dataDump.api';

describe('features/data-dump/dataDump.api', () => {
  it('calls data dump targets, preview, export, history, and schedule endpoints', async () => {
    const getSpy = vi.spyOn(http, 'get');
    getSpy.mockResolvedValueOnce({
      data: {
        success: true,
        data: { allowAllDump: true, targets: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 1 } },
      },
    });
    await listDataDumpTargetsApi({ search: 'alice' });

    getSpy.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          target: { id: 'u1', username: 'alice', email: null },
          counts: { users: 1 },
          totalRecords: 1,
        },
      },
    });
    await previewDataDumpApi('u1');

    vi.spyOn(http, 'post').mockResolvedValueOnce({ data: { data: { jobId: 'j1', status: 'queued', format: 'zip' } } });
    await exportDataDumpApi('u1', 'zip');

    getSpy.mockResolvedValueOnce({ data: { success: true, data: { items: [] } } });
    await listDataDumpHistoryApi();

    vi.spyOn(http, 'delete').mockResolvedValueOnce({ data: {} });
    await deleteDataDumpHistoryApi('h1');

    const schedule = {
      enabled: false,
      targetUserId: 'u1',
      format: 'zip' as const,
      intervalDays: 7,
      runTime: '02:00',
      lastRunAt: null,
      nextRunAt: null,
      updatedAt: null,
    };
    getSpy.mockResolvedValueOnce({ data: { success: true, data: { schedule } } });
    await getDataDumpScheduleApi();

    vi.spyOn(http, 'put').mockResolvedValueOnce({ data: { success: true, data: { schedule } } });
    await upsertDataDumpScheduleApi({ enabled: true, targetUserId: 'u1', intervalDays: 7, format: 'excel', runTime: '02:00' });
    expect(getSpy).toHaveBeenCalled();
  });
});
