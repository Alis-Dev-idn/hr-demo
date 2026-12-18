import { http } from '../../lib/http';
import {
  deleteOkResponseSchema,
  listPermissionsResponseSchema,
  listRolesResponseSchema,
  permissionMutationResponseSchema,
  roleMutationResponseSchema,
  type CreatePermissionPayload,
  type CreateRolePayload,
  type PermissionDto,
  type RoleDto,
  type UpdatePermissionPayload,
  type UpdateRolePayload,
} from './roles.schema';

export async function listRolesApi(): Promise<RoleDto[]> {
  const response = await http.get('/role');
  return listRolesResponseSchema.parse(response.data).data;
}

export async function createRoleApi(payload: CreateRolePayload): Promise<RoleDto> {
  const response = await http.post('/role', {
    name: payload.name.trim(),
    permission: payload.permission,
    ...(payload.isTemplate !== undefined ? { isTemplate: payload.isTemplate } : {}),
    ...(payload.isAdmin !== undefined ? { isAdmin: payload.isAdmin } : {}),
  });
  return roleMutationResponseSchema.parse(response.data).data;
}

export async function updateRoleApi(id: string, payload: UpdateRolePayload): Promise<RoleDto> {
  const response = await http.patch(`/role/${id}`, payload);
  return roleMutationResponseSchema.parse(response.data).data;
}

export async function reorderRolesApi(roleIds: string[]): Promise<RoleDto[]> {
  const response = await http.patch('/role/reorder', { roleIds });
  return listRolesResponseSchema.parse(response.data).data;
}

export async function deleteRoleApi(id: string): Promise<void> {
  const response = await http.delete(`/role/${id}`);
  deleteOkResponseSchema.parse(response.data);
}

export async function listPermissionsApi(): Promise<PermissionDto[]> {
  const response = await http.get('/role/permission');
  return listPermissionsResponseSchema.parse(response.data).data;
}

export async function createPermissionApi(
  payload: CreatePermissionPayload,
): Promise<PermissionDto> {
  const response = await http.post('/role/permission', {
    ...payload,
    name: payload.name.trim(),
  });
  return permissionMutationResponseSchema.parse(response.data).data;
}

export async function updatePermissionApi(
  id: string,
  payload: UpdatePermissionPayload,
): Promise<PermissionDto> {
  const response = await http.patch(`/role/permission/${id}`, {
    ...payload,
    ...(payload.name !== undefined ? { name: payload.name.trim() } : {}),
  });
  return permissionMutationResponseSchema.parse(response.data).data;
}

export async function deletePermissionApi(id: string): Promise<void> {
  const response = await http.delete(`/role/permission/${id}`);
  deleteOkResponseSchema.parse(response.data);
}
