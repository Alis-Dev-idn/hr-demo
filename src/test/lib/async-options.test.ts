import { describe, expect, it, vi } from 'vitest';
import * as employeesApi from '../../main/features/employees/employees.api';
import * as usersApi from '../../main/features/users/users.api';
import {
  loadEmployeeSelectOptions,
  loadEmployeeUserSelectOptions,
  loadUserSelectOptions,
} from '../../main/lib/async-options';

describe('lib/async-options', () => {
  it('loads user select options', async () => {
    vi.spyOn(usersApi, 'listUsersApi').mockResolvedValue({
      items: [
        { idUser: 'u1', username: 'alice', email: 'alice@example.com' } as never,
        { idUser: 'u2', username: 'bob', email: null } as never,
      ],
      pagination: { page: 1, limit: 10, total: 15, totalPages: 2 },
    });

    const res = await loadUserSelectOptions({ search: 'a', page: 1, limit: 10 }, { unlinkedOnly: true });
    expect(res.hasMore).toBe(true);
    expect(res.options).toEqual([
      { value: 'u1', label: '@alice (alice@example.com)' },
      { value: 'u2', label: '@bob' },
    ]);
  });

  it('loads employee user select options filtering out unlinked employees', async () => {
    vi.spyOn(employeesApi, 'listEmployeesApi').mockResolvedValue({
      items: [
        { id: 'e1', idUser: 'u1', fullName: 'Alice' } as never,
        { id: 'e2', idUser: null, fullName: 'Bob' } as never,
      ],
      pagination: { page: 1, limit: 10, total: 2, totalPages: 1 },
    });

    const res = await loadEmployeeUserSelectOptions({ search: '', page: 1, limit: 10 });
    expect(res.hasMore).toBe(false);
    expect(res.options).toEqual([{ value: 'u1', label: 'Alice' }]);
  });

  it('returns empty immediately when onlyIds is empty and filters employees otherwise', async () => {
    const emptyRes = await loadEmployeeSelectOptions(
      { search: '', page: 1, limit: 10 },
      { onlyIds: new Set() },
    );
    expect(emptyRes).toEqual({ options: [], hasMore: false });

    vi.spyOn(employeesApi, 'listEmployeesApi').mockResolvedValue({
      items: [
        { id: 'e1', employeeNumber: 'EMP-1', fullName: 'Alice', position: { name: 'HR' } } as never,
        { id: 'e2', employeeNumber: 'EMP-2', fullName: 'Bob', position: null } as never,
        { id: 'e3', employeeNumber: 'EMP-3', fullName: 'Charlie', position: null } as never,
      ],
      pagination: { page: 1, limit: 10, total: 3, totalPages: 1 },
    });

    const filtered = await loadEmployeeSelectOptions(
      { search: '', page: 1, limit: 10 },
      { excludeId: 'e2', excludeIds: new Set(['e3']) },
    );
    expect(filtered.options).toEqual([{ value: 'e1', label: 'Alice (EMP-1) · HR' }]);

    const nameOnly = await loadEmployeeSelectOptions(
      { search: '', page: 1, limit: 10 },
      { onlyIds: new Set(['e2']), nameOnly: true },
    );
    expect(nameOnly.options).toEqual([{ value: 'e2', label: 'Bob' }]);
  });
});
