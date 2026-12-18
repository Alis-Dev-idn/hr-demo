import { z } from 'zod';
import { PermissionActionCode } from '../../data';
import type { TranslationSchema } from '../../config/i18n';

const actionEnumSchema = z.nativeEnum(PermissionActionCode);

export const rolePermissionItemSchema = z.object({
  permissionId: z.string().optional(),
  name: z.string(),
  code: z.number(),
  actions: z.array(actionEnumSchema),
});

export const roleDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  sortOrder: z.number().optional(),
  permission: z.array(rolePermissionItemSchema).default([]),
  ownerId: z.string().nullable().optional(),
  isTemplate: z.boolean().optional(),
  isAdmin: z.boolean().optional(),
  createdAt: z.number().optional(),
  updatedAt: z.number().optional(),
});

export const permissionDtoSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional().nullable(),
  code: z.number(),
  type: z.enum(['menu', 'submenu']),
  parentCode: z.number().optional().nullable(),
  actions: z.array(actionEnumSchema).default([]),
  createdAt: z.number().optional(),
  updatedAt: z.number().optional(),
});

export const listRolesResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(roleDtoSchema),
});

export const roleMutationResponseSchema = z.object({
  success: z.literal(true),
  data: roleDtoSchema,
});

export const listPermissionsResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(permissionDtoSchema),
});

export const permissionMutationResponseSchema = z.object({
  success: z.literal(true),
  data: permissionDtoSchema,
});

export const deleteOkResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    ok: z.boolean(),
    id: z.string(),
    message: z.string(),
  }),
});

export type RolePermissionItem = z.infer<typeof rolePermissionItemSchema>;
export type RoleDto = z.infer<typeof roleDtoSchema>;
export type PermissionDto = z.infer<typeof permissionDtoSchema>;

export type {
  CreatePermissionPayload,
  CreateRolePayload,
  RolePermissionPayloadItem,
  UpdatePermissionPayload,
  UpdateRolePayload,
} from '../../data/types/role.types';

export function createRoleNameSchema(t: TranslationSchema) {
  return z.object({
    name: z.string().trim().min(2, t.validation.nameMin),
  });
}

export function createPermissionFormSchema(t: TranslationSchema) {
  return z.object({
    name: z.string().trim().min(2, t.validation.nameMin),
    code: z.number().int().positive(t.validation.codePositive),
    type: z.enum(['menu', 'submenu']),
    parentCode: z.number().int().positive(t.validation.codePositive).optional().nullable(),
    actions: z.array(actionEnumSchema),
  });
}
