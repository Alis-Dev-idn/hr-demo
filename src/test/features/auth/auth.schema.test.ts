import { describe, expect, it } from 'vitest';
import { id } from '../../../main/config/i18n/id';
import { createForgotPasswordSchema, createLoginSchema } from '../../../main/features/auth/auth.schema';

describe('features/auth/auth.schema', () => {
  it('validates login and forgot password schemas', () => {
    const loginSchema = createLoginSchema(id);
    expect(loginSchema.safeParse({ username: 'ab', password: '123' }).success).toBe(false);
    expect(loginSchema.safeParse({ username: 'admin', password: 'secret12' }).success).toBe(true);

    const forgotSchema = createForgotPasswordSchema(id);
    expect(forgotSchema.safeParse({ email: 'not-email' }).success).toBe(false);
    expect(forgotSchema.safeParse({ email: 'user@example.com' }).success).toBe(true);
  });
});
