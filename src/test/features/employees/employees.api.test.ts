import { describe, expect, it, vi } from 'vitest';
import { http } from '../../../main/lib/http';
import {
  applyEmployeeImportApi,
  createContractApi,
  createDocumentApi,
  createEmployeeApi,
  createOnboardingApi,
  deleteContractApi,
  deleteDocumentApi,
  deleteEmployeeApi,
  deleteOnboardingApi,
  exportEmployeeAccountsApi,
  exportEmployeesExcelApi,
  getEmployeeByIdApi,
  getEmployeePerformanceApi,
  getMyEmployeeProfileApi,
  getOrgChartApi,
  listContractsApi,
  listDocumentsApi,
  listEmployeesApi,
  listOnboardingApi,
  previewEmployeeImportApi,
  signContractApi,
  updateEmployeeApi,
  updateMyEmployeeProfileApi,
  updateOnboardingApi,
  uploadEmployeeFileApi,
  validateEmployeeUploadFile,
} from '../../../main/features/employees/employees.api';

const sampleEmp = {
  id: 'e1',
  employeeNumber: 'EMP-001',
  fullName: 'Alice',
  joinDate: '2025-01-01',
  employmentStatus: 'permanent' as const,
};

describe('features/employees/employees.api', () => {
  it('validates upload file size and mime type', () => {
    const emptyFile = new File([], 'empty.pdf', { type: 'application/pdf' });
    expect(validateEmployeeUploadFile(emptyFile)).toContain('kosong');

    const badType = new File(['hello'], 'test.txt', { type: 'text/plain' });
    expect(validateEmployeeUploadFile(badType)).toContain('Format file');

    const valid = new File(['pdf'], 'doc.pdf', { type: 'application/pdf' });
    expect(validateEmployeeUploadFile(valid)).toBeNull();
  });

  it('calls employee, contract, document, onboarding, import, and export endpoints', async () => {
    const getSpy = vi.spyOn(http, 'get').mockResolvedValue({ data: { success: true, data: sampleEmp } });
    const postSpy = vi.spyOn(http, 'post').mockResolvedValue({ data: { success: true, data: sampleEmp } });
    const putSpy = vi.spyOn(http, 'put').mockResolvedValue({ data: { success: true, data: sampleEmp } });
    const patchSpy = vi.spyOn(http, 'patch').mockResolvedValue({ data: { success: true, data: sampleEmp } });
    const delSpy = vi.spyOn(http, 'delete').mockResolvedValue({ data: {} });

    postSpy.mockResolvedValueOnce({
      data: { success: true, data: { fileId: 'f1', fileName: 'doc.pdf', mimeType: 'application/pdf', size: 3 } },
    });
    const uploaded = await uploadEmployeeFileApi(new File(['pdf'], 'doc.pdf', { type: 'application/pdf' }));
    expect(uploaded.fileId).toBe('f1');

    getSpy.mockResolvedValueOnce({
      data: { success: true, data: { items: [sampleEmp], pagination: { page: 1, limit: 10, total: 1, totalPages: 1 } } },
    });
    expect((await listEmployeesApi({ page: 1, includeAttendanceSummary: true })).items).toHaveLength(1);

    getSpy.mockResolvedValueOnce({ data: { success: true, data: [sampleEmp] } });
    expect(await getOrgChartApi()).toHaveLength(1);

    getSpy.mockResolvedValueOnce({ data: { success: true, data: sampleEmp } });
    expect((await getEmployeeByIdApi('e1')).fullName).toBe('Alice');

    getSpy.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          employee: sampleEmp,
          hasUserAccount: true,
          summary: {
            totalLogs: 0,
            present: 0,
            late: 0,
            excused: 0,
            sick: 0,
            leave: 0,
            absent: 0,
            totalWorkMinutes: 0,
            totalLateMinutes: 0,
            presentRate: 0,
          },
          logs: [],
          leaveRequests: [],
          overtimeRequests: [],
        },
      },
    });
    await getEmployeePerformanceApi('e1', { startDate: '2026-01-01' });

    getSpy.mockResolvedValueOnce({ data: { success: true, data: null } });
    expect(await getMyEmployeeProfileApi()).toBeNull();

    patchSpy.mockResolvedValueOnce({ data: { success: true, data: sampleEmp } });
    await updateMyEmployeeProfileApi({ email: 'a@b.com' });

    postSpy.mockResolvedValueOnce({ data: { success: true, data: sampleEmp } });
    await createEmployeeApi({ fullName: 'Alice', joinDate: '2025-01-01', employmentStatus: 'permanent' });

    putSpy.mockResolvedValueOnce({ data: { success: true, data: sampleEmp } });
    await updateEmployeeApi('e1', { fullName: 'Alice B' });

    postSpy.mockResolvedValueOnce({ data: { data: { jobId: 'j1', status: 'queued' } } });
    await previewEmployeeImportApi(new File(['x'], 'emp.xlsx'));

    postSpy.mockResolvedValueOnce({ data: { data: { jobId: 'j2', status: 'queued' } } });
    await applyEmployeeImportApi({ rows: [] });

    postSpy.mockResolvedValueOnce({ data: { data: { jobId: 'j3', status: 'queued' } } });
    await exportEmployeeAccountsApi([{ employeeNumber: '1', fullName: 'A', username: 'a', email: null, password: 'p', roleName: 'Staff' }]);

    delSpy.mockResolvedValueOnce({ data: {} });
    await deleteEmployeeApi('e1');

    const contract = {
      id: 'c1',
      employeeId: 'e1',
      employee: { id: 'e1', employeeNumber: 'EMP-001', fullName: 'Alice' },
      contractNumber: 'CTR-1',
      type: 'new_contract' as const,
      title: 'PKWT',
      startDate: '2025-01-01',
      status: 'draft' as const,
    };
    getSpy.mockResolvedValueOnce({ data: { success: true, data: [contract] } });
    await listContractsApi();
    postSpy.mockResolvedValueOnce({ data: { success: true, data: contract } });
    await createContractApi({ employeeId: 'e1', type: 'new_contract', title: 'PKWT', startDate: '2025-01-01' });
    postSpy.mockResolvedValueOnce({ data: { success: true, data: contract } });
    await signContractApi('c1');
    delSpy.mockResolvedValueOnce({ data: {} });
    await deleteContractApi('c1');

    const doc = {
      id: 'd1',
      employeeId: 'e1',
      employee: { id: 'e1', employeeNumber: 'EMP-001', fullName: 'Alice' },
      title: 'KTP',
      category: 'id_card' as const,
      fileUrl: '/f',
    };
    getSpy.mockResolvedValueOnce({ data: { success: true, data: [doc] } });
    await listDocumentsApi();
    postSpy.mockResolvedValueOnce({ data: { success: true, data: doc } });
    await createDocumentApi({ employeeId: 'e1', title: 'KTP', category: 'id_card', fileUrl: '/f' });
    delSpy.mockResolvedValueOnce({ data: {} });
    await deleteDocumentApi('d1');

    const ob = {
      id: 'o1',
      employeeId: 'e1',
      employee: { id: 'e1', employeeNumber: 'EMP-001', fullName: 'Alice' },
      processType: 'onboarding' as const,
      status: 'todo' as const,
      targetDate: '2026-01-31',
      items: [],
    };
    getSpy.mockResolvedValueOnce({ data: { success: true, data: [ob] } });
    await listOnboardingApi();
    postSpy.mockResolvedValueOnce({ data: { success: true, data: ob } });
    await createOnboardingApi({ employeeId: 'e1', title: 'Laptop' });
    patchSpy.mockResolvedValueOnce({ data: { success: true, data: ob } });
    await updateOnboardingApi('o1', { status: 'done' });
    delSpy.mockResolvedValueOnce({ data: {} });
    await deleteOnboardingApi('o1');

    postSpy.mockResolvedValueOnce({ data: { data: { jobId: 'j4', status: 'queued' } } });
    await exportEmployeesExcelApi({ search: 'alice' });
  });
});
