import { ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Button } from '../atoms';
import { Modal } from './Modal';

interface AvatarCropModalProps {
  isOpen: boolean;
  imageFile: File | null;
  isUploading?: boolean;
  onClose: () => void;
  onConfirm: (compressedBlob: Blob) => Promise<void>;
}

const PREVIEW_SIZE = 240;
const OUTPUT_SIZE = 256;

export function AvatarCropModal({
  isOpen,
  imageFile,
  isUploading = false,
  onClose,
  onConfirm,
}: AvatarCropModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!isOpen || !imageFile) {
      setIsReady(false);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setIsReady(true);
    };
    img.src = url;
    return () => {
      URL.revokeObjectURL(url);
      imgRef.current = null;
    };
  }, [isOpen, imageFile]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !isReady) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);
    const baseScale = Math.max(PREVIEW_SIZE / img.width, PREVIEW_SIZE / img.height);
    const scale = baseScale * zoom;
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const dx = (PREVIEW_SIZE - drawW) / 2 + offset.x;
    const dy = (PREVIEW_SIZE - drawH) / 2 + offset.y;

    ctx.drawImage(img, dx, dy, drawW, drawH);
  }, [zoom, offset, isReady]);

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (isUploading) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!dragStart) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handlePointerUp = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!dragStart) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setDragStart(null);
  };

  const handleSave = async () => {
    const img = imgRef.current;
    if (!img) return;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = OUTPUT_SIZE;
    outCanvas.height = OUTPUT_SIZE;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return;

    const baseScale = Math.max(PREVIEW_SIZE / img.width, PREVIEW_SIZE / img.height);
    const scale = baseScale * zoom;
    const ratio = OUTPUT_SIZE / PREVIEW_SIZE;
    const drawW = img.width * scale * ratio;
    const drawH = img.height * scale * ratio;
    const dx = ((PREVIEW_SIZE - img.width * scale) / 2 + offset.x) * ratio;
    const dy = ((PREVIEW_SIZE - img.height * scale) / 2 + offset.y) * ratio;

    ctx.drawImage(img, dx, dy, drawW, drawH);

    const blob = await new Promise<Blob | null>((resolve) =>
      outCanvas.toBlob((b) => resolve(b), 'image/webp', 0.82),
    );
    const fallbackBlob =
      blob ??
      (await new Promise<Blob | null>((resolve) =>
        outCanvas.toBlob((b) => resolve(b), 'image/jpeg', 0.82),
      ));
    if (fallbackBlob) {
      await onConfirm(fallbackBlob);
    }
  };

  return (
    <Modal isOpen={isOpen} title="Atur & Potong Foto Profil" size="sm" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-xs text-neutral/70">
          Geser gambar dan atur zoom untuk memotong foto profil (otomatis dikompresi).
        </p>

        <div className="flex justify-center">
          <div className="relative h-60 w-60 overflow-hidden rounded-full border-2 border-primary/30 bg-surface shadow-inner">
            <canvas
              ref={canvasRef}
              width={PREVIEW_SIZE}
              height={PREVIEW_SIZE}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="h-60 w-60 touch-none cursor-grab active:cursor-grabbing"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 px-2">
          <ZoomOut className="h-4 w-4 shrink-0 text-neutral/60" aria-hidden="true" />
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Zoom foto"
            className="w-full accent-primary"
          />
          <ZoomIn className="h-4 w-4 shrink-0 text-neutral/60" aria-hidden="true" />
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose} disabled={isUploading}>
            Batal
          </Button>
          <Button onClick={() => void handleSave()} isLoading={isUploading} loadingText="Mengunggah...">
            Simpan Foto
          </Button>
        </div>
      </div>
    </Modal>
  );
}
