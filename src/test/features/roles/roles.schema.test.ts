import { describe, expect, it } from 'vitest';
import { id } from '../../../main/config/i18n/id';
import { createPermissionFormSchema, createRoleNameSchema } from '../../../main/features/roles/roles.schema';

describe('features/roles/roles.schema', () => {
  it('validates role name and permission form schemas', () => {
    const roleSchema = createRoleNameSchema(id);
    expect(roleSchema.safeParse({ name: 'A' }).success).toBe(false);
    expect(roleSchema.safeParse({ name: 'Admin' }).success).toBe(true);

    const permSchema = createPermissionFormSchema(id);
    expect(permSchema.safeParse({ name: 'Menu', code: 100, type: 'menu', actions: [] }).success).toBe(true);
  });
});
