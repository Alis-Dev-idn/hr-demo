import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { SPRING_SHEET } from '../../lib/motion';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  ariaLabel?: string;
  zIndexClass?: string;
  maxHeightClass?: string;
  showCloseButton?: boolean;
  sheetRef?: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}

export function BottomSheet({
  isOpen,
  onClose,
  title,
  ariaLabel,
  zIndexClass = 'z-[75]',
  maxHeightClass = 'max-h-[85vh]',
  showCloseButton = false,
  sheetRef,
  children,
}: Readonly<BottomSheetProps>) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className={`fixed inset-0 ${zIndexClass} flex items-end bg-neutral/35 backdrop-blur-[1px]`}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel ?? title ?? 'Panel'}
          onClick={onClose}
        >
          <motion.div
            ref={sheetRef}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={SPRING_SHEET}
            onClick={(e) => e.stopPropagation()}
            className={`flex w-full flex-col overflow-hidden rounded-t-2xl border-t border-border bg-card shadow-2xl ${maxHeightClass}`}
          >
            <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-border" />
            {title || showCloseButton ? (
              <div className="flex items-center justify-between border-b border-border/75 px-5 py-3">
                {title ? (
                  <h3 className="font-display text-base font-bold text-neutral">{title}</h3>
                ) : (
                  <span />
                )}
                {showCloseButton ? (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-neutral/60 hover:bg-surface hover:text-neutral"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            ) : null}
            <div className="overflow-y-auto">{children}</div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
