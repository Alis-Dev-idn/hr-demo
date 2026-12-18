import { SlidersHorizontal } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Badge, Button } from '../atoms';
import { Modal } from './Modal';

interface ResponsiveFilterBarProps {
  /** Elemen SearchInput yang tampil di sebelah tombol Filter. */
  search: ReactNode;
  /**
   * Render filter controls di dalam popup modal.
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
 * menampilkan SearchInput + tombol Filter di sebelahnya yang membuka popup modal
 * berisi seluruh filter dengan tombol "Terapkan" dan "Reset".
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

  const handleOpen = () => {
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

  const containerBorder = bordered ? 'border-b border-border p-4 sm:p-5' : '';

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

      <Modal
        isOpen={isModalOpen}
        title={modalTitle}
        size="md"
        onClose={() => setIsModalOpen(false)}
      >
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
      </Modal>
    </>
  );
}
