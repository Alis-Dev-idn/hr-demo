import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as jobsApi from '../../../main/features/jobs/jobs.api';
import * as settingsApi from '../../../main/features/settings/settings.api';
import { renderWithProviders } from '../../test-utils';
import { EmployeeExcelImportModal } from '../../../main/features/employees/EmployeeExcelImportModal';
import * as employeesApi from '../../../main/features/employees/employees.api';

describe('features/employees/EmployeeExcelImportModal', () => {
  it('uploads file, polls preview, and renders preview rows', async () => {
    vi.spyOn(settingsApi, 'listDepartmentsApi').mockResolvedValue([]);
    vi.spyOn(settingsApi, 'listPositionsApi').mockResolvedValue([]);
    vi.spyOn(employeesApi, 'previewEmployeeImportApi').mockResolvedValue({ jobId: 'j1', status: 'queued' });
    vi.spyOn(jobsApi, 'pollAsyncJobUntilDone').mockResolvedValue({
      jobId: 'j1',
      type: 'employee_import_preview',
      status: 'ready',
      progress: 100,
      message: 'Siap',
    });
    vi.spyOn(jobsApi, 'queryImportPreviewApi').mockResolvedValue({
      meta: { sheetName: 'Sheet1', totalRows: 1, missingMasters: { departments: [], positions: [], locations: [] } },
      items: [
        {
          rowNumber: 2,
          employeeNumber: 'EMP-1',
          fullName: 'Alice',
          departmentName: 'HR',
          departmentIsNew: false,
          positionName: 'Staff',
          positionIsNew: false,
          locationName: 'HQ',
          locationIsNew: false,
          joinDate: '2025-01-01',
          employmentStatus: 'permanent',
          warnings: [],
        },
      ],
      pagination: { page: 1, limit: 30, total: 1, hasMore: false },
    });

    const { container } = renderWithProviders(
      <EmployeeExcelImportModal
        isOpen={true}
        mode="page"
        roles={[{ id: 'r1', name: 'Staff', permission: [] }]}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />,
    );

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).toBeTruthy();
    fireEvent.change(fileInput, {
      target: { files: [new File(['xlsx'], 'employees.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })] },
    });
    const previewBtn = screen.getByRole('button', { name: /pratinjau|preview|muat/i });
    fireEvent.click(previewBtn);

    await waitFor(() => expect(screen.getByText('Alice')).toBeInTheDocument());
  });
});
