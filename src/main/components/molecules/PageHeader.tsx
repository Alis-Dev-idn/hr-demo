import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
}

/**
 * Compact mobile-first page header keeping the page title and primary action
 * aligned on a single top row across all viewports.
 */
export function PageHeader({ subtitle, action, className = '' }: PageHeaderProps) {
  if (!subtitle && !action) return null;
  return (
    <div className={`flex flex-col gap-3 md:flex-row md:items-center md:justify-between ${className}`}>
      {subtitle ? (
        <p className="min-w-0 flex-1 text-xs leading-relaxed text-neutral/70 sm:text-sm md:max-w-2xl">
          {subtitle}
        </p>
      ) : (
        <span className="hidden md:block" />
      )}
      {action ? (
        <div className="flex w-full min-w-0 max-w-full flex-wrap items-center justify-end gap-2 md:w-auto md:shrink-0">
          {action}
        </div>
      ) : null}
    </div>
  );
}
