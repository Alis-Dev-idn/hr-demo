import { Eraser, PenTool } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Button } from '../atoms';
import { Modal } from './Modal';

interface SignaturePadModalProps {
  isOpen: boolean;
  title?: string;
  subtitle?: string;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (signatureDataUrl: string) => Promise<void>;
}

export function SignaturePadModal({
  isOpen,
  title = 'Tanda Tangan Digital Kontrak',
  subtitle = 'Silakan gambar tanda tangan Anda pada kotak di bawah ini sebagai persetujuan kontrak.',
  isSubmitting = false,
  onClose,
  onSubmit,
}: SignaturePadModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasStroke, setHasStroke] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setHasStroke(false);
    setErrorMsg(null);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#13231b';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, [isOpen]);

  const getPoint = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (isSubmitting) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasStroke(true);
    setErrorMsg(null);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    canvasRef.current?.releasePointerCapture(e.pointerId);
    setIsDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
    setErrorMsg(null);
  };

  const handleConfirm = async () => {
    if (!hasStroke || !canvasRef.current) {
      setErrorMsg('Silakan gambar tanda tangan Anda terlebih dahulu.');
      return;
    }
    const dataUrl = canvasRef.current.toDataURL('image/png');
    await onSubmit(dataUrl);
  };

  return (
    <Modal isOpen={isOpen} title={title} size="md" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-xs text-neutral/70">{subtitle}</p>

        <div className="overflow-hidden rounded-2xl border-2 border-dashed border-border bg-white">
          <canvas
            ref={canvasRef}
            width={520}
            height={200}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="h-48 w-full touch-none cursor-crosshair bg-white"
          />
        </div>

        {errorMsg ? <p className="text-xs font-medium text-danger">{errorMsg}</p> : null}

        <div className="flex items-center justify-between gap-2 pt-1">
          <Button type="button" variant="ghost" size="sm" onClick={handleClear} disabled={isSubmitting}>
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Bersihkan</span>
          </Button>
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
              Batal
            </Button>
            <Button type="button" onClick={() => void handleConfirm()} isLoading={isSubmitting} loadingText="Menyimpan...">
              <PenTool className="h-4 w-4" aria-hidden="true" />
              <span>Simpan Tanda Tangan</span>
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
