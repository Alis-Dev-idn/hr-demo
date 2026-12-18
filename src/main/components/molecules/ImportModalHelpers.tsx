import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import type { ChangeEvent, ReactNode, RefObject } from 'react';
import { Button, Skeleton } from '../atoms';
import { Modal } from '../organisms';
import type { AsyncJobState } from '../../features/jobs/jobs.api';

export function validateExcelFileSelection(
  e: ChangeEvent<HTMLInputElement>,
  setError: (msg: string | null) => void,
  setSelectedFile: (file: File | null) => void,
) {
  setError(null);
  const file = e.target.files?.[0] ?? null;
  if (!file) return;
  if (file.size > 10 * 1024 * 1024) {
    setError('Ukuran file Excel maksimal 10 MB.');
    return;
  }
  setSelectedFile(file);
}

export function ImportUploadStep({
  inputId,
  selectedFile,
  description,
  onFileChange,
  onCancel,
  onPreview,
  onDownloadTemplate,
  templateLabel = 'Download Template',
  isDownloadingTemplate = false,
  cancelLabel,
  isLoading,
  children,
}: Readonly<{
  inputId: string;
  selectedFile: File | null;
  description: ReactNode;
  onFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onCancel: () => void;
  onPreview: () => void;
  onDownloadTemplate?: () => void;
  templateLabel?: string;
  isDownloadingTemplate?: boolean;
  cancelLabel: string;
  isLoading: boolean;
  children?: ReactNode;
}>) {
  return (
    <div className="animate-card-enter space-y-4">
      <label
        htmlFor={inputId}
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-surface/50 px-6 py-8 text-center transition-colors hover:border-primary hover:bg-surface"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <FileSpreadsheet className="h-6 w-6" />
        </div>
        <div className="text-sm font-semibold text-neutral">
          {selectedFile ? selectedFile.name : 'Klik untuk memilih file Excel (.xlsx / .xls)'}
        </div>
        <p className="max-w-md text-xs text-neutral/65">{description}</p>
        <input id={inputId} type="file" accept=".xlsx,.xls" className="hidden" onChange={onFileChange} />
      </label>

      {children}

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {onDownloadTemplate ? (
            <Button
              type="button"
              variant="secondary"
              isLoading={isDownloadingTemplate}
              onClick={onDownloadTemplate}
            >
              <Download className="h-4 w-4" />
              {templateLabel}
            </Button>
          ) : null}
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Button type="button" variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant="primary"
            isLoading={isLoading}
            disabled={!selectedFile}
            onClick={onPreview}
          >
            <Upload className="h-4 w-4" />
            Analisis & Pratinjau
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ImportProcessingStep({ jobState }: Readonly<{ jobState: AsyncJobState | null }>) {
  return (
    <div className="animate-card-enter space-y-4 py-8 text-center" aria-live="polite">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <FileSpreadsheet className="h-6 w-6 animate-pulse" />
      </div>
      <p className="text-sm font-semibold text-neutral">
        {jobState?.message ?? 'Menghubungi worker...'}
      </p>
      <div className="mx-auto h-2.5 w-full max-w-md overflow-hidden rounded-full bg-surface">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300 ease-out"
          style={{ width: `${jobState?.progress ?? 20}%` }}
        />
      </div>
      <p className="text-xs tabular-nums text-neutral/65">{jobState?.progress ?? 20}%</p>
    </div>
  );
}

export function ImportJobProgressCard({ jobState }: Readonly<{ jobState: AsyncJobState | null }>) {
  if (!jobState) return null;
  return (
    <div className="space-y-1.5 rounded-xl border border-border bg-surface/50 p-3">
      <div className="flex items-center justify-between text-xs font-medium text-neutral">
        <span>{jobState.message}</span>
        <span className="tabular-nums">{jobState.progress}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-border">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${jobState.progress}%` }}
        />
      </div>
    </div>
  );
}

export function ImportInfiniteScrollSentinel({
  isFetchingMore,
  sentinelRef,
}: Readonly<{
  isFetchingMore: boolean;
  sentinelRef: RefObject<HTMLDivElement | null>;
}>) {
  return (
    <>
      {isFetchingMore ? (
        <div className="space-y-2 p-3">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
        </div>
      ) : null}
      <div ref={sentinelRef} className="h-2" />
    </>
  );
}

export function ImportPreviewFooter({
  onBackToUpload,
  onCancel,
  onApply,
  cancelLabel,
  applyLabel,
  isLoading,
  applyDisabled,
}: Readonly<{
  onBackToUpload: () => void;
  onCancel: () => void;
  onApply: () => void;
  cancelLabel: string;
  applyLabel: string;
  isLoading: boolean;
  applyDisabled: boolean;
}>) {
  return (
    <div className="flex flex-col-reverse gap-2 border-t border-border pt-3 sm:flex-row sm:justify-between">
      <Button type="button" variant="secondary" onClick={onBackToUpload}>
        Pilih File Lain
      </Button>
      <div className="flex flex-col-reverse gap-2 sm:flex-row">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button
          type="button"
          variant="primary"
          isLoading={isLoading}
          disabled={applyDisabled}
          onClick={onApply}
        >
          {applyLabel}
        </Button>
      </div>
    </div>
  );
}

export function ImportContainerShell({
  mode,
  isOpen,
  title,
  size,
  onClose,
  children,
}: Readonly<{
  mode: 'modal' | 'page';
  isOpen: boolean;
  title: string;
  size: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  onClose: () => void;
  children: ReactNode;
}>) {
  if (mode === 'page') return <>{children}</>;
  return (
    <Modal isOpen={isOpen} title={title} size={size} onClose={onClose}>
      {children}
    </Modal>
  );
}
