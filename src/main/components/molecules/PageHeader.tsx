import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
}

/**
 * Compact 1-row page header keeping subtitle and action button aligned
 * horizontally across both mobile and desktop viewports.
 */
export function PageHeader({ subtitle, action, className = '' }: PageHeaderProps) {
  if (!subtitle && !action) return null;
  return (
    <div className={`flex flex-row items-center justify-between gap-3 ${className}`}>
      {subtitle ? (
        <p className="min-w-0 flex-1 text-xs leading-relaxed text-neutral/70 sm:text-sm md:max-w-2xl">
          {subtitle}
        </p>
      ) : (
        <span />
      )}
      {action ? (
        <div className="flex shrink-0 items-center justify-end gap-2">
          {action}
        </div>
      ) : null}
    </div>
  );
}
