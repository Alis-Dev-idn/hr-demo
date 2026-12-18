import type { PermissionActionCode } from '../permissions.data';

export interface RolePermissionPayloadItem {
  permissionId?: string;
  code?: number;
  name?: string;
  actions: PermissionActionCode[];
}

export interface CreateRolePayload {
  name: string;
  permission: RolePermissionPayloadItem[];
  isTemplate?: boolean;
  isAdmin?: boolean;
}

export interface UpdateRolePayload {
  name?: string;
  permission?: RolePermissionPayloadItem[];
  isTemplate?: boolean;
  isAdmin?: boolean;
}

export interface CreatePermissionPayload {
  name: string;
  code: number;
  type: 'menu' | 'submenu';
  parentCode?: number;
  actions: PermissionActionCode[];
}

export interface UpdatePermissionPayload {
  name?: string;
  type?: 'menu' | 'submenu';
  parentCode?: number | null;
  actions?: PermissionActionCode[];
}
