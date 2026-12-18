import { useMemo, useState } from 'react';
import type { OrgDateFilterValues } from '../components/organisms/OrgDateFilterFields';
import { listDepartmentsApi, listPositionsApi } from '../features/settings/settings.api';
import { useMobileFilterDraft } from './use-mobile-filter-draft';
import { useOnDemandList } from './use-on-demand-list';

/**
 * Shared filter state, on-demand department/position lists, and mobile filter draft
 * for employee-scoped pages (Contracts, Employee Documents, etc.).
 */
export function useOrgDateFilters(
  canFilterOrg: boolean,
  initial?: { deptId?: string; posId?: string },
) {
  const [search, setSearch] = useState('');
  const [filterDeptId, setFilterDeptId] = useState(initial?.deptId ?? '');
  const [filterPosId, setFilterPosId] = useState(initial?.posId ?? '');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const {
    items: departments,
    isLoading: isLoadingDepts,
    ensureLoaded: ensureDepartments,
  } = useOnDemandList(listDepartmentsApi);

  const {
    items: positions,
    isLoading: isLoadingPositions,
    ensureLoaded: ensurePositions,
  } = useOnDemandList(listPositionsApi);

  const hasActiveFilter = Boolean(
    search.trim() || (canFilterOrg && (filterDeptId || filterPosId)) || dateFrom || dateTo,
  );

  const activeFilterCount =
    (canFilterOrg && filterDeptId ? 1 : 0) +
    (canFilterOrg && filterPosId ? 1 : 0) +
    (dateFrom ? 1 : 0) +
    (dateTo ? 1 : 0);

  const appliedFilters = useMemo<OrgDateFilterValues>(
    () => ({ filterDeptId, filterPosId, dateFrom, dateTo }),
    [filterDeptId, filterPosId, dateFrom, dateTo],
  );

  const {
    draft: draftFilters,
    setDraft: setDraftFilters,
    openMobileFilters,
    applyMobileFilters,
  } = useMobileFilterDraft(appliedFilters, (next) => {
    setFilterDeptId(next.filterDeptId);
    setFilterPosId(next.filterPosId);
    setDateFrom(next.dateFrom);
    setDateTo(next.dateTo);
  });

  const resetFilters = () => {
    setSearch('');
    setFilterDeptId('');
    setFilterPosId('');
    setDateFrom('');
    setDateTo('');
  };

  return {
    search,
    setSearch,
    filterDeptId,
    setFilterDeptId,
    filterPosId,
    setFilterPosId,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    departments,
    isLoadingDepts,
    ensureDepartments,
    positions,
    isLoadingPositions,
    ensurePositions,
    hasActiveFilter,
    activeFilterCount,
    appliedFilters,
    draftFilters,
    setDraftFilters,
    openMobileFilters,
    applyMobileFilters,
    resetFilters,
  };
}

export type OrgDateFilterState = ReturnType<typeof useOrgDateFilters>;
