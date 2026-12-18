import { z } from 'zod';
import { http } from '../../lib/http';
import {
  deactivateUserResponseSchema,
  listUsersResponseSchema,
  userMutationResponseSchema,
  type CreateUserPayload,
  type ListUsersParams,
  type PaginationMeta,
  type UpdateMePayload,
  type UpdateUserPayload,
  type UserDto,
} from './users.schema';

export async function listUsersApi(params: ListUsersParams): Promise<{
  items: UserDto[];
  pagination: PaginationMeta;
}> {
  const cleanParams: Record<string, string | number> = {
    page: params.page ?? 1,
    limit: params.limit ?? 5,
  };
  if (params.search && params.search.trim().length > 0) {
    cleanParams.search = params.search.trim();
  }
  if (params.isActive) {
    cleanParams.isActive = params.isActive;
  }
  if (params.idRole) {
    cleanParams.idRole = params.idRole;
  }
  if (params.createdBy) {
    cleanParams.createdBy = params.createdBy;
  }
  if (params.topLevel !== undefined) {
    cleanParams.topLevel = String(params.topLevel);
  }
  if (params.unlinkedOnly !== undefined) {
    cleanParams.unlinkedOnly = String(params.unlinkedOnly);
  }

  const response = await http.get('/users', { params: cleanParams });
  const parsed = listUsersResponseSchema.parse(response.data);
  return parsed.data;
}

export async function getUserByIdApi(id: string): Promise<UserDto> {
  const response = await http.get(`/users/${id}`);
  return userMutationResponseSchema.parse(response.data).data;
}

export async function createUserApi(payload: CreateUserPayload): Promise<UserDto> {
  const body: CreateUserPayload = {
    username: payload.username.trim(),
    password: payload.password,
    idRole: payload.idRole,
    ...(payload.email && payload.email.trim().length > 0 ? { email: payload.email.trim() } : {}),
    ...(payload.sendRandomPasswordEmail !== undefined
      ? { sendRandomPasswordEmail: payload.sendRandomPasswordEmail }
      : {}),
    ...(payload.userQuota !== undefined ? { userQuota: payload.userQuota } : {}),
    ...(payload.employeeQuota !== undefined ? { employeeQuota: payload.employeeQuota } : {}),
    ...(payload.customPermissions !== undefined
      ? { customPermissions: payload.customPermissions }
      : {}),
  };
  const response = await http.post('/users', body);
  return userMutationResponseSchema.parse(response.data).data;
}

export async function updateUserApi(id: string, payload: UpdateUserPayload): Promise<UserDto> {
  const body: UpdateUserPayload = {
    ...(payload.username !== undefined ? { username: payload.username.trim() } : {}),
    ...(payload.email !== undefined && payload.email.trim().length > 0
      ? { email: payload.email.trim() }
      : {}),
    ...(payload.password && payload.password.length > 0 ? { password: payload.password } : {}),
    ...(payload.idRole !== undefined ? { idRole: payload.idRole } : {}),
    ...(payload.isActive !== undefined ? { isActive: payload.isActive } : {}),
    ...(payload.userQuota !== undefined ? { userQuota: payload.userQuota } : {}),
    ...(payload.employeeQuota !== undefined ? { employeeQuota: payload.employeeQuota } : {}),
    ...(payload.customPermissions !== undefined
      ? { customPermissions: payload.customPermissions }
      : {}),
  };
  const response = await http.patch(`/users/${id}`, body);
  return userMutationResponseSchema.parse(response.data).data;
}

export async function deactivateUserApi(id: string): Promise<void> {
  const response = await http.delete(`/users/${id}`);
  deactivateUserResponseSchema.parse(response.data);
}

export interface PermanentDeleteImpactDto {
  idUser: string;
  username: string;
  subUserCount: number;
  totalUsersAffected: number;
  linkedEmployeeCount: number;
}

const permanentDeleteImpactSchema = z.object({
  idUser: z.string(),
  username: z.string(),
  subUserCount: z.number(),
  totalUsersAffected: z.number(),
  linkedEmployeeCount: z.number(),
});

export async function getUserPermanentDeleteImpactApi(id: string): Promise<PermanentDeleteImpactDto> {
  const response = await http.get(`/users/${id}/permanent-impact`);
  return z.object({ success: z.literal(true), data: permanentDeleteImpactSchema }).parse(response.data).data;
}

export interface PermanentDeleteResultDto {
  ok: boolean;
  idUser: string;
  deletedUserCount: number;
  unlinkedEmployeeCount: number;
  message: string;
}

export async function permanentDeleteUserApi(id: string): Promise<PermanentDeleteResultDto> {
  const response = await http.delete(`/users/${id}/permanent`);
  return z
    .object({
      success: z.literal(true),
      data: z.object({
        ok: z.boolean(),
        idUser: z.string(),
        deletedUserCount: z.number(),
        unlinkedEmployeeCount: z.number(),
        message: z.string(),
      }),
    })
    .parse(response.data).data;
}

export async function updateMeApi(payload: UpdateMePayload): Promise<UserDto> {
  const body: UpdateMePayload = {
    ...(payload.username !== undefined ? { username: payload.username.trim() } : {}),
    ...(payload.email !== undefined && payload.email.trim().length > 0
      ? { email: payload.email.trim() }
      : {}),
    ...(payload.currentPassword ? { currentPassword: payload.currentPassword } : {}),
    ...(payload.newPassword ? { newPassword: payload.newPassword } : {}),
  };
  const response = await http.patch('/users/me', body);
  return userMutationResponseSchema.parse(response.data).data;
}

export async function uploadMyAvatarApi(blob: Blob): Promise<{ ok: boolean; avatarUrl: string }> {
  const formData = new FormData();
  const ext = blob.type === 'image/jpeg' ? 'jpg' : 'webp';
  formData.append('file', blob, `avatar.${ext}`);
  const response = await http.post('/users/me/avatar', formData);
  const parsed = z
    .object({
      success: z.literal(true),
      data: z.object({
        ok: z.boolean(),
        fileId: z.string(),
        fileName: z.string(),
        mimeType: z.string(),
        size: z.number(),
        avatarUrl: z.string().optional(),
      }),
    })
    .parse(response.data).data;
  return {
    ok: parsed.ok,
    avatarUrl: parsed.avatarUrl ?? `/api/files/${parsed.fileId}`,
  };
}

export async function deactivateMeApi(): Promise<void> {
  const response = await http.delete('/users/me');
  deactivateUserResponseSchema.parse(response.data);
}

import type { UserThemePreferencesDto } from '../../data/types/user.types';

export type { UserThemePreferencesDto };

export async function getMyThemeApi(): Promise<UserThemePreferencesDto | null> {
  const response = await http.get('/users/me/theme');
  return response.data.data.themePreferences ?? null;
}

export async function updateMyThemeApi(
  payload: UserThemePreferencesDto
): Promise<UserThemePreferencesDto> {
  const response = await http.put('/users/me/theme', payload);
  return response.data.data.themePreferences;
}

export async function uploadMyThemeLogoApi(
  file: File
): Promise<{ logoUrl: string; themePreferences: UserThemePreferencesDto }> {
  const formData = new FormData();
  formData.append('file', file);
  const response = await http.post('/users/me/theme/logo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  const data = response.data.data as {
    fileId: string;
    themePreferences: UserThemePreferencesDto;
  };
  return {
    logoUrl: data.themePreferences.logoUrl ?? `/api/files/${data.fileId}`,
    themePreferences: data.themePreferences,
  };
}

export async function resetMyThemeApi(): Promise<void> {
  await http.delete('/users/me/theme');
}

export interface UserFeatureFlagsDto {
  selfAttendanceEnabled: boolean;
  payrollTaxBpjsEnabled: boolean;
  payrollReimbursementEnabled: boolean;
  payrollThrBonusEnabled: boolean;
}

const userFeatureFlagsSchema = z.object({
  selfAttendanceEnabled: z.boolean(),
  payrollTaxBpjsEnabled: z.boolean(),
  payrollReimbursementEnabled: z.boolean(),
  payrollThrBonusEnabled: z.boolean(),
});

export async function getUserFeatureFlagsApi(id: string): Promise<UserFeatureFlagsDto> {
  const response = await http.get(`/users/${id}/feature-flags`);
  return z.object({ success: z.literal(true), data: userFeatureFlagsSchema }).parse(response.data).data;
}

export async function updateUserFeatureFlagsApi(
  id: string,
  payload: UserFeatureFlagsDto
): Promise<UserFeatureFlagsDto> {
  const response = await http.put(`/users/${id}/feature-flags`, payload);
  return z.object({ success: z.literal(true), data: userFeatureFlagsSchema }).parse(response.data).data;
}
