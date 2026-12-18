import { AlertTriangle, CheckCircle2, Download, Wrench } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Badge, Button, Checkbox, Input, Select, Skeleton } from '../../components/atoms';
import {
  AlertBanner,
  FormField,
  ImportContainerShell,
  ImportInfiniteScrollSentinel,
  ImportPreviewFooter,
  ImportProcessingStep,
  ImportUploadStep,
  SearchInput,
  Tabs,
  validateExcelFileSelection,
} from '../../components/molecules';
import { ConfirmDialog, Modal } from '../../components/organisms';
import { notify } from '../../lib/toast';
import { useI18n } from '../../config/i18n/context';
import { extractApiErrorMessage } from '../../lib/error';
import { useImportPreviewPagination } from '../../lib/use-import-preview';
import {
  downloadJobFileApi,
  pollAsyncJobUntilDone,
  type AsyncJobState,
} from '../jobs/jobs.api';
import type { RoleDto } from '../roles/roles.schema';
import { listDepartmentsApi, listGradesApi, listPositionsApi } from '../settings/settings.api';
import type { MasterDepartmentDto, MasterGradeDto, MasterPositionDto } from '../settings/settings.schema';
import {
  applyEmployeeImportApi,
  downloadEmployeeImportTemplateApi,
  exportEmployeeAccountsApi,
  previewEmployeeImportApi,
} from './employees.api';
import { formatWorkTenure, type EmployeeImportApplyResponse, type EmployeeImportPreviewRow } from './employees.schema';

interface EmployeeExcelImportModalProps {
  isOpen: boolean;
  mode?: 'modal' | 'page';
  roles: RoleDto[];
  isLoadingRoles?: boolean;
  onEnsureRoles?: () => unknown;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

interface PositionMappingMeta {
  name: string;
  departmentName: string | null;
}

interface EmployeePreviewMeta {
  sheetName: string;
  totalRows: number;
  availableDepartments?: string[];
  missingMasters: {
    departments: string[];
    positions: string[];
    positionMappings?: PositionMappingMeta[];
    locations: string[];
    grades?: string[];
  };
}

export function EmployeeExcelImportModal({
  isOpen,
  mode = 'modal',
  roles,
  isLoadingRoles = false,
  onEnsureRoles,
  onClose,
  onSuccess,
}: EmployeeExcelImportModalProps) {
  const { t } = useI18n();
  const [step, setStep] = useState<'upload' | 'processing' | 'preview' | 'done'>('upload');
  const [previewTab, setPreviewTab] = useState<'data' | 'mapping'>('data');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [jobState, setJobState] = useState<AsyncJobState | null>(null);
  const [meta, setMeta] = useState<EmployeePreviewMeta | null>(null);
  const [applyResult, setApplyResult] = useState<EmployeeImportApplyResponse | null>(null);

  const [filter, setFilter] = useState('');

  const [autoCreateMasters, setAutoCreateMasters] = useState(true);
  const [createAccounts, setCreateAccounts] = useState(true);
  const [defaultPassword, setDefaultPassword] = useState('Pegawai123!');
  const [defaultRoleId, setDefaultRoleId] = useState('');
  const [positionConfigs, setPositionConfigs] = useState<
    Record<string, { departmentName: string; gradeName?: string; defaultRoleId: string }>
  >({});
  const [rowOverrides, setRowOverrides] = useState<
    Record<
      number,
      {
        rowNumber: number;
        employeeNumber: string;
        departmentName: string | null;
        positionName: string | null;
        rankGrade: string | null;
      }
    >
  >({});
  const [editingRow, setEditingRow] = useState<EmployeeImportPreviewRow | null>(null);
  const [confirmWarningOpen, setConfirmWarningOpen] = useState(false);
  const [editNip, setEditNip] = useState('');
  const [editDeptName, setEditDeptName] = useState('');
  const [editCustomDept, setEditCustomDept] = useState('');
  const [editPosName, setEditPosName] = useState('');
  const [editCustomPos, setEditCustomPos] = useState('');
  const [editGradeName, setEditGradeName] = useState('');
  const [editCustomGrade, setEditCustomGrade] = useState('');
  const [masterDepts, setMasterDepts] = useState<MasterDepartmentDto[]>([]);
  const [masterPositions, setMasterPositions] = useState<MasterPositionDto[]>([]);
  const [masterGrades, setMasterGrades] = useState<MasterGradeDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloadingAccounts, setIsDownloadingAccounts] = useState(false);
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);
  const [confirmExportAccountsOpen, setConfirmExportAccountsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEmpMeta = useCallback((nextMeta: EmployeePreviewMeta) => {
    setMeta(nextMeta);
    const mappings = nextMeta.missingMasters?.positionMappings ?? [];
    if (mappings.length > 0) {
      setPositionConfigs((prev) => {
        const next = { ...prev };
        for (const m of mappings) {
          if (!next[m.name]) {
            next[m.name] = {
              departmentName: m.departmentName ?? '',
              gradeName: '',
              defaultRoleId: '',
            };
          }
        }
        return next;
      });
    }
  }, []);

  const {
    rows,
    setRows,
    hasMore,
    totalFiltered,
    isFetchingMore,
    search,
    setSearch,
    scrollContainerRef,
    sentinelRef,
    handleTableScroll,
    resetPreviewState,
  } = useImportPreviewPagination<EmployeeImportPreviewRow, EmployeePreviewMeta>({
    step: step === 'preview' && previewTab === 'data' ? 'preview' : step === 'preview' ? 'mapping' : step,
    jobId,
    filter,
    unexpectedError: t.errors.unexpected,
    networkError: t.errors.network,
    onMeta: handleEmpMeta,
    onError: setError,
  });

  useEffect(() => {
    if (isOpen) {
      void onEnsureRoles?.();
      void listDepartmentsApi().then((d) => setMasterDepts(d.filter((x) => x.isActive))).catch(() => undefined);
      void listPositionsApi().then((p) => setMasterPositions(p.filter((x) => x.isActive))).catch(() => undefined);
      void listGradesApi().then((g) => setMasterGrades(g.filter((x) => x.isActive))).catch(() => undefined);
    }
  }, [isOpen, onEnsureRoles]);

  const resetAndClose = () => {
    setStep('upload');
    setPreviewTab('data');
    setSelectedFile(null);
    setJobId(null);
    setJobState(null);
    setMeta(null);
    setApplyResult(null);
    resetPreviewState();
    setFilter('');
    setAutoCreateMasters(true);
    setCreateAccounts(true);
    setDefaultPassword('Pegawai123!');
    setDefaultRoleId('');
    setPositionConfigs({});
    setRowOverrides({});
    setEditingRow(null);
    setConfirmWarningOpen(false);
    setError(null);
    onClose();
  };

  const openFixRowModal = (row: EmployeeImportPreviewRow) => {
    const ov = rowOverrides[row.rowNumber];
    const currentNip = ov?.employeeNumber ?? row.employeeNumber ?? '';
    const currentDept = ov ? (ov.departmentName ?? '') : (row.departmentName ?? '');
    const currentPos = ov ? (ov.positionName ?? '') : (row.positionName ?? '');
    const currentGrade = ov ? (ov.rankGrade ?? '') : (row.rankGrade ?? '');
    setEditingRow(row);
    setEditNip(currentNip);
    setEditDeptName(currentDept);
    setEditCustomDept('');
    setEditPosName(currentPos);
    setEditCustomPos('');
    setEditGradeName(currentGrade);
    setEditCustomGrade('');
  };

  const handleDownloadTemplate = async () => {
    setIsDownloadingTemplate(true);
    setError(null);
    try {
      await downloadEmployeeImportTemplateApi();
    } catch (err) {
      setError(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsDownloadingTemplate(false);
    }
  };

  const handleSaveRowFix = (e: FormEvent) => {
    e.preventDefault();
    if (!editingRow) return;
    const finalNip = editNip.trim() || editingRow.employeeNumber;
    const finalDept = (editDeptName === '__custom__' ? editCustomDept : editDeptName).trim() || null;
    const finalPos = (editPosName === '__custom__' ? editCustomPos : editPosName).trim() || null;
    const finalGrade = (editGradeName === '__custom__' ? editCustomGrade : editGradeName).trim() || null;
    setRowOverrides((prev) => ({
      ...prev,
      [editingRow.rowNumber]: {
        rowNumber: editingRow.rowNumber,
        employeeNumber: finalNip,
        departmentName: finalDept,
        positionName: finalPos,
        rankGrade: finalGrade,
      },
    }));
    setEditingRow(null);
  };

  const deptFixOptions = useMemo(() => {
    const names = new Set<string>();
    for (const d of masterDepts) names.add(d.name);
    for (const name of meta?.availableDepartments ?? []) {
      if (name) names.add(name);
    }
    for (const name of meta?.missingMasters.departments ?? []) {
      if (name) names.add(name);
    }
    return [
      { value: '', label: '— Kosongkan —' },
      ...Array.from(names)
        .sort((a, b) => a.localeCompare(b))
        .map((n) => ({ value: n, label: n })),
      { value: '__custom__', label: '+ Ketik Bagian Baru...' },
    ];
  }, [masterDepts, meta]);

  const posFixOptions = useMemo(() => {
    const selectedDept = editDeptName === '__custom__' ? editCustomDept.trim() : editDeptName.trim();
    const matchedDeptObj = masterDepts.find(
      (d) => d.name.trim().toLowerCase() === selectedDept.toLowerCase()
    );
    const names = new Set<string>();
    for (const p of masterPositions) {
      if (!matchedDeptObj || p.departmentId === matchedDeptObj._id) {
        names.add(p.name);
      }
    }
    for (const name of meta?.missingMasters.positions ?? []) {
      if (name) names.add(name);
    }
    return [
      { value: '', label: '— Kosongkan —' },
      ...Array.from(names)
        .sort((a, b) => a.localeCompare(b))
        .map((n) => ({ value: n, label: n })),
      { value: '__custom__', label: '+ Ketik Jabatan Baru...' },
    ];
  }, [masterPositions, masterDepts, meta, editDeptName, editCustomDept]);

  const gradeFixOptions = useMemo(() => {
    const names = new Set<string>();
    for (const g of masterGrades) names.add(g.name);
    for (const name of meta?.missingMasters.grades ?? []) {
      if (name) names.add(name);
    }
    return [
      { value: '', label: '— Kosongkan —' },
      ...Array.from(names)
        .sort((a, b) => a.localeCompare(b))
        .map((n) => ({ value: n, label: n })),
      { value: '__custom__', label: '+ Ketik Golongan Baru...' },
    ];
  }, [masterGrades, meta]);

  const effectiveRows = useMemo(
    () =>
      rows.map((row) => {
        const ov = rowOverrides[row.rowNumber];
        const employeeNumber = ov?.employeeNumber ?? row.employeeNumber;
        const departmentName = (ov ? ov.departmentName : row.departmentName) ?? undefined;
        const positionName = (ov ? ov.positionName : row.positionName) ?? undefined;
        const rankGrade = (ov ? ov.rankGrade : row.rankGrade) ?? undefined;
        const warnings = (row.warnings ?? []).filter((w) => {
          const lower = w.toLowerCase();
          if (lower.includes('nip') && ov?.employeeNumber && !ov.employeeNumber.startsWith('AUTO-')) {
            return false;
          }
          if (lower.includes('departemen') && departmentName) {
            return false;
          }
          if (lower.includes('jabatan') && positionName) {
            return false;
          }
          return true;
        });
        return {
          ...row,
          employeeNumber,
          departmentName,
          positionName,
          rankGrade,
          warnings,
          isFixed: Boolean(ov) && warnings.length === 0 && (row.warnings?.length ?? 0) > 0,
        };
      }),
    [rows, rowOverrides]
  );

  const activeWarningRowCount = useMemo(
    () => effectiveRows.filter((r) => r.warnings.length > 0).length,
    [effectiveRows]
  );

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) =>
    validateExcelFileSelection(e, setError, setSelectedFile);

  const handlePreview = async () => {
    if (!selectedFile) {
      setError('Pilih file Excel (.xlsx/.xls) terlebih dahulu.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setStep('processing');
    try {
      const started = await previewEmployeeImportApi(selectedFile);
      setJobId(started.jobId);
      await pollAsyncJobUntilDone(started.jobId, setJobState, ['ready']);
      setStep('preview');
    } catch (err) {
      setError(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
      setStep('upload');
    } finally {
      setIsLoading(false);
    }
  };

  const executeApply = async () => {
    if (!jobId) return;
    if (createAccounts && defaultPassword.length < 6) {
      setError('Password default akun baru minimal 6 karakter.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setStep('processing');
    try {
      const started = await applyEmployeeImportApi({
        jobId,
        autoCreateMasters,
        createAccounts,
        ...(createAccounts ? { defaultPassword, defaultRoleId: defaultRoleId || undefined } : {}),
        ...(autoCreateMasters && Object.keys(positionConfigs).length > 0
          ? {
              positionConfigs: Object.entries(positionConfigs).map(([name, cfg]) => ({
                name,
                departmentName: cfg.departmentName || null,
                gradeName: cfg.gradeName || null,
                defaultRoleId: cfg.defaultRoleId || null,
              })),
            }
          : {}),
        ...(Object.keys(rowOverrides).length > 0
          ? { rowOverrides: Object.values(rowOverrides) }
          : {}),
      });
      let finalResult = started.result;
      if (started.status !== 'completed') {
        const doneState = await pollAsyncJobUntilDone(started.jobId, setJobState, ['completed']);
        finalResult = doneState.result as unknown as EmployeeImportApplyResponse | undefined;
      }
      if (finalResult) {
        const msg = `Import selesai: ${finalResult.created} pegawai baru, ${finalResult.updated} diperbarui, ${finalResult.mastersCreated} master baru, ${finalResult.accountsCreated} akun dibuat.`;
        onSuccess(msg);
        if (finalResult.createdAccounts && finalResult.createdAccounts.length > 0) {
          setApplyResult(finalResult);
          setStep('done');
          return;
        }
      } else {
        onSuccess('Import data pegawai selesai.');
      }
      resetAndClose();
    } catch (err) {
      setError(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
      setStep('preview');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (activeWarningRowCount > 0) {
      setConfirmWarningOpen(true);
      return;
    }
    void executeApply();
  };

  const handleDownloadAccountsExcel = async () => {
    const accounts = applyResult?.createdAccounts ?? [];
    if (accounts.length === 0 || isDownloadingAccounts) return;
    setConfirmExportAccountsOpen(false);
    setIsDownloadingAccounts(true);
    setError(null);
    const toastId = notify.loading('Menyiapkan Excel akun pegawai baru...');
    try {
      const started = await exportEmployeeAccountsApi(accounts);
      let fileName = started.result?.fileName;
      if (started.status !== 'completed') {
        const doneState = await pollAsyncJobUntilDone(
          started.jobId,
          (job) => notify.progress(toastId, job.message, job.progress),
          ['completed']
        );
        fileName = (doneState.result as { fileName?: string } | undefined)?.fileName;
      }
      const dateTag = new Date().toISOString().slice(0, 10);
      await downloadJobFileApi(started.jobId, fileName ?? `akun-pegawai-import-${dateTag}.xlsx`);
      notify.update(toastId, 'success', 'File Excel akun pegawai berhasil diunduh.');
    } catch (err) {
      const msg = extractApiErrorMessage(err, t.errors.unexpected, t.errors.network);
      notify.update(toastId, 'error', msg);
      setError(msg);
    } finally {
      setIsDownloadingAccounts(false);
    }
  };

  const modalTitle =
    step === 'upload'
      ? 'Import Data Pegawai dari Excel'
      : step === 'processing'
        ? 'Memproses Data Pegawai...'
        : step === 'done'
          ? 'Import Berhasil & Daftar Akun Baru'
          : 'Pratinjau & Pemetaan Data Pegawai';

  const body = (
      <div className="space-y-4">
        {error ? <AlertBanner variant="error" message={error} /> : null}

        {step === 'upload' ? (
          <ImportUploadStep
            inputId="emp-excel-file"
            selectedFile={selectedFile}
            description={
              <>
                Mendukung format <strong>Data Karyawan Juli 2026-seluruh.xlsx</strong> maupun template datar sistem (maks. 10 MB). Diproses di latar belakang oleh worker.
                <ConfirmDialog
        isOpen={confirmExportAccountsOpen}
        variant="primary"
        title="Export Excel Akun Pegawai Baru?"
        description="Daftar akun pegawai baru hasil import akan diekspor ke file Excel (.xlsx)."
        confirmLabel="Export Excel"
        cancelLabel={t.common.cancel}
        isLoading={isDownloadingAccounts}
        onConfirm={() => void handleDownloadAccountsExcel()}
        onCancel={() => setConfirmExportAccountsOpen(false)}
      />
    </>
            }
            onFileChange={handleFileChange}
            onCancel={resetAndClose}
            onPreview={handlePreview}
            onDownloadTemplate={() => void handleDownloadTemplate()}
            templateLabel="Download Template Excel"
            isDownloadingTemplate={isDownloadingTemplate}
            cancelLabel={t.common.cancel}
            isLoading={isLoading}
          />
        ) : step === 'processing' ? (
          <ImportProcessingStep jobState={jobState} />
        ) : step === 'done' && applyResult ? (
          <div className="animate-card-enter space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-primary/25 bg-primary/5 p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div className="text-sm text-neutral">
                <p className="font-semibold">
                  Import berhasil! {applyResult.created} pegawai baru, {applyResult.updated} diperbarui, {applyResult.accountsCreated} akun user dibuat.
                </p>
                <p className="mt-0.5 text-xs text-neutral/70">
                  Simpan atau unduh daftar username & password di bawah ini untuk dibagikan kepada pegawai.
                </p>
              </div>
            </div>

            <div className="max-h-[42vh] overflow-auto rounded-xl border border-border">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-surface text-neutral/80">
                  <tr className="border-b border-border">
                    <th className="px-3 py-2 font-semibold">NIP</th>
                    <th className="px-3 py-2 font-semibold">Nama</th>
                    <th className="px-3 py-2 font-semibold">Username</th>
                    <th className="px-3 py-2 font-semibold">Password</th>
                    <th className="px-3 py-2 font-semibold">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card">
                  {(applyResult.createdAccounts ?? []).map((acc) => (
                    <tr key={acc.username} className="hover:bg-surface/40">
                      <td className="px-3 py-2 font-mono text-neutral">{acc.employeeNumber}</td>
                      <td className="px-3 py-2 font-medium text-neutral">{acc.fullName}</td>
                      <td className="px-3 py-2 font-mono font-semibold text-primary">@{acc.username}</td>
                      <td className="px-3 py-2 font-mono text-neutral">{acc.password}</td>
                      <td className="px-3 py-2">
                        <Badge variant="neutral">{acc.roleName}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-border pt-3 sm:flex-row sm:justify-between">
              <Button
                type="button"
                variant="secondary"
                isLoading={isDownloadingAccounts}
                disabled={isDownloadingAccounts}
                onClick={() => setConfirmExportAccountsOpen(true)}
              >
                <Download className="h-4 w-4" />
                Download Excel (.xlsx)
              </Button>
              <Button type="button" variant="primary" onClick={resetAndClose}>
                Selesai & Tutup
              </Button>
            </div>
          </div>
        ) : (
          <div className="animate-card-enter space-y-4">
            {meta ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-border bg-surface/50 p-3">
                  <p className="text-xs text-neutral/65">Total Data</p>
                  <p className="text-lg font-bold tabular-nums text-neutral">{meta.totalRows}</p>
                </div>
                <div className="rounded-xl border border-border bg-surface/50 p-3">
                  <p className="text-xs text-neutral/65">Bagian Baru</p>
                  <p className="text-lg font-bold tabular-nums text-secondary">
                    {meta.missingMasters.departments.length}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-surface/50 p-3">
                  <p className="text-xs text-neutral/65">Jabatan Baru</p>
                  <p className="text-lg font-bold tabular-nums text-secondary">
                    {meta.missingMasters.positions.length}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-surface/50 p-3">
                  <p className="text-xs text-neutral/65">Wilayah Baru</p>
                  <p className="text-lg font-bold tabular-nums text-secondary">
                    {meta.missingMasters.locations.length}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-surface/50 p-3">
                  <p className="text-xs text-neutral/65">Golongan Baru</p>
                  <p className="text-lg font-bold tabular-nums text-secondary">
                    {meta.missingMasters.grades?.length ?? 0}
                  </p>
                </div>
              </div>
            ) : null}

            <div className="space-y-3 rounded-xl border border-border bg-surface/40 p-3.5">
              <Checkbox
                id="emp-import-auto-masters"
                checked={autoCreateMasters}
                onChange={(e) => setAutoCreateMasters(e.target.checked)}
                label="Auto-create Master Departemen, Jabatan, Golongan, & Lokasi yang belum terdaftar"
              />
              <Checkbox
                id="emp-import-create-accounts"
                checked={createAccounts}
                onChange={(e) => setCreateAccounts(e.target.checked)}
                label="Sekalian buat akun user untuk pegawai yang belum punya akun (username otomatis dari nama)"
              />
              {createAccounts ? (
                <div className="pt-1 sm:max-w-sm">
                  <FormField id="emp-import-def-pass" label="Password Default Akun Baru" required>
                    <Input
                      id="emp-import-def-pass"
                      value={defaultPassword}
                      onChange={(e) => setDefaultPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                    />
                  </FormField>
                </div>
              ) : null}
            </div>

            <Tabs
              variant="segmented"
              activeId={previewTab}
              onChange={(id) => setPreviewTab(id as 'data' | 'mapping')}
              items={[
                { id: 'data', label: `Preview Data (${meta?.totalRows ?? 0})` },
                {
                  id: 'mapping',
                  label: `Pemetaan Jabatan (${meta?.missingMasters?.positionMappings?.length ?? 0})`,
                },
              ]}
            />

            {previewTab === 'mapping' ? (
              <div className="space-y-3 rounded-xl border border-border bg-surface/40 p-4">
                <div>
                  <p className="text-xs font-semibold text-neutral">
                    Pemetaan Jabatan Baru → Departemen & Role Default
                  </p>
                  <p className="text-[11px] text-neutral/65">
                    Atur departemen pengikat dan role hak akses default tiap jabatan baru sebelum disimpan.
                  </p>
                </div>
                {!autoCreateMasters ? (
                  <p className="rounded-lg border border-border bg-white p-4 text-center text-xs text-neutral/65">
                    Opsi auto-create master dinonaktifkan pada tab Preview Data. Aktifkan jika ingin membuat jabatan baru otomatis.
                  </p>
                ) : (meta?.missingMasters?.positionMappings?.length ?? 0) === 0 ? (
                  <p className="rounded-lg border border-border bg-white p-4 text-center text-xs text-neutral/65">
                    Tidak ada jabatan baru yang perlu dipetakan — seluruh jabatan sudah terdaftar.
                  </p>
                ) : (
                  (() => {
                    const mappings = meta?.missingMasters?.positionMappings ?? [];
                    const deptOptions = Array.from(
                      new Set([
                        ...(meta?.availableDepartments ?? []),
                        ...(meta?.missingMasters?.departments ?? []),
                      ]),
                    );
                    const resolvedDepts = mappings.map(
                      (m) => positionConfigs[m.name]?.departmentName ?? m.departmentName ?? '',
                    );
                    const uniqueDepts = new Set(resolvedDepts);
                    const bulkDeptValue = uniqueDepts.size === 1 ? (resolvedDepts[0] ?? '') : '';

                    const resolvedRoles = mappings.map(
                      (m) => positionConfigs[m.name]?.defaultRoleId ?? '',
                    );
                    const uniqueRoles = new Set(resolvedRoles);
                    const bulkRoleValue = uniqueRoles.size === 1 ? (resolvedRoles[0] ?? '') : '';

                    const applyBulkDepartment = (val: string) => {
                      setPositionConfigs((prev) => {
                        const next = { ...prev };
                        for (const m of mappings) {
                          next[m.name] = {
                            departmentName: val,
                            defaultRoleId: next[m.name]?.defaultRoleId ?? '',
                          };
                        }
                        return next;
                      });
                    };

                    const applyBulkRole = (val: string) => {
                      setPositionConfigs((prev) => {
                        const next = { ...prev };
                        for (const m of mappings) {
                          next[m.name] = {
                            departmentName: next[m.name]?.departmentName ?? m.departmentName ?? '',
                            defaultRoleId: val,
                          };
                        }
                        return next;
                      });
                    };

                    return (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 items-center gap-2 rounded-lg border border-primary/25 bg-primary/5 p-3 sm:grid-cols-12">
                          <div className="sm:col-span-4">
                            <span className="text-xs font-semibold text-primary">
                              Terapkan ke Semua ({mappings.length} Jabatan)
                            </span>
                          </div>
                          <div className="sm:col-span-4">
                            <Select
                              ariaLabel="Terapkan departemen ke semua jabatan"
                              value={bulkDeptValue}
                              onChange={applyBulkDepartment}
                              isSearchable
                              placeholder="— Pilih Departemen Semua —"
                              options={[
                                { value: '', label: '— Kosongkan Semua Departemen —' },
                                ...deptOptions.map((d) => ({ value: d, label: d })),
                              ]}
                            />
                          </div>
                          <div className="sm:col-span-4">
                            <Select
                              ariaLabel="Terapkan role default ke semua jabatan"
                              value={bulkRoleValue}
                              onChange={applyBulkRole}
                              isSearchable
                              isLoading={isLoadingRoles}
                              onMenuOpen={() => void onEnsureRoles?.()}
                              placeholder="— Pilih Role Semua —"
                              options={[
                                { value: '', label: '— Role Default Global —' },
                                ...roles.map((r) => ({ value: r.id, label: r.name })),
                              ]}
                            />
                          </div>
                        </div>

                        <div className="hidden grid-cols-12 gap-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-neutral/65 sm:grid">
                          <div className="sm:col-span-4">Jabatan</div>
                          <div className="sm:col-span-4">Departemen</div>
                          <div className="sm:col-span-4">Role</div>
                        </div>

                        <div className="max-h-[38vh] space-y-2 overflow-y-auto pr-1">
                          {mappings.map((m) => {
                            const cfg = positionConfigs[m.name] ?? {
                              departmentName: m.departmentName ?? '',
                              defaultRoleId: '',
                            };
                            return (
                              <div
                                key={m.name}
                                className="grid grid-cols-1 items-center gap-2 rounded-lg border border-border bg-white p-2.5 sm:grid-cols-12"
                              >
                                <div className="sm:col-span-4">
                                  <span className="text-xs font-semibold text-neutral">{m.name}</span>
                                </div>
                                <div className="sm:col-span-4">
                                  <Select
                                    ariaLabel={`Departemen untuk ${m.name}`}
                                    value={cfg.departmentName}
                                    onChange={(val) =>
                                      setPositionConfigs((prev) => ({
                                        ...prev,
                                        [m.name]: { ...cfg, departmentName: val },
                                      }))
                                    }
                                    isSearchable
                                    placeholder="— Pilih Departemen —"
                                    options={[
                                      { value: '', label: '— Pilih Departemen —' },
                                      ...deptOptions.map((d) => ({ value: d, label: d })),
                                    ]}
                                  />
                                </div>
                                <div className="sm:col-span-4">
                                  <Select
                                    ariaLabel={`Role default untuk ${m.name}`}
                                    value={cfg.defaultRoleId}
                                    onChange={(val) =>
                                      setPositionConfigs((prev) => ({
                                        ...prev,
                                        [m.name]: { ...cfg, defaultRoleId: val },
                                      }))
                                    }
                                    isSearchable
                                    isLoading={isLoadingRoles}
                                    onMenuOpen={() => void onEnsureRoles?.()}
                                    placeholder="— Role Default Global —"
                                    options={[
                                      { value: '', label: '— Role Default Global —' },
                                      ...roles.map((r) => ({ value: r.id, label: r.name })),
                                    ]}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()
                )}
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <SearchInput
                    value={search}
                    onChange={setSearch}
                    placeholder="Cari nama, NIP, NIK KTP, bagian, atau jabatan..."
                    clearLabel={t.common.clear}
                    className="flex-1"
                  />
                  <Select
                    value={filter}
                    onChange={setFilter}
                    ariaLabel="Filter data"
                    options={[
                      { value: '', label: 'Semua Data' },
                      { value: 'new_masters', label: 'Master Baru (Auto)' },
                      { value: 'warnings', label: 'Dengan Peringatan' },
                    ]}
                    className="sm:w-48"
                  />
                </div>

                {activeWarningRowCount > 0 ? (
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                    <span>
                      Ditemukan <strong>{activeWarningRowCount} baris</strong> dengan peringatan (NIP otomatis, Bagian kosong, atau Jabatan kosong) pada daftar yang dimuat. Klik tombol <strong>Perbaiki</strong> di kolom Aksi untuk melengkapinya sebelum import.
                    </span>
                  </div>
                ) : null}

                <div
                  ref={scrollContainerRef}
                  onScroll={handleTableScroll}
                  className="max-h-[45vh] overflow-auto rounded-xl border border-border"
                >
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-surface text-neutral/80">
                      <tr className="border-b border-border">
                        <th className="px-3 py-2 font-semibold">No.</th>
                        <th className="px-3 py-2 font-semibold">NIP</th>
                        <th className="px-3 py-2 font-semibold">Nama</th>
                        <th className="px-3 py-2 font-semibold">Bagian</th>
                        <th className="px-3 py-2 font-semibold">Jabatan</th>
                        <th className="px-3 py-2 font-semibold">Golongan</th>
                        <th className="px-3 py-2 font-semibold">Wilayah</th>
                        <th className="px-3 py-2 font-semibold">Masa Kerja</th>
                        <th className="px-3 py-2 font-semibold">Status</th>
                        <th className="px-3 py-2 text-right font-semibold">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-card">
                      {effectiveRows.map((row, idx) => {
                        const hasWarn = row.warnings.length > 0;
                        return (
                          <tr
                            key={row.rowNumber}
                            className={
                              hasWarn
                                ? 'bg-amber-50/75 hover:bg-amber-100/60'
                                : 'hover:bg-surface/40'
                            }
                          >
                            <td className="px-3 py-2 tabular-nums text-neutral/65">{idx + 1}</td>
                            <td className="px-3 py-2 font-mono text-neutral">{row.employeeNumber}</td>
                            <td className="px-3 py-2 font-medium text-neutral">
                              <div className="flex items-center gap-1.5">
                                {hasWarn ? (
                                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                                ) : null}
                                <span>{row.fullName}</span>
                              </div>
                              {row.nikKtp ? (
                                <div className="text-[11px] text-neutral/60">KTP: {row.nikKtp}</div>
                              ) : null}
                              {hasWarn ? (
                                <div className="mt-1 flex flex-wrap gap-1">
                                  {row.warnings.map((w, wIdx) => (
                                    <span
                                      key={wIdx}
                                      className="inline-flex items-center rounded-md border border-amber-300 bg-amber-100/90 px-1.5 py-0.5 text-[10.5px] font-medium text-amber-800"
                                    >
                                      {w}
                                    </span>
                                  ))}
                                </div>
                              ) : row.isFixed ? (
                                <div className="mt-1">
                                  <Badge variant="tertiary">Diperbaiki</Badge>
                                </div>
                              ) : null}
                            </td>
                            <td className="px-3 py-2">
                              <div className="flex flex-wrap items-center gap-1">
                                <span className={!row.departmentName ? 'font-medium text-amber-700' : ''}>
                                  {row.departmentName ?? '— Kosong —'}
                                </span>
                                {row.departmentIsNew ? <Badge variant="secondary">Baru</Badge> : null}
                              </div>
                            </td>
                            <td className="px-3 py-2">
                              <div className="flex flex-wrap items-center gap-1">
                                <span className={!row.positionName ? 'font-medium text-amber-700' : ''}>
                                  {row.positionName ?? '— Kosong —'}
                                </span>
                                {row.positionIsNew ? <Badge variant="secondary">Baru</Badge> : null}
                              </div>
                            </td>
                            <td className="px-3 py-2">
                              <div className="flex flex-wrap items-center gap-1">
                                <span>{row.rankGrade ?? '-'}</span>
                                {row.gradeIsNew ? <Badge variant="secondary">Baru</Badge> : null}
                              </div>
                            </td>
                            <td className="px-3 py-2">
                              <div className="flex flex-wrap items-center gap-1">
                                <span>{row.locationName ?? '-'}</span>
                                {row.locationIsNew ? <Badge variant="secondary">Baru</Badge> : null}
                              </div>
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap text-neutral/80 tabular-nums">
                              {formatWorkTenure(row.workTenureMonths, row.joinDate)}
                            </td>
                            <td className="px-3 py-2">
                              <Badge variant="neutral">{row.employmentStatus}</Badge>
                            </td>
                            <td className="px-3 py-2 text-right">
                              {hasWarn || row.isFixed || Boolean(rowOverrides[row.rowNumber]) ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant={hasWarn ? 'secondary' : 'ghost'}
                                  onClick={() => openFixRowModal(row)}
                                  className="h-7 px-2 text-xs"
                                >
                                  <Wrench className="h-3 w-3" aria-hidden="true" />
                                  <span>{hasWarn ? 'Perbaiki' : 'Ubah'}</span>
                                </Button>
                              ) : null}
                            </td>
                          </tr>
                        );
                      })}
                      {effectiveRows.length === 0 && !isFetchingMore ? (
                        <tr>
                          <td colSpan={9} className="px-3 py-6 text-center text-neutral/60">
                            Tidak ada baris yang cocok dengan pencarian/filter.
                          </td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                  <ImportInfiniteScrollSentinel
                    isFetchingMore={isFetchingMore}
                    sentinelRef={sentinelRef}
                  />
                </div>

                <p className="text-xs tabular-nums text-neutral/65">
                  Menampilkan {rows.length} dari {totalFiltered} data terfilter.
                </p>
                <ConfirmDialog
        isOpen={confirmExportAccountsOpen}
        variant="primary"
        title="Export Excel Akun Pegawai Baru?"
        description="Daftar akun pegawai baru hasil import akan diekspor ke file Excel (.xlsx)."
        confirmLabel="Export Excel"
        cancelLabel={t.common.cancel}
        isLoading={isDownloadingAccounts}
        onConfirm={() => void handleDownloadAccountsExcel()}
        onCancel={() => setConfirmExportAccountsOpen(false)}
      />
    </>
            )}

            <ImportPreviewFooter
              onBackToUpload={() => setStep('upload')}
              onCancel={resetAndClose}
              onApply={handleApply}
              cancelLabel={t.common.cancel}
              applyLabel={`Terapkan & Simpan (${meta?.totalRows ?? 0} Pegawai)`}
              isLoading={isLoading}
              applyDisabled={!meta || meta.totalRows === 0}
            />
          </div>
        )}
      </div>
  );

  return (
    <>
      <ImportContainerShell
        mode={mode}
        isOpen={isOpen}
        title={modalTitle}
        size={step === 'preview' ? '2xl' : 'xl'}
        onClose={resetAndClose}
      >
        {body}
      </ImportContainerShell>

      <Modal
        isOpen={Boolean(editingRow)}
        title={editingRow ? `Perbaiki Data — ${editingRow.fullName}` : 'Perbaiki Data'}
        size="sm"
        onClose={() => setEditingRow(null)}
      >
        {editingRow ? (
          <form onSubmit={handleSaveRowFix} className="space-y-4">
            {(editingRow.warnings?.length ?? 0) > 0 ? (
              <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <span>
                  Peringatan baris #{editingRow.rowNumber}: {editingRow.warnings.join(', ')}
                </span>
              </div>
            ) : null}

            <FormField id="fix-row-nip" label="NIP" required>
              <Input
                id="fix-row-nip"
                value={editNip}
                onChange={(e) => setEditNip(e.target.value)}
                placeholder="Masukkan NIP pegawai"
                required
              />
            </FormField>

            <FormField id="fix-row-dept" label="Bagian / Departemen">
              <Select
                id="fix-row-dept"
                options={deptFixOptions}
                value={deptFixOptions.some((o) => o.value === editDeptName) ? editDeptName : '__custom__'}
                onChange={(val) => {
                  setEditDeptName(val);
                  if (val !== '__custom__') setEditCustomDept('');
                }}
                isSearchable
              />
              {(editDeptName === '__custom__' ||
                (editDeptName !== '' && !deptFixOptions.some((o) => o.value === editDeptName))) ? (
                <Input
                  className="mt-2"
                  value={editDeptName === '__custom__' ? editCustomDept : editDeptName}
                  onChange={(e) => {
                    setEditDeptName('__custom__');
                    setEditCustomDept(e.target.value);
                  }}
                  placeholder="Ketik nama Bagian / Departemen"
                />
              ) : null}
            </FormField>

            <FormField id="fix-row-pos" label="Jabatan">
              <Select
                id="fix-row-pos"
                options={posFixOptions}
                value={posFixOptions.some((o) => o.value === editPosName) ? editPosName : '__custom__'}
                onChange={(val) => {
                  setEditPosName(val);
                  if (val !== '__custom__') setEditCustomPos('');
                }}
                isSearchable
              />
              {(editPosName === '__custom__' ||
                (editPosName !== '' && !posFixOptions.some((o) => o.value === editPosName))) ? (
                <Input
                  className="mt-2"
                  value={editPosName === '__custom__' ? editCustomPos : editPosName}
                  onChange={(e) => {
                    setEditPosName('__custom__');
                    setEditCustomPos(e.target.value);
                  }}
                  placeholder="Ketik nama Jabatan"
                />
              ) : null}
            </FormField>

            <FormField id="fix-row-grade" label="Golongan">
              <Select
                id="fix-row-grade"
                options={gradeFixOptions}
                value={gradeFixOptions.some((o) => o.value === editGradeName) ? editGradeName : '__custom__'}
                onChange={(val) => {
                  setEditGradeName(val);
                  if (val !== '__custom__') setEditCustomGrade('');
                }}
                isSearchable
              />
              {(editGradeName === '__custom__' ||
                (editGradeName !== '' && !gradeFixOptions.some((o) => o.value === editGradeName))) ? (
                <Input
                  className="mt-2"
                  value={editGradeName === '__custom__' ? editCustomGrade : editGradeName}
                  onChange={(e) => {
                    setEditGradeName('__custom__');
                    setEditCustomGrade(e.target.value);
                  }}
                  placeholder="Ketik nama Golongan"
                />
              ) : null}
            </FormField>

            <div className="flex justify-end gap-2 border-t border-border pt-3">
              <Button type="button" variant="secondary" onClick={() => setEditingRow(null)}>
                {t.common.cancel}
              </Button>
              <Button type="submit" variant="primary">
                Simpan Perbaikan
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>

      <ConfirmDialog
        isOpen={confirmWarningOpen}
        variant="primary"
        icon={<AlertTriangle className="h-5 w-5 text-amber-600" />}
        title="Terdapat Data dengan Peringatan"
        description={`Masih ada ${activeWarningRowCount} baris data dengan peringatan yang belum diperbaiki. Tetap lanjutkan proses import data pegawai?`}
        confirmLabel="Tetap Lanjutkan"
        cancelLabel="Perbaiki Dulu"
        isLoading={isLoading}
        onCancel={() => setConfirmWarningOpen(false)}
        onConfirm={() => {
          setConfirmWarningOpen(false);
          void executeApply();
        }}
      />
      <ConfirmDialog
        isOpen={confirmExportAccountsOpen}
        variant="primary"
        title="Export Excel Akun Pegawai Baru?"
        description="Daftar akun pegawai baru hasil import akan diekspor ke file Excel (.xlsx)."
        confirmLabel="Export Excel"
        cancelLabel={t.common.cancel}
        isLoading={isDownloadingAccounts}
        onConfirm={() => void handleDownloadAccountsExcel()}
        onCancel={() => setConfirmExportAccountsOpen(false)}
      />
    </>
  );
}
