import { Check, Eye, Image as ImageIcon, Star, Trash2, Upload } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { Badge, Button, Card, Input } from '../../components/atoms';
import { AlertBanner, EmptyState } from '../../components/molecules';
import { ConfirmDialog, FilePreviewModal } from '../../components/organisms';
import { useI18n } from '../../config/i18n/context';
import { extractApiErrorMessage } from '../../lib/error';
import { notify } from '../../lib/toast';
import {
  deleteCompanyLogoApi,
  updateCompanyLogoApi,
  uploadCompanyLogoApi,
} from './settings.api';
import type { CompanyLogoItemDto } from './settings.schema';

interface CompanyLogoGalleryProps {
  logos: CompanyLogoItemDto[];
  canUpdate: boolean;
  onUpdated: (nextLogos: CompanyLogoItemDto[]) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function CompanyLogoGallery({
  logos,
  canUpdate,
  onUpdated,
}: CompanyLogoGalleryProps) {
  const { t } = useI18n();
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState('');
  const [previewLogo, setPreviewLogo] = useState<CompanyLogoItemDto | null>(null);
  const [deletingLogo, setDeletingLogo] = useState<CompanyLogoItemDto | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleUploadFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    setError(null);
    setIsUploading(true);
    try {
      let latestLogos = logos;
      for (const file of files) {
        if (file.size > 10 * 1024 * 1024) {
          throw new Error(`File "${file.name}" melebihi batas maksimal 10 MB.`);
        }
        const updated = await uploadCompanyLogoApi(file);
        latestLogos = updated.logos ?? [];
      }
      onUpdated(latestLogos);
      notify.success(`${files.length} logo perusahaan berhasil diunggah.`);
    } catch (err) {
      const msg = extractApiErrorMessage(err, t.errors.unexpected, t.errors.network);
      setError(msg);
      notify.error(msg);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSetPrimary = async (logoId: string) => {
    setError(null);
    try {
      const updated = await updateCompanyLogoApi(logoId, { isPrimary: true });
      onUpdated(updated.logos ?? []);
      notify.success('Logo utama perusahaan diperbarui.');
    } catch (err) {
      setError(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    }
  };

  const handleSaveLabel = async (logoId: string) => {
    if (!editingLabel.trim()) return;
    setError(null);
    try {
      const updated = await updateCompanyLogoApi(logoId, { label: editingLabel.trim() });
      onUpdated(updated.logos ?? []);
      setEditingId(null);
      notify.success('Label logo diperbarui.');
    } catch (err) {
      setError(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingLogo) return;
    setIsDeleting(true);
    setError(null);
    try {
      const updated = await deleteCompanyLogoApi(deletingLogo._id);
      onUpdated(updated.logos ?? []);
      setDeletingLogo(null);
      notify.success('Logo perusahaan dihapus.');
    } catch (err) {
      setError(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card padding="lg" className="animate-card-enter space-y-4">
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-bold text-neutral">
            Logo & Ikon Perusahaan
          </h2>
          <p className="text-xs text-neutral/65">
            Unggah satu atau beberapa logo (PNG, JPG, WebP, SVG · maks. 10 MB per file) untuk kebutuhan kop surat & export dokumen.
          </p>
        </div>
        {canUpdate ? (
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition-transform hover:bg-primary-hover active:scale-95 sm:text-sm">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{isUploading ? 'Mengunggah...' : 'Unggah Logo'}</span>
            <input
              type="file"
              multiple
              accept=".png,.jpg,.jpeg,.webp,.svg"
              className="hidden"
              disabled={isUploading}
              onChange={handleUploadFiles}
            />
          </label>
        ) : null}
      </div>

      {error ? <AlertBanner variant="error" message={error} /> : null}

      {logos.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="h-5 w-5" />}
          title="Belum ada logo perusahaan"
          description="Unggah logo pertama (maks. 10 MB) untuk keperluan export dokumen."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {logos.map((logo) => (
            <div
              key={logo._id}
              className="animate-card-enter flex flex-col justify-between rounded-xl border border-border bg-card p-3.5 shadow-xs transition-all hover:border-primary/50 hover:shadow-sm"
            >
              <div>
                <div
                  className="relative flex h-32 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface p-3"
                  style={{
                    backgroundImage:
                      'linear-gradient(45deg, rgba(19,35,27,0.04) 25%, transparent 25%), linear-gradient(-45deg, rgba(19,35,27,0.04) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(19,35,27,0.04) 75%), linear-gradient(-45deg, transparent 75%, rgba(19,35,27,0.04) 75%)',
                    backgroundSize: '16px 16px',
                    backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                  }}
                >
                  <img
                    src={logo.url}
                    alt={logo.label}
                    className="max-h-full max-w-full object-contain"
                  />
                  {logo.isPrimary ? (
                    <span className="absolute right-2 top-2">
                      <Badge variant="tertiary">Logo Utama</Badge>
                    </span>
                  ) : null}
                </div>

                <div className="mt-3 space-y-1">
                  {editingId === logo._id ? (
                    <div className="flex items-center gap-1.5">
                      <Input
                        value={editingLabel}
                        onChange={(e) => setEditingLabel(e.target.value)}
                        className="h-8 text-xs"
                        aria-label="Label logo"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => void handleSaveLabel(logo._id)}
                        aria-label="Simpan label"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!canUpdate}
                      onClick={() => {
                        setEditingId(logo._id);
                        setEditingLabel(logo.label);
                      }}
                      className="text-left text-sm font-semibold text-neutral hover:text-primary disabled:cursor-default"
                      title={canUpdate ? 'Klik untuk ubah label logo' : undefined}
                    >
                      {logo.label}
                    </button>
                  )}
                  <p className="text-xs tabular-nums text-neutral/60">
                    {formatBytes(logo.sizeBytes)} · {logo.mimeType.replace('image/', '').toUpperCase()}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2.5">
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setPreviewLogo(logo)}
                    aria-label={`Pratinjau ${logo.label}`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </Button>
                  {canUpdate && !logo.isPrimary ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => void handleSetPrimary(logo._id)}
                    >
                      <Star className="h-3.5 w-3.5" />
                      <span>Jadikan Utama</span>
                    </Button>
                  ) : null}
                </div>
                {canUpdate ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeletingLogo(logo)}
                    aria-label={`Hapus ${logo.label}`}
                    className="text-danger hover:bg-danger/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      <FilePreviewModal
        isOpen={Boolean(previewLogo)}
        fileUrl={previewLogo?.url ?? null}
        title={previewLogo?.label ?? 'Pratinjau Logo'}
        onClose={() => setPreviewLogo(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingLogo)}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" />}
        title="Hapus Logo Perusahaan"
        description={`Hapus logo "${deletingLogo?.label ?? ''}" secara permanen?`}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingLogo(null)}
      />
    </Card>
  );
}
