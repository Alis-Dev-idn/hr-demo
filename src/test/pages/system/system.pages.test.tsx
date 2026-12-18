import { cleanup, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as auditLogsApi from '../../../main/features/audit-logs/auditLogs.api';
import * as dataDumpApi from '../../../main/features/data-dump/dataDump.api';
import { mockSuperAdminAuth, renderWithProviders } from '../../test-utils';
import { AuditLogsPage } from '../../../main/pages/system/AuditLogsPage';
import { DataDumpPage } from '../../../main/pages/system/DataDumpPage';

describe('pages/system', () => {
  it('renders AuditLogsPage and DataDumpPage', () => {
    mockSuperAdminAuth();
    vi.spyOn(auditLogsApi, 'listAuditLogsApi').mockResolvedValue({
      items: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
    vi.spyOn(auditLogsApi, 'listDailyAuditLogsApi').mockResolvedValue({
      items: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
    vi.spyOn(dataDumpApi, 'listDataDumpTargetsApi').mockResolvedValue({
      allowAllDump: true,
      targets: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });
    vi.spyOn(dataDumpApi, 'listDataDumpHistoryApi').mockResolvedValue([]);
    vi.spyOn(dataDumpApi, 'getDataDumpScheduleApi').mockResolvedValue({
      enabled: false,
      targetUserId: '',
      format: 'zip',
      intervalDays: 7,
      runTime: '02:00',
      lastRunAt: null,
      nextRunAt: null,
      updatedAt: null,
    });

    renderWithProviders(<AuditLogsPage />);
    cleanup();
    renderWithProviders(<DataDumpPage />);
    expect(screen.getAllByText(/backup|dump|data/i).length).toBeGreaterThan(0);
  });
});
