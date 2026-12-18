import { useState, type ChangeEvent } from 'react';
import { AsyncSelect, Badge, Button, Checkbox, Select, Skeleton } from '../../components/atoms';
import {
  AlertBanner,
  FormField,
  ImportContainerShell,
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
import { pollAsyncJobUntilDone, type AsyncJobState } from '../jobs/jobs.api';
import {
  applyAttendanceImportApi,
  downloadAttendanceImportTemplateApi,
  previewAttendanceImportApi,
  type AttendanceImportRowPreview,
} from './attendance.api';

interface AttendanceExcelImportModalProps {
  isOpen: boolean;
  mode?: 'modal' | 'page';
  onClose: () => void;
  onSuccess: (message: string) => void;
}

interface AttendancePreviewMeta {
  sheetName: string;
  periodLabel: string;
  detectedYear: number;
  totalEmployees: number;
  totalEntries: number;
  unmatchedCount: number;
  noUserAccountCount: number;
}

export function AttendanceExcelImportModal({
  isOpen,
  mode = 'modal',
  onClose,
  onSuccess,
}: AttendanceExcelImportModalProps) {
  const { t } = useI18n();
  const currentYear = new Date().getFullYear();
  const [step, setStep] = useState<'upload' | 'processing' | 'preview'>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [year, setYear] = useState<string>(String(currentYear));
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);
  const [overwriteExisting, setOverwriteExisting] = useState(true);

  const [jobId, setJobId] = useState<string | null>(null);
  const [jobState, setJobState] = useState<AsyncJobState | null>(null);
  const [meta, setMeta] = useState<AttendancePreviewMeta | null>(null);
  const [filter, setFilter] = useState('');

  const [employeeOverrides, setEmployeeOverrides] = useState<
    Record<string, { id: string; label: string }>
  >({});
  const [isLoading, setIsLoading] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    rows,
    hasMore,
    totalFiltered,
    isFetchingMore,
    search,
    setSearch,
    scrollContainerRef,
    sentinelRef,
    handleTableScroll,
    resetPreviewState,
  } = useImportPreviewPagination<AttendanceImportRowPreview, AttendancePreviewMeta>({
    step,
    jobId,
    filter,
    unexpectedError: t.errors.unexpected,
    networkError: t.errors.network,
    onMeta: setMeta,
    onError: setError,
  });

  const resetAndClose = () => {
    setStep('upload');
    setSelectedFile(null);
    setYear(String(currentYear));
    setOverwriteExisting(true);
    setJobId(null);
    setJobState(null);
    setMeta(null);
    resetPreviewState();
    setFilter('');
    setEmployeeOverrides({});
    setError(null);
    onClose();
  };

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
      const started = await previewAttendanceImportApi(selectedFile, Number(year) || undefined);
      setJobId(started.jobId);
      await pollAsyncJobUntilDone(started.jobId, setJobState, ['ready']);
      setEmployeeOverrides({});
      setStep('preview');
    } catch (err) {
      setError(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
      setStep('upload');
    } finally {
      setIsLoading(false);
    }
  };

  const resolvedOverrideCount = Object.values(employeeOverrides).filter((v) => Boolean(v.id)).length;
  const remainingUnmatchedCount = Math.max(0, (meta?.unmatchedCount ?? 0) - resolvedOverrideCount);
  const noUserAccountCount = meta?.noUserAccountCount ?? 0;
  const totalProblemCount = remainingUnmatchedCount + noUserAccountCount;

  const handleRequestApply = () => {
    if (!jobId) return;
    if (totalProblemCount > 0) {
      setIsConfirmOpen(true);
      return;
    }
    void handleApply();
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
      const started = await applyAttendanceImportApi({
        jobId,
        overrides,
        overwriteExisting,
      });
      let finalResult = started.result;
      if (started.status !== 'completed') {
        const doneState = await pollAsyncJobUntilDone(started.jobId, setJobState, ['completed']);
        finalResult = doneState.result as
          | { savedLogs: number; skippedExisting: number; skippedEmployees: { excelName: string; reason: string }[] }
          | undefined;
      }
      if (finalResult) {
        const skipInfo =
          finalResult.skippedEmployees.length > 0
            ? ` (${finalResult.skippedEmployees.length} pegawai dilewati karena belum dipetakan/belum punya akun)`
            : '';
        onSuccess(`Import absensi berhasil: ${finalResult.savedLogs} log tersimpan${skipInfo}.`);
      } else {
        onSuccess('Import absensi berhasil disimpan.');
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

  const handleDownloadTemplate = async () => {
    setIsDownloadingTemplate(true);
    setError(null);
    try {
      await downloadAttendanceImportTemplateApi({ year: Number(year) || currentYear });
    } catch (err) {
      setError(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsDownloadingTemplate(false);
    }
  };

  const modalTitle =
    step === 'upload'
      ? 'Import Absensi Harian dari Excel'
      : step === 'processing'
        ? 'Memproses File Absensi...'
        : `Pratinjau Absensi (${meta?.periodLabel ?? ''})`;

  const body = (
    <>
      <div className="space-y-4">
        {error ? <AlertBanner variant="error" message={error} /> : null}

        {step === 'upload' ? (
          <ImportUploadStep
            inputId="att-excel-file"
            selectedFile={selectedFile}
            description={
              <>
                Mendukung format matriks <strong>ABSENSI KARYAWAN BTL.xlsx</strong> maupun template datar. Diproses di latar belakang oleh worker.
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
              <FormField id="att-import-year" label="Tahun Default (jika header hanya DD/MM)">
                <Select
                  id="att-import-year"
                  value={year}
                  onChange={setYear}
                  options={yearOptions}
                />
              </FormField>
            </div>
          </ImportUploadStep>
        ) : step === 'processing' ? (
          <ImportProcessingStep jobState={jobState} />
        ) : (
          <div className="animate-card-enter space-y-4">
            {meta ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-border bg-surface/50 p-3">
                  <p className="text-xs text-neutral/65">Pegawai Terdeteksi</p>
                  <p className="text-lg font-bold tabular-nums text-neutral">{meta.totalEmployees}</p>
                </div>
                <div className="rounded-xl border border-border bg-surface/50 p-3">
                  <p className="text-xs text-neutral/65">Total Log Harian</p>
                  <p className="text-lg font-bold tabular-nums text-primary">{meta.totalEntries}</p>
                </div>
                <div className="rounded-xl border border-border bg-surface/50 p-3">
                  <p className="text-xs text-neutral/65">Belum Cocok</p>
                  <p className="text-lg font-bold tabular-nums text-secondary">
                    {meta.unmatchedCount}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-surface/50 p-3">
                  <p className="text-xs text-neutral/65">Tanpa Akun User</p>
                  <p className="text-lg font-bold tabular-nums text-danger">
                    {meta.noUserAccountCount}
                  </p>
                </div>
              </div>
            ) : null}

            {totalProblemCount > 0 ? (
              <AlertBanner
                variant="error"
                title="Data Bermasalah Terdeteksi"
                message={`Terdapat ${totalProblemCount} data pegawai bermasalah (${remainingUnmatchedCount} perlu mapping, ${noUserAccountCount} belum punya akun user). Data tersebut akan dilewati jika tidak diperbaiki.`}
                action={
                  remainingUnmatchedCount > 0 ? (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setFilter('unmatched')}
                    >
                      Lihat Perlu Mapping
                    </Button>
                  ) : undefined
                }
              />
            ) : null}

            <div className="rounded-xl border border-border bg-surface/40 p-3">
              <Checkbox
                id="att-import-overwrite"
                checked={overwriteExisting}
                onChange={(e) => setOverwriteExisting(e.target.checked)}
                label="Timpa data absensi jika pegawai sudah memiliki log pada tanggal yang sama"
              />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Cari nama di Excel atau nama pegawai cocok..."
                clearLabel={t.common.clear}
                className="flex-1"
              />
              <Select
                value={filter}
                onChange={setFilter}
                ariaLabel="Filter status mapping"
                options={[
                  { value: '', label: 'Semua Pegawai' },
                  { value: 'unmatched', label: 'Perlu Mapping' },
                  { value: 'no_user_account', label: 'Belum Punya Akun' },
                  { value: 'matched', label: 'Sudah Cocok' },
                ]}
                className="sm:w-48"
              />
            </div>

            <div
              ref={scrollContainerRef}
              onScroll={handleTableScroll}
              className="max-h-[42vh] overflow-auto rounded-xl border border-border"
            >
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 z-10 bg-surface text-neutral/80">
                  <tr className="border-b border-border">
                    <th className="px-3 py-2 font-semibold">No.</th>
                    <th className="px-3 py-2 font-semibold">Nama</th>
                    <th className="min-w-[230px] px-3 py-2 font-semibold">Pemetaan Pegawai</th>
                    <th className="px-3 py-2 font-semibold">Ringkasan (Hari)</th>
                    <th className="px-3 py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card">
                  {rows.map((row, idx) => {
                    const override = employeeOverrides[row.excelName];
                    const effectiveId = override?.id ?? row.matchedEmployeeId ?? '';
                    const displayExcelName = row.excelName.replace(/\s*\([^)]*\)\s*$/, '').trim() || row.excelName;
                    const selectedOption = override
                      ? { value: override.id, label: override.label }
                      : row.matchedEmployeeId && row.matchedEmployeeName
                        ? {
                            value: row.matchedEmployeeId,
                            label: row.matchedEmployeeName,
                          }
                        : null;

                    return (
                      <tr key={row.rowNumber} className="hover:bg-surface/40">
                        <td className="px-3 py-2 tabular-nums text-neutral/65">{idx + 1}</td>
                        <td className="px-3 py-2 font-medium text-neutral">{displayExcelName}</td>
                        <td className="px-3 py-2">
                          <AsyncSelect
                            value={effectiveId}
                            selectedOption={selectedOption}
                            staticPrefixOptions={[{ value: '', label: '— Lewati / Tidak Dipilih —' }]}
                            onChange={(val, opt) => {
                              setEmployeeOverrides((prev) => ({
                                ...prev,
                                [row.excelName]: {
                                  id: val,
                                  label: opt?.label ?? val,
                                },
                              }));
                            }}
                            loadOptions={(p) => loadEmployeeSelectOptions(p, { nameOnly: true })}
                            placeholder="Pilih pegawai..."
                          />
                        </td>
                        <td className="px-3 py-2 tabular-nums text-neutral/80">
                          <div className="flex flex-wrap gap-1">
                            <span>Hadir: {row.summary.present}</span>
                            {row.summary.tl > 0 ? <span>· TL: {row.summary.tl}</span> : null}
                            {row.summary.sick > 0 ? <span>· S: {row.summary.sick}</span> : null}
                            {row.summary.excused > 0 ? <span>· I: {row.summary.excused}</span> : null}
                            {row.summary.leave > 0 ? <span>· C: {row.summary.leave}</span> : null}
                            {row.summary.absent > 0 ? <span>· TK: {row.summary.absent}</span> : null}
                          </div>
                        </td>
                        <td className="px-3 py-2">
                          {override?.id ? (
                            <Badge variant="tertiary">Dipilih Manual</Badge>
                          ) : row.matchStatus === 'matched' ? (
                            <Badge variant="tertiary">Cocok</Badge>
                          ) : row.matchStatus === 'no_user_account' ? (
                            <Badge variant="secondary">Belum Punya Akun</Badge>
                          ) : (
                            <Badge variant="secondary">Perlu Mapping</Badge>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {rows.length === 0 && !isFetchingMore ? (
                    <tr>
                      <td colSpan={5} className="px-3 py-6 text-center text-neutral/60">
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
              Menampilkan {rows.length} dari {totalFiltered} pegawai terfilter.
            </p>

            <ImportPreviewFooter
              onBackToUpload={() => setStep('upload')}
              onCancel={resetAndClose}
              onApply={handleRequestApply}
              cancelLabel={t.common.cancel}
              applyLabel="Terapkan & Simpan Absensi"
              isLoading={isLoading}
              applyDisabled={!meta || meta.totalEmployees === 0}
            />
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        onCancel={() => setIsConfirmOpen(false)}
        onConfirm={() => void handleApply()}
        title="Konfirmasi Terapkan Import Absensi"
        description={`Masih ada ${totalProblemCount} data yang perlu diperbaiki (${remainingUnmatchedCount} belum dipetakan, ${noUserAccountCount} belum punya akun user) dan akan dilewati. Tetap terapkan import sekarang?`}
        confirmLabel="Tetap Terapkan"
        cancelLabel="Periksa Kembali"
      />
    </>
  );

  return (
    <ImportContainerShell
      mode={mode}
      isOpen={isOpen}
      title={modalTitle}
      size={step === 'preview' ? '2xl' : 'xl'}
      onClose={resetAndClose}
    >
      {body}
    </ImportContainerShell>
  );
}
