import { Banknote, Building2, FileCheck2, FileSpreadsheet, Landmark, RotateCcw, TrendingUp } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Badge, Button, Card, Select, Skeleton } from '../../components/atoms';
import {
  ActionMenu,
  AlertBanner,
  EmptyState,
  FormField,
  PageHeader,
  Pagination,
  SearchInput,
} from '../../components/molecules';
import { Modal } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { useAuth } from '../../features/auth/auth.context';
import {
  exportPayrollReportApi,
  getPayrollReportApi,
  type PayrollReportData,
} from '../../features/reports/reports.api';
import { listDepartmentsApi } from '../../features/settings/settings.api';
import { extractApiErrorMessage } from '../../lib/error';
import { isFeatureEnabled } from '../../lib/rbac';
import { useOnDemandList } from '../../lib/use-on-demand-list';
import { runWorkerExcelExport } from '../../lib/worker-export';

const MONTHS = [
  { value: 1, label: 'Januari' },
  { value: 2, label: 'Februari' },
  { value: 3, label: 'Maret' },
  { value: 4, label: 'April' },
  { value: 5, label: 'Mei' },
  { value: 6, label: 'Juni' },
  { value: 7, label: 'Juli' },
  { value: 8, label: 'Agustus' },
  { value: 9, label: 'September' },
  { value: 10, label: 'Oktober' },
  { value: 11, label: 'November' },
  { value: 12, label: 'Desember' },
];

function formatIdr(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function PayrollReportPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, idx) => currentYear - idx);

  const [periodMonth, setPeriodMonth] = useState('');
  const [periodYear, setPeriodYear] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const {
    items: departments,
    isLoading: isLoadingDepts,
    ensureLoaded: ensureDepartments,
  } = useOnDemandList(listDepartmentsApi);

  const [report, setReport] = useState<PayrollReportData | null>(null);
  const [isGlobalLoading, setIsGlobalLoading] = useState(true);
  const [isTableLoading, setIsTableLoading] = useState(true);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportYear, setExportYear] = useState(String(currentYear));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const prevGlobalKeyRef = useRef<string>('');

  useEffect(() => {
    document.title = `Laporan Payroll | ${t.common.appName}`;
  }, [t.common.appName]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [periodMonth, periodYear, departmentId, status, debouncedSearch]);

  const loadData = useCallback(async () => {
    const globalKey = `${periodMonth}|${periodYear}|${departmentId}|${status}`;
    const isGlobalChange = prevGlobalKeyRef.current !== globalKey;
    prevGlobalKeyRef.current = globalKey;

    if (isGlobalChange) setIsGlobalLoading(true);
    setIsTableLoading(true);
    setErrorMsg(null);
    try {
      const data = await getPayrollReportApi({
        periodMonth: periodMonth ? Number(periodMonth) : undefined,
        periodYear: periodYear ? Number(periodYear) : undefined,
        departmentId: departmentId || undefined,
        status: (status as 'draft' | 'issued' | '') || undefined,
        search: debouncedSearch || undefined,
        page,
        limit: 5,
      });
      setReport((prev) => {
        if (!isGlobalChange && prev) {
          return {
            ...data,
            summary: prev.summary,
            departmentBreakdown: prev.departmentBreakdown,
            monthlyTrend: prev.monthlyTrend,
          };
        }
        return data;
      });
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, 'Gagal memuat laporan payroll.'));
    } finally {
      setIsGlobalLoading(false);
      setIsTableLoading(false);
    }
  }, [periodMonth, periodYear, departmentId, status, debouncedSearch, page]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const hasFilters = Boolean(periodMonth || periodYear || departmentId || status || search);

  const resetFilters = () => {
    setPeriodMonth('');
    setPeriodYear('');
    setDepartmentId('');
    setStatus('');
    setSearch('');
  };

  const summary = report?.summary;
  const showTaxBpjs =
    report?.payrollTaxBpjsEnabled !== false && isFeatureEnabled(user, 'payrollTaxBpjsEnabled');
  const maxDeptNet = Math.max(
    1,
    ...(report?.departmentBreakdown.map((d) => d.totalNet) ?? [1]),
  );

  const currentPage = report?.pagination.page ?? page;
  const totalPages = report?.pagination.totalPages ?? 1;
  const totalRows = report?.pagination.total ?? 0;

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="space-y-6">
        <PageHeader
          title="Laporan Payroll"
          subtitle="Rekapitulasi gaji bersih, PPh 21, BPJS, dan distribusi biaya payroll per departemen."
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
                  disabled: !report || (report.summary.slipCount ?? 0) === 0 || isExportingExcel,
                  onClick: () => {
                    if (isExportingExcel) return;
                    setExportYear(periodYear || String(currentYear));
                    setIsExportModalOpen(true);
                  },
                },
              ]}
            />
          }
        />

        {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {isGlobalLoading ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <Card key={idx} className="p-4">
                <Skeleton className="mb-2 h-4 w-28" />
                <Skeleton className="h-7 w-36" />
              </Card>
            ))
          ) : (
            <>
              <Card className="p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Total Take Home Pay</span>
                  <Banknote className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-xl font-semibold text-emerald-700">
                  {formatIdr(summary?.totalNetTakeHomePay ?? 0)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {summary?.slipCount ?? 0} slip ({summary?.issuedCount ?? 0} terbit)
                </p>
              </Card>

              <Card className="p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Total Penghasilan Bruto</span>
                  <TrendingUp className="h-4 w-4 text-primary" />
                </div>
                <p className="mt-2 text-xl font-semibold text-slate-900">
                  {formatIdr(summary?.totalEarnings ?? 0)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Gaji pokok: {formatIdr(summary?.totalBaseSalary ?? 0)} · Tunjangan:{' '}
                  {formatIdr(summary?.totalAllowance ?? 0)}
                </p>
              </Card>

              {showTaxBpjs ? (
                <>
                  <Card className="p-4">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Total PPh 21</span>
                      <Landmark className="h-4 w-4 text-amber-600" />
                    </div>
                    <p className="mt-2 text-xl font-semibold text-slate-900">
                      {formatIdr(summary?.totalPph21 ?? 0)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Potongan lain: {formatIdr(summary?.totalDeductions ?? 0)}
                    </p>
                  </Card>

                  <Card className="p-4">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Total BPJS (Pegawai + Perusahaan)</span>
                      <FileCheck2 className="h-4 w-4 text-sky-600" />
                    </div>
                    <p className="mt-2 text-xl font-semibold text-slate-900">
                      {formatIdr((summary?.totalBpjsEmployee ?? 0) + (summary?.totalBpjsCompany ?? 0))}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Pegawai: {formatIdr(summary?.totalBpjsEmployee ?? 0)}
                    </p>
                  </Card>
                </>
              ) : null}
            </>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card className="p-4">
            <div className="mb-3 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-slate-900">Biaya Payroll per Departemen</h2>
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
                  const pct = Math.round((dept.totalNet / maxDeptNet) * 100);
                  return (
                    <div key={dept.departmentName} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-medium text-slate-700">
                          {dept.departmentName} ({dept.slipCount} slip)
                        </span>
                        <span className="shrink-0 font-medium text-slate-900">
                          {formatIdr(dept.totalNet)}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-600 transition-all"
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
              <TrendingUp className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-slate-900">Tren Payroll Bulanan</h2>
            </div>
            {isGlobalLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
            ) : !report?.monthlyTrend.length ? (
              <p className="py-6 text-center text-xs text-slate-500">Belum ada tren bulanan.</p>
            ) : (
              <div className="space-y-2.5">
                {report.monthlyTrend.map((m) => {
                  const monthLabel =
                    MONTHS.find((x) => x.value === m.periodMonth)?.label ?? String(m.periodMonth);
                  return (
                    <div
                      key={m.periodKey}
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-slate-800">
                          {monthLabel} {m.periodYear}
                        </span>
                        <span className="ml-2 text-slate-500">({m.slipCount} slip)</span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-emerald-700">
                          {formatIdr(m.totalNet)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Bruto: {formatIdr(m.totalGross)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        <Card>
          <div className="border-b border-slate-200 p-4">
            <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Cari nama / NIP / departemen..."
              />
              <Select
                value={periodMonth}
                onChange={setPeriodMonth}
                ariaLabel="Filter Bulan"
                options={[
                  { value: '', label: 'Semua Bulan' },
                  ...MONTHS.map((m) => ({ value: String(m.value), label: m.label })),
                ]}
              />
              <Select
                value={periodYear}
                onChange={setPeriodYear}
                ariaLabel="Filter Tahun"
                options={[
                  { value: '', label: 'Semua Tahun' },
                  ...years.map((y) => ({ value: String(y), label: String(y) })),
                ]}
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
              <div className="flex items-center gap-2">
                <Select
                  value={status}
                  onChange={setStatus}
                  ariaLabel="Filter Status"
                  className="flex-1"
                  options={[
                    { value: '', label: 'Semua Status' },
                    { value: 'issued', label: 'Terbit' },
                    { value: 'draft', label: 'Draft' },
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
                  <th className="px-4 py-3">Periode</th>
                  <th className="px-4 py-3">Pegawai</th>
                  <th className="px-4 py-3">Departemen</th>
                  <th className="px-4 py-3 text-right">Tunjangan</th>
                  <th className="px-4 py-3 text-right">Bruto</th>
                  {showTaxBpjs ? (
                    <>
                      <th className="px-4 py-3 text-right">PPh 21</th>
                      <th className="px-4 py-3 text-right">BPJS Pegawai</th>
                    </>
                  ) : null}
                  <th className="px-4 py-3 text-right">Take Home Pay</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isTableLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td colSpan={showTaxBpjs ? 9 : 7} className="px-4 py-3">
                        <Skeleton className="h-5 w-full" />
                      </td>
                    </tr>
                  ))
                ) : !report?.rows.length ? (
                  <tr>
                    <td colSpan={showTaxBpjs ? 9 : 7} className="p-6">
                      <EmptyState
                        icon={<Banknote className="h-8 w-8 text-slate-400" />}
                        title="Tidak ada data slip gaji"
                        description="Coba ubah filter periode atau kata kunci pencarian."
                      />
                    </td>
                  </tr>
                ) : (
                  report.rows.map((row) => {
                    const monthLabel =
                      MONTHS.find((m) => m.value === row.periodMonth)?.label ??
                      String(row.periodMonth);
                    return (
                      <tr key={row.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 text-xs font-medium text-slate-700">
                          {monthLabel} {row.periodYear}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-900">{row.fullName}</div>
                          <div className="font-mono text-xs text-slate-500">
                            {row.employeeNumber}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{row.departmentName}</td>
                        <td className="px-4 py-3 text-right text-slate-700">
                          {formatIdr(row.totalAllowance)}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-700">
                          {formatIdr(row.totalEarnings)}
                        </td>
                        {showTaxBpjs ? (
                          <>
                            <td className="px-4 py-3 text-right text-slate-700">
                              {formatIdr(row.pph21Amount)}
                            </td>
                            <td className="px-4 py-3 text-right text-slate-700">
                              {formatIdr(row.bpjsEmployee)}
                            </td>
                          </>
                        ) : null}
                        <td className="px-4 py-3 text-right font-semibold text-emerald-700">
                          {formatIdr(row.netTakeHomePay)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={row.status === 'issued' ? 'tertiary' : 'secondary'}>
                            {row.status === 'issued' ? 'Terbit' : 'Draft'}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            page={currentPage}
            totalPages={totalPages}
            total={totalRows}
            limit={5}
            summaryText={`Menampilkan halaman ${currentPage} dari ${totalPages} (${totalRows} slip gaji)`}
            prevLabel={t.common.previous}
            nextLabel={t.common.next}
            onPageChange={setPage}
          />
        </Card>
      </div>

      <Modal
        isOpen={isExportModalOpen}
        onClose={() => {
          if (!isExportingExcel) setIsExportModalOpen(false);
        }}
        title="Export Excel Laporan Payroll"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-neutral/70">
            Laporan akan diekspor untuk 1 tahun penuh (Januari – Desember) dengan tab ringkasan tahunan dan rincian per periode bulan yang saling terhubung.
          </p>
          <FormField id="payroll-export-year" label="Pilih Periode Tahun">
            <Select
              value={exportYear}
              onChange={setExportYear}
              ariaLabel="Pilih Periode Tahun Export"
              options={years.map((y) => ({ value: String(y), label: String(y) }))}
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              disabled={isExportingExcel}
              onClick={() => setIsExportModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              variant="primary"
              isLoading={isExportingExcel}
              loadingText="Menyiapkan..."
              onClick={() => {
                if (isExportingExcel) return;
                const chosenYear = Number(exportYear) || currentYear;
                setIsExportModalOpen(false);
                setIsExportingExcel(true);
                void runWorkerExcelExport({
                  startJob: () =>
                    exportPayrollReportApi({
                      periodYear: chosenYear,
                      departmentId: departmentId || undefined,
                      status: (status as 'draft' | 'issued' | '') || undefined,
                      search: debouncedSearch || undefined,
                    }),
                  fallbackFileName: `laporan-payroll-${chosenYear}.xlsx`,
                  loadingMessage: `Menyiapkan Excel Laporan Payroll ${chosenYear}...`,
                  successMessage: `Excel Laporan Payroll ${chosenYear} berhasil diunduh.`,
                  unexpectedError: t.errors.unexpected,
                  networkError: t.errors.network,
                }).finally(() => setIsExportingExcel(false));
              }}
            >
              <FileSpreadsheet className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Export Excel
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
