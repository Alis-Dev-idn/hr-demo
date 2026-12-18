import type { ReactNode } from 'react';

interface CardToolbarProps {
  /** Sisi kiri toolbar: umumnya SearchInput dan/atau Select filter */
  left?: ReactNode;
  /** Sisi kanan toolbar: umumnya Tabs variant="segmented" atau tombol aksi sekunder */
  right?: ReactNode;
  className?: string;
}

/**
 * Header toolbar reusable di dalam Card untuk menyatukan filter/pencarian
 * dengan sub-tab (`Tabs variant="segmented"`) atau aksi sekunder secara responsif.
 */
export function CardToolbar({ left, right, className = '' }: CardToolbarProps) {
  return (
    <div
      className={`flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between ${className}`}
    >
      {left ? (
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">{left}</div>
      ) : (
        <div />
      )}
      {right ? <div className="flex w-full shrink-0 flex-wrap items-center gap-2 lg:w-auto lg:justify-end">{right}</div> : null}
    </div>
  );
}
