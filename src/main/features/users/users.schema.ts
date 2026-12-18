import { z } from 'zod';
import type { TranslationSchema } from '../../config/i18n';
import { userQuotaInfoSchema } from '../auth/auth.schema';
import { rolePermissionItemSchema } from '../roles/roles.schema';

export const userRoleRefSchema = z.object({
  _id: z.string().optional(),
  id: z.string().optional(),
  name: z.string(),
  isAdmin: z.boolean().optional(),
});

export const auditActorSchema = z.object({
  idUser: z.string(),
  username: z.string(),
});

export const userDtoSchema = z.object({
  idUser: z.string(),
  idRole: z.union([userRoleRefSchema, z.string()]),
  username: z.string(),
  email: z.string().optional().nullable(),
  isActive: z.boolean(),
  isSystemDefault: z.boolean().optional().default(false),
  isAdmin: z.boolean().optional(),
  isTenantAdmin: z.boolean().optional(),
  userQuota: z.number().int().min(0).nullable().optional(),
  employeeQuota: z.number().int().min(0).nullable().optional(),
  quotaInfo: userQuotaInfoSchema.nullable().optional(),
  employeeQuotaInfo: userQuotaInfoSchema.nullable().optional(),
  customPermissions: z.array(rolePermissionItemSchema).default([]),
  subordinatesCount: z.number().optional(),
  createdBy: z.union([auditActorSchema, z.string()]).optional().nullable(),
  createdAt: z.number().optional(),
  updatedAt: z.number().optional(),
  emailSent: z.boolean().optional(),
  emailError: z.string().optional(),
});

export const paginationSchema = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

export const listUsersResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    items: z.array(userDtoSchema),
    pagination: paginationSchema,
  }),
});

export const userMutationResponseSchema = z.object({
  success: z.literal(true),
  data: userDtoSchema,
});

export const deactivateUserResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    ok: z.boolean(),
    idUser: z.string(),
    isActive: z.boolean(),
    message: z.string(),
  }),
});

export type UserDto = z.infer<typeof userDtoSchema>;
export type PaginationMeta = z.infer<typeof paginationSchema>;

export type {
  CreateUserPayload,
  ListUsersParams,
  UpdateMePayload,
  UpdateUserPayload,
} from '../../data/types/user.types';

export function createUserFormSchema(t: TranslationSchema, isEdit: boolean) {
  return z
    .object({
      username: z.string().trim().min(3, t.validation.usernameMin),
      email: z
        .string()
        .trim()
        .refine((val) => val === '' || z.string().email().safeParse(val).success, {
          message: t.validation.emailInvalid,
        }),
      sendRandomPasswordEmail: z.boolean().optional(),
      idRole: z.string().trim().min(1, t.validation.roleRequired),
      password: z.string(),
      isActive: z.boolean(),
    })
    .refine((data) => isEdit || data.password.length >= 6, {
      message: t.validation.passwordMin,
      path: ['password'],
    })
    .refine((data) => !isEdit || data.password === '' || data.password.length >= 6, {
      message: t.validation.passwordMin,
      path: ['password'],
    })
    .refine((data) => isEdit || !data.sendRandomPasswordEmail || data.email.trim().length > 0, {
      message: 'Email wajib diisi jika memilih kirim password acak ke email',
      path: ['email'],
    });
}

export function createProfileInfoSchema(t: TranslationSchema) {
  return z.object({
    username: z.string().trim().min(3, t.validation.usernameMin),
    email: z
      .string()
      .trim()
      .refine((val) => val === '' || z.string().email().safeParse(val).success, {
        message: t.validation.emailInvalid,
      }),
  });
}

export function createProfilePasswordSchema(t: TranslationSchema) {
  return z
    .object({
      currentPassword: z.string().min(6, t.validation.passwordMin),
      newPassword: z.string().min(6, t.validation.passwordMin),
      confirmPassword: z.string().min(6, t.validation.passwordMin),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: t.validation.passwordMismatch,
      path: ['confirmPassword'],
    });
}
