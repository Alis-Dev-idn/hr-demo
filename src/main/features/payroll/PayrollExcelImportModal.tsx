import { useState, type ChangeEvent } from 'react';
import { AsyncSelect, Badge, Button, Checkbox, Input, Select } from '../../components/atoms';
import {
  AlertBanner,
  FormField,
  ImportInfiniteScrollSentinel,
  ImportPreviewFooter,
  ImportProcessingStep,
  ImportUploadStep,
  SearchInput,
  validateExcelFileSelection,
} from '../../components/molecules';
import { ConfirmDialog, Modal } from '../../components/organisms';
import { useI18n } from '../../config/i18n/context';
import { loadEmployeeSelectOptions } from '../../lib/async-options';
import { extractApiErrorMessage } from '../../lib/error';
import { useImportPreviewPagination } from '../../lib/use-import-preview';
import { formatRp } from '../../utils';
import { pollAsyncJobUntilDone, type AsyncJobState } from '../jobs/jobs.api';
import {
  applyPayrollImportApi,
  downloadPayrollImportTemplateApi,
  previewPayrollImportApi,
  type PayrollImportPreviewMeta,
  type PayrollImportPreviewRow,
} from './payroll.api';

interface PayrollExcelImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string, payrollRunId?: string) => void;
}

const MONTH_OPTIONS = [
  { value: '1', label: 'Januari' },
  { value: '2', label: 'Februari' },
  { value: '3', label: 'Maret' },
  { value: '4', label: 'April' },
  { value: '5', label: 'Mei' },
  { value: '6', label: 'Juni' },
  { value: '7', label: 'Juli' },
  { value: '8', label: 'Agustus' },
  { value: '9', label: 'September' },
  { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' },
  { value: '12', label: 'Desember' },
];

export function PayrollExcelImportModal({
  isOpen,
  onClose,
  onSuccess,
}: PayrollExcelImportModalProps) {
  const { t } = useI18n();
  const now = new Date();
  const currentYear = now.getFullYear();

  const [step, setStep] = useState<'upload' | 'processing' | 'preview'>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [month, setMonth] = useState<string>(String(now.getMonth() + 1));
  const [year, setYear] = useState<string>(String(currentYear));
  const [notes, setNotes] = useState('');
  const [syncSalaryStructure, setSyncSalaryStructure] = useState(true);

  const [jobId, setJobId] = useState<string | null>(null);
  const [jobState, setJobState] = useState<AsyncJobState | null>(null);
  const [meta, setMeta] = useState<PayrollImportPreviewMeta | null>(null);
  const [filter, setFilter] = useState('');

  const [employeeOverrides, setEmployeeOverrides] = useState<
    Record<string, { id: string; label: string }>
  >({});
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    rows,
    totalFiltered,
    isFetchingMore,
    search,
    setSearch,
    scrollContainerRef,
    sentinelRef,
    handleTableScroll,
    resetPreviewState,
  } = useImportPreviewPagination<PayrollImportPreviewRow, PayrollImportPreviewMeta>({
    step,
    jobId,
    filter,
    unexpectedError: t.errors.unexpected,
    networkError: t.errors.network,
    onMeta: setMeta,
    onError: setError,
  });

  const resolvedOverrideCount = Object.values(employeeOverrides).filter((v) => Boolean(v.id)).length;
  const remainingUnmatchedCount = Math.max(0, (meta?.unmatchedCount ?? 0) - resolvedOverrideCount);

  const resetAndClose = () => {
    setStep('upload');
    setSelectedFile(null);
    setJobId(null);
    setJobState(null);
    setMeta(null);
    setFilter('');
    resetPreviewState();
    setEmployeeOverrides({});
    setIsConfirmOpen(false);
    setError(null);
    onClose();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    validateExcelFileSelection(e, setError, setSelectedFile);
  };

  const handleDownloadTemplate = async () => {
    setIsDownloadingTemplate(true);
    setError(null);
    try {
      await downloadPayrollImportTemplateApi();
    } catch (err) {
      setError(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsDownloadingTemplate(false);
    }
  };

  const handlePreview = async () => {
    if (!selectedFile) return;
    setIsLoading(true);
    setError(null);
    setStep('processing');
    try {
      const started = await previewPayrollImportApi(selectedFile);
      setJobId(started.jobId);
      const readyState = await pollAsyncJobUntilDone(started.jobId, setJobState, ['ready']);
      const resultMeta = readyState.result as PayrollImportPreviewMeta | undefined;
      if (resultMeta) setMeta(resultMeta);
      setStep('preview');
    } catch (err) {
      setError(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
      setStep('upload');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = async () => {
    if (!jobId) return;
    setIsConfirmOpen(false);
    setIsLoading(true);
    setError(null);
    setStep('processing');
    try {
      const overrides: Record<string, string> = {};
      for (const [k, v] of Object.entries(employeeOverrides)) {
        overrides[k] = v.id;
      }
      const started = await applyPayrollImportApi({
        jobId,
        month: Number(month),
        year: Number(year),
        notes: notes.trim() || undefined,
        syncSalaryStructure,
        overrides,
      });
      const doneState = await pollAsyncJobUntilDone(started.jobId, setJobState, ['completed']);
      const finalResult = doneState.result as
        | {
            payrollRunId: string;
            createdSlips: number;
            syncedStructures: number;
            skippedEmployees: string[];
          }
        | undefined;

      if (finalResult) {
        const skipInfo =
          finalResult.skippedEmployees.length > 0
            ? ` (${finalResult.skippedEmployees.length} baris dilewati karena belum cocok)`
            : '';
        onSuccess(
          `Import payroll berhasil: ${finalResult.createdSlips} slip gaji dibuat${skipInfo}.`,
          finalResult.payrollRunId,
        );
      } else {
        onSuccess('Import payroll berhasil disimpan.');
      }
      resetAndClose();
    } catch (err) {
      setError(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
      setStep('preview');
    } finally {
      setIsLoading(false);
    }
  };

  const yearOptions = Array.from({ length: 5 }, (_, idx) => {
    const y = String(currentYear - 1 + idx);
    return { value: y, label: y };
  });

  const modalTitle =
    step === 'upload'
      ? 'Import Payroll dari Excel'
      : step === 'processing'
        ? 'Memproses File Payroll...'
        : `Pratinjau Payroll (${meta?.totalRows ?? 0} Baris)`;

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={resetAndClose}
        title={modalTitle}
        size={step === 'preview' ? '2xl' : 'lg'}
      >
        <div className="space-y-4">
          {error ? <AlertBanner variant="error" message={error} /> : null}

          {step === 'upload' ? (
            <ImportUploadStep
              inputId="payroll-excel-file"
              selectedFile={selectedFile}
              description={
                <>
                  Mendukung format <strong>Template Payroll</strong> maupun format laporan gaji multi-sheet (
                  <strong>Pegawai/Capeg</strong>, <strong>Direktur</strong>, <strong>Komisaris</strong>,{' '}
                  <strong>Honor</strong>, <strong>Kontrak</strong>, <strong>Slip Gaji</strong>).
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
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField id="payroll-import-month" label="Periode Bulan">
                  <Select
                    id="payroll-import-month"
                    value={month}
                    onChange={setMonth}
                    options={MONTH_OPTIONS}
                  />
                </FormField>
                <FormField id="payroll-import-year" label="Periode Tahun">
                  <Select
                    id="payroll-import-year"
                    value={year}
                    onChange={setYear}
                    options={yearOptions}
                  />
                </FormField>
              </div>
              <FormField id="payroll-import-notes" label="Catatan Proses Payroll (Opsional)">
                <Input
                  id="payroll-import-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Gaji Pegawai & Direksi Juli 2026"
                />
              </FormField>
              <Checkbox
                id="payroll-sync-structure"
                checked={syncSalaryStructure}
                onChange={(e) => setSyncSalaryStructure(e.target.checked)}
                label="Sekaligus sinkronkan gaji pokok, PTKP, dan komponen tunjangan/potongan ke Struktur Gaji Pegawai"
              />
            </ImportUploadStep>
          ) : step === 'processing' ? (
            <ImportProcessingStep jobState={jobState} />
          ) : (
            <div className="animate-card-enter space-y-4">
              {meta ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-border bg-surface/50 p-3">
                    <p className="text-xs text-neutral/65">Total Baris Terbaca</p>
                    <p className="text-lg font-bold tabular-nums text-neutral">{meta.totalRows}</p>
                    <p className="text-[11px] text-neutral/55">
                      {meta.sheetsParsed.length} sheet diproses
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-surface/50 p-3">
                    <p className="text-xs text-neutral/65">Pegawai Cocok</p>
                    <p className="text-lg font-bold tabular-nums text-primary">{meta.matchedCount}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-surface/50 p-3">
                    <p className="text-xs text-neutral/65">Belum Cocok</p>
                    <p className="text-lg font-bold tabular-nums text-secondary">
                      {remainingUnmatchedCount}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-surface/50 p-3">
                    <p className="text-xs text-neutral/65">Total Gaji Bersih</p>
                    <p className="text-base font-bold tabular-nums text-neutral">
                      {formatRp(meta.totalNet)}
                    </p>
                  </div>
                </div>
              ) : null}

              {remainingUnmatchedCount > 0 ? (
                <AlertBanner
                  variant="error"
                  title="Data Belum Valid Terdeteksi"
                  message={`Terdapat ${remainingUnmatchedCount} baris pegawai yang belum cocok dengan master pegawai. Baris tersebut akan diabaikan/dilewati jika tidak dipetakan.`}
                  action={
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setFilter('unmatched')}
                    >
                      Lihat Belum Cocok
                    </Button>
                  }
                />
              ) : null}

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <SearchInput
                  value={search}
                  onChange={setSearch}
                  placeholder="Cari nama, NIK, atau nama sheet..."
                  className="flex-1"
                />
                <Select
                  value={filter}
                  onChange={setFilter}
                  ariaLabel="Filter status pencocokan"
                  options={[
                    { value: '', label: 'Semua Baris' },
                    { value: 'unmatched', label: 'Perlu Mapping' },
                    { value: 'matched', label: 'Sudah Cocok' },
                  ]}
                  className="sm:w-44"
                />
                <span className="text-xs text-neutral/60">
                  {rows.length} / {totalFiltered} baris
                </span>
              </div>

              <div
                ref={scrollContainerRef}
                onScroll={handleTableScroll}
                className="max-h-[46vh] overflow-auto rounded-xl border border-border"
              >
                <table className="w-full min-w-[920px] border-collapse text-left text-xs">
                  <thead className="sticky top-0 z-10 bg-surface text-[11px] font-semibold uppercase tracking-wide text-neutral/70">
                    <tr>
                      <th className="px-3 py-2.5">Sheet</th>
                      <th className="px-3 py-2.5">NIK / Nama Excel</th>
                      <th className="px-3 py-2.5">Pegawai Sistem</th>
                      <th className="px-3 py-2.5">PTKP</th>
                      <th className="px-3 py-2.5 text-right">Gaji Pokok</th>
                      <th className="px-3 py-2.5 text-right">Tunjangan</th>
                      <th className="px-3 py-2.5 text-right">Potongan + PPh</th>
                      <th className="px-3 py-2.5 text-right">Gaji Bersih</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-card">
                    {rows.map((row) => {
                      const key = String(row.rowIndex);
                      const override = employeeOverrides[key];
                      const effectiveId = override?.id ?? row.matchedEmployeeId ?? '';
                      const selectedOption = override
                        ? { value: override.id, label: override.label }
                        : row.matchedEmployeeId && row.matchedEmployeeName
                          ? {
                              value: row.matchedEmployeeId,
                              label: row.matchedEmployeeName,
                            }
                          : null;

                      return (
                        <tr key={key} className="hover:bg-surface/40">
                          <td className="px-3 py-2">
                            <Badge variant="neutral">{row.sheetName}</Badge>
                          </td>
                          <td className="px-3 py-2">
                            <div className="font-semibold text-neutral">{row.excelName}</div>
                            <div className="text-[11px] text-neutral/60">
                              {row.excelNik ? `NIK: ${row.excelNik}` : `Baris ${row.rowNumber}`}
                            </div>
                          </td>
                          <td className="min-w-[220px] px-3 py-2">
                            {row.matchedEmployeeId && !override ? (
                              <div>
                                <div className="font-medium text-primary">
                                  {row.matchedEmployeeName}
                                </div>
                                <div className="text-[11px] text-neutral/60">
                                  {row.matchedEmployeeNumber}
                                </div>
                              </div>
                            ) : (
                              <AsyncSelect
                                value={effectiveId}
                                selectedOption={selectedOption}
                                staticPrefixOptions={[{ value: '', label: '— Lewati / Tidak Dipilih —' }]}
                                placeholder="Pilih pegawai..."
                                loadOptions={(p) => loadEmployeeSelectOptions(p, { nameOnly: true })}
                                onChange={(val, opt) => {
                                  if (!val) {
                                    setEmployeeOverrides((prev) => {
                                      const next = { ...prev };
                                      delete next[key];
                                      return next;
                                    });
                                  } else {
                                    setEmployeeOverrides((prev) => ({
                                      ...prev,
                                      [key]: { id: val, label: opt?.label ?? val },
                                    }));
                                  }
                                }}
                              />
                            )}
                            {!effectiveId ? (
                              <span className="text-[11px] text-secondary">
                                Akan dilewati jika tidak dipilih
                              </span>
                            ) : null}
                          </td>
                          <td className="px-3 py-2">
                            <Badge variant="tertiary">{row.ptkpStatus}</Badge>
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums">
                            {formatRp(row.baseSalary)}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums">
                            {formatRp(row.totalAllowance)}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums">
                            {formatRp(row.totalDeduction)}
                          </td>
                          <td className="px-3 py-2 text-right font-semibold tabular-nums text-neutral">
                            {formatRp(row.netSalary)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <ImportInfiniteScrollSentinel
                  sentinelRef={sentinelRef}
                  isFetchingMore={isFetchingMore}
                />
              </div>

              <ImportPreviewFooter
                onBackToUpload={() => setStep('upload')}
                onCancel={resetAndClose}
                onApply={() => setIsConfirmOpen(true)}
                cancelLabel={t.common.cancel}
                applyLabel="Buat Proses Payroll"
                isLoading={isLoading}
                applyDisabled={totalFiltered === 0}
              />
            </div>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        variant={remainingUnmatchedCount > 0 ? 'danger' : 'primary'}
        title={
          remainingUnmatchedCount > 0
            ? 'Abaikan Data Belum Valid & Buat Payroll?'
            : 'Konfirmasi Import Payroll Excel?'
        }
        description={
          remainingUnmatchedCount > 0
            ? `Masih terdapat ${remainingUnmatchedCount} baris data pegawai yang belum cocok / belum dipetakan. Baris tersebut akan diabaikan saat membuat Proses Payroll periode ${MONTH_OPTIONS.find((m) => m.value === month)?.label ?? month} ${year}. Tetap lanjutkan?`
            : `Sistem akan membuat Proses Payroll (status Draft) untuk periode ${MONTH_OPTIONS.find((m) => m.value === month)?.label ?? month} ${year} beserta slip gaji seluruh pegawai yang cocok.`
        }
        confirmLabel={remainingUnmatchedCount > 0 ? 'Ya, Abaikan & Buat' : 'Ya, Import Payroll'}
        cancelLabel={t.common.cancel}
        isLoading={isLoading}
        onConfirm={() => void handleApply()}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  );
}
