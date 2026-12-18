import type { RolePermissionPayloadItem } from './role.types';

export interface ListUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: 'true' | 'false';
  idRole?: string;
  createdBy?: string;
  topLevel?: boolean;
  unlinkedOnly?: boolean;
}

export interface CreateUserPayload {
  username: string;
  password: string;
  email?: string;
  sendRandomPasswordEmail?: boolean;
  idRole: string;
  userQuota?: number | null;
  employeeQuota?: number | null;
  customPermissions?: RolePermissionPayloadItem[];
}

export interface UpdateUserPayload {
  username?: string;
  email?: string;
  password?: string;
  idRole?: string;
  isActive?: boolean;
  userQuota?: number | null;
  employeeQuota?: number | null;
  customPermissions?: RolePermissionPayloadItem[];
}

export interface UpdateMePayload {
  username?: string;
  email?: string;
  currentPassword?: string;
  newPassword?: string;
}

export interface UserThemePreferencesDto {
  appName?: string | null;
  logoUrl?: string | null;
  primaryColor: string;
  primaryHoverColor: string;
  secondaryColor: string;
  tertiaryColor: string;
  surfaceColor: string;
}
