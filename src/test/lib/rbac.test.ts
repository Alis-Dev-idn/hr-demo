import { describe, expect, it } from 'vitest';
import { PermissionActionCode } from '../../main/data';
import type { UserProfile } from '../../main/features/auth/auth.schema';
import {
  buildActorPermissionMap,
  hasAnyMenuPermission,
  hasPermission,
  isActualSuperAdmin,
  isAdminOrSuperAdmin,
  isStandaloneMode,
  isSuperAdmin,
} from '../../main/lib/rbac';

function makeUser(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: 'u1',
    username: 'tester',
    email: 'tester@example.com',
    roles: ['staff'],
    permissions: [{ code: 101, actions: [PermissionActionCode.READ, PermissionActionCode.CREATE] }],
    systemMode: 'saas',
    ...overrides,
  } as UserProfile;
}

describe('lib/rbac', () => {
  it('handles null/undefined users safely', () => {
    expect(isStandaloneMode(null)).toBe(false);
    expect(isActualSuperAdmin(undefined)).toBe(false);
    expect(isSuperAdmin(null)).toBe(false);
    expect(isAdminOrSuperAdmin(null)).toBe(false);
    expect(hasPermission(null, 101)).toBe(false);
    expect(hasAnyMenuPermission(null, [101])).toBe(false);
    expect(buildActorPermissionMap(null).size).toBe(0);
  });

  it('distinguishes standalone admin vs saas superadmin', () => {
    const saasAdmin = makeUser({ roles: ['Admin'], systemMode: 'saas' });
    expect(isActualSuperAdmin(saasAdmin)).toBe(false);
    expect(isSuperAdmin(saasAdmin)).toBe(false);
    expect(isAdminOrSuperAdmin(saasAdmin)).toBe(true);

    const standaloneAdmin = makeUser({ roles: ['Admin'], systemMode: 'standalone' });
    expect(isActualSuperAdmin(standaloneAdmin)).toBe(false);
    expect(isSuperAdmin(standaloneAdmin)).toBe(true);
    expect(isAdminOrSuperAdmin(standaloneAdmin)).toBe(true);

    const superAdmin = makeUser({ roles: ['SuperAdmin'], systemMode: 'saas' });
    expect(isActualSuperAdmin(superAdmin)).toBe(true);
    expect(isSuperAdmin(superAdmin)).toBe(true);
    expect(hasPermission(superAdmin, 999, PermissionActionCode.DELETE)).toBe(true);
    expect(hasAnyMenuPermission(superAdmin, [999])).toBe(true);
  });

  it('checks permissions and builds permission map', () => {
    const user = makeUser();
    expect(hasPermission(user, 101)).toBe(true);
    expect(hasPermission(user, 101, PermissionActionCode.CREATE)).toBe(true);
    expect(hasPermission(user, 101, PermissionActionCode.DELETE)).toBe(false);
    expect(hasPermission(user, 202)).toBe(false);
    expect(hasAnyMenuPermission(user, [202, 101])).toBe(true);
    expect(hasAnyMenuPermission(user, [202, 303])).toBe(false);

    const map = buildActorPermissionMap(user);
    expect(map.get(101)?.has(PermissionActionCode.READ)).toBe(true);
    expect(map.get(101)?.has(PermissionActionCode.DELETE)).toBe(false);
  });
});
