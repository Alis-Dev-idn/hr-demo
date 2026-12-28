import { AnimatePresence, motion } from 'motion/react';
import { Info } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SPRING_POPOVER } from '../../lib/motion';

/**
 * Kontrol atribusi peta ringkas ("Map by Upajiwa") di pojok kanan bawah peta.
 * Ketika diklik menampilkan popover atribusi Leaflet & OpenStreetMap layaknya ActionMenu.
 */
export function MapAttributionControl() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-auto absolute bottom-2.5 right-2.5 z-[450]"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      <AnimatePresence>
        {open ? (
          <motion.div
            key="map-attribution-popover"
            initial={{ opacity: 0, scale: 0.94, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 4 }}
            transition={SPRING_POPOVER}
            role="dialog"
            aria-label="Informasi atribusi peta"
            className="mb-1.5 w-max max-w-[240px] rounded-xl border border-border bg-white/95 px-3 py-2 text-[11px] text-neutral/80 shadow-lg backdrop-blur-sm"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <a
                href="https://leafletjs.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary hover:underline"
              >
                Leaflet
              </a>
              <span className="text-neutral/35">|</span>
              <span>
                &copy;{' '}
                <a
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary hover:underline"
                >
                  OpenStreetMap
                </a>{' '}
                contributors
              </span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label="Atribusi peta Map by Upajiwa"
          className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-neutral/80 shadow-sm backdrop-blur-sm transition-colors hover:bg-white hover:text-primary"
        >
          <Info className="h-3 w-3 text-primary" aria-hidden="true" />
          <span>Map by Upajiwa</span>
        </button>
      </div>
    </div>
  );
}
