import { MoreVertical } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { SPRING_POPOVER } from '../../lib/motion';
import { Button, Spinner } from '../atoms';
import { BottomSheet } from './BottomSheet';

export interface ActionMenuItem {
  key?: string;
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  variant?: 'default' | 'danger';
  disabled?: boolean;
  isLoading?: boolean;
  hidden?: boolean;
  dividerBefore?: boolean;
}

interface ActionMenuProps {
  items: ActionMenuItem[];
  ariaLabel?: string;
  size?: 'sm' | 'md';
  alwaysMenu?: boolean;
  triggerVariant?: 'ghost' | 'table';
  className?: string;
  align?: 'right' | 'left';
}

interface MenuPosition {
  top: number;
  left: number;
  openUpward: boolean;
}

const VIEWPORT_MARGIN = 8;
const MENU_MIN_WIDTH = 204;

export function ActionMenu({
  items,
  ariaLabel = 'Menu aksi',
  size = 'sm',
  alwaysMenu = false,
  triggerVariant = 'table',
  className = '',
  align = 'right',
}: Readonly<ActionMenuProps>) {
  const visibleItems = items.filter((item) => !item.hidden);
  const [isOpen, setIsOpen] = useState(false);
  const [isMobileSheet, setIsMobileSheet] = useState(false);
  const [position, setPosition] = useState<MenuPosition>({
    top: 0,
    left: 0,
    openUpward: false,
  });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
  }, []);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const mobile = window.innerWidth < 640;
    setIsMobileSheet(mobile);
    if (mobile) return;

    const rect = trigger.getBoundingClientRect();
    const estimatedHeight = Math.min(visibleItems.length * 42 + 16, 320);
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    const top = openUpward
      ? Math.max(VIEWPORT_MARGIN, rect.top - 6)
      : Math.min(window.innerHeight - VIEWPORT_MARGIN, rect.bottom + 6);

    const rawLeft =
      align === 'right' ? rect.right - MENU_MIN_WIDTH : rect.left;
    const left = Math.max(
      VIEWPORT_MARGIN,
      Math.min(rawLeft, window.innerWidth - MENU_MIN_WIDTH - VIEWPORT_MARGIN)
    );

    setPosition({ top, left, openUpward });
  }, [align, visibleItems.length]);

  useEffect(() => {
    if (!isOpen) return;

    updatePosition();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeMenu();
        triggerRef.current?.focus();
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      closeMenu();
    };

    const handleScrollOrResize = (e: Event) => {
      if (menuRef.current && e.target instanceof Node && menuRef.current.contains(e.target)) {
        return;
      }
      closeMenu();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen, closeMenu, updatePosition]);

  if (visibleItems.length === 0) return null;

  if (!alwaysMenu && visibleItems.length === 1) {
    const single = visibleItems[0];
    if (!single) return null;
    const isDanger = single.variant === 'danger';
    return (
      <Button
        variant={isDanger ? 'danger-ghost' : 'ghost'}
        size={single.icon ? 'icon' : size}
        disabled={single.disabled}
        isLoading={single.isLoading}
        onClick={single.onClick}
        aria-label={single.label}
        title={single.label}
        className={`${single.icon ? 'h-9 w-9 p-0 border-transparent hover:border-border' : ''} ${
          isDanger ? 'text-danger hover:bg-danger/10' : 'text-neutral/75 hover:text-neutral'
        } ${className}`}
      >
        {single.icon ?? single.label}
      </Button>
    );
  }

  const triggerSizeClass = size === 'md' ? 'h-10 w-10' : 'h-9 w-9';
  const triggerStyleClass =
    triggerVariant === 'ghost'
      ? 'border border-border bg-card text-neutral/80 hover:bg-surface hover:text-neutral shadow-xs'
      : 'border border-transparent bg-transparent text-neutral/70 hover:border-border hover:bg-surface hover:text-neutral';

  const renderMenuItems = (isSheet: boolean) =>
    visibleItems.map((item, idx) => {
      const prev = idx > 0 ? visibleItems[idx - 1] : undefined;
      const showDivider =
        item.dividerBefore ||
        (item.variant === 'danger' && prev !== undefined && prev.variant !== 'danger');
      const isDisabled = Boolean(item.disabled || item.isLoading);
      const isDanger = item.variant === 'danger';

      return (
        <div key={item.key ?? `${item.label}-${idx}`}>
          {showDivider ? (
            <div className="my-1 border-t border-border/75" role="separator" />
          ) : null}
          <button
            type="button"
            role="menuitem"
            disabled={isDisabled}
            onClick={() => {
              if (isDisabled) return;
              closeMenu();
              item.onClick();
            }}
            className={`flex w-full items-center gap-2.5 rounded-lg text-left font-medium transition-colors duration-100 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0 ${
              isSheet ? 'min-h-[44px] px-3.5 py-2.5 text-sm' : 'px-3 py-2 text-xs sm:text-sm'
            } ${
              isDanger
                ? 'text-danger hover:bg-danger/10 focus-visible:bg-danger/10'
                : 'text-neutral hover:bg-surface hover:text-primary focus-visible:bg-surface'
            }`}
          >
            {item.isLoading ? (
              <Spinner size="sm" />
            ) : item.icon ? (
              <span className={isDanger ? 'text-danger' : 'text-neutral/70'}>
                {item.icon}
              </span>
            ) : null}
            <span className="truncate">{item.label}</span>
          </button>
        </div>
      );
    });

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        title={ariaLabel}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
        className={`inline-flex items-center justify-center rounded-xl transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 active:scale-95 motion-reduce:active:scale-100 ${triggerSizeClass} ${triggerStyleClass} ${className}`}
      >
        <MoreVertical className="h-4 w-4" aria-hidden="true" />
      </button>

      <BottomSheet
        isOpen={isOpen && isMobileSheet}
        onClose={closeMenu}
        ariaLabel={ariaLabel}
        zIndexClass="z-[80]"
        maxHeightClass="max-h-[80vh]"
        sheetRef={menuRef}
      >
        <div className="p-3 pb-5">
          <div className="space-y-0.5">{renderMenuItems(true)}</div>
          <div className="mt-2 border-t border-border/75 pt-2">
            <button
              type="button"
              onClick={closeMenu}
              className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-surface px-4 py-2.5 text-sm font-semibold text-neutral hover:bg-border/40"
            >
              Tutup
            </button>
          </div>
        </div>
      </BottomSheet>

      {typeof document !== 'undefined'
        ? createPortal(
            <AnimatePresence>
              {isOpen && !isMobileSheet ? (
                <div
                  key="action-popover-anchor"
                  ref={menuRef}
                  style={{
                    top: `${position.top}px`,
                    left: `${position.left}px`,
                    transform: position.openUpward ? 'translateY(-100%)' : undefined,
                    minWidth: `${MENU_MIN_WIDTH}px`,
                  }}
                  className="fixed z-[80] max-w-[270px]"
                >
                  <motion.div
                    role="menu"
                    aria-label={ariaLabel}
                    initial={{ opacity: 0, scale: 0.95, y: position.openUpward ? 6 : -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: position.openUpward ? 6 : -6 }}
                    transition={SPRING_POPOVER}
                    onClick={(e) => e.stopPropagation()}
                    className="rounded-xl border border-border bg-card p-1.5 shadow-xl shadow-neutral/12"
                  >
                    {renderMenuItems(false)}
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
