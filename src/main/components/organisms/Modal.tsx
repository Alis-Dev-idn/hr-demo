import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '../../config/i18n/context';
import { SPRING_SHEET, SPRING_SNAPPY } from '../../lib/motion';
import { useUnsavedChanges } from '../../lib/unsaved-changes';

interface ModalProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  closeOnBackdropClick?: boolean;
  onClose: () => void;
  children: ReactNode;
}

const SIZE_CLASSES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-5xl',
  '2xl': 'max-w-[92vw] 2xl:max-w-7xl',
};

export function Modal({
  isOpen,
  title,
  subtitle,
  size = 'md',
  closeOnBackdropClick = false,
  onClose,
  children,
}: ModalProps) {
  const { t } = useI18n();
  const [isModalDirty, setIsModalDirty] = useState(false);
  const [isBouncing, setIsBouncing] = useState(false);
  const bounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setIsModalDirty(false);
      setIsBouncing(false);
    }
    return () => {
      if (bounceTimerRef.current !== null) {
        window.clearTimeout(bounceTimerRef.current);
      }
    };
  }, [isOpen]);

  const handleBackdropClick = () => {
    if (closeOnBackdropClick) {
      onClose();
      return;
    }
    setIsBouncing(false);
    window.requestAnimationFrame(() => {
      setIsBouncing(true);
    });
    if (bounceTimerRef.current !== null) {
      window.clearTimeout(bounceTimerRef.current);
    }
    bounceTimerRef.current = window.setTimeout(() => {
      setIsBouncing(false);
    }, 280);
  };

  useUnsavedChanges(isOpen && isModalDirty);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;

  const modalContent = (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className={`fixed inset-0 z-50 flex ${isMobile ? 'items-end' : 'items-center justify-center p-4'}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div
            className="fixed inset-0 bg-neutral/45 backdrop-blur-[2px]"
            onClick={handleBackdropClick}
            aria-hidden="true"
          />

          <motion.div
            initial={isMobile ? { y: '100%' } : { opacity: 0, scale: 0.96, y: 10 }}
            animate={isMobile ? { y: 0 } : { opacity: 1, scale: 1, y: 0 }}
            exit={isMobile ? { y: '100%' } : { opacity: 0, scale: 0.96, y: 10 }}
            transition={isMobile ? SPRING_SHEET : SPRING_SNAPPY}
            className={`relative z-10 w-full ${isMobile ? '' : SIZE_CLASSES[size]}`}
          >
            <div
              className={`${
                isBouncing ? 'animate-dialog-bounce ring-2 ring-primary/35' : ''
              } flex w-full flex-col border border-border bg-card shadow-2xl ${
                isMobile ? 'max-h-[88vh] rounded-t-2xl border-b-0' : 'max-h-[90vh] rounded-2xl'
              }`}
            >
              <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
                <div className="min-w-0">
                  <h3 id="modal-title" className="font-display text-lg font-bold text-neutral">
                    {title}
                  </h3>
                  {subtitle ? <p className="mt-0.5 text-xs text-neutral/65">{subtitle}</p> : null}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.common.closeMenu}
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 ${
                    isBouncing
                      ? 'bg-primary/15 text-primary'
                      : 'text-neutral/60 hover:bg-surface hover:text-neutral'
                  }`}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div
                className="overflow-y-auto px-6 py-5"
                onInputCapture={() => setIsModalDirty(true)}
                onChangeCapture={() => setIsModalDirty(true)}
                onSubmitCapture={() => setIsModalDirty(false)}
              >
                {children}
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
