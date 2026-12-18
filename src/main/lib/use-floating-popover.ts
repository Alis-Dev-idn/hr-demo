import { useEffect, useRef, useState } from 'react';

interface PopoverCoords {
  top: number;
  left: number;
  width: number;
}

export function useFloatingPopover(popoverHeight: number, maxPopoverWidth: number) {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<PopoverCoords>({
    top: 0,
    left: 0,
    width: maxPopoverWidth,
  });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const updatePos = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const popW = Math.min(maxPopoverWidth, window.innerWidth - 24);
      const spaceBelow = window.innerHeight - rect.bottom;
      const top =
        spaceBelow >= popoverHeight || spaceBelow >= rect.top
          ? Math.min(rect.bottom + 6, window.innerHeight - popoverHeight - 12)
          : Math.max(12, rect.top - popoverHeight - 6);
      const left = Math.max(12, Math.min(rect.left, window.innerWidth - popW - 12));
      setCoords({ top, left, width: popW });
    };

    updatePos();
    window.addEventListener('resize', updatePos);
    window.addEventListener('scroll', updatePos, true);
    return () => {
      window.removeEventListener('resize', updatePos);
      window.removeEventListener('scroll', updatePos, true);
    };
  }, [isOpen, popoverHeight, maxPopoverWidth]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || popoverRef.current?.contains(target)) {
        return;
      }
      setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onMouseDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, [isOpen]);

  return { isOpen, setIsOpen, coords, triggerRef, popoverRef };
}
