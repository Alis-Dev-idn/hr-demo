import { z } from 'zod';
import type { TranslationSchema } from '../../config/i18n';

export function createLoginSchema(t: TranslationSchema) {
  return z.object({
    username: z.string().trim().min(3, t.validation.usernameMin),
    password: z.string().min(6, t.validation.passwordMin),
  });
}

export function createForgotPasswordSchema(t: TranslationSchema) {
  return z.object({
    email: z.string().trim().email(t.validation.emailInvalid),
  });
}

export type { ForgotPasswordFormValues, LoginFormValues } from '../../data/types/auth.types';

export const apiErrorSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});

export const loginResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    token: z.string().min(1),
  }),
});

export const okMessageResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    ok: z.boolean(),
    message: z.string(),
  }),
});

export const permissionSchema = z.object({
  permissionId: z.string().optional(),
  code: z.number().or(z.string()),
  name: z.string(),
  actions: z.array(z.string()),
});

export const userQuotaInfoSchema = z.object({
  limit: z.number().int().min(0).nullable(),
  used: z.number().int().min(0),
  remaining: z.number().int().min(0).nullable(),
  isExceeded: z.boolean(),
});

export type UserQuotaInfo = z.infer<typeof userQuotaInfoSchema>;

export const systemFeatureFlagsSchema = z.object({
  selfAttendanceEnabled: z.boolean().default(true),
  payrollTaxBpjsEnabled: z.boolean().default(true),
  payrollReimbursementEnabled: z.boolean().default(true),
  payrollThrBonusEnabled: z.boolean().default(true),
});

export type SystemFeatureFlags = z.infer<typeof systemFeatureFlagsSchema>;

export const userProfileSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: z.string().optional().nullable(),
  avatarUrl: z.string().optional().nullable(),
  roles: z.array(z.string()),
  isAdmin: z.boolean().optional(),
  permissions: z.array(permissionSchema).default([]),
  systemMode: z.enum(['standalone', 'saas']).default('saas'),
  featureFlags: systemFeatureFlagsSchema.optional(),
  quotaInfo: userQuotaInfoSchema.nullable().optional(),
  employeeQuotaInfo: userQuotaInfoSchema.nullable().optional(),
});

export const meResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    ok: z.boolean(),
    user: userProfileSchema,
  }),
});

export type UserProfile = z.infer<typeof userProfileSchema>;
