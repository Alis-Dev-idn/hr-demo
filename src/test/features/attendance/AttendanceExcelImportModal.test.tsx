import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as jobsApi from '../../../main/features/jobs/jobs.api';
import { renderWithProviders } from '../../test-utils';
import * as attendanceApi from '../../../main/features/attendance/attendance.api';
import { AttendanceExcelImportModal } from '../../../main/features/attendance/AttendanceExcelImportModal';

describe('features/attendance/AttendanceExcelImportModal', () => {
  it('uploads file, polls preview, and renders attendance preview rows', async () => {
    vi.spyOn(attendanceApi, 'previewAttendanceImportApi').mockResolvedValue({ jobId: 'j1', status: 'queued' });
    vi.spyOn(jobsApi, 'pollAsyncJobUntilDone').mockResolvedValue({
      jobId: 'j1',
      type: 'attendance_import_preview',
      status: 'ready',
      progress: 100,
      message: 'Siap',
    });
    vi.spyOn(jobsApi, 'queryImportPreviewApi').mockResolvedValue({
      meta: {
        sheetName: 'Absensi',
        periodLabel: 'Jan 2026',
        detectedYear: 2026,
        totalEmployees: 1,
        totalEntries: 20,
        unmatchedCount: 0,
        noUserAccountCount: 0,
      },
      items: [
        {
          rowNumber: 1,
          excelName: 'Alice',
          matchedEmployeeId: 'e1',
          matchedEmployeeName: 'Alice',
          matchedEmployeeNumber: 'EMP-1',
          hasUserAccount: true,
          matchStatus: 'matched',
          entries: [],
          summary: { total: 20, present: 20, tl: 0, sick: 0, excused: 0, leave: 0, absent: 0 },
        },
      ],
      pagination: { page: 1, limit: 30, total: 1, hasMore: false },
    });

    const { container } = renderWithProviders(
      <AttendanceExcelImportModal isOpen={true} mode="page" onClose={vi.fn()} onSuccess={vi.fn()} />,
    );

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(fileInput, {
      target: { files: [new File(['xlsx'], 'att.xlsx')] },
    });
    const previewBtn = screen.getByRole('button', { name: /pratinjau|preview|muat/i });
    fireEvent.click(previewBtn);

    await waitFor(() => expect(screen.getAllByText('Alice').length).toBeGreaterThan(0));
  });
});
