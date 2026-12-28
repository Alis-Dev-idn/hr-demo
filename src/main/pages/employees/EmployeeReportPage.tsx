import { Building2, Clock, FileSpreadsheet, RotateCcw, UserCheck, Users, UserX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Badge, Button, Card, Select, Skeleton } from '../../components/atoms';
import {
  ActionMenu,
  AlertBanner,
  EmptyState,
  PageHeader,
  Pagination,
  SearchInput,
} from '../../components/molecules';
import { ConfirmDialog } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { useAuth } from '../../features/auth/auth.context';
import {
  exportEmployeeReportApi,
  getEmployeeReportApi,
  type EmployeeReportData,
} from '../../features/reports/reports.api';
import {
  listDepartmentsApi,
  listLocationsApi,
  listPositionsApi,
} from '../../features/settings/settings.api';
import { extractApiErrorMessage } from '../../lib/error';
import { useOnDemandList } from '../../lib/use-on-demand-list';
import { runWorkerExcelExport } from '../../lib/worker-export';

const STATUS_LABELS: Record<string, string> = {
  permanent: 'Tetap',
  contract: 'Kontrak',
  intern: 'Magang',
  honor: 'Honorer',
  capeg: 'Capeg',
  director: 'Direksi',
  inactive: 'Nonaktif',
};

const STATUS_BADGE_VARIANT: Record<string, 'primary' | 'secondary' | 'tertiary' | 'neutral'> = {
  permanent: 'tertiary',
  contract: 'primary',
  intern: 'secondary',
  honor: 'neutral',
  capeg: 'primary',
  director: 'tertiary',
  inactive: 'secondary',
};

export function EmployeeReportPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();

  const [departmentId, setDepartmentId] = useState('');
  const [positionId, setPositionId] = useState('');
  const [locationId, setLocationId] = useState('');
  const [employmentStatus, setEmploymentStatus] = useState('');
  const [gender, setGender] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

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
  const {
    items: locations,
    isLoading: isLoadingLocations,
    ensureLoaded: ensureLocations,
  } = useOnDemandList(listLocationsApi);

  const [report, setReport] = useState<EmployeeReportData | null>(null);
  const [isGlobalLoading, setIsGlobalLoading] = useState(true);
  const [isTableLoading, setIsTableLoading] = useState(true);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [confirmExportOpen, setConfirmExportOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const prevGlobalKeyRef = useRef<string>('');

  useEffect(() => {
    document.title = `Laporan Pegawai | ${t.common.appName}`;
  }, [t.common.appName]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [departmentId, positionId, locationId, employmentStatus, gender, debouncedSearch]);

  const loadData = useCallback(async () => {
    const globalKey = `${departmentId}|${positionId}|${locationId}|${employmentStatus}|${gender}`;
    const isGlobalChange = prevGlobalKeyRef.current !== globalKey;
    prevGlobalKeyRef.current = globalKey;

    if (isGlobalChange) setIsGlobalLoading(true);
    setIsTableLoading(true);
    setErrorMsg(null);
    try {
      const data = await getEmployeeReportApi({
        search: debouncedSearch || undefined,
        departmentId: departmentId || undefined,
        positionId: positionId || undefined,
        locationId: locationId || undefined,
        employmentStatus: employmentStatus || undefined,
        gender: gender || undefined,
        page,
        limit: 5,
      });
      setReport((prev) => {
        if (!isGlobalChange && prev) {
          return {
            ...data,
            summary: prev.summary,
            statusBreakdown: prev.statusBreakdown,
            departmentBreakdown: prev.departmentBreakdown,
          };
        }
        return data;
      });
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, 'Gagal memuat laporan pegawai.'));
    } finally {
      setIsGlobalLoading(false);
      setIsTableLoading(false);
    }
  }, [departmentId, positionId, locationId, employmentStatus, gender, debouncedSearch, page]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const hasFilters = Boolean(
    departmentId || positionId || locationId || employmentStatus || gender || search,
  );

  const resetFilters = () => {
    setDepartmentId('');
    setPositionId('');
    setLocationId('');
    setEmploymentStatus('');
    setGender('');
    setSearch('');
  };

  const summary = report?.summary;
  const maxDeptCount = Math.max(
    1,
    ...(report?.departmentBreakdown.map((d) => d.count) ?? [1]),
  );

  const currentPage = report?.pagination.page ?? page;
  const totalPages = report?.pagination.totalPages ?? 1;
  const totalRows = report?.pagination.total ?? 0;

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="space-y-6">
        <PageHeader
          title="Laporan Pegawai"
          subtitle="Ringkasan demografi, status kepegawaian, dan distribusi departemen."
          action={
            <ActionMenu
              alwaysMenu
              size="md"
              triggerVariant="ghost"
              items={[
                {
                  key: 'export-excel',
                  label: isExportingExcel ? 'Menyiapkan...' : 'Export Excel',
                  icon: <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />,
                  isLoading: isExportingExcel,
                  disabled: !report || (report.summary.totalEmployees ?? 0) === 0 || isExportingExcel,
                  onClick: () => {
                    if (isExportingExcel) return;
                    setConfirmExportOpen(true);
                  },
                },
              ]}
            />
          }
        />

        {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {isGlobalLoading ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <Card key={idx} className="p-4">
                <Skeleton className="mb-2 h-4 w-24" />
                <Skeleton className="h-7 w-16" />
              </Card>
            ))
          ) : (
            <>
              <Card className="p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Total Pegawai</span>
                  <Users className="h-4 w-4 text-primary" />
                </div>
                <p className="mt-2 text-2xl font-semibold text-slate-900">
                  {summary?.totalEmployees ?? 0}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  L: {summary?.maleCount ?? 0} · P: {summary?.femaleCount ?? 0}
                </p>
              </Card>

              <Card className="p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Pegawai Aktif</span>
                  <UserCheck className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-2xl font-semibold text-emerald-700">
                  {summary?.activeEmployees ?? 0}
                </p>
                <p className="mt-1 text-xs text-slate-500">Status aktif bekerja</p>
              </Card>

              <Card className="p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Nonaktif</span>
                  <UserX className="h-4 w-4 text-rose-600" />
                </div>
                <p className="mt-2 text-2xl font-semibold text-rose-700">
                  {summary?.inactiveEmployees ?? 0}
                </p>
                <p className="mt-1 text-xs text-slate-500">Resign / nonaktif</p>
              </Card>

              <Card className="p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Jam Fleksibel</span>
                  <Clock className="h-4 w-4 text-amber-600" />
                </div>
                <p className="mt-2 text-2xl font-semibold text-slate-900">
                  {summary?.flexibleHoursCount ?? 0}
                </p>
                <p className="mt-1 text-xs text-slate-500">Pegawai tanpa shift tetap</p>
              </Card>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card className="p-4">
            <div className="mb-3 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-slate-900">Distribusi per Departemen</h2>
            </div>
            {isGlobalLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
            ) : !report?.departmentBreakdown.length ? (
              <p className="py-6 text-center text-xs text-slate-500">Belum ada data departemen.</p>
            ) : (
              <div className="space-y-3">
                {report.departmentBreakdown.slice(0, 6).map((dept) => {
                  const pct = Math.round((dept.count / maxDeptCount) * 100);
                  return (
                    <div key={dept.departmentId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">{dept.departmentName}</span>
                        <span className="text-slate-500">
                          {dept.count} pegawai ({dept.activeCount} aktif)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-4">
            <div className="mb-3 flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-slate-900">Komposisi Status Kepegawaian</h2>
            </div>
            {isGlobalLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
            ) : !report?.statusBreakdown.length ? (
              <p className="py-6 text-center text-xs text-slate-500">Belum ada data status.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {report.statusBreakdown.map((item) => (
                  <div
                    key={item.status}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-3"
                  >
                    <Badge variant={STATUS_BADGE_VARIANT[item.status] ?? 'neutral'}>
                      {STATUS_LABELS[item.status] ?? item.status}
                    </Badge>
                    <p className="mt-2 text-xl font-semibold text-slate-900">{item.count}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <Card>
          <div className="border-b border-slate-200 p-4">
            <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-6">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Cari nama / NIK / email..."
              />
              <Select
                value={departmentId}
                onChange={setDepartmentId}
                isSearchable
                isLoading={isLoadingDepts}
                onMenuOpen={() => void ensureDepartments()}
                ariaLabel="Filter Departemen"
                options={[
                  { value: '', label: 'Semua Departemen' },
                  ...departments.map((d) => ({ value: d._id, label: d.name })),
                ]}
              />
              <Select
                value={positionId}
                onChange={setPositionId}
                isSearchable
                isLoading={isLoadingPositions}
                onMenuOpen={() => void ensurePositions()}
                ariaLabel="Filter Jabatan"
                options={[
                  { value: '', label: 'Semua Jabatan' },
                  ...positions.map((p) => ({ value: p._id, label: p.name })),
                ]}
              />
              <Select
                value={locationId}
                onChange={setLocationId}
                isSearchable
                isLoading={isLoadingLocations}
                onMenuOpen={() => void ensureLocations()}
                ariaLabel="Filter Lokasi"
                options={[
                  { value: '', label: 'Semua Lokasi' },
                  ...locations.map((l) => ({ value: l._id, label: l.name })),
                ]}
              />
              <Select
                value={employmentStatus}
                onChange={setEmploymentStatus}
                ariaLabel="Filter Status Kepegawaian"
                options={[
                  { value: '', label: 'Semua Status' },
                  ...Object.entries(STATUS_LABELS).map(([val, label]) => ({
                    value: val,
                    label,
                  })),
                ]}
              />
              <div className="flex items-center gap-2">
                <Select
                  value={gender}
                  onChange={setGender}
                  ariaLabel="Filter Gender"
                  className="flex-1"
                  options={[
                    { value: '', label: 'Semua Gender' },
                    { value: 'male', label: 'Laki-laki' },
                    { value: 'female', label: 'Perempuan' },
                  ]}
                />
                {hasFilters ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={resetFilters}
                    title="Reset Filter"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <tr>
                  <th className="px-4 py-3">NIP</th>
                  <th className="px-4 py-3">Nama Pegawai</th>
                  <th className="px-4 py-3">Departemen</th>
                  <th className="px-4 py-3">Jabatan</th>
                  <th className="px-4 py-3">Lokasi</th>
                  <th className="px-4 py-3">Tgl Masuk</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isTableLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td colSpan={7} className="px-4 py-3">
                        <Skeleton className="h-5 w-full" />
                      </td>
                    </tr>
                  ))
                ) : !report?.rows.length ? (
                  <tr>
                    <td colSpan={7} className="p-6">
                      <EmptyState
                        icon={<Users className="h-8 w-8 text-slate-400" />}
                        title="Tidak ada data pegawai"
                        description="Coba ubah filter atau kata kunci pencarian."
                      />
                    </td>
                  </tr>
                ) : (
                  report.rows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {row.employeeNumber}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">{row.fullName}</div>
                        {row.email ? (
                          <div className="text-xs text-slate-500">{row.email}</div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{row.departmentName}</td>
                      <td className="px-4 py-3 text-slate-700">{row.positionName}</td>
                      <td className="px-4 py-3 text-slate-700">{row.locationName}</td>
                      <td className="px-4 py-3 text-slate-600">{row.joinDate}</td>
                      <td className="px-4 py-3">
                        <Badge variant={STATUS_BADGE_VARIANT[row.employmentStatus] ?? 'neutral'}>
                          {STATUS_LABELS[row.employmentStatus] ?? row.employmentStatus}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            page={currentPage}
            totalPages={totalPages}
            total={totalRows}
            limit={5}
            summaryText={`Menampilkan halaman ${currentPage} dari ${totalPages} (${totalRows} pegawai)`}
            prevLabel={t.common.previous}
            nextLabel={t.common.next}
            onPageChange={setPage}
          />
        </Card>
      </div>

      <ConfirmDialog
        isOpen={confirmExportOpen}
        variant="primary"
        title="Export Excel Laporan Pegawai?"
        description="Laporan kepegawaian sesuai filter aktif akan diekspor ke file Excel (.xlsx) melalui worker."
        confirmLabel="Export Excel"
        cancelLabel={t.common.cancel}
        isLoading={isExportingExcel}
        onConfirm={() => {
          setConfirmExportOpen(false);
          if (isExportingExcel) return;
          setIsExportingExcel(true);
          void runWorkerExcelExport({
            startJob: () =>
              exportEmployeeReportApi({
                departmentId: departmentId || undefined,
                positionId: positionId || undefined,
                locationId: locationId || undefined,
                employmentStatus: employmentStatus || undefined,
                gender: gender || undefined,
                search: debouncedSearch || undefined,
              }),
            fallbackFileName: `laporan-pegawai-${new Date().toISOString().slice(0, 10)}.xlsx`,
            loadingMessage: 'Menyiapkan Excel Laporan Pegawai...',
            successMessage: 'Excel Laporan Pegawai berhasil diunduh.',
            unexpectedError: t.errors.unexpected,
            networkError: t.errors.network,
          }).finally(() => setIsExportingExcel(false));
        }}
        onCancel={() => setConfirmExportOpen(false)}
      />
    </DashboardLayout>
  );
}
