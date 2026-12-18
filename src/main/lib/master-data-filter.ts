import type { MasterPositionDto } from '../features/settings/settings.schema';

export function filterPositionsByDepartment(
  positions: MasterPositionDto[],
  departmentId?: string,
): MasterPositionDto[] {
  if (!departmentId) return positions;
  return positions.filter((p) => p.departmentId === departmentId);
}

export interface OrgLinkableItem {
  departmentIds?: string[];
  positionIds?: string[];
}

/**
 * Menyaring item master data (Golongan / Tempat Kerja) secara inklusif berdasarkan
 * `departmentId` dan `positionId` yang dipilih. Item tanpa link dianggap berlaku umum.
 */
export function filterMasterByOrgLinks<T extends OrgLinkableItem>(
  items: T[],
  opts: {
    departmentId?: string;
    positionId?: string;
    positions?: MasterPositionDto[];
  },
): T[] {
  const { departmentId, positionId, positions = [] } = opts;

  if (positionId) {
    const effectiveDeptId =
      departmentId || positions.find((p) => p._id === positionId)?.departmentId || '';
    return items.filter((item) => {
      const pIds = item.positionIds ?? [];
      const dIds = item.departmentIds ?? [];
      if (pIds.includes(positionId)) return true;
      if (pIds.length > 0) return false;
      return dIds.length === 0 || (Boolean(effectiveDeptId) && dIds.includes(effectiveDeptId));
    });
  }

  if (departmentId) {
    const deptPosIds = new Set(
      positions.filter((p) => p.departmentId === departmentId).map((p) => p._id),
    );
    return items.filter((item) => {
      const dIds = item.departmentIds ?? [];
      const pIds = item.positionIds ?? [];
      if (dIds.includes(departmentId)) return true;
      if (dIds.length > 0) return false;
      return pIds.length === 0 || pIds.some((pid) => deptPosIds.has(pid));
    });
  }

  return items;
}
