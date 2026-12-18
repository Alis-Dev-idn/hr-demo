import { describe, expect, it, vi } from 'vitest';
import { http } from '../../../main/lib/http';
import { listAuditLogsApi, listDailyAuditLogsApi } from '../../../main/features/audit-logs/auditLogs.api';

describe('features/audit-logs/auditLogs.api', () => {
  it('lists audit logs and daily audit logs with clean params', async () => {
    const getSpy = vi.spyOn(http, 'get');
    getSpy.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          items: [],
          pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
        },
      },
    });
    const res = await listAuditLogsApi({ page: 1, search: 'login', action: 'CREATE' });
    expect(res.items).toEqual([]);

    getSpy.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          items: [],
          pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
        },
      },
    });
    const daily = await listDailyAuditLogsApi({ page: 1, scope: 'admin', startDate: '2026-01-01' });
    expect(daily.items).toEqual([]);
  });
});
