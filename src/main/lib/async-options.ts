import type { AsyncSelectLoaderResult } from '../components/atoms/AsyncSelect';
import { listEmployeesApi } from '../features/employees/employees.api';
import type { EmploymentStatus } from '../features/employees/employees.schema';
import { listUsersApi } from '../features/users/users.api';

export async function loadUserSelectOptions(
  params: { search: string; page: number; limit: number },
  extra?: { unlinkedOnly?: boolean },
): Promise<AsyncSelectLoaderResult> {
  const res = await listUsersApi({
    page: params.page,
    limit: params.limit,
    search: params.search || undefined,
    unlinkedOnly: extra?.unlinkedOnly,
  });
  return {
    options: res.items.map((u) => ({
      value: u.idUser,
      label: u.email ? `@${u.username} (${u.email})` : `@${u.username}`,
    })),
    hasMore: res.pagination.page < res.pagination.totalPages,
  };
}

export async function loadEmployeeUserSelectOptions(params: {
  search: string;
  page: number;
  limit: number;
}): Promise<AsyncSelectLoaderResult> {
  const res = await listEmployeesApi({
    page: params.page,
    limit: params.limit,
    search: params.search || undefined,
  });
  return {
    options: res.items
      .filter((e) => Boolean(e.idUser))
      .map((e) => ({
        value: e.idUser as string,
        label: e.fullName,
      })),
    hasMore: res.pagination.page < res.pagination.totalPages,
  };
}

export async function loadEmployeeSelectOptions(
  params: { search: string; page: number; limit: number },
  extra?: {
    excludeId?: string;
    employmentStatus?: EmploymentStatus;
    departmentId?: string;
    positionId?: string;
    excludeIds?: Set<string>;
    onlyIds?: Set<string>;
    nameOnly?: boolean;
  },
): Promise<AsyncSelectLoaderResult> {
  if (extra?.onlyIds && extra.onlyIds.size === 0) {
    return { options: [], hasMore: false };
  }
  const res = await listEmployeesApi({
    page: params.page,
    limit: params.limit,
    search: params.search || undefined,
    employmentStatus: extra?.employmentStatus,
    departmentId: extra?.departmentId || undefined,
    positionId: extra?.positionId || undefined,
  });
  const filtered = res.items.filter((e) => {
    if (extra?.excludeId && e.id === extra.excludeId) return false;
    if (extra?.excludeIds?.has(e.id)) return false;
    if (extra?.onlyIds && !extra.onlyIds.has(e.id)) return false;
    return true;
  });
  return {
    options: filtered.map((e) => ({
      value: e.id,
      label: extra?.nameOnly
        ? e.fullName
        : `${e.fullName} (${e.employeeNumber})${e.position?.name ? ` · ${e.position.name}` : ''}`,
    })),
    hasMore: res.pagination.page < res.pagination.totalPages,
  };
}
