import { FileCheck2, FileUp, Trash2 } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { validateEmployeeUploadFile } from '../../features/employees/employees.api';
import { Button } from '../atoms';

interface FileUploadFieldProps {
  selectedFile: File | null;
  existingUrl?: string | null;
  onSelectFile: (file: File | null) => void;
  onClearExisting?: () => void;
  disabled?: boolean;
  label?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function FileUploadField({
  selectedFile,
  existingUrl,
  onSelectFile,
  onClearExisting,
  disabled = false,
  label = 'Pilih File (PDF / Gambar, maks 10 MB)',
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validationError = validateEmployeeUploadFile(file);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }
    setErrorMsg(null);
    onSelectFile(file);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          disabled={disabled}
          className="hidden"
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="h-10 border border-dashed border-primary/40 bg-primary/5 px-3.5 text-xs font-semibold text-primary hover:bg-primary/10"
        >
          <FileUp className="h-4 w-4" aria-hidden="true" />
          <span>{label}</span>
        </Button>

        {selectedFile ? (
          <div className="inline-flex items-center gap-2 rounded-xl border border-tertiary/30 bg-tertiary/10 px-3 py-1.5 text-xs text-neutral">
            <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span className="max-w-[200px] truncate font-medium text-primary">
              {selectedFile.name}
            </span>
            <span className="text-[11px] text-neutral/60 tabular-nums">
              ({formatBytes(selectedFile.size)})
            </span>
            <button
              type="button"
              onClick={() => onSelectFile(null)}
              disabled={disabled}
              aria-label="Hapus file terpilih"
              className="rounded p-0.5 text-danger hover:bg-danger/10"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : existingUrl ? (
          <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface/60 px-3 py-1.5 text-xs text-neutral">
            <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span className="font-medium">File tersimpan</span>
            {onClearExisting ? (
              <button
                type="button"
                onClick={onClearExisting}
                disabled={disabled}
                aria-label="Hapus file tersimpan"
                className="rounded p-0.5 text-danger hover:bg-danger/10"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {errorMsg ? <p className="text-xs font-medium text-danger">{errorMsg}</p> : null}
    </div>
  );
}
