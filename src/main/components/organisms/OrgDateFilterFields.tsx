import type { Dispatch, ReactNode, SetStateAction } from 'react';
import type { MasterDepartmentDto, MasterPositionDto } from '../../features/settings/settings.schema';
import type { OrgDateFilterState } from '../../lib/use-org-date-filters';
import { DatePicker, Select } from '../atoms';
import { SearchInput } from '../molecules';
import { ResponsiveFilterBar } from './ResponsiveFilterBar';

export interface OrgDateFilterValues {
  [key: string]: string;
  filterDeptId: string;
  filterPosId: string;
  dateFrom: string;
  dateTo: string;
}

interface OrgDateFilterFieldsProps {
  isMobileModal: boolean;
  canFilterOrg: boolean;
  values: OrgDateFilterValues;
  draftValues: OrgDateFilterValues;
  setValues: {
    setFilterDeptId: (val: string) => void;
    setFilterPosId: (val: string) => void;
    setDateFrom: (val: string) => void;
    setDateTo: (val: string) => void;
  };
  setDraftValues: Dispatch<SetStateAction<OrgDateFilterValues>>;
  departments: MasterDepartmentDto[];
  positions: MasterPositionDto[];
  isLoadingDepts: boolean;
  isLoadingPositions: boolean;
  ensureDepartments: () => Promise<unknown>;
  ensurePositions: () => Promise<unknown>;
  departmentLabel: string;
  positionLabel: string;
}

export function OrgDateFilterFields({
  isMobileModal,
  canFilterOrg,
  values,
  draftValues,
  setValues,
  setDraftValues,
  departments,
  positions,
  isLoadingDepts,
  isLoadingPositions,
  ensureDepartments,
  ensurePositions,
  departmentLabel,
  positionLabel,
}: Readonly<OrgDateFilterFieldsProps>) {
  const deptVal = isMobileModal ? draftValues.filterDeptId : values.filterDeptId;
  const posVal = isMobileModal ? draftValues.filterPosId : values.filterPosId;
  const fromVal = isMobileModal ? draftValues.dateFrom : values.dateFrom;
  const toVal = isMobileModal ? draftValues.dateTo : values.dateTo;

  return (
    <>
      {canFilterOrg ? (
        <>
          <Select
            value={deptVal}
            onChange={(val) => {
              let nextPos = posVal;
              if (val && posVal) {
                const matched = positions.find((p) => p._id === posVal);
                if (matched && matched.departmentId !== val) {
                  nextPos = '';
                }
              }
              if (isMobileModal) {
                setDraftValues((prev) => ({ ...prev, filterDeptId: val, filterPosId: nextPos }));
              } else {
                setValues.setFilterDeptId(val);
                setValues.setFilterPosId(nextPos);
              }
            }}
            isSearchable
            isLoading={isLoadingDepts}
            onMenuOpen={() => void ensureDepartments()}
            ariaLabel={departmentLabel}
            options={[
              { value: '', label: '— Semua Departemen —' },
              ...departments.map((d) => ({ value: d._id, label: d.name })),
            ]}
            className={isMobileModal ? 'w-full' : 'md:w-48'}
          />
          <Select
            value={posVal}
            onChange={(val) =>
              isMobileModal
                ? setDraftValues((prev) => ({ ...prev, filterPosId: val }))
                : setValues.setFilterPosId(val)
            }
            isSearchable
            isLoading={isLoadingPositions}
            onMenuOpen={() => void ensurePositions()}
            ariaLabel={positionLabel}
            options={[
              { value: '', label: '— Semua Jabatan —' },
              ...(deptVal
                ? positions.filter((p) => p.departmentId === deptVal)
                : positions
              ).map((p) => ({ value: p._id, label: p.name })),
            ]}
            className={isMobileModal ? 'w-full' : 'md:w-48'}
          />
        </>
      ) : null}
      <DatePicker
        value={fromVal}
        onChange={(val) =>
          isMobileModal
            ? setDraftValues((prev) => ({ ...prev, dateFrom: val }))
            : setValues.setDateFrom(val)
        }
        placeholder="Dari tanggal"
        ariaLabel="Filter dari tanggal"
        className={isMobileModal ? 'w-full' : 'md:w-40'}
      />
      <DatePicker
        value={toVal}
        onChange={(val) =>
          isMobileModal
            ? setDraftValues((prev) => ({ ...prev, dateTo: val }))
            : setValues.setDateTo(val)
        }
        min={fromVal || undefined}
        placeholder="Sampai tanggal"
        ariaLabel="Filter sampai tanggal"
        className={isMobileModal ? 'w-full' : 'md:w-40'}
      />
    </>
  );
}

interface OrgDateFilterBarProps {
  filters: OrgDateFilterState;
  canFilterOrg: boolean;
  modalTitle: string;
  searchPlaceholder: string;
  clearLabel: string;
  departmentLabel: string;
  positionLabel: string;
  extraFilters?: (isMobileModal: boolean) => ReactNode;
  extraActiveCount?: number;
  onOpenExtra?: () => void;
  onApplyExtra?: () => void;
  onResetExtra?: () => void;
}

export function OrgDateFilterBar({
  filters,
  canFilterOrg,
  modalTitle,
  searchPlaceholder,
  clearLabel,
  departmentLabel,
  positionLabel,
  extraFilters,
  extraActiveCount = 0,
  onOpenExtra,
  onApplyExtra,
  onResetExtra,
}: Readonly<OrgDateFilterBarProps>) {
  return (
    <ResponsiveFilterBar
      activeFilterCount={filters.activeFilterCount + extraActiveCount}
      onOpenMobileFilters={() => {
        filters.openMobileFilters();
        onOpenExtra?.();
      }}
      onApplyMobileFilters={() => {
        filters.applyMobileFilters();
        onApplyExtra?.();
      }}
      onResetFilters={() => {
        filters.resetFilters();
        onResetExtra?.();
      }}
      modalTitle={modalTitle}
      search={
        <SearchInput
          value={filters.search}
          onChange={filters.setSearch}
          placeholder={searchPlaceholder}
          clearLabel={clearLabel}
        />
      }
      renderFilters={(isMobileModal) => (
        <>
          {extraFilters?.(isMobileModal)}
          <OrgDateFilterFields
            isMobileModal={isMobileModal}
            canFilterOrg={canFilterOrg}
            values={filters.appliedFilters}
            draftValues={filters.draftFilters}
            setValues={{
              setFilterDeptId: filters.setFilterDeptId,
              setFilterPosId: filters.setFilterPosId,
              setDateFrom: filters.setDateFrom,
              setDateTo: filters.setDateTo,
            }}
            setDraftValues={filters.setDraftFilters}
            departments={filters.departments}
            positions={filters.positions}
            isLoadingDepts={filters.isLoadingDepts}
            isLoadingPositions={filters.isLoadingPositions}
            ensureDepartments={filters.ensureDepartments}
            ensurePositions={filters.ensurePositions}
            departmentLabel={departmentLabel}
            positionLabel={positionLabel}
          />
        </>
      )}
    />
  );
}
