import { formatRp } from '../../utils';
import { ArrowLeft, CheckCircle2, Download, Eye, FileSpreadsheet, Pencil, RefreshCw, Send, XCircle } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Badge, Button, Card, Input, Skeleton } from '../../components/atoms';
import { ActionMenu, AlertBanner, FormField, PageHeader, SearchInput } from '../../components/molecules';
import { ConfirmDialog, Modal, PayslipPreviewCard } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { getMyApprovalPermissionsApi } from '../../features/attendance/attendance.api';
import { useAuth } from '../../features/auth/auth.context';
import { downloadPayslipPdfViaWorker } from '../../features/payroll/payroll-export.helper';
import { PayrollProcessForm } from '../../features/payroll/PayrollProcessForm';
import {
  approvePayrollRunApi,
  exportPayrollRunExcelApi,
  exportPayslipPdfApi,
  getPayrollRunDetailApi,
  recalculatePayrollRunApi,
  rejectPayrollRunApi,
  submitPayrollRunApi,
  type PayslipCompanyInfo,
} from '../../features/payroll/payroll.api';
import type { PayrollRunDto, PayrollSlipDto } from '../../features/payroll/payroll.schema';
import { getCompanyProfileApi } from '../../features/settings/settings.api';
import type { CompanyProfileDto } from '../../features/settings/settings.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { getReturnState } from '../../lib/navigation';
import { hasPermission, isFeatureEnabled } from '../../lib/rbac';
import { notify } from '../../lib/toast';
import { runWorkerExcelExport } from '../../lib/worker-export';

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const STATUS_BADGE: Record<
  PayrollRunDto['status'],
  { label: string; variant: 'tertiary' | 'secondary' | 'primary' | 'neutral' }
> = {
  draft: { label: 'Draft', variant: 'tertiary' },
  pending_approval: { label: 'Menunggu Approval', variant: 'secondary' },
  approved: { label: 'Disetujui & Terbit', variant: 'primary' },
  rejected: { label: 'Ditolak', variant: 'neutral' },
};

export function PayrollProcessDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const fromTab = searchParams.get('tab') === 'approvals' ? 'approvals' : 'process';

  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_PROSES_PAYROLL, PermissionActionCode.UPDATE);
  const canApprovePerm = hasPermission(user, PermissionSubMenuCode.MENU_APPROVAL_PAYROLL, PermissionActionCode.UPDATE);
  const [canApproveRole, setCanApproveRole] = useState(false);

  const [detailRun, setDetailRun] = useState<{
    run: PayrollRunDto;
    slips: PayrollSlipDto[];
    payrollTaxBpjsEnabled?: boolean;
    company?: PayslipCompanyInfo | null;
  } | null>(null);
  const showTaxBpjs =
    detailRun?.payrollTaxBpjsEnabled !== false && isFeatureEnabled(user, 'payrollTaxBpjsEnabled');
  const [company, setCompany] = useState<CompanyProfileDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const [slipSearch, setSlipSearch] = useState('');
  const [debouncedSlipSearch, setDebouncedSlipSearch] = useState('');
  const [visibleSlipCount, setVisibleSlipCount] = useState(20);
  const slipScrollRef = useRef<HTMLDivElement | null>(null);
  const slipSentinelRef = useRef<HTMLDivElement | null>(null);

  const [selectedSlip, setSelectedSlip] = useState<PayrollSlipDto | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [confirmExportAction, setConfirmExportAction] = useState<'excel' | 'pdf' | null>(null);

  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [isActionLoading, setIsActionLoading] = useState(false);

  useEffect(() => {
    document.title = `Detail Proses Payroll | ${t.common.appName}`;
  }, [t.common.appName]);

  useEffect(() => {
    void getCompanyProfileApi().then(setCompany).catch(() => undefined);
    void getMyApprovalPermissionsApi()
      .then((caps) => setCanApproveRole(Boolean(caps.isAdminOrSuper || caps.canApprove.payroll)))
      .catch(() => setCanApproveRole(false));
  }, []);

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await getPayrollRunDetailApi(id);
      setDetailRun(res);
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [id, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSlipSearch(slipSearch.trim().toLowerCase());
      setVisibleSlipCount(20);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [slipSearch]);

  const filteredDetailSlips = useMemo(() => {
    const all = detailRun?.slips ?? [];
    if (!debouncedSlipSearch) return all;
    return all.filter(
      (s) =>
        s.fullName.toLowerCase().includes(debouncedSlipSearch) ||
        s.employeeNumber.toLowerCase().includes(debouncedSlipSearch)
    );
  }, [detailRun, debouncedSlipSearch]);

  const visibleDetailSlips = useMemo(
    () => filteredDetailSlips.slice(0, visibleSlipCount),
    [filteredDetailSlips, visibleSlipCount]
  );

  const hasMoreSlips = visibleDetailSlips.length < filteredDetailSlips.length;

  useEffect(() => {
    if (!hasMoreSlips || !slipSentinelRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleSlipCount((c) => c + 20);
        }
      },
      { root: slipScrollRef.current, threshold: 0.1 }
    );
    observer.observe(slipSentinelRef.current);
    return () => observer.disconnect();
  }, [hasMoreSlips, visibleDetailSlips.length]);

  const handleRecalculate = async () => {
    if (!id) return;
    setIsActionLoading(true);
    try {
      await recalculatePayrollRunApi(id);
      notify.success('Payroll berhasil dihitung ulang');
      await loadDetail();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleSubmitApproval = async () => {
    if (!id) return;
    setIsActionLoading(true);
    try {
      await submitPayrollRunApi(id);
      notify.success('Payroll diajukan untuk approval');
      await loadDetail();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleApproveRun = async () => {
    if (!id) return;
    setIsActionLoading(true);
    try {
      await approvePayrollRunApi(id);
      notify.success('Payroll disetujui & slip gaji diterbitkan');
      await loadDetail();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleRejectRun = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setIsActionLoading(true);
    try {
      await rejectPayrollRunApi(id, rejectReason);
      notify.success('Payroll ditolak');
      setIsRejecting(false);
      setRejectReason('');
      await loadDetail();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleDownloadWorkerPdf = async (slip: PayrollSlipDto) => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      await downloadPayslipPdfViaWorker(slip, t.errors.unexpected, t.errors.network);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  const { returnTo: backPath } = getReturnState(
    location.state,
    fromTab === 'approvals' ? '/payroll/approvals' : '/payroll/process',
  );
  const run = detailRun?.run;
  const canEditThisRun = Boolean(run && canUpdate && (run.status === 'draft' || run.status === 'rejected'));

  const editInitialValues = useMemo(() => {
    if (!detailRun) return undefined;
    const r = detailRun.run;
    const targetIds = new Set(r.targetEmployeeIds ?? []);
    const selectedEmployees =
      targetIds.size > 0
        ? detailRun.slips
            .filter((s) => targetIds.has(s.employeeId))
            .map((s) => ({ id: s.employeeId, label: `${s.fullName} (${s.employeeNumber})` }))
        : [];
    const supervisorLabel = r.supervisorName
      ? `${r.supervisorName}${r.supervisorTitle ? ` · ${r.supervisorTitle}` : ''}`
      : '';

    return {
      periodMonth: r.periodMonth,
      periodYear: r.periodYear,
      cutoffStartDate: r.cutoffStartDate,
      cutoffEndDate: r.cutoffEndDate,
      includeReimbursements: r.includeReimbursements,
      includeThrBonuses: r.includeThrBonuses,
      supervisorEmployeeId: r.supervisorEmployeeId ?? '',
      supervisorLabel,
      selectedEmployees,
      notes: r.notes ?? '',
    };
  }, [detailRun]);

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="w-full space-y-6">
        <PageHeader
          title={
            run
              ? `Detail Payroll · ${MONTH_NAMES[run.periodMonth - 1] ?? run.periodMonth} ${run.periodYear}`
              : 'Detail Proses Payroll'
          }
          subtitle={
            run
              ? `Cut-off ${run.cutoffStartDate} s/d ${run.cutoffEndDate}`
              : 'Rincian perhitungan gaji, informasi periode, dan daftar slip pegawai.'
          }
          action={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => (isEditing ? setIsEditing(false) : navigate(backPath))}
              >
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                {isEditing ? 'Kembali ke Detail' : 'Kembali'}
              </Button>
              {run && !isEditing ? (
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
                      disabled: (detailRun?.slips.length ?? 0) === 0 || isExportingExcel,
                      onClick: () => {
                        if (!id || isExportingExcel) return;
                        setConfirmExportAction('excel');
                      },
                    },
                    {
                      key: 'recalculate',
                      label: 'Hitung Ulang',
                      icon: <RefreshCw className="h-4 w-4" aria-hidden="true" />,
                      disabled: isActionLoading,
                      onClick: () => void handleRecalculate(),
                      hidden: !canEditThisRun,
                    },
                    {
                      key: 'edit',
                      label: 'Edit',
                      icon: <Pencil className="h-4 w-4" aria-hidden="true" />,
                      onClick: () => setIsEditing(true),
                      hidden: !canEditThisRun,
                    },
                    {
                      key: 'submit-approval',
                      label: 'Ajukan Approval',
                      icon: <Send className="h-4 w-4 text-primary" aria-hidden="true" />,
                      disabled: isActionLoading,
                      onClick: () => void handleSubmitApproval(),
                      hidden: !(canEditThisRun && run?.status === 'draft'),
                    },
                  ]}
                />
              ) : null}
            </div>
          }
        />

        {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

        {isLoading ? (
          <Card className="space-y-4 p-6">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
          </Card>
        ) : run ? (
          isEditing ? (
            <Card className="p-5 sm:p-6">
              <div className="mb-4 border-b border-border pb-3">
                <h2 className="font-display text-base font-bold text-neutral">Edit Proses Payroll</h2>
                <p className="text-xs text-neutral/60">
                  Perbarui periode, cut-off, target pegawai, atau penanggung jawab lalu hitung ulang slip gaji.
                </p>
              </div>
              <PayrollProcessForm
                mode="edit"
                runId={run.id}
                initialValues={editInitialValues}
                onCancel={() => setIsEditing(false)}
                onSuccess={() => {
                  setIsEditing(false);
                  void loadDetail();
                }}
              />
            </Card>
          ) : (
            <>
              {/* Informasi Periode */}
              <Card className="p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <h2 className="font-display text-base font-bold text-neutral">Informasi Periode</h2>
                  <Badge variant={STATUS_BADGE[run.status].variant}>{STATUS_BADGE[run.status].label}</Badge>
                </div>
                <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-xs text-neutral/60">Periode Gaji</p>
                    <p className="font-semibold text-neutral">
                      {MONTH_NAMES[run.periodMonth - 1] ?? run.periodMonth} {run.periodYear}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral/60">Tanggal Cut-off</p>
                    <p className="font-semibold text-neutral">
                      {run.cutoffStartDate} s/d {run.cutoffEndDate}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral/60">Target Pegawai</p>
                    <p className="font-semibold text-neutral">
                      {run.targetEmployeeIds && run.targetEmployeeIds.length > 0
                        ? `${run.targetEmployeeIds.length} Pegawai Terpilih`
                        : 'Seluruh Pegawai Aktif'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral/60">Penanggung Jawab</p>
                    <p className="font-semibold text-neutral">
                      {run.supervisorName
                        ? `${run.supervisorName}${run.supervisorTitle ? ` (${run.supervisorTitle})` : ''}`
                        : 'Otomatis / Tidak diatur'}
                    </p>
                  </div>
                </div>
                {run.notes ? (
                  <div className="mt-3 border-t border-border pt-3 text-xs text-neutral/75">
                    <span className="font-semibold text-neutral">Catatan:</span> {run.notes}
                  </div>
                ) : null}
                {run.status === 'rejected' && run.rejectionReason ? (
                  <AlertBanner
                    variant="error"
                    message={`Alasan Penolakan: ${run.rejectionReason}`}
                    className="mt-3"
                  />
                ) : null}
              </Card>

              {/* Ringkasan */}
              <div className={`grid grid-cols-2 gap-3 ${showTaxBpjs ? 'sm:grid-cols-4' : 'sm:grid-cols-3'}`}>
                <Card className="p-4">
                  <p className="text-xs text-neutral/60">Pegawai</p>
                  <p className="mt-1 text-lg font-bold tabular-nums">{run.summary.employeeCount}</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs text-neutral/60">Total Bruto</p>
                  <p className="mt-1 text-lg font-bold tabular-nums">{formatRp(run.summary.totalGross)}</p>
                </Card>
                {showTaxBpjs ? (
                  <Card className="p-4">
                    <p className="text-xs text-neutral/60">Pajak + BPJS</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-danger">
                      {formatRp(run.summary.totalTax + run.summary.totalBpjsEmployee)}
                    </p>
                  </Card>
                ) : null}
                <Card className="border-primary/25 bg-primary/5 p-4">
                  <p className="text-xs text-primary">Total Take-Home Pay</p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-primary">
                    {formatRp(run.summary.totalNet)}
                  </p>
                </Card>
              </div>

              {/* Daftar Slip Pegawai */}
              <Card padding="none" className="overflow-hidden">
                <div className="flex flex-col gap-2 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                  <SearchInput
                    value={slipSearch}
                    onChange={setSlipSearch}
                    placeholder="Cari nama pegawai atau NIP..."
                    clearLabel={t.common.clear}
                    className="w-full sm:max-w-xs"
                  />
                  <span className="text-xs tabular-nums text-neutral/65">
                    Menampilkan {visibleDetailSlips.length} dari {filteredDetailSlips.length} pegawai
                  </span>
                </div>

                <div ref={slipScrollRef} className="max-h-[32rem] overflow-y-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 z-10 border-b border-border bg-surface text-xs uppercase text-neutral/65">
                      <tr>
                        <th className="px-4 py-3">Pegawai</th>
                        <th className="px-4 py-3 text-right">Bruto</th>
                        <th className="px-4 py-3 text-right">Potongan</th>
                        <th className="px-4 py-3 text-right">Take-Home Pay</th>
                        <th className="px-4 py-3 text-right">Preview</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {visibleDetailSlips.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-8 text-center text-xs text-neutral/60">
                            {detailRun.slips.length === 0
                              ? 'Belum ada data slip pegawai pada proses payroll ini.'
                              : 'Tidak ada pegawai yang cocok dengan pencarian.'}
                          </td>
                        </tr>
                      ) : (
                        visibleDetailSlips.map((s) => (
                          <tr key={s.id} className="hover:bg-surface/40">
                            <td className="px-4 py-3">
                              <p className="font-medium text-neutral">{s.fullName}</p>
                              <p className="text-xs text-neutral/60">
                                {s.employeeNumber}
                                {s.departmentName ? ` · ${s.departmentName}` : ''}
                              </p>
                            </td>
                            <td className="px-4 py-3 text-right tabular-nums text-neutral">
                              {formatRp(s.totalEarnings)}
                            </td>
                            <td className="px-4 py-3 text-right tabular-nums text-danger">
                              -{formatRp(s.totalDeductions)}
                            </td>
                            <td className="px-4 py-3 text-right font-semibold tabular-nums text-primary">
                              {formatRp(s.netTakeHomePay)}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedSlip(s)}
                                title="Preview Slip Gaji"
                                aria-label={`Preview Slip Gaji ${s.fullName}`}
                                className="h-8 w-8 p-0 text-primary hover:bg-primary/10"
                              >
                                <Eye className="h-4 w-4" aria-hidden="true" />
                              </Button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                  {hasMoreSlips ? (
                    <div ref={slipSentinelRef} className="py-3 text-center text-xs text-neutral/60">
                      Memuat daftar pegawai berikutnya...
                    </div>
                  ) : null}
                </div>
              </Card>

              {/* Approval Action */}
              {canApprovePerm && canApproveRole && run.status === 'pending_approval' ? (
                <Card className="p-5">
                  {isRejecting ? (
                    <form onSubmit={(e) => void handleRejectRun(e)} className="space-y-3">
                      <FormField id="apr-rej" label="Alasan Penolakan" required>
                        <Input
                          id="apr-rej"
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          required
                        />
                      </FormField>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={() => setIsRejecting(false)}>
                          Batal
                        </Button>
                        <Button type="submit" variant="primary" disabled={isActionLoading}>
                          Konfirmasi Tolak
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-medium text-neutral">
                        Proses payroll ini menunggu persetujuan Anda.
                      </p>
                      <div className="flex gap-2">
                        <Button type="button" variant="secondary" onClick={() => setIsRejecting(true)}>
                          <XCircle className="mr-1.5 h-4 w-4 text-danger" />
                          Tolak
                        </Button>
                        <Button
                          type="button"
                          variant="primary"
                          disabled={isActionLoading}
                          onClick={() => void handleApproveRun()}
                        >
                          <CheckCircle2 className="mr-1.5 h-4 w-4" />
                          Setujui &amp; Terbitkan Slip Gaji
                        </Button>
                      </div>
                    </div>
                  )}
                </Card>
              ) : null}
            </>
          )
        ) : null}
      </div>

      {/* Modal Popup Struk Gaji Pegawai (tetap pakai popup sesuai permintaan) */}
      <Modal
        isOpen={Boolean(selectedSlip)}
        onClose={() => setSelectedSlip(null)}
        title={`Slip Gaji · ${selectedSlip?.fullName ?? ''}`}
        size="2xl"
      >
        {selectedSlip ? (
          <div className="space-y-4">
            <PayslipPreviewCard
              slip={selectedSlip}
              company={detailRun?.company ?? company}
              showTaxBpjs={showTaxBpjs}
            />
            <div className="flex justify-end gap-2 border-t border-border pt-3">
              <Button variant="ghost" onClick={() => setSelectedSlip(null)}>
                Tutup
              </Button>
              <Button
                variant="primary"
                disabled={isDownloadingPdf}
                onClick={() => setConfirmExportAction('pdf')}
              >
                <Download className="mr-1.5 h-4 w-4" />
                {isDownloadingPdf ? 'Memproses PDF...' : 'Download PDF'}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmExportAction)}
        variant="primary"
        title={confirmExportAction === 'pdf' ? 'Export PDF Slip Gaji?' : 'Export Excel Detail Payroll?'}
        description={
          confirmExportAction === 'pdf'
            ? `Slip gaji untuk ${selectedSlip?.fullName ?? 'pegawai ini'} akan dibuat dalam format PDF melalui worker.`
            : 'Rincian proses payroll dan seluruh slip gaji pegawai akan diekspor ke file Excel (.xlsx) melalui worker.'
        }
        confirmLabel={confirmExportAction === 'pdf' ? 'Download PDF' : 'Export Excel'}
        cancelLabel={t.common.cancel}
        isLoading={confirmExportAction === 'pdf' ? isDownloadingPdf : isExportingExcel}
        onConfirm={() => {
          const action = confirmExportAction;
          setConfirmExportAction(null);
          if (action === 'pdf' && selectedSlip) {
            void handleDownloadWorkerPdf(selectedSlip);
          } else if (action === 'excel' && id && run) {
            setIsExportingExcel(true);
            void runWorkerExcelExport({
              startJob: () => exportPayrollRunExcelApi(id),
              fallbackFileName: `detail-payroll-${run.periodYear}-${String(run.periodMonth).padStart(2, '0')}.xlsx`,
              loadingMessage: 'Menyiapkan Excel Detail Payroll...',
              successMessage: 'Excel Detail Payroll berhasil diunduh.',
              unexpectedError: t.errors.unexpected,
              networkError: t.errors.network,
            }).finally(() => setIsExportingExcel(false));
          }
        }}
        onCancel={() => setConfirmExportAction(null)}
      />
    </DashboardLayout>
  );
}
