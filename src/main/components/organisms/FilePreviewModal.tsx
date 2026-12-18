import { Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button, Skeleton } from '../atoms';
import { Modal } from './Modal';

interface FilePreviewModalProps {
  isOpen: boolean;
  fileUrl: string | null;
  title?: string;
  onClose: () => void;
}

type DetectedFileKind = 'pdf' | 'image' | 'unknown';

const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.bmp'];

function detectKindFromUrl(url: string): DetectedFileKind {
  const lower = url.toLowerCase();
  if (lower.startsWith('data:application/pdf')) return 'pdf';
  if (lower.startsWith('data:image/')) return 'image';

  const clean = lower.split('?')[0]?.split('#')[0] ?? '';
  if (clean.endsWith('.pdf')) return 'pdf';
  if (IMAGE_EXTENSIONS.some((ext) => clean.endsWith(ext))) return 'image';
  return 'unknown';
}

export function FilePreviewModal({
  isOpen,
  fileUrl,
  title = 'Pratinjau Dokumen',
  onClose,
}: FilePreviewModalProps) {
  const [detectedKind, setDetectedKind] = useState<DetectedFileKind>('unknown');
  const [isDetecting, setIsDetecting] = useState(false);

  useEffect(() => {
    if (!isOpen || !fileUrl) {
      setDetectedKind('unknown');
      setIsDetecting(false);
      return;
    }

    const fromUrl = detectKindFromUrl(fileUrl);
    if (fromUrl !== 'unknown') {
      setDetectedKind(fromUrl);
      setIsDetecting(false);
      return;
    }

    let cancelled = false;
    setIsDetecting(true);
    fetch(fileUrl, { method: 'HEAD', credentials: 'include' })
      .then((res) => {
        if (cancelled) return;
        const contentType = res.headers.get('content-type')?.toLowerCase() ?? '';
        if (contentType.includes('application/pdf')) {
          setDetectedKind('pdf');
        } else if (contentType.startsWith('image/')) {
          setDetectedKind('image');
        } else {
          setDetectedKind('pdf');
        }
      })
      .catch(() => {
        if (!cancelled) setDetectedKind('pdf');
      })
      .finally(() => {
        if (!cancelled) setIsDetecting(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, fileUrl]);

  const pdf = detectedKind === 'pdf';
  const downloadHref = fileUrl
    ? fileUrl.includes('/api/files/') && !fileUrl.includes('download=')
      ? `${fileUrl}${fileUrl.includes('?') ? '&' : '?'}download=true`
      : fileUrl
    : undefined;

  return (
    <Modal isOpen={isOpen} title={title} size={pdf ? 'xl' : 'lg'} onClose={onClose}>
      {fileUrl ? (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-border bg-surface/50 p-2">
            {isDetecting ? (
              <Skeleton className="h-[60vh] w-full rounded-xl" />
            ) : pdf ? (
              <iframe
                src={fileUrl}
                title={title}
                className="h-[78vh] w-full rounded-xl bg-white"
              />
            ) : (
              <img
                src={fileUrl}
                alt={title}
                className="mx-auto max-h-[78vh] w-auto rounded-xl object-contain"
              />
            )}
          </div>
          <div className="flex items-center justify-end gap-2">
            <a
              href={downloadHref}
              download
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-white px-3.5 text-xs font-semibold text-neutral transition-colors hover:bg-surface"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Unduh File</span>
            </a>
            <Button variant="ghost" size="sm" onClick={onClose}>
              Tutup
            </Button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
