import { AlertCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SPRING_POPOVER } from '../../lib/motion';

interface InfoTooltipProps {
  content: string;
  ariaLabel?: string;
  className?: string;
}

interface TooltipPosition {
  top: number;
  left: number;
  openDownward: boolean;
}

const VIEWPORT_MARGIN = 10;
const TOOLTIP_MAX_WIDTH = 260;

export function InfoTooltip({
  content,
  ariaLabel = 'Informasi',
  className = '',
}: Readonly<InfoTooltipProps>) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<TooltipPosition>({
    top: 0,
    left: 0,
    openDownward: false,
  });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const spaceAbove = rect.top;
    const openDownward = spaceAbove < 96;
    const top = openDownward ? rect.bottom + 8 : rect.top - 8;

    const center = rect.left + rect.width / 2;
    const rawLeft = center - TOOLTIP_MAX_WIDTH / 2;
    const left = Math.max(
      VIEWPORT_MARGIN,
      Math.min(rawLeft, window.innerWidth - TOOLTIP_MAX_WIDTH - VIEWPORT_MARGIN),
    );

    setPosition({ top, left, openDownward });
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    updatePosition();

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        tooltipRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleScrollOrResize = () => {
      setIsOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen, updatePosition]);

  if (!content.trim()) return null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-neutral/55 transition-colors hover:bg-surface hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 ${className}`}
      >
        <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {typeof document !== 'undefined'
        ? createPortal(
            <AnimatePresence>
              {isOpen ? (
                <div
                  ref={tooltipRef}
                  style={{
                    top: `${position.top}px`,
                    left: `${position.left}px`,
                    width: `${TOOLTIP_MAX_WIDTH}px`,
                    transform: position.openDownward ? undefined : 'translateY(-100%)',
                  }}
                  className="fixed z-[90] pointer-events-none"
                >
                  <motion.div
                    role="tooltip"
                    initial={{ opacity: 0, scale: 0.94, y: position.openDownward ? -4 : 4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94, y: position.openDownward ? -4 : 4 }}
                    transition={SPRING_POPOVER}
                    className="rounded-xl border border-border bg-neutral px-3 py-2 text-xs leading-relaxed text-white shadow-lg"
                  >
                    {content}
                  </motion.div>
                </div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}
