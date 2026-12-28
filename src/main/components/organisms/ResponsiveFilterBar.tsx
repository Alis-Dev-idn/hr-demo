import { SlidersHorizontal, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { SPRING_SNAPPY } from '../../lib/motion';
import { Badge, Button } from '../atoms';
import { BottomSheet } from '../molecules';

interface ResponsiveFilterBarProps {
  /** Elemen SearchInput yang tampil di sebelah tombol Filter. */
  search: ReactNode;
  /**
   * Render filter controls di dalam popup modal / bottom sheet.
   * Parameter `isModal` selalu `true` (disediakan untuk kompatibilitas callback draft).
   */
  renderFilters: (isModal: boolean) => ReactNode;
  /** Jumlah filter aktif selain search (ditampilkan sebagai badge pada tombol Filter). */
  activeFilterCount?: number;
  /** Dipanggil saat popup filter dibuka untuk menyinkronkan draft dengan state aktif. */
  onOpenMobileFilters?: () => void;
  /** Dipanggil saat tombol "Terapkan" di popup filter ditekan. */
  onApplyMobileFilters?: () => void;
  /** Dipanggil saat tombol "Reset" ditekan. */
  onResetFilters?: () => void;
  /** Judul popup modal filter. */
  modalTitle?: string;
  /** Konten tambahan di sisi kanan toolbar (mis. tab atau tombol aksi sekunder). */
  right?: ReactNode;
  /** Tampilkan border bawah & padding standar CardToolbar (default: true). */
  bordered?: boolean;
  className?: string;
}

/**
 * Toolbar filter ringkas global (desktop & mobile):
 * di mobile (< 640px) membuka bottom-sheet dari bawah ke atas dengan spring & exit animation;
 * di tablet/desktop membuka dialog modal dengan spring & exit animation.
 */
export function ResponsiveFilterBar({
  search,
  renderFilters,
  activeFilterCount = 0,
  onOpenMobileFilters,
  onApplyMobileFilters,
  onResetFilters,
  modalTitle = 'Filter Data',
  right,
  bordered = true,
  className = '',
}: ResponsiveFilterBarProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMobileSheet, setIsMobileSheet] = useState(false);

  const handleOpen = () => {
    setIsMobileSheet(typeof window !== 'undefined' && window.innerWidth < 640);
    onOpenMobileFilters?.();
    setIsModalOpen(true);
  };

  const handleApply = () => {
    onApplyMobileFilters?.();
    setIsModalOpen(false);
  };

  const handleReset = () => {
    onResetFilters?.();
    setIsModalOpen(false);
  };

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  const containerBorder = bordered ? 'border-b border-border p-4 sm:p-5' : '';

  const filterBody = (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3">{renderFilters(true)}</div>
      <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
        {onResetFilters ? (
          <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
            Reset
          </Button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => setIsModalOpen(false)}>
            Batal
          </Button>
          <Button type="button" size="sm" onClick={handleApply}>
            Terapkan
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className={`${containerBorder} ${className}`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
            <div className="min-w-0 flex-1 sm:max-w-xs md:max-w-sm">{search}</div>
            <div className="flex shrink-0 items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={handleOpen}
                aria-label={
                  activeFilterCount > 0
                    ? `Buka filter (${activeFilterCount} aktif)`
                    : 'Buka filter'
                }
                className="h-10 shrink-0 gap-1.5 px-3"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span className="text-xs font-semibold">Filter</span>
                {activeFilterCount > 0 ? (
                  <Badge variant="primary" className="px-1.5 py-0 text-[11px] tabular-nums">
                    {activeFilterCount}
                  </Badge>
                ) : null}
              </Button>
              {activeFilterCount > 0 && onResetFilters ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onResetFilters}
                  className="hidden sm:inline-flex"
                >
                  Reset
                </Button>
              ) : null}
            </div>
          </div>
          {right ? <div className="flex shrink-0 flex-wrap items-center gap-2">{right}</div> : null}
        </div>
      </div>

      <BottomSheet
        isOpen={isModalOpen && isMobileSheet}
        onClose={() => setIsModalOpen(false)}
        title={modalTitle}
        zIndexClass="z-50"
        maxHeightClass="max-h-[85vh]"
        showCloseButton
      >
        <div className="px-5 py-4">{filterBody}</div>
      </BottomSheet>

      {typeof document !== 'undefined'
        ? createPortal(
            <AnimatePresence>
              {isModalOpen && !isMobileSheet ? (
                <motion.div
                  key="filter-modal-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="fixed inset-0 z-50 flex items-center justify-center bg-neutral/45 p-4 backdrop-blur-[2px]"
                  role="dialog"
                  aria-modal="true"
                  aria-label={modalTitle}
                  onClick={() => setIsModalOpen(false)}
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 10 }}
                    transition={SPRING_SNAPPY}
                    onClick={(e) => e.stopPropagation()}
                    className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl border border-border bg-card shadow-2xl"
                  >
                    <div className="flex items-center justify-between border-b border-border px-6 py-4">
                      <h3 className="font-display text-lg font-bold text-neutral">{modalTitle}</h3>
                      <button
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        aria-label="Tutup filter"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-neutral/60 hover:bg-surface hover:text-neutral"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="overflow-y-auto px-6 py-5">{filterBody}</div>
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}
