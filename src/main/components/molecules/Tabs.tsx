import type { ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
}

interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  variant?: 'pill' | 'segmented';
  className?: string;
}

export function Tabs({
  items,
  activeId,
  onChange,
  variant = 'pill',
  className = '',
}: TabsProps) {
  if (variant === 'segmented') {
    return (
      <div
        role="tablist"
        style={{ gridTemplateColumns: `repeat(${Math.max(items.length, 1)}, minmax(0, 1fr))` }}
        className={`grid w-full divide-x divide-border overflow-hidden rounded-xl border border-border bg-card shadow-2xs sm:inline-grid sm:w-auto sm:min-w-[340px] ${className}`}
      >
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(item.id)}
              className={`inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap px-2.5 text-xs font-semibold transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/35 motion-reduce:transition-none sm:gap-2 sm:px-4 sm:text-sm ${
                isActive
                  ? 'bg-primary/8 text-primary'
                  : 'text-neutral/70 hover:bg-surface/60 hover:text-neutral'
              }`}
            >
              {item.icon ? (
                <span className="shrink-0" aria-hidden="true">
                  {item.icon}
                </span>
              ) : null}
              <span className="truncate">{item.label}</span>
              {item.badge !== undefined ? (
                <span
                  className={`shrink-0 rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums ${
                    isActive ? 'bg-primary/15 text-primary' : 'bg-surface text-neutral/70'
                  }`}
                >
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={`inline-flex flex-wrap items-center gap-1 rounded-2xl border border-border bg-surface/80 p-1 ${className}`}
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 motion-reduce:transition-none ${
              isActive ? 'bg-card text-primary shadow-xs' : 'text-neutral/70 hover:text-neutral'
            }`}
          >
            {item.icon ? <span aria-hidden="true">{item.icon}</span> : null}
            <span>{item.label}</span>
            {item.badge !== undefined ? (
              <span
                className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                  isActive ? 'bg-primary/10 text-primary' : 'bg-border/60 text-neutral/70'
                }`}
              >
                {item.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
