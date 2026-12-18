import { describe, expect, it } from 'vitest';
import {
  ALL_CRUD_ACTIONS,
  PERMISSION_CATALOG,
  PermissionActionCode,
  PermissionMenuCode,
  PermissionSubMenuCode,
} from '../../main/data/permissions.data';

describe('data/permissions.data', () => {
  it('defines unique menu and submenu codes', () => {
    const menuCodes = PERMISSION_CATALOG.map((m) => m.code);
    expect(new Set(menuCodes).size).toBe(menuCodes.length);
    expect(menuCodes).toContain(PermissionMenuCode.MENU_PEGAWAI);
    expect(ALL_CRUD_ACTIONS).toContain(PermissionActionCode.READ);
    expect(PermissionSubMenuCode.MENU_PROSES_PAYROLL).toBeGreaterThan(0);
  });
});
