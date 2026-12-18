import { describe, expect, it, vi } from 'vitest';
import { PermissionActionCode } from '../../../main/data';
import { http } from '../../../main/lib/http';
import {
  createPermissionApi,
  createRoleApi,
  deletePermissionApi,
  deleteRoleApi,
  listPermissionsApi,
  listRolesApi,
  reorderRolesApi,
  updatePermissionApi,
  updateRoleApi,
} from '../../../main/features/roles/roles.api';

const roleItem = { id: 'r1', name: 'Admin', permission: [] };
const permItem = { id: 'p1', name: 'Pegawai', code: 101, type: 'submenu' as const, actions: [PermissionActionCode.READ] };

describe('features/roles/roles.api', () => {
  it('calls role and permission CRUD endpoints', async () => {
    const getSpy = vi.spyOn(http, 'get');
    getSpy.mockResolvedValueOnce({ data: { success: true, data: [roleItem] } });
    expect(await listRolesApi()).toHaveLength(1);

    const postSpy = vi.spyOn(http, 'post');
    postSpy.mockResolvedValueOnce({ data: { success: true, data: roleItem } });
    expect((await createRoleApi({ name: 'Admin', permission: [] })).id).toBe('r1');

    const putSpy = vi.spyOn(http, 'put');
    const patchSpy = vi.spyOn(http, 'patch');
    patchSpy.mockResolvedValueOnce({ data: { success: true, data: roleItem } });
    await updateRoleApi('r1', { name: 'Super' });

    patchSpy.mockResolvedValueOnce({ data: { success: true, data: [roleItem] } });
    await reorderRolesApi(['r1']);

    const delSpy = vi.spyOn(http, 'delete');
    delSpy.mockResolvedValueOnce({ data: { success: true, data: { ok: true, id: 'r1', message: 'ok' } } });
    await deleteRoleApi('r1');

    getSpy.mockResolvedValueOnce({ data: { success: true, data: [permItem] } });
    expect(await listPermissionsApi()).toHaveLength(1);

    postSpy.mockResolvedValueOnce({ data: { success: true, data: permItem } });
    await createPermissionApi({ name: 'Pegawai', code: 101, type: 'submenu', actions: [PermissionActionCode.READ] });

    patchSpy.mockResolvedValueOnce({ data: { success: true, data: permItem } });
    await updatePermissionApi('p1', { name: 'Pegawai 2' });

    delSpy.mockResolvedValueOnce({ data: { success: true, data: { ok: true, id: 'p1', message: 'ok' } } });
    await deletePermissionApi('p1');
  });
});
