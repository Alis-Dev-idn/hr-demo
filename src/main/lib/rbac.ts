import { PermissionActionCode } from '../data';
import type { SystemFeatureFlags, UserProfile } from '../features/auth/auth.schema';

export type SystemFeatureKey = keyof SystemFeatureFlags;

export function isStandaloneMode(user: UserProfile | null | undefined): boolean {
  return user?.systemMode === 'standalone';
}

export function isActualSuperAdmin(user: UserProfile | null | undefined): boolean {
  if (!user) return false;
  return user.roles.some((role) => role.trim().toLowerCase() === 'superadmin');
}

export function isSuperAdmin(user: UserProfile | null | undefined): boolean {
  if (!user) return false;
  if (isActualSuperAdmin(user)) return true;
  if (isStandaloneMode(user)) {
    return Boolean(user.isAdmin) || user.roles.some((role) => role.trim().toLowerCase() === 'admin');
  }
  return false;
}

export function isAdminOrSuperAdmin(user: UserProfile | null | undefined): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  return Boolean(user.isAdmin) || user.roles.some((role) => role.trim().toLowerCase() === 'admin');
}

export function hasPermission(
  user: UserProfile | null | undefined,
  code: number,
  action: PermissionActionCode = PermissionActionCode.READ,
): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;

  return user.permissions.some(
    (item) => Number(item.code) === code && item.actions.includes(action),
  );
}

export function isFeatureEnabled(
  user: UserProfile | null | undefined,
  feature: SystemFeatureKey,
): boolean {
  return user?.featureFlags?.[feature] !== false;
}

export function hasModuleAccess(
  user: UserProfile | null | undefined,
  feature: SystemFeatureKey,
  code: number,
  action: PermissionActionCode = PermissionActionCode.READ,
): boolean {
  return isFeatureEnabled(user, feature) && hasPermission(user, code, action);
}

export function hasAnyMenuPermission(
  user: UserProfile | null | undefined,
  codes: number[],
): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;
  return codes.some((code) => hasPermission(user, code, PermissionActionCode.READ));
}

export function buildActorPermissionMap(
  user: UserProfile | null | undefined,
): Map<number, Set<PermissionActionCode>> {
  const map = new Map<number, Set<PermissionActionCode>>();
  if (!user) return map;
  for (const item of user.permissions) {
    map.set(Number(item.code), new Set(item.actions as PermissionActionCode[]));
  }
  return map;
}

export function removePermissionFromDraft(
  prev: Record<number, PermissionActionCode[]>,
  code: number,
  permissionByCode: Map<number, { type: string; parentCode?: number | null }>,
): Record<number, PermissionActionCode[]> {
  const targetItem = permissionByCode.get(code);
  const isParent = targetItem?.type === 'menu' || code % 100 === 0;
  const next = { ...prev };
  delete next[code];
  if (isParent) {
    for (const existingStr of Object.keys(next)) {
      const existingCode = Number(existingStr);
      const existingMaster = permissionByCode.get(existingCode);
      const parentOfExisting = existingMaster?.parentCode ?? Math.floor(existingCode / 100) * 100;
      if (parentOfExisting === code) {
        delete next[existingCode];
      }
    }
  }
  return next;
}

export function togglePermissionActionInDraft(
  prev: Record<number, PermissionActionCode[]>,
  code: number,
  action: PermissionActionCode,
): Record<number, PermissionActionCode[]> {
  const current = prev[code] ?? [];
  const next = current.includes(action)
    ? current.filter((item) => item !== action)
    : [...current, action];
  return { ...prev, [code]: next };
}
